#!/usr/bin/env python3
"""The Gunsmith's rooms: assets/range/<id>-back.webp and -front.webp, from tools/ark/range.mjs.   python3 tools/ark/range.py [id ...] [--preview folder]"""
import pathlib, re, subprocess, sys, tempfile
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent; src = (ROOT / 'src/v2/range.js').read_text()
a = sys.argv[1:]; prev = a[a.index('--preview') + 1] if '--preview' in a else None; ids = [x for x in (a[:a.index('--preview')] if prev else a)] or re.search(r'const RGO=\[(.*?)\]', src).group(1).replace("'", '').split(',')
for id in ids:
    w, h = map(int, re.search(rf'\n  {id}:\{{.*?W:(\d+),H:(\d+)', src, re.S).groups())
    with tempfile.TemporaryDirectory() as T:
        subprocess.run(['node', str(HERE / 'range.mjs'), T, id], check=True)
        im = {k: Image.frombytes('RGBA', (w, h), pathlib.Path(T, k + '.raw').read_bytes()) for k in ('back', 'front')}
    for k, i in im.items():
        o = ROOT / f'assets/range/{id}-{k}.webp'; o.parent.mkdir(exist_ok=True); i.save(o, lossless=True, quality=100, method=6); print(o.name, o.stat().st_size // 1024, 'KB')
    if prev:
        p = Image.new('RGBA', (w, h), (20, 22, 30, 255)); p.alpha_composite(im['back']); p.alpha_composite(im['front']); p.convert('RGB').save(f'{prev}/range-{id}.png')
