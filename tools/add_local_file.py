"""Fold the files Abdallah sends straight to the site into library.json.

They are not in the Drive folder, so build-library.py would drop them on a
rebuild. Every entry in tools/local-files.json becomes a normal file row:
served from /files/, opened in the site's own reader, downloaded as sent.
"""
import json
import os
import re
import subprocess
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)


def page_text(path):
    raw = subprocess.run(["pdftotext", "-enc", "UTF-8", path, "-"],
                         capture_output=True, text=True).stdout
    pages = raw.split("\f")
    if pages and not pages[-1].strip():
        pages = pages[:-1]
    chunks = []
    for i, t in enumerate(pages, 1):
        txt = re.sub(r"\s+", " ", t).strip()
        if txt:
            chunks.append([i, txt])
    return len(pages), chunks


def apply(library, index):
    src = os.path.join(HERE, "local-files.json")
    if not os.path.exists(src):
        return library, index
    extras = json.load(open(src, encoding="utf-8"))
    made = []
    for e in extras:
        local = os.path.join(SITE, e["path"].lstrip("/"))
        if not os.path.exists(local):
            continue
        library["files"] = [f for f in library["files"] if f["id"] != e["id"]]
        ext = e.get("ext", "pdf")
        if ext == "pdf":
            pages, chunks = page_text(local)
        else:
            pages, chunks = e.get("pages"), []
        entry = {
            "id": e["id"], "name": e["name"], "ext": ext,
            "size": os.path.getsize(local), "pages": pages,
            "modifiedISO": e["modifiedISO"], "modified": e["modified"],
            "subject": e["subject"],
            "subjectName": next((s["name"] for s in library["subjects"]
                                 if s["slug"] == e["subject"]), ""),
            "lecture": e.get("lecture"),
            "view": e["path"], "preview": e["path"], "download": e["path"],
            "openUrl": e.get("openUrl") or ("/exam.html?f=" + quote(e["path"], safe="") + "&n=" + quote(e["name"])),
            "local": True, "hasText": bool(chunks),
        }
        dv_path = os.path.join(SITE, "data", "derived.json")
        if os.path.exists(dv_path):
            dv = json.load(open(dv_path, encoding="utf-8")).get(e["id"])
            if dv:
                entry["derived"] = dv
        for key in ("group", "tag", "order", "revFor"):
            if e.get(key) is not None:
                entry[key] = e[key]
        made.append(entry)
        index[e["id"]] = chunks
    if made:
        made.sort(key=lambda x: (x.get("order") if x.get("order") is not None else 999, x.get("name", "")))
        at = next((i for i, f in enumerate(library["files"])
                   if f["subject"] == made[0]["subject"]), len(library["files"]))
        library["files"][at:at] = made

    # subjects he added himself, still empty: a card each, no files yet
    extra_src = os.path.join(HERE, "extra-subjects.json")
    if os.path.exists(extra_src):
        for e in json.load(open(extra_src, encoding="utf-8")):
            if any(s["slug"] == e["slug"] for s in library["subjects"]):
                continue
            library["subjects"].append({
                "name": e["name"], "nameAr": e["nameAr"], "slug": e["slug"],
                "color": e["color"], "icon": e["icon"],
                "driveId": None, "folderUrl": "",
                "fileCount": 0, "size": 0, "pages": 0, "pdf": 0, "pptx": 0,
                "lectures": [], "empty": True,
            })

    for s in library["subjects"]:
        own = [f for f in library["files"] if f["subject"] == s["slug"]]
        s["empty"] = len(own) == 0
        s["fileCount"] = len(own)
        s["size"] = sum(f["size"] for f in own)
        s["pages"] = sum(f["pages"] or 0 for f in own)
        s["pdf"] = sum(1 for f in own if f["ext"] == "pdf")
        s["pptx"] = sum(1 for f in own if f["ext"] == "pptx")
    for f in library["files"]:
        if f.get("local") and not f.get("subjectName"):
            f["subjectName"] = next((s["name"] for s in library["subjects"]
                                     if s["slug"] == f["subject"]), "")
    files = library["files"]
    library["stats"].update(
        # the headline numbers stay about the material that really exists
        subjects=sum(1 for s in library["subjects"] if s["fileCount"]),
        files=len(files), size=sum(f["size"] for f in files),
        pages=sum(f["pages"] or 0 for f in files),
        pdf=sum(1 for f in files if f["ext"] == "pdf"),
        pptx=sum(1 for f in files if f["ext"] == "pptx"))
    return library, index
