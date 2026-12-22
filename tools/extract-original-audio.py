#!/usr/bin/env python3
"""Copy the audio that is inside his original PowerPoint into the site, untouched.

The decks' zip records carry wrong CRC fields (PowerPoint ignores them), so the
media is extracted with 7z and each clip is checked by decoding it end to end.
Nothing is transcoded: the bytes that leave the pptx are the bytes that ship.

  python3 tools/extract-original-audio.py            # every deck that has audio
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PPTX_DIR = '/tmp/drive/pptx'

DECKS = {
    'org-rec2-isomerism': '1u5UpWi4LCIFZd6PEtpovRXaSVk2OF527',
    'org-rec3-stereoisomerism': '1uuR8DMZpUJJgRbsgvcwn2_vp2fyZydaP',
    'org-rec4-optical-activity': '12Sd6ob7eBTNumx5FbxJbZ71SOF8_ceKJ',
    'org-rec5-reactions': '15R7jFNwnZNH6wDJpUE8WQl13gE-1zOBT',
    'org-rec6-solvent-carbocation': '1ovYwQwZzH_AzaUBGI-CJfdNYnB5El1zE',
    'org-rec7-questions': '1jL4UwVIMe3xTypV7NyYAY_a57VTxH6Ep',
    'eng-lecture-1': '1FppHF5psQJWcTO3hO3YcIQ60F0KUBo6M',
    'eng-lecture-2': '1FlXdwZ2_XtM_qeWELxW8y16YZceh2s-U',
    'eng-lecture-3': '1FmdD7nm_QDzWnduh2Fth5lEWd7IHxVJ5',
    'eng-lecture-4': '1FnWSFrZjiROtjWxZXnD9KWErsGrQnaZ4',
    'eng-lecture-5': '1FpDflL7ANNUNRDA79UfnOC4UVACDtaq-',
    'eng-lecture-6': '1FpFtxcqTkCVXKp-2Le6NmfYiMW8bXoCH',
}
AUDIO_EXT = ('.m4a', '.mp3', '.wav', '.wma', '.aac', '.ogg')


def decodes_clean(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'null', '-'],
                       capture_output=True, text=True)
    return r.returncode == 0 and not (r.stderr or '').strip()


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'quiet', '-show_entries', 'format=duration',
                          '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip()
    try:
        return round(float(out), 1)
    except Exception:
        return None


def run(slug, fid):
    src = os.path.join(PPTX_DIR, f'{fid}.pptx')
    z = zipfile.ZipFile(src)
    slides = sorted([n for n in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml', n)],
                    key=lambda n: int(re.findall(r'\d+', n)[0]))
    per_slide = {}
    for s in slides:
        num = int(re.findall(r'\d+', s)[0])
        rels = f'ppt/slides/_rels/slide{num}.xml.rels'
        names = []
        if rels in z.namelist():
            r = z.read(rels).decode('utf-8', 'ignore')
            for m in re.finditer(r'Target="\.\./media/([^"]+)"', r):
                if m.group(1).lower().endswith(AUDIO_EXT):
                    names.append(m.group(1))
        per_slide[num] = sorted(set(names))

    out_dir = os.path.join(ROOT, 'derived', slug, 'original')
    if os.path.isdir(out_dir):
        shutil.rmtree(out_dir)
    os.makedirs(out_dir, exist_ok=True)

    deck_path = os.path.join(ROOT, 'data', 'decks', f'{slug}.json')
    deck = json.load(open(deck_path, encoding='utf-8'))
    by_n = {s['n']: s for s in deck['slides']}

    written = []
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['7z', 'x', '-y', f'-o{tmp}', src, 'ppt/media/*'], capture_output=True, text=True)
        media_dir = os.path.join(tmp, 'ppt', 'media')
        for num, names in sorted(per_slide.items()):
            if not names:
                by_n.get(num, {}).pop('audioOriginal', None)
                continue
            # a slide with more than one clip: keep the first, note the rest
            name = names[0]
            src_media = os.path.join(media_dir, name)
            if not os.path.exists(src_media) or not decodes_clean(src_media):
                raise SystemExit(f'{slug} slide {num}: {name} did not decode')
            ext = os.path.splitext(name)[1].lower()
            dst_name = f'slide-{num:02d}{ext}'
            dst = os.path.join(out_dir, dst_name)
            shutil.copyfile(src_media, dst)
            secs = duration(dst)
            if num in by_n:
                by_n[num]['audioOriginal'] = f'/derived/{slug}/original/{dst_name}'
                by_n[num]['audioOriginalSeconds'] = secs
            written.append((num, dst_name, secs, os.path.getsize(dst)))

    deck.setdefault('originalAudio', {})
    deck['originalAudio'] = {
        'status': 'embedded' if written else 'none',
        'note': 'The narration recorded inside his own PowerPoint file, one clip per slide, copied byte for byte.',
        'clips': len(written),
        'seconds': round(sum(w[2] or 0 for w in written), 1),
        'folder': f'/derived/{slug}/original/',
        'source': deck['original']['name'],
    }
    json.dump(deck, open(deck_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f"{slug}: {len(written)} clips, {int(deck['originalAudio']['seconds']//60)}m "
          f"{round(deck['originalAudio']['seconds']%60,1)}s, slides without audio: "
          f"{sorted(n for n, names in per_slide.items() if not names)}")


def main():
    want = sys.argv[1:]
    for slug, fid in DECKS.items():
        if want and slug not in want:
            continue
        run(slug, fid)


if __name__ == '__main__':
    main()
