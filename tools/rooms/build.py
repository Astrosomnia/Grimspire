#!/usr/bin/env python3
"""Builds assets/rooms: the rooms you go into, at the Ark's pixel size.   python3 tools/rooms/build.py [room ...]   (glz does all ten of the Glazier's, glz.nap just the one)

  the rooms     tools/rooms/<room>.mjs, drawn with kit.mjs. To move a shelf or change a lamp, edit that and run this
  the people    tools/rooms/people.py, cut and posed from ChatGPT's paintings in art/rooms
  the Glazier   tools/rooms/glazier.py, from his own paintings in assets/glass/glazier, moved by poses.mjs
One sheet a room (assets/rooms/<room>.webp), fetched the first time you open its door. Where everything is on it goes into src/v2/sheets.js, which src/v2/halls.js reads"""
import sys, os, json, subprocess, tempfile, pathlib, numpy as np
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[1]; OUT = ROOT / 'assets/rooms'; OUT.mkdir(exist_ok=True); SHEET = ROOT / 'src/v2/sheets.js'; sys.path.insert(0, str(HERE)); import glazier
DRAWN = ['arms', 'altar', 'vat', 'confess', 'bell', 'lend', 'priest', 'mask', 'wax']; GLP = glazier.poses(); ALL = DRAWN + ['glz.' + k for k in GLP]
todo = [k for k in ALL if k in sys.argv[1:] or 'glz' in sys.argv[1:] and k not in DRAWN] or ALL; drawn = [k for k in todo if k in DRAWN]; T = pathlib.Path(tempfile.mkdtemp()); WHO = dict(arms=['arms'], lend=['lend'], priest=['priest', 'pew'], mask=['mask'], wax=['wax'], altar=['giant'], vat=['clone'])
who = [w for k in drawn for w in WHO.get(k, [])]
if who: print(subprocess.run([sys.executable, str(HERE / 'people.py'), str(T / 'people'), *who], check=True, capture_output=True, text=True).stdout.strip())
if drawn: subprocess.run(['node', str(HERE / 'build.mjs'), str(T / 'out'), *drawn], check=True, env={**os.environ, 'PEOPLE': str(T / 'people')})
head = '/* written by tools/rooms/build.py: where each piece of each room is on its sheet (assets/rooms). Not by hand */\nconst HALLS='; META = json.loads(SHEET.read_text()[len(head):].rstrip().rstrip(';')) if SHEET.exists() else {}
for k in todo:
    if k in DRAWN:
        L = json.load(open(T / f'out/{k}.json')); raw = np.fromfile(T / f'out/{k}.bin', np.uint8)
        for q in L: q['px'] = raw[q.pop('at'):][:q['w'] * q['h'] * 4].reshape(q['h'], q['w'], 4)
    else: L = glazier.pieces(k[4:], GLP[k[4:]])
    SW = 1024 if max(q['w'] for q in L) <= 1024 else 2048; sh = []; spot = {}
    for i, q in sorted(enumerate(L), key=lambda e: (-e[1]['h'], -e[1]['w'])):
        r = next((r for r in sh if r[2] >= q['h'] and SW - r[0] >= q['w']), None)
        if r is None: r = [0, sum(e[2] for e in sh), q['h']]; sh.append(r)
        spot[i] = (r[0], r[1]); r[0] += q['w']
    im = np.zeros((sh[-1][1] + sh[-1][2], SW, 4), np.uint8); P = {}
    for i, q in enumerate(L):
        a = q['px']; x, y = spot[i]; im[y:y + q['h'], x:x + q['w']] = a * (a[..., 3:] > 0); P[q['name']] = {'s': [x, y, q['w'], q['h'], q['x'], q['y']], **{n: q[n] for n in q if n not in ('name', 'px', 'x', 'y', 'w', 'h')}}
    Image.fromarray(im).save(OUT / f'{k}.webp', lossless=True, quality=100, method=6); META[k] = P; print(k, im.shape[1::-1], (OUT / f'{k}.webp').stat().st_size // 1024, 'KB')
SHEET.write_text(head + json.dumps({k: META[k] for k in ALL if k in META}, separators=(',', ':')) + ';\n'); print('sheets.js', SHEET.stat().st_size // 1024, 'KB; all sheets', sum(f.stat().st_size for f in OUT.glob('*.webp')) // 1024, 'KB')
