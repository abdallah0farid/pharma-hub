#!/usr/bin/env python3
"""Inventory of the audio inside the original decks.

The decks in Drive carry embedded per-slide audio under ppt/media/. Their zip
records have wrong CRC fields, which PowerPoint tolerates, so the media is
extracted with 7z and every clip is then decoded end to end to prove the bytes
are whole. Nothing is transcoded.
"""
import json
import os
import re
import shutil
import subprocess
import tempfile
import zipfile

DECKS = {
    'recorded lecture 2.pptx': '1u5UpWi4LCIFZd6PEtpovRXaSVk2OF527',
    'recorded lecture 3.pptx': '1uuR8DMZpUJJgRbsgvcwn2_vp2fyZydaP',
    'recorded lecture 4.pptx': '12Sd6ob7eBTNumx5FbxJbZ71SOF8_ceKJ',
    'recorded lecture 5.pptx': '15R7jFNwnZNH6wDJpUE8WQl13gE-1zOBT',
    'recorded lecture 6.pptx': '1ovYwQwZzH_AzaUBGI-CJfdNYnB5El1zE',
    'Lecture 7.pptx': '1jL4UwVIMe3xTypV7NyYAY_a57VTxH6Ep',
}
AUDIO_EXT = ('.m4a', '.mp3', '.wav', '.wma', '.aac', '.ogg')
PPTX_DIR = '/tmp/drive/pptx'


def probe(path):
    d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                        '-show_entries', 'stream=codec_name,channels,sample_rate',
                        '-of', 'json', path], capture_output=True, text=True)
    try:
        j = json.loads(d.stdout or '{}')
    except Exception:
        return None
    fmt = j.get('format', {})
    st = (j.get('streams') or [{}])[0]
    try:
        dur = round(float(fmt.get('duration')), 1)
    except Exception:
        dur = None
    return {'seconds': dur, 'codec': st.get('codec_name'), 'channels': st.get('channels'),
            'sample_rate': st.get('sample_rate')}


def decodes_clean(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'null', '-'],
                       capture_output=True, text=True)
    return r.returncode == 0 and not (r.stderr or '').strip()


def inspect(name, fid):
    path = os.path.join(PPTX_DIR, f'{fid}.pptx')
    z = zipfile.ZipFile(path)
    slides = sorted([n for n in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml', n)],
                    key=lambda n: int(re.findall(r'\d+', n)[0]))
    per_slide = {}
    for s in slides:
        num = int(re.findall(r'\d+', s)[0])
        rels = f'ppt/slides/_rels/slide{num}.xml.rels'
        media = []
        if rels in z.namelist():
            r = z.read(rels).decode('utf-8', 'ignore')
            for m in re.finditer(r'Target="\.\./media/([^"]+)"', r):
                if m.group(1).lower().endswith(AUDIO_EXT):
                    media.append(m.group(1))
        per_slide[num] = sorted(set(media))

    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['7z', 'x', '-y', f'-o{tmp}', path, 'ppt/media/*'],
                       capture_output=True, text=True)
        media_dir = os.path.join(tmp, 'ppt', 'media')
        clips = {}
        for num, names in per_slide.items():
            for m in names:
                p = os.path.join(media_dir, m)
                if not os.path.exists(p):
                    clips[(num, m)] = {'error': 'not extracted'}
                    continue
                info = probe(p) or {'error': 'unreadable'}
                info['clean'] = decodes_clean(p)
                info['bytes'] = os.path.getsize(p)
                clips[(num, m)] = info

    rows = []
    for num in sorted(per_slide):
        rows.append({'slide': num, 'clips': [dict(media=m, **clips[(num, m)]) for m in per_slide[num]]})
    allclips = [c for r in rows for c in r['clips']]
    secs = sum(c.get('seconds') or 0 for c in allclips)
    return {
        'file': name,
        'slides': len(slides),
        'clips': len(allclips),
        'slides_with_audio': sum(1 for r in rows if r['clips']),
        'formats': sorted({os.path.splitext(c['media'])[1].lower() for c in allclips}),
        'codecs': sorted({c.get('codec') for c in allclips if c.get('codec')}),
        'total_seconds': round(secs, 1),
        'all_decode_clean': all(c.get('clean') for c in allclips),
        'rows': rows,
    }


def main():
    out = []
    for name, fid in DECKS.items():
        out.append(inspect(name, fid))
    json.dump(out, open('/tmp/audio-inventory.json', 'w'), ensure_ascii=False, indent=1)
    for d in out:
        print(f"{d['file']:24s} slides={d['slides']:2d} clips={d['clips']:2d} "
              f"slidesWithAudio={d['slides_with_audio']:2d} fmt={','.join(d['formats'])} "
              f"codec={','.join(d['codecs'])} total={int(d['total_seconds']//60)}m"
              f"{round(d['total_seconds']%60,1)}s clean={d['all_decode_clean']}")
        for r in d['rows']:
            if not r['clips']:
                print(f"    slide {r['slide']:2d}: NO AUDIO")
            else:
                for c in r['clips']:
                    print(f"    slide {r['slide']:2d}: {c['media']:14s} {c.get('seconds')}s "
                          f"{c.get('codec')} {c.get('channels')}ch clean={c.get('clean')}")


if __name__ == '__main__':
    main()
