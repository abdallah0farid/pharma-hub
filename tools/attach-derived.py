#!/usr/bin/env python3
"""Attach derived copies to their originals inside data/library.json.

Use this after adding entries to data/derived.json when you do not want to re-crawl
the whole Drive folder. It only adds a "derived" list to the matching file records;
it never changes a name, a link or a byte of the original.

  python3 tools/attach-derived.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")

library = json.load(open(os.path.join(DATA, "library.json"), encoding="utf-8"))
derived = json.load(open(os.path.join(DATA, "derived.json"), encoding="utf-8"))

attached = 0
for f in library["files"]:
    items = derived.get(f["id"])
    if items:
        f["derived"] = items
        attached += len(items)

json.dump(library, open(os.path.join(DATA, "library.json"), "w", encoding="utf-8"),
          ensure_ascii=False, separators=(",", ":"))
print(f"attached {attached} derived items to {len(derived)} originals")
