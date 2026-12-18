#!/usr/bin/env python3
"""Build a deck record for the site: one image per slide plus the text of that slide.

The images are copies rendered from the original PDF; the original file is never
touched. Audio stays empty until a clip for that slide exists, and the page shows
"not generated yet" until then.

Run:
  python3 tools/make-deck.py --pdf FILE --slug org-x --title "..." --subject "..." \
      --subject-slug organic-chemistry-1 --file-id ID --file-name "ORIGINAL.pdf"
"""
import argparse
import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def page_texts(pdf_path):
    raw = subprocess.run(["pdftotext", "-q", pdf_path, "-"], capture_output=True, text=True).stdout
    out = []
    for chunk in raw.split("\f"):
        lines = [" ".join(line.split()) for line in chunk.splitlines()]
        lines = [line for line in lines if line]
        lines = [line for line in lines if not line.startswith("10/12/2025")]
        out.append(" ".join(lines).strip())
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--subject", required=True)
    ap.add_argument("--subject-slug", required=True)
    ap.add_argument("--file-id", required=True)
    ap.add_argument("--file-name", required=True)
    args = ap.parse_args()

    img_dir = os.path.join(ROOT, "derived", args.slug)
    os.makedirs(img_dir, exist_ok=True)
    for old in os.listdir(img_dir):
        if re.fullmatch(r"slide-\d+\.jpg", old):
            os.remove(os.path.join(img_dir, old))
    subprocess.run(
        ["pdftoppm", "-jpeg", "-r", "130", "-jpegopt", "quality=82", args.pdf, os.path.join(img_dir, "slide")],
        check=True,
    )
    # pdftoppm does not zero-pad when a file has fewer than ten pages, so rename
    # every page to slide-NN.jpg and keep the deck pointing at one fixed shape.
    raw = sorted((f for f in os.listdir(img_dir) if f.endswith(".jpg")),
                 key=lambda f: int(re.findall(r"\d+", f)[0]))
    images = []
    for i, name in enumerate(raw, 1):
        target = f"slide-{i:02d}.jpg"
        if name != target:
            os.replace(os.path.join(img_dir, name), os.path.join(img_dir, target))
        images.append(target)
    texts = page_texts(args.pdf)

    slides = []
    for i, name in enumerate(images):
        n = i + 1
        slides.append({
            "n": n,
            "image": f"/derived/{args.slug}/slide-{n:02d}.jpg",
            "audio": "",
            "text": texts[i] if i < len(texts) else "",
        })

    deck = {
        "slug": args.slug,
        "title": args.title,
        "subject": args.subject,
        "subjectSlug": args.subject_slug,
        "original": {
            "name": args.file_name,
            "id": args.file_id,
            "view": f"https://drive.google.com/file/d/{args.file_id}/view",
            "download": f"https://drive.google.com/uc?export=download&id={args.file_id}",
        },
        "deckUrl": f"/derived/{args.slug}.pptx",
        "mindmapUrl": f"/mindmap.html?f={args.slug}",
        "narration": {
            "lang": "ar",
            "note": "Arabic explanation with the scientific terms kept in English, the way he studies.",
            "voiceStatus": "pending",
            "scripts": f"tools/narration/{args.slug}/",
        },
        "slides": slides,
    }
    out = os.path.join(ROOT, "data", "decks", f"{args.slug}.json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    json.dump(deck, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"deck {out}: {len(slides)} slides, {sum(1 for s in slides if s['text'])} with text")


if __name__ == "__main__":
    main()
