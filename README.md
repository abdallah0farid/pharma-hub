# PHARMA HUB

The pharmacy learning library for Abdallah Farid's batch. Every lecture, slide deck
and PDF from the batch's Google Drive folder, in one place, with an in-site viewer,
download buttons and search that reads inside the documents.

Live: https://pharma-hub.pages.dev

Created by **Abdallah Farid**. Tagline: *Study Smarter. Understand Deeper. Achieve More.*

## What is here

A static site. No backend, no database, no API key, no accounts, no tracking.

```
index.html            home: 3D hero, real stats, subjects, latest uploads, recent
subjects.html         all subjects of Semester 1
subject.html?s=slug   one subject: filters, file list, preview, download
search.html           search over file names and the text inside every document
status.html           every feature from the briefs and its honest status
about.html            about the platform and the creator
404.html              branded not-found page
assets/css/style.css  the design system (dark neon, glass, RTL, responsive)
assets/js/app.js      i18n, rendering, search, preview, command palette
assets/js/hero3d.js   the three.js hero (capsule, molecule ring, particles)
data/library.json     the real inventory: subjects, files, sizes, pages, dates
data/search-index.json  page/slide text for in-document search
data/status.json      the status board content
tools/build-library.py  rebuilds the two data files from the Drive folder
tools/gen-pages.py      regenerates the HTML pages from one shared shell
```

## Updating the content

When files are added to the Drive folder:

```bash
python3 tools/build-library.py        # re-reads the Drive folder
python3 tools/gen-pages.py            # only if you changed the page templates
git add -A && git commit -m "sync library" && git push
```

Cloudflare Pages builds `main` on every push, so the live site updates itself.
Files are never copied into this repo: every preview and download link points at
the original file in Drive, so names, versions and ownership stay his.

## Derived copies

The original file is never edited. A PowerPoint version or a mind map for a lecture is a
**separate** item that points back at its original: put it in `data/derived.json` as

```json
{ "<original file id>": [ { "label": "PowerPoint version", "url": "<link>", "kind": "pptx" },
                          { "label": "Mind map", "url": "<link>", "kind": "mindmap" } ] }
```

and `build-library.py` attaches it (or run `python3 tools/attach-derived.py` to attach it
without re-crawling Drive). The row on the site shows the copy as a dashed chip marked
"copy"; the open and download buttons always stay on the original.

To make the copies for one lecture:

```bash
python3 tools/make-derived.py --pdf <downloaded original.pdf> --slug lecture-3-alkene \
  --title "Alkenes" --subject "Organic chemistry 1 · Lecture 3" \
  --source-name "Lecture_3-Alkene.pdf" --mindmap data/mindmaps/lecture-3-alkene.json
```

It writes `derived/<slug>.pptx` (one slide per page, page text in the notes) and
`derived/<slug>-mindmap.svg`. The PDF it reads is a downloaded copy; the Drive original
is never written to.

## Requirements for a rebuild

`curl`, `pdfinfo`, `pdftotext` (poppler-utils), and a public ("anyone with the link")
Drive folder. No Google account, API key or OAuth consent is needed.

## What is not built yet

Student accounts, quizzes, AI study tools, community and study groups need a
database or an AI API key. Nothing on the site pretends otherwise; `status.html`
lists every feature with its real state.

## Study tools (no account, nothing paid)

Pages: `/study` (hub), `/quiz` (practice runner), `/cards` (flashcards), `/progress` (scores and mistake notebook), `/tools` (dictionary, calculators, Pomodoro).

- The question sets are written by Abdallah himself and dropped in as data files. The site ships with none: a lecture shows a Questions chip only once its set exists.
- Source of truth for the content is `tools/study/*.json` (one file per subject, plus `glossary.json`). Run `python3 tools/build-study.py` to write `data/quizzes/<slug>.json`, `data/flashcards/<slug>.json`, `data/study/index.json`, `data/study/pool.json` and `data/glossary.json`.
- Progress, scores, streaks and the mistake notebook live in this browser only (`localStorage` key `ph.study.v1`). No account, no database, no tracking. The data can be exported as a file or cleared from `/progress`.
- Current: 0 question sets (his own go in as they arrive), 316 flashcards across 25 of the 35 files, 114 dictionary terms. A set is one entry per lecture in `tools/study/`, with `questions` (multiple choice), `tf` (true/false) and `cards`; `python3 tools/build-study.py` turns it into the site data, and `/sheet?f=<slug>` prints it with the answer key at the end.
