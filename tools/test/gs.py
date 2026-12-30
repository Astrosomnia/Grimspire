"""Harness: open the game with a closure eval hook, step the sim by hand, and shoot frames.
Usage from python: from gs import *; with G() as g: g.battle(23); g.shot('a.png')"""
import sys,os,time,threading,http.server,socketserver,functools,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=str(Path(__file__).resolve().parents[2])
sys.path.insert(0,ROOT+'/tools');import gamefiles
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def handle(self):
        try:super().handle()
        except (BrokenPipeError,ConnectionResetError):pass
    def do_GET(self):
        if self.path.split('?')[0].split('#')[0]=='/__game':
            s=gamefiles.join(Path(self.server.game).read_text(),Path(self.server.game).resolve().parent)# one whole page, whichever build it is
            assert s.count('window.__G={')==1
            s=s.replace('window.__G={','window.__ev=c=>eval(c);window.__G={')
            if self.server.phone:
                pass
            b=s.encode();self.send_response(200);self.send_header('Content-Type','text/html');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b);return
        return super().do_GET()
class T(socketserver.ThreadingMixIn,http.server.HTTPServer):daemon_threads=True
class G:
    def __init__(s,w=1366,h=768,phone=False,hash='',game=None,raf=False,dpr=1):
        s.w,s.h,s.phone,s.hash,s.game,s.raf,s.dpr=w,h,phone,hash,str(game or os.environ.get('GSGAME') or ROOT+'/index.html'),raf,dpr
    def __enter__(s):
        s.srv=T(('127.0.0.1',0),functools.partial(H,directory=ROOT));s.srv.game=s.game;s.srv.phone=s.phone
        threading.Thread(target=s.srv.serve_forever,daemon=True).start()
        s.pw=sync_playwright().start()
        s.b=s.pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        s.cx=s.b.new_context(viewport={'width':s.w,'height':s.h},is_mobile=s.phone,has_touch=s.phone,device_scale_factor=s.dpr)
        s.p=s.cx.new_page();s.err=[]
        s.p.on('pageerror',lambda e:s.err.append(str(e)))
        s.p.on('console',lambda m:s.err.append('C '+m.text) if m.type=='error' else None)
        import base64 as B
        F='/home/claude/work/fonts/'  # npm @fontsource packs; without them the page falls back to a system mono
        def ff(fam,wt,path):return "@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')}"%(fam,wt,B.b64encode(open(F+path,'rb').read()).decode())
        import glob
        cp=glob.glob(F+'fontsource-chakra*')[0].split('/')[-1];pi=glob.glob(F+'fontsource-pirata*')[0].split('/')[-1];nr=glob.glob(F+'fontsource-new*')[0].split('/')[-1]
        css=''.join(ff('Chakra Petch',w,f'{cp}/package/files/chakra-petch-latin-{w}-normal.woff2') for w in(400,600,700))+ff('Pirata One',400,f'{pi}/package/files/pirata-one-latin-400-normal.woff2')+ff('New Rocker',400,f'{nr}/package/files/new-rocker-latin-400-normal.woff2')
        s.p.route('**/*',lambda r:r.fulfill(content_type='text/css',body=css,headers={'Access-Control-Allow-Origin':'*'}) if 'fonts.googleapis' in r.request.url else r.continue_() if '127.0.0.1' in r.request.url or r.request.url[:5] in('data:','blob:') else r.abort()) if True else s.p.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url or r.request.url.startswith('data:') or r.request.url.startswith('blob:') else r.abort())
        if not s.raf: s.p.add_init_script('window.__raf=[];window.requestAnimationFrame=f=>{window.__raf.push(f);return window.__raf.length};window.__now=20000;window.__GTQUICK=1;')  # GTQUICK: the way up doesn't stop to set its glass
        s.p.goto(f'http://127.0.0.1:{s.srv.server_address[1]}/__game{s.hash}',wait_until='load')
        s.p.wait_for_function('!!window.GRIMSPIRE_ART_READY && !!window.__G',polling=100,timeout=60000)
        return s
    def __exit__(s,*a):
        s.b.close();s.pw.stop();s.srv.shutdown()
    def ev(s,c):return s.p.evaluate('c=>window.__ev(c)',c)
    def frames(s,n=1,ms=33):
        """run queued rAF callbacks n times, advancing the clock (this steps the sim too)"""
        return s.p.evaluate('''([n,ms])=>{for(let i=0;i<n;i++){const q=window.__raf;window.__raf=[];window.__now+=ms;for(const f of q)f(performance.now()*0+window.__now)}}''',[n,ms])
    def sim(s,n=60,acts=None):
        return s.ev('for(let i=0;i<%d;i++)simStep([0,0,0,0,[]])'%n)
    def shot(s,path):s.p.screenshot(path=path);return path
