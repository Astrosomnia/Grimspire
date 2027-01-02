#!/usr/bin/env python3
"""The wake-up's two pictures: assets/ark/hold-back.webp and hold-front.webp, from tools/ark/hold.mjs.   python3 tools/ark/hold.py [preview.png]"""
import pathlib, re, subprocess, sys, tempfile
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
w, h = map(int, re.search(r'const WK=\{w:(\d+),h:(\d+)', (ROOT / 'src/v2/wake.js').read_text()).groups())
with tempfile.TemporaryDirectory() as T:
    subprocess.run(['node', str(HERE / 'hold.mjs'), T], check=True)
    im = {k: Image.frombytes('RGBA', (w, h), pathlib.Path(T, k + '.raw').read_bytes()) for k in ('back', 'front')}
for k, i in im.items():
    o = ROOT / f'assets/ark/hold-{k}.webp'; i.save(o, lossless=True, quality=100, method=6); print(o.name, o.stat().st_size // 1024, 'KB')
if len(sys.argv) > 1:
    p = Image.new('RGBA', (w, h), (20, 22, 30, 255)); p.alpha_composite(im['back']); p.alpha_composite(im['front']); p.convert('RGB').save(sys.argv[1])
