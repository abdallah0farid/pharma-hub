"""A QR code for every file.

Scanning one opens that file straight in the site: the reader for a PDF, the
slide player for a PowerPoint. The code holds the full public link, so it works
from any phone camera with nothing installed.

Run it after build-library.py / serve-local.py: it writes one SVG per file into
assets/img/qr/ and records the picture and the link on the file in library.json.
"""
import json
import os

import qrcode
import qrcode.image.svg

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
OUT = os.path.join(SITE, "assets", "img", "qr")
BASE = "https://pharma-hub.pages.dev"


def target_of(f):
    if f.get("openUrl"):
        # the reader, with the file's own identity so notes and progress follow
        return (BASE + f["openUrl"]
                + "&id=" + qr_quote(f.get("id") or f["view"])
                + "&s=" + qr_quote(f.get("subject") or ""))
    deck = next((d.get("deck") for d in (f.get("derived") or []) if d.get("deck")), None)
    if deck:
        return BASE + "/deck?d=" + qr_quote(deck)
    return ""


def qr_quote(s):
    from urllib.parse import quote
    return quote(str(s), safe="")


def main():
    os.makedirs(OUT, exist_ok=True)
    lib = json.load(open(os.path.join(SITE, "data", "library.json"), encoding="utf-8"))
    made = 0
    for f in lib["files"]:
        url = target_of(f)
        if not url:
            f.pop("qr", None)
            f.pop("qrTarget", None)
            continue
        name = str(f["id"]) + ".svg"
        path = os.path.join(OUT, name)
        img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage,
                          box_size=10, border=2)
        img.save(path)
        f["qr"] = "/assets/img/qr/" + name
        f["qrTarget"] = url
        made += 1
    with open(os.path.join(SITE, "data", "library.json"), "w", encoding="utf-8") as fh:
        json.dump(lib, fh, ensure_ascii=False, separators=(",", ":"))
    print("qr codes: %d files, %d left without one" % (made, len(lib["files"]) - made))
    for f in lib["files"][:3]:
        print(" ", f["name"], "->", f.get("qr"), f.get("qrTarget", "")[:90])


if __name__ == "__main__":
    main()
