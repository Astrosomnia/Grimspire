"""The game page in two shapes (27 Dec). On main it's split: index.html is the code, and the heavy blocks are files beside it, so an update to the code
doesn't make anybody download the art again. Everything that builds or tests can still ask for one whole page.

  join(page, root)  -> one page with every block back where it belongs (what the Forge's build() and the squasher work on)
  split(page)       -> (page, {path: text}): the blocks lifted out word for word, a stub left behind, and the <script> tags written

Each file is a plain script loaded before the game's own, so `const LAB_PAYLOAD` and the rest are simply there. The tags carry the file's hash twice:
?v= so a new file is always fetched, integrity= so the wrong one never runs (old art or an old statue with new code could desync an online match).
The Forge does the same thing in art/lab/hosted/model.mjs on art/weapon-lab. The two must agree to the byte: change both."""
import base64, hashlib, pathlib, re
HEAD, TAIL = '<!-- BEGIN GAME FILES -->\n', '<!-- END GAME FILES -->\n'
BLOCKS = [('assets/game/art.js', '// BEGIN GRIMSPIRE_ART_ADAPTER\n', '// END GRIMSPIRE_ART_ADAPTER\n'),
          ('assets/game/statues.js', '// BEGIN V2:statuedata\n', '// END V2:statuedata\n'),
          ('assets/game/sprites.js', '// BEGIN GRIMSPIRE_SPRITES\n', '// END GRIMSPIRE_SPRITES\n')]
stub = lambda path: f'// LIVES IN {path}\n'
def tag(path, text, up=''):
    h = hashlib.sha256(text.encode())
    return f'<script src="{up}{path}?v={h.hexdigest()[:10]}" integrity="sha256-{base64.b64encode(h.digest()).decode()}" onerror="gsLost()"></script>\n'
def _tags(page, new):
    if page.count(HEAD) != 1 or page.count(TAIL) != 1: raise SystemExit('the GAME FILES markers are missing from the page')
    return page[:page.index(HEAD) + len(HEAD)] + new + page[page.index(TAIL):]
def join(page, root):
    if HEAD not in page: return page  # from before the split
    for path, a, b in BLOCKS:
        s = stub(path)
        if s in page:
            text = (pathlib.Path(root) / path).read_bytes().decode()
            if page.count(s) != 1 or not (text.startswith(a) and text.endswith(b)): raise SystemExit(path + " isn't the block it should be")
            page = page.replace(s, text)
    return _tags(page, '')
def split(page, up=''):
    files, tags = {}, ''
    for path, a, b in BLOCKS:
        if page.count(a) != 1 or page.count(b) != 1: raise SystemExit(f'{path}: needs exactly one pair of markers in the whole page')
        i = page.index(a); j = page.index(b, i) + len(b)
        files[path] = page[i:j]; tags += tag(path, page[i:j], up); page = page[:i] + stub(path) + page[j:]
    return _tags(page, tags), files
def write(page, root):
    """split a whole page and save it, touching only what changed"""
    page, files = split(page); root = pathlib.Path(root)
    for path, text in {'index.html': page, **files}.items():
        f = root / path; f.parent.mkdir(parents=True, exist_ok=True); new = text.encode()
        if not f.exists() or f.read_bytes() != new: f.write_bytes(new)
def whole(root): return join((pathlib.Path(root) / 'index.html').read_bytes().decode(), root)
