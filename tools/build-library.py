#!/usr/bin/env python3
"""Build data/library.json and data/search-index.json from a public Drive folder.

Usage:  python3 tools/build-library.py [FOLDER_ID]

What it does:
  1. Walks the folder through Drive's public embedded listing (no login, no API key).
     It goes into nested folders as deep as they exist.
  2. Reads each file's real size from the download response headers.
  3. Downloads the PDFs and slide decks to a temp folder, counts their pages or
     slides and extracts their text with pdftotext (PDF) or the slide XML (PPTX),
     so the site's search can look inside the documents.
  4. Writes data/library.json (the library) and data/search-index.json (page text).

Requires: python3, curl, pdfinfo and pdftotext (poppler-utils).
File names are kept exactly as they are in Drive; nothing is renamed.
"""
import datetime
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
import zipfile

ROOT_ID = sys.argv[1] if len(sys.argv) > 1 else "1xIHc32MXAlETgPpspe2qoFGxaJspkaWN"
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")

# subject order, slug, Arabic name, accent colour and icon for each top folder
SUBJECT_META = {
    "Organic chemistry 1": ("organic-chemistry-1", "الكيمياء العضوية 1", "#A855F7", "molecule"),
    "Analytical chemistry 1": ("analytical-chemistry-1", "الكيمياء التحليلية 1", "#00E5FF", "flask"),
    "Medicinal plants (cogno) 1": ("medicinal-plants-1", "النباتات الطبية 1", "#00FFA3", "leaf"),
    "Orientation 1": ("orientation-1", "التوجيه الصيدلي 1", "#387BFF", "compass"),
    "Terminology 1": ("terminology-1", "المصطلحات الطبية 1", "#FF6BD6", "book"),
}


def fetch_listing(folder_id):
    url = f"https://drive.google.com/embeddedfolderview?id={folder_id}#list"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    return urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")


def parse_listing(page):
    entries = []
    pattern = re.compile(
        r'<div class="flip-entry" id="entry-([^"]+)"(.*?)<div class="flip-entry-last-modified"><div>(.*?)</div>',
        re.S,
    )
    for match in pattern.finditer(page):
        fid, body, modified = match.group(1), match.group(2), match.group(3)
        title = re.search(r'<div class="flip-entry-title">(.*?)</div>', body, re.S)
        kind = re.search(r'aria-label="([^"]+)"', body)
        href = re.search(r'href="([^"]+)"', body)
        entries.append({
            "id": fid,
            "title": html.unescape(title.group(1).strip()) if title else "",
            "type": kind.group(1) if kind else "",
            "href": href.group(1) if href else "",
            "modified": modified.strip(),
        })
    return entries


def walk(folder_id):
    """Return [(subject_name, entry)] for every file under the root folder."""
    files = []
    queue = [(folder_id, None, 0)]
    seen = set()
    while queue:
        fid, subject, depth = queue.pop(0)
        if fid in seen or depth > 6:
            continue
        seen.add(fid)
        for entry in parse_listing(fetch_listing(fid)):
            is_folder = entry["type"] == "Folder" or "/folders/" in entry["href"]
            subj = subject or entry["title"]
            if is_folder:
                queue.append((entry["id"], subj, depth + 1))
            else:
                files.append((subj, entry))
    return files


def download_size(file_id):
    out = subprocess.run(
        ["curl", "-sIL", "-m", "30", f"https://drive.google.com/uc?export=download&id={file_id}"],
        capture_output=True, text=True,
    ).stdout
    sizes = [int(x) for x in re.findall(r"content-length: (\d+)", out, re.I)]
    return max(sizes) if sizes else 0


def download(file_id, dest):
    subprocess.run(
        ["curl", "-sL", "-m", "300", f"https://drive.google.com/uc?export=download&id={file_id}", "-o", dest],
        check=False,
    )
    return os.path.exists(dest) and os.path.getsize(dest) > 1000


def pdf_pages_and_text(path):
    info = subprocess.run(["pdfinfo", path], capture_output=True, text=True).stdout
    pages = re.search(r"Pages:\s+(\d+)", info)
    text = subprocess.run(["pdftotext", "-q", path, "-"], capture_output=True, text=True).stdout
    chunks = []
    for i, chunk in enumerate(text.split("\f")):
        clean = re.sub(r"\s+", " ", chunk).strip()
        if len(clean) >= 25:
            chunks.append([i + 1, clean[:2600]])
    return (int(pages.group(1)) if pages else None), chunks


def pptx_pages_and_text(path):
    with zipfile.ZipFile(path) as z:
        slides = sorted(
            [n for n in z.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n)],
            key=lambda n: int(re.search(r"(\d+)", n).group(1)),
        )
        chunks = []
        for i, name in enumerate(slides):
            xml = z.read(name).decode("utf-8", "replace")
            joined = " ".join(re.findall(r"<a:t>(.*?)</a:t>", xml, re.S))
            clean = re.sub(r"\s+", " ", joined).strip()
            if len(clean) >= 8:
                chunks.append([i + 1, clean[:2600]])
    return len(slides), chunks


