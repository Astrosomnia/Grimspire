#!/usr/bin/env python3
"""Pack the Grimspire 2.0 modules (src/v2/) into index.html.

Each module owns up to three marked blocks in index.html and nothing else may be written inside them by hand:
  src/v2/<name>.js    ->  // BEGIN V2:<name> ... // END V2:<name>            (inside the game's closure)
  src/v2/<name>.css   ->  /* BEGIN V2CSS:<name> */ ... /* END V2CSS:<name> */
  src/v2/<name>.html  ->  <!-- BEGIN V2HTML:<name> --> ... <!-- END V2HTML:<name> -->
{{asset:path}} in a css or js module is replaced by that file (under src/v2/) as a data URI.

  python3 tools/v2.py            pack, then run tools/build.py debug yourself before a push
  python3 tools/v2.py --check    exit 1 if index.html is out of date with src/v2/
"""
import re, sys, base64, pathlib, mimetypes
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import gamefiles
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src' / 'v2'
KINDS = {'js': ('// BEGIN V2:%s\n', '// END V2:%s'), 'css': ('/* BEGIN V2CSS:%s */\n', '/* END V2CSS:%s */'), 'html': ('<!-- BEGIN V2HTML:%s -->\n', '<!-- END V2HTML:%s -->')}
MIME = {'.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml'}

def assets(text):
    def sub(m):
        p = SRC / m.group(1)
        return f"data:{MIME.get(p.suffix, 'application/octet-stream')};base64,{base64.b64encode(p.read_bytes()).decode()}"
    return re.sub(r'\{\{asset:([^}]+)\}\}', sub, text)

def main():
    s = old = gamefiles.whole(ROOT)
    for p in sorted(SRC.glob('*.*')):
        kind = p.suffix[1:]
        if kind not in KINDS: continue
        a, b = (x % p.stem for x in KINDS[kind])
        if s.count(a) != 1 or s.count(b) != 1: sys.exit(f'{p.name}: needs exactly one pair of markers in index.html')
        i = s.index(a) + len(a); j = s.index(b, i)
        body = assets(p.read_text()).rstrip('\n')
        s = s[:i] + (body + '\n' if body else '') + s[j:]
    if '--check' in sys.argv:
        sys.exit(0 if s == old else 'index.html is out of date: run python3 tools/v2.py')
    gamefiles.write(s, ROOT)
    print('packed', ', '.join(p.name for p in sorted(SRC.glob('*.*'))), '->', len(s), 'chars', '(changed)' if s != old else '(no change)')
main()
