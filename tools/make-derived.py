#!/usr/bin/env python3
"""Build the derived copies of one lecture: a PowerPoint version and a mind map.

The original file is never touched. Everything here reads a downloaded copy of the
original PDF and writes NEW files under derived/ that point back at it.

  python3 tools/make-derived.py --pdf /tmp/lecture.pdf --slug lecture-3-alkene \
      --title "Lecture 3 — Alkenes" --subject "Organic chemistry 1" \
      --source-name "Lecture_3-Alkene.pdf" --mindmap data/mindmaps/lecture-3-alkene.json

PowerPoint: one slide per PDF page, rendered at 130 dpi, with that page's text in the
slide notes, plus a title slide that says it is a copy.
Mind map: an SVG tree drawn from a JSON spec (root label, branches, leaves) whose
content is taken from the lecture itself.

Requires: pdftoppm, python-pptx.
"""
import argparse
import json
import os
import subprocess
import tempfile
import textwrap

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "derived")

INK = "080D1B"
CYAN = "00E5FF"
PURPLE = "A855F7"
GREEN = "00FFA3"
BLUE = "387BFF"
MUTED = "8B97BA"
PALE = "EAF0FF"


def page_texts(pdf_path):
    raw = subprocess.run(["pdftotext", "-q", pdf_path, "-"], capture_output=True, text=True).stdout
    out = []
    for chunk in raw.split("\f"):
        lines = [" ".join(line.split()) for line in chunk.splitlines()]
        lines = [line for line in lines if line]
        # drop the running header/footer the slides carry on every page
        lines = [line for line in lines if not line.startswith("10/12/2025")]
        out.append("\n".join(lines).strip())
    return out


def build_pptx(pdf_path, out_path, title, subject, source_name):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["pdftoppm", "-jpeg", "-r", "130", "-jpegopt", "quality=82", pdf_path, os.path.join(tmp, "page")],
            check=True,
        )
        images = sorted(f for f in os.listdir(tmp) if f.endswith(".jpg"))
        texts = page_texts(pdf_path)

        prs = Presentation()
        prs.slide_width = Inches(8.5)
        prs.slide_height = Inches(11)
        blank = prs.slide_layouts[6]

        # title slide: centred cover that says this is a copy
        slide = prs.slides.add_slide(blank)
        bg = slide.shapes.add_shape(1, 0, 0, prs.slide_width, prs.slide_height)
        bg.fill.solid()
        bg.fill.fore_color.rgb = RGBColor.from_string(INK)
        bg.line.fill.background()

        def centered(top, height, lines):
            box = slide.shapes.add_textbox(Inches(0.6), Inches(top), Inches(7.3), Inches(height))
            tf = box.text_frame
            tf.word_wrap = True
            for i, (text, size, color, bold) in enumerate(lines):
                para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
                para.text = text
                para.alignment = 2  # centre
                para.font.size = Pt(size)
                para.font.bold = bold
                para.font.color.rgb = RGBColor.from_string(color)
            return box

        centered(1.1, 0.5, [("PHARMA HUB", 13, CYAN, True)])
        centered(3.5, 1.4, [(title, 40, PALE, True)])
        centered(4.9, 0.5, [(subject, 18, CYAN, False)])
        centered(6.2, 1.4, [
            ("PowerPoint copy of the original lecture file.", 14, PURPLE, False),
            (f"Original: {source_name}", 12, MUTED, False),
            ("The original is unchanged and stays the source of truth.", 12, MUTED, False),
        ])
        centered(9.6, 0.4, [("Created by Abdallah Farid", 12, MUTED, False)])

        for i, name in enumerate(images):
            slide = prs.slides.add_slide(blank)
            slide.shapes.add_picture(os.path.join(tmp, name), 0, 0, prs.slide_width, prs.slide_height)
            notes = slide.notes_slide.notes_text_frame
            notes.text = f"{title} — page {i + 1} of {len(images)}\n\n" + (texts[i] if i < len(texts) else "")

        prs.save(out_path)
    return len(images)


def wrap(text, width):
    return textwrap.wrap(text, width=width, break_long_words=False) or [""]


