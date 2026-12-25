#!/usr/bin/env python3
"""Build the study data files (quizzes, flashcards, index, pool, glossary).

Source of truth for the questions is tools/study/*.json, written from the text of
each lecture in the batch Drive folder. Nothing here invents content: every
question carries the lecture file it came from and the page it is answered on.

Run:  python3 tools/build-study.py
"""
import json
import os
import sys
from datetime import datetime, timezone, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "tools", "study")
OUT_Q = os.path.join(ROOT, "data", "quizzes")
OUT_C = os.path.join(ROOT, "data", "flashcards")
OUT_S = os.path.join(ROOT, "data", "study")
SUBJECT_FILES = ["analytical.json", "english.json", "medicinal.json", "organic.json", "orientation.json", "terminology.json"]

NOTE = ("Abdallah's own question banks, kept exactly as he wrote them: his numbering, "
        "his options and his answer key. They are not exam questions set by the doctor.")

CAIRO = timezone(timedelta(hours=2))


def fail(msg):
    print("ERROR: " + msg)
    sys.exit(1)


def main():
    subjects = []
    pool = []
    seen_ids = set()
    total_q = 0
    total_c = 0

    for name in SUBJECT_FILES:
        path = os.path.join(SRC, name)
        if not os.path.exists(path):
            continue
        data = json.load(open(path, encoding="utf-8"))
        subj = {"slug": data["subjectSlug"], "name": data["subject"], "lectures": []}
        for lec in data["lectures"]:
            slug = lec["slug"]
            if slug in seen_ids:
                fail("duplicate lecture slug " + slug)
            seen_ids.add(slug)
            qs = lec.get("questions", [])
            cards = lec.get("cards", [])
            if not qs and not cards:
                fail(slug + " has neither questions nor cards")
            # True/False items are authored as {s, a, w, p}: a statement, whether it is
            # true, the explanation, and the page. They become two-choice questions.
            tfs = lec.get("tf", [])
            for t in tfs:
                qs.append({
                    "q": t["s"],
                    "c": ["True", "False"],
                    "a": 0 if t["a"] else 1,
                    "w": t["w"],
                    "p": t.get("p"),
                    "type": "tf",
                })
            # questions authored in the study files carry the stem as "s";
            # normalise so both shapes flow through one path
            qs = [dict(q, q=q.get("q", q.get("s"))) for q in qs]
            built = []
            for i, q in enumerate(qs, 1):
                if len(q["c"]) not in (2, 4):
                    fail("%s q%d needs 2 or 4 choices" % (slug, i))
                if not (0 <= q["a"] < len(q["c"])):
                    fail("%s q%d has a bad answer index" % (slug, i))
                if q.get("w") is None:
                    fail("%s q%d has no explanation field" % (slug, i))
                item = {
                    "id": "%s-q%d" % (slug, i),
                    "n": q.get("n", i),
                    # questions taken from his own bank keep his option order
                    "keep": bool(q.get("n")),
                    "q": q["q"],
                    "c": q["c"],
                    "a": q["a"],
                    "w": q["w"],
                    "p": q.get("p"),
                    "t": q.get("type", "mcq"),
                }
                built.append(item)
                pool.append({
                    "id": item["id"],
                    "slug": slug,
                    "title": lec["title"],
                    "subject": data["subject"],
                    "subjectSlug": data["subjectSlug"],
                    "fileId": lec["fileId"],
                    "q": item["q"],
                    "t": item["t"],
                    "c": item["c"],
                    "a": item["a"],
                    "w": item["w"],
                    "p": item["p"],
                })
            deck = {
                "slug": slug,
                "title": lec["title"],
                "subject": data["subject"],
                "subjectSlug": data["subjectSlug"],
                "file": lec["file"],
                "fileId": lec["fileId"],
                "note": NOTE,
                "questions": built,
            }
            carddeck = {
                "slug": slug,
                "title": lec["title"],
                "subject": data["subject"],
                "subjectSlug": data["subjectSlug"],
                "file": lec["file"],
                "fileId": lec["fileId"],
                "cards": [{"n": i, "f": c["f"], "b": c["b"]} for i, c in enumerate(cards, 1)],
            }
            os.makedirs(OUT_Q, exist_ok=True)
            os.makedirs(OUT_C, exist_ok=True)
            # A lecture with no question set yet gets no quiz file at all: the site
            # shows nothing for it instead of an empty set.
            if built:
                json.dump(deck, open(os.path.join(OUT_Q, slug + ".json"), "w", encoding="utf-8"),
                          ensure_ascii=False, indent=1)
            json.dump(carddeck, open(os.path.join(OUT_C, slug + ".json"), "w", encoding="utf-8"),
                      ensure_ascii=False, indent=1)
            subj["lectures"].append({
                "slug": slug,
                "title": lec["title"],
                "file": lec["file"],
                "fileId": lec["fileId"],
                "questions": len(built),
                "cards": len(carddeck["cards"]),
            })
            total_q += len(built)
            total_c += len(carddeck["cards"])
        subjects.append(subj)

    # Lectures built by their own scripts (a deck added later, say) are still part of
    # the index: without them the subject page shows no cards and no questions chip.
    known = {l["slug"] for sub in subjects for l in sub["lectures"]}
    extras = []
    for name in sorted(os.listdir(OUT_Q)):
        if not name.endswith(".json"):
            continue
        slug = name[:-5]
        if slug in known:
            continue
        deck = json.load(open(os.path.join(OUT_Q, name), encoding="utf-8"))
        cards = 0
        cp = os.path.join(OUT_C, name)
        if os.path.exists(cp):
            cards = len(json.load(open(cp, encoding="utf-8")).get("cards", []))
        extras.append({
            "slug": slug,
            "title": deck.get("title", slug),
            "file": deck.get("file", ""),
            "fileId": deck.get("fileId", ""),
            "questions": len(deck.get("questions", [])),
            "cards": cards,
            "_subject": deck.get("subjectSlug", ""),
            "_subjectName": deck.get("subject", ""),
        })
        total_q += len(deck.get("questions", []))
        total_c += cards
    for e in extras:
        sub = next((x for x in subjects if x["slug"] == e["_subject"]), None)
        if sub is None:
            sub = {"slug": e["_subject"], "name": e["_subjectName"] or e["_subject"], "lectures": []}
            subjects.append(sub)
        sub["lectures"].append({k: v for k, v in e.items() if not k.startswith("_")})
    for sub in subjects:
        sub["lectures"].sort(key=lambda l: l["slug"])

    subjects.sort(key=lambda s: s["name"])
    os.makedirs(OUT_S, exist_ok=True)
    index = {
        "generatedAt": datetime.now(CAIRO).isoformat(timespec="seconds"),
        "note": NOTE,
        "subjects": subjects,
        "totals": {
            "lectures": sum(len(s["lectures"]) for s in subjects),
            "questions": total_q,
            "cards": total_c,
        },
    }
    json.dump(index, open(os.path.join(OUT_S, "index.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    pool.sort(key=lambda x: x["id"])
    json.dump(pool, open(os.path.join(OUT_S, "pool.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=0)

    gl_path = os.path.join(SRC, "glossary.json")
    glossary = json.load(open(gl_path, encoding="utf-8")) if os.path.exists(gl_path) else []
    glossary.sort(key=lambda g: g["t"].lower())
    json.dump({"count": len(glossary), "terms": glossary},
              open(os.path.join(ROOT, "data", "glossary.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=0)

    print("subjects: %d" % len(subjects))
    for s in subjects:
        print("  %-26s %d lectures, %d questions, %d cards" % (
            s["name"], len(s["lectures"]),
            sum(l["questions"] for l in s["lectures"]),
            sum(l["cards"] for l in s["lectures"])))
    print("TOTAL %d lectures, %d questions, %d cards, %d glossary terms" % (
        index["totals"]["lectures"], total_q, total_c, len(glossary)))


if __name__ == "__main__":
    main()
