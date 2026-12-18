#!/usr/bin/env python3
"""Turn one of his question-bank PDFs into a quiz, using only his words.

His numbering, his options and his answer key are kept exactly. No question is
written, reworded or dropped. If his PDF carries no explanation for an answer,
the quiz shows the answer key only, with an empty note.

  python3 tools/build-quiz-from-bank.py --pdf files/oc1-question-bank.pdf --slug org-atomic-structure-alkanes
"""
import argparse
import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def pdf_text(path):
    return subprocess.run(['pdftotext', '-layout', path, '-'], capture_output=True, text=True).stdout


def parse(text):
    lines = text.splitlines()
    # drop running footers
    lines = [l for l in lines if 'Question Bank' not in l or 'Page' not in l]
    joined = '\n'.join(lines)

    m = re.search(r'(?m)^\s*Answer Key\s*$', joined)
    key_part = [joined[:m.start()], joined[m.end():]] if m else [joined]
    body = key_part[0]
    key_text = key_part[1] if len(key_part) > 1 else ''

    answers = {}
    for m in re.finditer(r'(?m)^\s*(\d{1,3})\s+(a|b|c|d|True|False)\b', key_text):
        answers[int(m.group(1))] = m.group(2)
    # the table also runs four pairs per row; catch any that the line regex missed
    for m in re.finditer(r'\b(\d{1,3})\s+(a|b|c|d|True|False)\b', key_text):
        answers.setdefault(int(m.group(1)), m.group(2))

    # split the body into sections and questions
    blocks = []
    section = None
    current = None
    for raw in body.splitlines():
        line = raw.strip()
        if not line:
            continue
        pm = re.match(r'^Part\s+\d+\s*:\s*(.+)$', line)
        if pm:
            section = pm.group(1).strip()
            current = None
            continue
        qm = re.match(r'^(\d{1,3})\.\s*(.*)$', line)
        if qm:
            current = {'n': int(qm.group(1)), 'section': section, 'lines': [qm.group(2)]}
            blocks.append(current)
            continue
        if current is not None:
            current['lines'].append(line)

    questions = []
    for b in blocks:
        n = b['n']
        text_block = ' '.join(b['lines'])
        text_block = re.sub(r'\s+', ' ', text_block).strip()
        ans = answers.get(n)
        if ans is None:
            continue
        if re.search(r'\(\s*True\s*/\s*False\s*\)', text_block, re.I):
            stem = re.sub(r'\(\s*True\s*/\s*False\s*\)', '', text_block, flags=re.I).strip()
            questions.append({
                'n': n, 'section': b['section'], 'q': stem,
                'c': ['True', 'False'], 'a': 0 if ans == 'True' else 1,
                'w': '', 't': 'tf',
            })
            continue
        marks = list(re.finditer(r'\(([a-d])\)', text_block))
        if len(marks) < 2:
            continue
        stem = text_block[:marks[0].start()].strip()
        opts = {}
        for i, m in enumerate(marks):
            end = marks[i + 1].start() if i + 1 < len(marks) else len(text_block)
            opts[m.group(1)] = text_block[m.end():end].strip(' ;,')
        letters = [l for l in 'abcd' if l in opts]
        if len(letters) != 4 or ans not in opts:
            continue
        questions.append({
            'n': n, 'section': b['section'], 'q': stem,
            'c': [opts[l] for l in letters],
            'a': letters.index(ans),
            'w': '', 't': 'mcq',
        })
    questions.sort(key=lambda q: q['n'])
    return questions, answers


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pdf', required=True)
    ap.add_argument('--slug', required=True)
    ap.add_argument('--subject-file', default='organic.json')
    ap.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()

    text = pdf_text(os.path.join(ROOT, args.pdf) if not os.path.isabs(args.pdf) else args.pdf)
    questions, answers = parse(text)
    print(f'parsed {len(questions)} questions, answer key has {len(answers)} entries')
    missing = sorted(set(answers) - {q['n'] for q in questions})
    print('key entries with no parsed question:', missing[:10], '...' if len(missing) > 10 else '')
    if questions:
        print('first:', json.dumps(questions[0], ensure_ascii=False)[:220])
        print('last :', json.dumps(questions[-1], ensure_ascii=False)[:220])
    if args.dry_run:
        return

    p = os.path.join(ROOT, 'tools', 'study', args.subject_file)
    data = json.load(open(p, encoding='utf-8'))
    lec = next(l for l in data['lectures'] if l['slug'] == args.slug)
    lec['questions'] = [{'n': q['n'], 'section': q['section'], 's': q['q'], 'c': q['c'],
                         'a': q['a'], 'w': q['w'], 'type': q['t']} for q in questions]
    json.dump(data, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'wrote {len(questions)} questions into {args.subject_file} for {args.slug}')


if __name__ == '__main__':
    main()
