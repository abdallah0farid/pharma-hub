#!/usr/bin/env python3
"""Per-slide audio detail for the original decks: which media, how long, and how it is triggered."""
import json
import os
import re
import subprocess
import tempfile
import zipfile

PPTX = {
    'recorded lecture 2.pptx': '1u5UpWi4LCIFZd6PEtpovRXaSVk2OF527',
    'recorded lecture 3.pptx': '1uuR8DMZpUJJgRbsgvcwn2_vp2fyZydaP',
    'recorded lecture 4.pptx': '12Sd6ob7eBTNumx5FbxJbZ71SOF8_ceKJ',
    'recorded lecture 5.pptx': '15R7jFNwnZNH6wDJpUE8WQl13gE-1zOBT',
    'recorded lecture 6.pptx': '1ovYwQwZzH_AzaUBGI-CJfdNYnB5El1zE',
    'Lecture 7.pptx': '1jL4UwVIMe3xTypV7NyYAY_a57VTxH6Ep',
}
AUDIO_EXT = ('.m4a', '.mp3', '.wav', '.wma', '.aac', '.ogg')


def dur(path):
    try:
        out = subprocess.run(['ffprobe', '-v', 'quiet', '-show_entries', 'format=duration',
                              '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip()
        return round(float(out), 1) if out else None
    except Exception:
        return None


def inspect(name, fid):
    path = f'/tmp/drive/pptx/{fid}.pptx'
    z = zipfile.ZipFile(path)
    slides = sorted([n for n in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml', n)],
                    key=lambda n: int(re.findall(r'\d+', n)[0]))
    rows = []
    with tempfile.TemporaryDirectory() as tmp:
        for s in slides:
            num = int(re.findall(r'\d+', s)[0])
            rels = f'ppt/slides/_rels/slide{num}.xml.rels'
            media = []
            if rels in z.namelist():
                r = z.read(rels).decode('utf-8', 'ignore')
                for m in re.finditer(r'Target="\.\./media/([^"]+)"', r):
                    if m.group(1).lower().endswith(AUDIO_EXT):
                        media.append(m.group(1))
            media = sorted(set(media))
            xml = z.read(s).decode('utf-8', 'ignore')
            trigger = 'none'
            if media:
                if re.search(r'<p:audio[^>]*>', xml) and 'cond delay="0"' in xml:
                    trigger = 'auto (delay 0)'
                elif '<p:audio' in xml or 'p14:media' in xml:
                    trigger = 'click'
            info = []
            for m in media:
                p = os.path.join(tmp, m)
                with open(p, 'wb') as fh:
                    fh.write(z.read('ppt/media/' + m))
                info.append({'media': m, 'seconds': dur(p), 'bytes': z.getinfo('ppt/media/' + m).file_size})
            rows.append({'slide': num, 'media': info, 'trigger': trigger})
    return {'file': name, 'slides': len(slides), 'rows': rows}


def main():
    out = []
    for name, fid in PPTX.items():
        out.append(inspect(name, fid))
    total = 0
    for d in out:
        clips = [(r['slide'], m) for r in d['rows'] for m in r['media']]
        secs = sum(m['seconds'] or 0 for _, m in clips)
        total += secs
        print(f"== {d['file']}: {d['slides']} slides, {len(clips)} audio clips, "
              f"{int(secs // 60)}m {round(secs % 60, 1)}s")
        for r in d['rows']:
            if r['media']:
                bits = ', '.join(f"{m['media']} {m['seconds']}s {round(m['bytes']/1e6, 2)}MB" for m in r['media'])
                print(f"   slide {r['slide']:2d} [{r['trigger']}] {bits}")
            else:
                print(f"   slide {r['slide']:2d}  (no audio)")
    print(f'TOTAL {int(total // 60)}m {round(total % 60, 1)}s')


if __name__ == '__main__':
    main()
