#!/usr/bin/env python3
"""What does each original file actually carry as audio?

A .pptx is a zip: audio lives under ppt/media/, each slide's rels file says which
media it uses, and the slide timing says whether it plays on its own.
"""
import json
import os
import re
import zipfile

PPTX_DIR = '/tmp/drive/pptx'
PDF_DIR = '/tmp/drive/pdf'

FILES = [
    ('1ArBoTM8REcFXKIRsC1ier6Yxz4KTdvw-', 'Lecture_3-Alkene.pdf', 'pdf'),
    ('1nbCd75YNlfoG1X3irIoxHZEfxDlb5bzJ', 'Lecture 4-alkyne NINU.pdf', 'pdf'),
    ('1aY9PDF26kkKUL3CcZqH2_wiwuoNz6ut1', 'ORGANIC CHEMISTRY 1.pdf', 'pdf'),
    ('1ukwdmrcC8XMXwpmZSNPHvm-VX7LCeSwh', 'Stereo part.pdf', 'pdf'),
    ('1u5UpWi4LCIFZd6PEtpovRXaSVk2OF527', 'recorded lecture 2.pptx', 'pptx'),
    ('1uuR8DMZpUJJgRbsgvcwn2_vp2fyZydaP', 'recorded lecture 3.pptx', 'pptx'),
    ('12Sd6ob7eBTNumx5FbxJbZ71SOF8_ceKJ', 'recorded lecture 4.pptx', 'pptx'),
    ('15R7jFNwnZNH6wDJpUE8WQl13gE-1zOBT', 'recorded lecture 5.pptx', 'pptx'),
    ('1ovYwQwZzH_AzaUBGI-CJfdNYnB5El1zE', 'recorded lecture 6.pptx', 'pptx'),
    ('1jL4UwVIMe3xTypV7NyYAY_a57VTxH6Ep', 'Lecture 7.pptx', 'pptx'),
]

AUDIO_EXT = ('.m4a', '.mp3', '.wav', '.wma', '.aac', '.ogg', '.mp4', '.avi', '.wmv')


def pptx_audio(path):
    z = zipfile.ZipFile(path)
    media = [n for n in z.namelist() if n.startswith('ppt/media/')]
    audio = [n for n in media if n.lower().endswith(AUDIO_EXT)]
    slides = sorted([n for n in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml', n)],
                    key=lambda n: int(re.findall(r'\d+', n)[0]))
    per_slide = {}
    autoplay = 0
    for s in slides:
        num = int(re.findall(r'\d+', s)[0])
        rels = f'ppt/slides/_rels/slide{num}.xml.rels'
        targets = []
        if rels in z.namelist():
            r = z.read(rels).decode('utf-8', 'ignore')
            for m in re.finditer(r'Target="\.\./media/([^"]+)"', r):
                if m.group(1).lower().endswith(AUDIO_EXT):
                    targets.append(m.group(1))
        if targets:
            per_slide[num] = targets
        xml = z.read(s).decode('utf-8', 'ignore')
        if '<p:audio' in xml or 'audioFile' in xml:
            if 'autoPlay="1"' in xml or 'automatically' in xml.lower():
                autoplay += 1
    formats = {}
    sizes = {}
    for a in audio:
        ext = os.path.splitext(a)[1].lower()
        formats[ext] = formats.get(ext, 0) + 1
        sizes[a] = z.getinfo(a).file_size
    return {
        'slides': len(slides),
        'media_files': len(media),
        'audio_files': len(audio),
        'formats': formats,
        'slides_with_audio': len(per_slide),
        'autoplay_marked': autoplay,
        'total_audio_bytes': sum(sizes.values()),
        'per_slide': per_slide,
    }


def pdf_audio(path):
    import subprocess
    out = subprocess.run(['pdfdetach', '-list', path], capture_output=True, text=True)
    text = (out.stdout or '') + (out.stderr or '')
    embedded = [l for l in text.splitlines() if re.search(r'\.(mp3|m4a|wav|wma|aac|ogg)\b', l, re.I)]
    return {'embedded_audio_attachments': len(embedded), 'detail': text.strip()[:200]}


def main():
    report = []
    for fid, name, kind in FILES:
        if kind == 'pptx':
            path = os.path.join(PPTX_DIR, f'{fid}.pptx')
        else:
            path = os.path.join(PDF_DIR, f'{fid}.pdf')
        if not os.path.exists(path):
            report.append({'file': name, 'id': fid, 'error': 'source not on disk'})
            continue
        if kind == 'pptx':
            info = pptx_audio(path)
        else:
            info = pdf_audio(path)
        info.update({'file': name, 'id': fid, 'kind': kind, 'bytes': os.path.getsize(path)})
        report.append(info)
    print(json.dumps(report, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
