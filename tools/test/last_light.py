"""Run the branch against two real browser pages on the game's mock transport.
python tools/test/last_light.py    # CHROMIUM can point at a system Chromium.
Set CROSS_RASTER=1 to also compare CPU and accelerated Chromium collision grids.
The regression fixtures never touch a production lobby or alter the shipped page.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SOURCE = (ROOT/'index.html').read_text().replace(
    'window.__G={get W()', 'window.__G={solid,netCreate,netJoin,netTick,act,LH,LP,localFrame,wireCast,updHud,get W()'
).replace("seats:[f],seed:(RR()*2147483647)|0", "seats:[f],seed:23")
URL = 'http://127.0.0.1:8111/index.html?mock=1&trials=1'
ERRORS = []


def client(ctx, reverse=False):
    p = ctx.new_page()
    p.on('pageerror', lambda e: ERRORS.append(str(e)))
    # Equivalent to finishing all of the image callbacks in reverse order.
    src = SOURCE if not reverse else SOURCE.replace(
        'for(const [key,value] of entries)labArt.set', 'for(const [key,value] of entries.reverse())labArt.set')
    p.route('**/*', lambda r: r.fulfill(body=src, content_type='text/html') if r.request.url == URL else r.abort())
    p.add_init_script("""window.requestAnimationFrame=()=>0;
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(k,...a){return k.includes('webgl')?null:get.call(this,k,...a)}""")
    p.goto(URL, wait_until='domcontentloaded', timeout=90000)
    p.wait_for_function('window.GRIMSPIRE_ART_READY', polling=100, timeout=90000)
    p.evaluate('window.g=__G;window.s=g.S;window.net=g.NET;window.f=(h=0,p=0,a=[])=>g.simStep([h,p,0,0,a])')
    return p


def replay(a, b):
    a.evaluate('g.netCreate()')
    code = a.evaluate('net.code')
    assert code
    b.evaluate('(code)=>g.netJoin(code)', code)
    for p in (a, b):
        p.wait_for_function('net.started && net.role', polling=100, timeout=90000)
    assert a.evaluate('g.stateHash()') == b.evaluate('g.stateHash()')
    for i, w in enumerate(['drone','rope','mortar','frag']):
        if a.evaluate('net.role') == 'watch':
            a,b=b,a
        assert a.evaluate('net.role') == 'act'
        state = a.evaluate("""w=>{
          const tick=(n=1)=>{for(let i=0;i<n&&net.role==='act';i++)g.netTick()};
          const press=(k,n)=>{g.LP.add(k);g.LH.add(k);tick(n);g.LH.delete(k);tick()};
          tick();g.act('w',w);tick();const got=s.weapon[s.team];
          if(w==='drone'){press('fire',1);tick(16);press('jump',1);tick(25);press('jump',1);tick(18);press('fire',1)}
          else if(w==='rope'){press('fire',1);press('up',75);if(s.active.rope)press('jump',1);tick(120);
            g.act('w','mortar');tick();press('fire',30)}
          else press('fire',38);
          tick(5000);return [got,net.role,net.k,g.stateHash()]
        }""",w)
        assert state[:3]==[w,'watch',i+1],state
        b.wait_for_function('net.final!=null && net.snapK>=net.k',polling=50,timeout=30000)
        entry=b.evaluate("""()=>{const k=net.k;for(let i=0;i<6000&&net.k===k;i++)g.netTick();return net.log.at(-1)}""")
        print('Replay', w, entry,flush=True)
        assert entry and entry[1]==entry[2]==state[-1], (state,entry)


def controls(p):
    p.evaluate("""()=>{g.newGame('hot',23,g.mkCfg('hot',[0,1]));window.original=s.active;
        window.tick=()=>g.simStep(g.localFrame());tick();g.updHud()}""")
    p.keyboard.press('Tab')
    p.keyboard.press('x')
    p.evaluate('tick()')
    assert p.evaluate('s.ars && s.active===original')
    p.keyboard.press('Escape')
    p.evaluate('tick()')
    p.keyboard.press('Escape')
    p.keyboard.press('x')
    p.keyboard.press('Escape')
    p.evaluate('tick()')
    assert p.evaluate('!s.ars && !s.paused && s.active===original')
    p.keyboard.press('v')
    assert p.evaluate("document.querySelector('#survey').getAttribute('aria-pressed')==='true'")
    p.keyboard.press('v')
    p.keyboard.down('x')
    p.keyboard.down('x')
    p.keyboard.up('x')
    p.evaluate('tick()')
    assert p.evaluate('s.active===g.troopers[1]')
    p.keyboard.press('x')
    p.evaluate('tick()')
    # An actual bridge on the Drowned map has only two solid pixels of
    # decorative trim. A three-pixel probe used to detach on the firing tick.
    result=p.evaluate("""()=>{
      g.selectWeapon('rope');const t=s.active;
      // Fixed approach to this cornice, independent of where a squad spawns.
      Object.assign(t,{x:1019.82,y:339,face:-1,aim:-.91});
      if(!g.isSolid(991,263)||!g.isSolid(991,264)||g.isSolid(991,265))throw Error('bridge changed');
      const h=g.wireCast(t);f(16,16);
      for(let i=0;i<12;i++)f();
      const held=!!t.rope;
      for(let i=0;i<90;i++)f(4);
      return [h?.lip?.x,h?.lip?.y,held,t.x,t.y,t.air,!!t.rope,s.ammo[s.team].rope]
    }""")
    print('Bridge after 12 ticks at rest, then Up',result,flush=True)
    assert result==[984,262,True,984,262,False,False,4],result


def trials(p):
    p.evaluate("document.querySelector('#tryWire').click();tick();tick()")
    p.keyboard.press('Space')
    p.evaluate('tick()')
    p.keyboard.down('ArrowUp')
    p.evaluate('for(let i=0;i<95;i++)tick()')
    p.keyboard.up('ArrowUp')
    result=p.evaluate('[s.active.x,s.active.y,s.active.air,!!s.active.rope]')
    print('Climb via controls',result,flush=True)
    assert result==[984,262,False,False]
    p.evaluate("document.querySelector('#tryVesper').click();tick();tick()")
    p.keyboard.press('Space')
    p.evaluate('for(let i=0;i<35;i++)tick()')
    assert p.evaluate('s.drone.wall===1')
    p.evaluate('for(let i=0;i<44;i++)tick()')
    assert p.evaluate('!s.drone.wall && s.drone.x>370 && s.drone.y<635')


def climbing(p):
    p.evaluate("""()=>{g.newGame('hot',23,g.mkCfg('hot',[0,1]));g.setSump(850);
      window.t=s.active;g.troopers.forEach(q=>{if(q!==t&&q.x<750)q.x+=700})}""")
    wire=p.evaluate("""()=>{
      const out=[];
      for(const [dir,d,h,block] of [[1,50,175,0],[-1,40,182,0],[1,1,146,0],[1,50,280,0],[1,60,144,1],[1,36,130,2]]){
        for(let x=330;x<670;x++)for(let y=130;y<=510;y++)
          g.testSet(x,y,y>480||((x-500)*dir>=d&&y>=481-h)||(block===1&&y===466-h)||(block===2&&y===390&&x>494&&x<503+d));
        Object.assign(t,{x:500,y:480,air:false,face:dir,aim:-.55,vx:0,vy:0,rope:null,wire:null,knocked:false,skid:false});
        s.ammo[s.team].rope=5;s.timer=60;s.weapon[s.team]='rope';s.phase='aim';
        const marked=!!g.wireCast(t)?.lip;f(16,16);const caught=!!t.rope?.lip;
        for(let i=0;i<134;i++)f(4);
        const onRoof=!t.air&&!t.rope&&Math.abs(t.y-(480-h))<1&&(t.x-500)*dir>d;
        out.push([marked,caught,onRoof,s.ammo[s.team].rope])
      }return out}""")
    print('Lip, caught, stood, ammo',wire,flush=True)
    assert wire==[[True,True,True,4]]*3+[[False,False,False,4]]*3
    drone=p.evaluate("""()=>{
      const out=[];
      for(const dir of [1,-1]){
        for(let x=220;x<=780;x++)for(let y=100;y<=560;y++)
          g.testSet(x,y,y>500||((x-500)*dir>=55&&y>345&&(x-500)*dir<=210));
        Object.assign(t,{x:500,y:500,air:false,face:dir,aim:-.55,vx:0,vy:0,rope:null,wire:null,knocked:false,skid:false});
        s.ammo[s.team].drone=1;s.timer=60;s.weapon[s.team]='drone';s.phase='aim';s.drone=null;s.fired=s.locked=false;
        const run=n=>{while(n-->0)f()};
        f(16,16);run(60);const wall=s.drone.wall;run(90);
        const top=Math.abs(s.drone.y-345)<2&&(s.drone.x-500)*dir>55;
        f(32,32);run(26);f(32,32);const echo=s.drone.echo===0&&s.drone.vy<-250;
        run(16);f(32,32);const spent=s.drone.vy>-200;f(16,16);
        out.push([wall,top,echo,spent,!s.drone&&['resolve','retreat'].includes(s.phase)&&s.ammo[s.team].drone===0])
      }return out}""")
    print('Wall, roof, echo, spent, resolved',drone,flush=True)
    assert drone==[[d,True,True,True,True] for d in (1,-1)]


def raster(playwright):
    # Inspect every mask cell, including the six of seven skipped by stateHash.
    reference=None
    for flags in (['--disable-accelerated-2d-canvas'],
                  ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']):
        browser=playwright.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=flags)
        p=client(browser.new_context())
        runs=[]
        for seed in (23,5,20,49,17,64,22):
            runs.append(p.evaluate("""seed=>{
              g.newGame('hot',seed,g.mkCfg('hot',[0,1]));
              let hash=0;for(const v of g.solid)hash=(Math.imul(hash,31)+v)|0;
              return [seed,s.layout,hash,g.stateHash()]
            }""",seed))
        browser.close()
        print('Raster', flags[0],runs,flush=True)
        if reference is not None:
            assert reference==runs
        reference=runs


if __name__=='__main__':
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        context=browser.new_context()
        a=client(context)
        b=client(context,True)
        replay(a,b)
        fixture=client(context)
        controls(fixture)
        trials(fixture)
        climbing(fixture)
        browser.close()
        if os.getenv('CROSS_RASTER'):
            raster(playwright)
        assert not ERRORS,ERRORS