def lecture_of(name):
    match = re.search(r"lect(?:ure)?\s*[_-]?\s*(\d+)", name, re.I)
    if match:
        return int(match.group(1))
    match = re.match(r"^(\d{1,2})\s*[.\-]", name)
    if match:
        return int(match.group(1))
    return None


def parse_modified(text):
    text = text.replace("\u202f", " ").strip()
    match = re.match(r"^(\d{1,2}):(\d{2})\s*(am|pm)$", text, re.I)
    if match:  # Drive prints only the time for files changed today
        hour = int(match.group(1)) % 12
        if match.group(3).lower() == "pm":
            hour += 12
        today = datetime.datetime.now()
        stamp = today.replace(hour=hour, minute=int(match.group(2)), second=0, microsecond=0)
        return stamp.strftime("%Y-%m-%dT%H:%M:%S"), stamp.strftime("%b %-d, %Y · %-I:%M %p")
    return None, text


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="pharma-hub-")
    entries = walk(ROOT_ID)
    print(f"{len(entries)} files found")

    subjects, files, index = [], [], {}
    order = list(SUBJECT_META.keys())

    for subject_name, entry in entries:
        meta = SUBJECT_META.get(subject_name)
        if not meta:
            continue
        slug, ar_name, colour, icon_name = meta
        name = entry["title"]
        ext = os.path.splitext(name)[1].lower().lstrip(".")
        iso, shown = parse_modified(entry["modified"])
        size = download_size(entry["id"])
        pages, chunks = None, []
        local = os.path.join(tmp, entry["id"] + "." + ext)
        if ext in ("pdf", "pptx") and download(entry["id"], local):
            try:
                pages, chunks = pdf_pages_and_text(local) if ext == "pdf" else pptx_pages_and_text(local)
            except Exception as exc:  # a broken file must not stop the build
                print("  ! could not read", name, exc)
        if chunks:
            index[entry["id"]] = chunks
        files.append({
            "id": entry["id"], "name": name, "ext": ext, "size": size, "pages": pages,
            "modifiedISO": iso, "modified": shown, "subject": slug, "subjectName": subject_name,
            "lecture": lecture_of(name),
            "view": f"https://drive.google.com/file/d/{entry['id']}/view",
            "preview": f"https://drive.google.com/file/d/{entry['id']}/preview",
            "download": f"https://drive.google.com/uc?export=download&id={entry['id']}",
            "hasText": bool(chunks),
        })

    files.sort(key=lambda f: (f["subject"], f["lecture"] or 999, f["name"].lower()))

    # Derived copies are separate files that point back at an original. The original
    # is never edited: this only attaches extra entries to it.
    # data/derived.json: { "<original file id>": [ {"label": "...", "url": "...", "kind": "pptx"|"mindmap"} ] }
    derived_path = os.path.join(OUT_DIR, "derived.json")
    if os.path.exists(derived_path):
        with open(derived_path, encoding="utf-8") as fh:
            derived = json.load(fh)
        for f in files:
            f["derived"] = derived.get(f["id"], [])

    for subject_name in order:
        meta = SUBJECT_META[subject_name]
        own = [f for f in files if f["subject"] == meta[0]]
        folder_id = next((e["id"] for s, e in entries if s == subject_name and e["type"] == "Folder"), None)
        subjects.append({
            "name": subject_name, "nameAr": meta[1], "slug": meta[0], "color": meta[2], "icon": meta[3],
            "driveId": folder_id, "folderUrl": f"https://drive.google.com/drive/folders/{folder_id}" if folder_id else "",
            "fileCount": len(own), "size": sum(f["size"] for f in own),
            "pages": sum(f["pages"] or 0 for f in own),
            "pdf": sum(1 for f in own if f["ext"] == "pdf"),
            "pptx": sum(1 for f in own if f["ext"] == "pptx"),
            "lectures": sorted({f["lecture"] for f in own if f["lecture"]}),
        })

    stats = {
        "subjects": len(subjects), "files": len(files),
        "size": sum(f["size"] for f in files), "pages": sum(f["pages"] or 0 for f in files),
        "pdf": sum(1 for f in files if f["ext"] == "pdf"),
        "pptx": sum(1 for f in files if f["ext"] == "pptx"),
        "lectures": sum(len(s["lectures"]) for s in subjects),
    }
    library = {
        "generatedAt": datetime.datetime.now().astimezone().isoformat(timespec="seconds"),
        "source": {"title": "Pharmacy 1 (finals)", "id": ROOT_ID,
                   "url": f"https://drive.google.com/drive/folders/{ROOT_ID}"},
        "semester": {"id": "semester-1", "name": "Semester 1", "nameAr": "الفصل الدراسي الأول"},
        "subjects": subjects, "files": files, "stats": stats,
    }
    # files he sent straight to the site are not in the Drive folder, so keep them
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from add_local_file import apply as apply_local
    library, index = apply_local(library, index)

    with open(os.path.join(OUT_DIR, "library.json"), "w", encoding="utf-8") as fh:
        json.dump(library, fh, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(OUT_DIR, "search-index.json"), "w", encoding="utf-8") as fh:
        json.dump(index, fh, ensure_ascii=False, separators=(",", ":"))

    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps(stats, indent=1))
    print(f"index: {len(index)} documents")


if __name__ == "__main__":
    main()