def build_mindmap(spec_path, out_path):
    spec = json.load(open(spec_path, encoding="utf-8"))
    branches = spec["branches"]
    accents = [CYAN, PURPLE, GREEN, BLUE, "FF6BD6", CYAN, GREEN, PURPLE]

    width = 1680
    gap = 34
    top = 110
    branch_x, branch_w = 600, 330
    leaf_x = branch_x + branch_w + 56
    leaf_wrap = 46
    leaf_line_h = 22

    # Lay the branches out by their real height so no two blocks overlap.
    blocks = []
    for branch in branches:
        label_lines = wrap(branch["label"], 26)
        label_h = 34 + len(label_lines) * 24
        wrapped = [wrap(leaf, leaf_wrap) for leaf in branch["leaves"]]
        leaves_h = sum(len(lines) * leaf_line_h + 10 for lines in wrapped)
        blocks.append({
            "branch": branch,
            "label_lines": label_lines,
            "label_h": label_h,
            "wrapped": wrapped,
            "height": max(label_h, leaves_h),
        })

    total = sum(b["height"] for b in blocks) + gap * (len(blocks) - 1)
    height = int(top * 2 + total)
    y_cursor = top
    mid_y = height / 2

    svg = []
    # width/height at 100% with a viewBox: the map scales to whatever screen opens
    # it, so nothing is cut off and a phone never has to scroll sideways.
    svg.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="100%" preserveAspectRatio="xMidYMid meet" style="display:block;background:#{INK}" font-family="Sora, Inter, Segoe UI, sans-serif">')
    svg.append("<defs>")
    svg.append('<linearGradient id="rootGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0E1B33"/><stop offset="100%" stop-color="#10122A"/></linearGradient>')
    svg.append('<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#00E5FF" stop-opacity="0.22"/><stop offset="100%" stop-color="#00E5FF" stop-opacity="0"/></radialGradient>')
    svg.append("</defs>")
    svg.append(f'<rect width="{width}" height="{height}" fill="#{INK}"/>')
    svg.append(f'<ellipse cx="{width/2}" cy="{mid_y}" rx="880" ry="{max(620, height/2 - 40)}" fill="url(#glow)"/>')

    root_x, root_w = 80, 380
    root_y, root_h = mid_y - 96, 192
    svg.append(f'<rect x="{root_x}" y="{root_y}" width="{root_w}" height="{root_h}" rx="26" fill="url(#rootGrad)" stroke="#00E5FF" stroke-width="2"/>')
    svg.append(f'<text x="{root_x+28}" y="{root_y+58}" fill="#{CYAN}" font-size="15" letter-spacing="3">LECTURE</text>')
    title_lines = wrap(spec["title"], 18)[:3]
    for i, line in enumerate(title_lines):
        svg.append(f'<text x="{root_x+28}" y="{root_y+100+i*34}" fill="#{PALE}" font-size="30" font-weight="700">{line}</text>')
    svg.append(f'<text x="{root_x+28}" y="{root_y+100+len(title_lines)*34+14}" fill="#{MUTED}" font-size="15">{spec["subject"]}</text>')

    for idx, block in enumerate(blocks):
        color = accents[idx % len(accents)]
        branch = block["branch"]
        y = y_cursor + block["height"] / 2
        c1x, c1y = root_x + root_w + 60, mid_y
        c2x, c2y = branch_x - 60, y
        svg.append(
            f'<path d="M {root_x+root_w} {mid_y} C {c1x} {c1y}, {c2x} {c2y}, {branch_x} {y}" '
            f'fill="none" stroke="#{color}" stroke-width="2.2" opacity="0.55"/>'
        )
        bh = block["label_h"]
        svg.append(f'<rect x="{branch_x}" y="{y - bh/2}" width="{branch_w}" height="{bh}" rx="14" fill="#{color}" fill-opacity="0.12" stroke="#{color}" stroke-opacity="0.65" stroke-width="1.6"/>')
        for i, line in enumerate(block["label_lines"]):
            svg.append(f'<text x="{branch_x+18}" y="{y - bh/2 + 28 + i*24}" fill="#{color}" font-size="19" font-weight="600">{line}</text>')

        leaves_h = sum(len(lines) * leaf_line_h + 10 for lines in block["wrapped"])
        leaf_y = y - leaves_h / 2 + 18
        svg.append(f'<path d="M {branch_x+branch_w} {y} L {leaf_x-18} {y}" stroke="#{color}" stroke-width="1.4" opacity="0.35"/>')
        for lines in block["wrapped"]:
            for k, line in enumerate(lines):
                svg.append(f'<text x="{leaf_x}" y="{leaf_y + k*leaf_line_h}" fill="#{PALE}" font-size="16" opacity="0.92">{line.replace("&", "&amp;")}</text>')
            leaf_y += len(lines) * leaf_line_h + 10

        y_cursor += block["height"] + gap

    svg.append(f'<text x="{root_x}" y="{height-34}" fill="#{MUTED}" font-size="15">PHARMA HUB · created by Abdallah Farid · drawn from {spec["source"]} (the original is unchanged)</text>')
    svg.append("</svg>")
    open(out_path, "w", encoding="utf-8").write("\n".join(svg))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", required=True)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--subject", required=True)
    ap.add_argument("--source-name", required=True)
    ap.add_argument("--mindmap")
    args = ap.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)
    pptx_path = os.path.join(OUT_DIR, f"{args.slug}.pptx")
    pages = build_pptx(args.pdf, pptx_path, args.title, args.subject, args.source_name)
    print("pptx:", pptx_path, pages, "pages,", round(os.path.getsize(pptx_path) / 1e6, 2), "MB")

    if args.mindmap:
        svg_path = os.path.join(OUT_DIR, f"{args.slug}-mindmap.svg")
        build_mindmap(args.mindmap, svg_path)
        print("mindmap:", svg_path, round(os.path.getsize(svg_path) / 1e3, 1), "KB")


if __name__ == "__main__":
    main()
