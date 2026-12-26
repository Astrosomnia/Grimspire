"""The page and the files beside it (tools/gamefiles.py): they add up to the same game, the tags match the files, and a file that's missing
or out of date says so instead of leaving a dead page. python3 tools/test/split.py"""
import sys,re,threading,functools,http.server;from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];sys.path.insert(0,str(ROOT/'tools'))
import gamefiles as F;from playwright.sync_api import sync_playwright
def ok(c,t):
    print('ok  ' if c else 'FAIL',t)
    if not c:sys.exit(1)
page=(ROOT/'index.html').read_bytes().decode();one=F.whole(ROOT);back,files=F.split(one)
ok(back==page and all((ROOT/p).read_bytes().decode()==t for p,t in files.items()),'whole and split again is the same to the byte')
ok(F.split(F.join((ROOT/'debug/index.html').read_bytes().decode(),ROOT),'../')[1]==files,'the test build uses the same files')
ok(not re.search(r'const LAB_PAYLOAD=|const COLD=\{',page),'no art left in the page')
class H(http.server.SimpleHTTPRequestHandler):
    bad=None
    def log_message(s,*a):pass
    def do_GET(s):
        if H.bad and H.bad[0] in s.path:
            b=H.bad[1];s.send_response(200 if b else 404);s.send_header('Content-Type','text/javascript');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b);return
        try:super().do_GET()
        except(BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_address[1]}/'
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def load(path):
        c=b.new_context();p=c.new_page();p.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url or r.request.url[:5] in('data:','blob:') else r.abort());e=[];p.on('pageerror',lambda x:e.append(str(x)));p.goto(U+path,wait_until='load',timeout=90000);return p,e
    for path in('index.html','debug/index.html'):
        p,e=load(path);p.wait_for_function('window.GRIMSPIRE_ART_READY===true',timeout=60000);ok(not e and p.locator('#gsLost').count()==0,path+' loads whole, no errors '+str(e[:2]))
    for f,t in files.items():
        for body,what in((b'','missing'),(t.replace('a','b',1).encode(),'out of date')):
            H.bad=(f,body);p,e=load('index.html');ok(p.locator('#gsLost button').is_visible(),f'{f} {what}: the player is told, with a button')
        H.bad=None;p.click('#gsLost button');p.wait_for_function('window.GRIMSPIRE_ART_READY===true',timeout=60000);ok(p.locator('#gsLost').count()==0,'and the button gets them in')
    b.close()
