#!/usr/bin/env python3
"""Write data/admin-index.json: what exists on disk, for the control centre.

The admin page cannot list a directory from the browser, so this file records
the quiz, card and mind-map files that actually exist, with their counts. It is
built from the files themselves, never from a hand-kept list.
"""
import json, os, glob, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return json.load(f)

out = {
    'generatedAt': datetime.datetime.now().astimezone().isoformat(timespec='seconds'),
    'quizzes': [], 'cards': [], 'decks': [], 'mindmaps': []
}
for f in sorted(glob.glob(os.path.join(ROOT, 'data/quizzes/*.json'))):
    d = rd('data/quizzes/' + os.path.basename(f))
    out['quizzes'].append({'slug': d.get('slug'), 'questions': len(d.get('questions') or [])})
for f in sorted(glob.glob(os.path.join(ROOT, 'data/flashcards/*.json'))):
    d = rd('data/flashcards/' + os.path.basename(f))
    out['cards'].append({'slug': d.get('slug'), 'cards': len(d.get('cards') or [])})
for f in sorted(glob.glob(os.path.join(ROOT, 'data/decks/*.json'))):
    d = rd('data/decks/' + os.path.basename(f))
    out['decks'].append({'slug': d.get('slug'), 'slides': len(d.get('slides') or [])})
for f in sorted(glob.glob(os.path.join(ROOT, 'data/mindmaps/*.json'))):
    d = rd('data/mindmaps/' + os.path.basename(f))
    out['mindmaps'].append({'slug': os.path.basename(f)[:-5], 'branches': len(d.get('branches') or [])})

with open(os.path.join(ROOT, 'data/admin-index.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print('quizzes', len(out['quizzes']), 'cards', len(out['cards']), 'decks', len(out['decks']), 'mindmaps', len(out['mindmaps']))
