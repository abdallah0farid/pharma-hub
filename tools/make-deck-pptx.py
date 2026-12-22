#!/usr/bin/env python3
"""Build a derived PowerPoint copy from a site deck (images + notes).

The original lecture file is never touched. This writes derived/<slug>.pptx:
a title slide that says it is a copy, then one slide per lecture slide with the
slide image and that slide's text in the notes.

  python3 tools/make-deck-pptx.py --slug eng-lecture-3 --source-name "lecture 3.pptx"
"""
import argparse, json, os
from pptx import Presentation
from pptx.util import Emu, Pt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", required=True)
    ap.add_argument("--source-name", required=True)
    a = ap.parse_args()

    deck = json.load(open(os.path.join(ROOT, "data", "decks", a.slug + ".json"), encoding="utf-8"))
    slides = deck["slides"]
    prs = Presentation()
    prs.slide_width = Emu(7772400)
    prs.slide_height = Emu(10058400)
    blank = prs.slide_layouts[6]

    s = prs.slides.add_slide(blank)
    tb = s.shapes.add_textbox(Emu(457200), Emu(1600000), Emu(6858000), Emu(5000000)).text_frame
    tb.word_wrap = True
    lines = ["PHARMA HUB", deck.get("title", a.slug), deck.get("subject", "English"),
             "PowerPoint copy of the original lecture file.", "Original: " + a.source_name,
             "The original is unchanged and stays the source of truth.", "Created by Abdallah Farid"]
    for i, line in enumerate(lines):
        p = tb.paragraphs[0] if i == 0 else tb.add_paragraph()
        p.text = line
        for r in p.runs:
            r.font.size = Pt(18 if i == 0 else 14)
            r.font.bold = i in (0, 1)

    for n, sl in enumerate(slides, 1):
        s = prs.slides.add_slide(blank)
        img = os.path.join(ROOT, sl["image"].lstrip("/"))
        pic = s.shapes.add_picture(img, 0, 0, width=prs.slide_width)
        if pic.height > prs.slide_height:
            pic.height = prs.slide_height
            pic.width = int(pic.height * 7772400 / 10058400 * 1.0)
            pic.left = int((prs.slide_width - pic.width) / 2)
            pic.top = 0
        notes = s.notes_slide.notes_text_frame
        notes.text = "%s — page %d of %d" % (deck.get("title", a.slug), n, len(slides))
        for line in (sl.get("text") or "").split("\n"):
            if line.strip():
                notes.add_paragraph().text = line.strip()

    out = os.path.join(ROOT, "derived", a.slug + ".pptx")
    prs.save(out)
    print(a.slug, "->", out, len(slides) + 1, "slides", os.path.getsize(out), "bytes")


if __name__ == "__main__":
    main()
