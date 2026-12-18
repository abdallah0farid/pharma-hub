"""Serve every PDF in the library from the site itself.

The reader (exam.html) can only open a file the site holds: it needs the bytes
to draw the pages and to read the text he selects. So each PDF is fetched once
from the public folder, stored under /files/ with an ASCII name, and its row
points at that copy: view/preview/download all become the served path and
openUrl sends the row to the site's own reader.

The originals are untouched: the bytes served are the bytes in the folder, same
name shown everywhere, and the file is still downloadable as it was sent.
PDFs only. A PowerPoint is not a paged document, so it keeps its own player
(deck.html) and is not served here.

Idempotent: run it again and it keeps the files it already has, matching size.
Run it after build-library.py, which rewrites library.json from the folder.
"""
import json
import os
import re
import subprocess
import unicodedata
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
FILES = os.path.join(SITE, "files")
LIB = os.path.join(SITE, "data", "library.json")
MAX = 25 * 1024 * 1024  # Cloudflare Pages refuses a single asset over 25 MiB


def slugify(name, subject, lecture):
    base = os.path.splitext(name)[0]
    s = unicodedata.normalize("NFKD", base).encode("ascii", "ignore").decode()
    s = re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-").lower()
    if not s:
        s = subject + ("-lecture-%s" % lecture if lecture else "-file")
    return s


def fetch(file_id, dest, want):
    if os.path.exists(dest) and os.path.getsize(dest) == want:
        return "kept"
    tmp = dest + ".part"
    for attempt in (1, 2, 3):
        r = subprocess.run(["curl", "-sL", "--fail", "-m", "600",
                            "https://drive.google.com/uc?export=download&id=" + file_id,
                            "-o", tmp], capture_output=True, text=True)
        if r.returncode == 0 and os.path.exists(tmp):
            with open(tmp, "rb") as fh:
                head = fh.read(4)
            if head == b"%PDF" and os.path.getsize(tmp) == want:
                os.replace(tmp, dest)
                return "downloaded"
            os.remove(tmp)
    return "failed"


def main():
    lib = json.load(open(LIB, encoding="utf-8"))
    taken = set(os.listdir(FILES))
    for f in lib["files"]:
        if f.get("view", "").startswith("/files/"):
            taken.add(f["view"].rsplit("/", 1)[-1])
    made, skipped, too_big = [], [], []
    for f in lib["files"]:
        if f["ext"] != "pdf":
            continue
        if f.get("local"):          # already served by hand, keep its path
            continue
        if f["size"] > MAX:
            too_big.append(f)
            continue
        slug = slugify(f["name"], f["subject"], f.get("lecture"))
        target = slug + ".pdf"
        n = 2
        while target in taken:
            target = "%s-%d.pdf" % (slug, n)
            n += 1
        dest = os.path.join(FILES, target)
        got = fetch(f["id"], dest, f["size"])
        if got == "failed":
            skipped.append(f["name"])
            continue
        taken.add(target)
        path = "/files/" + target
        f["view"] = f["preview"] = f["download"] = path
        f["openUrl"] = ("/exam.html?f=" + quote(path, safe="")
                        + "&n=" + quote(f["name"]))
        f["served"] = True
        made.append((f["name"], target, f["size"], got))

    lib["stats"]["served"] = sum(1 for f in lib["files"]
                                 if f.get("view", "").startswith("/files/"))
    lib["stats"]["servedSize"] = sum(f["size"] for f in lib["files"]
                                     if f.get("view", "").startswith("/files/"))
    with open(LIB, "w", encoding="utf-8") as fh:
        json.dump(lib, fh, ensure_ascii=False, separators=(",", ":"))
    print("served now: %d" % len(made))
    for name, target, size, got in made:
        print("  %-55s -> files/%-45s %8d %s" % (name[:55], target, size, got))
    print("failed: %s" % (skipped or "none"))
    print("too big for the cap: %s" % ([f["name"] for f in too_big] or "none"))
    print("served total: %d files, %.1f MB"
          % (lib["stats"]["served"], lib["stats"]["servedSize"] / 1048576))


if __name__ == "__main__":
    main()
