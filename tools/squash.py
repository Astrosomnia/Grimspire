#!/usr/bin/env python3
"""Makes the pictures baked into the page as small as they go without changing a pixel (27 Dec, Jarred).

  python3 tools/squash.py          # what tools/build.py debug runs for you

- Every baked-in PNG becomes a lossless WebP, if that's smaller and decodes to exactly the same pixels.
- In the Forge's LAB_PAYLOAD, a picture used twice is stored once: the second is "=slot/frame/layer". The art runtime puts it back.
- LAB_PAYLOAD.small says which PNG each small one was ({"slot/frame/layer": first 16 of the sha256 of the PNG's data URI}). The Forge builds every
  release from its own PNGs; it looks them up there and keeps the small ones (carry() in art/lab/hosted/model.mjs on art/weapon-lab). Art that's new in a
  release arrives as PNG and is squashed the next time anybody builds.
Needs Pillow. Safe to run again: it only touches PNGs that are left."""
import re, sys, json, base64, io, hashlib, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
PNG = 'data:image/png;base64,'
LAYERS = ('body', 'emis', 'trim', 'cloth', 'guts', 'height', 'back')
_seen = {}
def small(uri):
    """the same picture as a lossless WebP data URI, or the PNG itself if that's no better"""
    if uri in _seen: return _seen[uri]
    from PIL import Image
    out = uri
    try:
        raw = base64.b64decode(uri[len(PNG):]); im = Image.open(io.BytesIO(raw)); im.load()
        if im.mode in ('1', 'L', 'LA', 'P', 'RGB', 'RGBA'):
            im = im.convert('RGBA'); best = None
            for m in (6, 4):
                b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=m, exact=True); best = b.getvalue() if best is None or b.tell() < len(best) else best
            back = Image.open(io.BytesIO(best)).convert('RGBA')
            if len(best) < len(raw) and back.size == im.size and back.tobytes() == im.tobytes(): out = 'data:image/webp;base64,' + base64.b64encode(best).decode()
    except Exception as e: print('left alone:', e, file=sys.stderr)
    _seen[uri] = out; return out
def squash_payload(page):
    a = page.index('const LAB_PAYLOAD=') + len('const LAB_PAYLOAD='); b = page.index(';\n', a); text = page[a:b]
    if PNG not in text: return page
    d = json.loads(text); at = {}; table = d.get('small') or {}
    get = lambda k: d['assets'][k.split('/')[0]]['frames'][int(k.split('/')[1])][k.split('/')[2]]
    for k in table: at[get(k)] = k
    for slot, art in d['assets'].items():
        for i, f in enumerate(art['frames']):
            for q in LAYERS:
                v = f.get(q)
                if not v or v[0] == '=': continue
                w = small(v) if v.startswith(PNG) else v; k = f'{slot}/{i}/{q}'
                if at.get(w, k) != k: f[q] = '=' + at[w]; continue
                at[w] = k; f[q] = w
                if v.startswith(PNG) and w is not v and w != v: table[k] = hashlib.sha256(v.encode()).hexdigest()[:16]
    d['small'] = table
    t = json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    return page[:a] + t + page[b:]
URI = re.compile(r'data:image/png;base64,[A-Za-z0-9+/]{40,}={0,2}(?=["\'`)\\])')
loose = lambda s: URI.sub(lambda m: small(m.group(0)), s)
V2 = re.compile(r'((?://|/\*|<!--) BEGIN V2(?:CSS|HTML)?:.*?END V2(?:CSS|HTML)?:)', re.S)
def squash(page):
    page = squash_payload(page); a = page.index('const LAB_PAYLOAD='); b = page.index('\n', a)
    part = lambda s: ''.join(x if i % 2 else loose(x) for i, x in enumerate(V2.split(s)))  # src/v2 is packed by v2.py, so it's done at the source
    return part(page[:a]) + page[a:b] + part(page[b:])
if __name__ == '__main__':
    for p in sorted((ROOT/'src/v2').glob('*.*')):
        if p.suffix in ('.js', '.css', '.html'):
            s = p.read_text(); t = loose(s)
            if t != s: p.write_text(t); print(f'{p.name}: {len(s)//1024} -> {len(t)//1024} KB. Run tools/v2.py')
    sys.path.insert(0, str(ROOT/'tools')); import gamefiles
    s = gamefiles.whole(ROOT); t = squash(s)
    if t != s: gamefiles.write(t, ROOT)
    print(f'index.html: {len(s)//1024} -> {len(t)//1024} KB')
