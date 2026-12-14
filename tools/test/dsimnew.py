"""(14 Dec, Claude) New armaments and rope, run twice per seed in fresh browsers: hashes must match.
python3 dsimnew.py [path/to/index.html]  (default /home/claude/work/grimspire.html)"""
import asyncio, sys
from playwright.async_api import async_playwright
HTML = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/work/grimspire.html"
SCRIPT = """(seed)=>{const G=window.__G,S=G.S;G.newGame('hot',seed,G.mkCfg('hot',[0,1]));const out=[];const F=(h,p,acts)=>G.simStep([h,p,0,0,acts||[]]);
  const waitAim=()=>{let k=0;while(S.phase!=='aim'&&S.phase!=='over'&&k<4000){F(0,0);k++}return k};
  for(const tm of[0,1])Object.assign(S.ammo[tm],{bell:3,hook:3,cherub:3,grapnel:5,rope:5});
  const plan=['bell','grapnel','cherub','grapnel','grapnel','bell','grapnel','cherub','grapnel','grapnel'];
  for(let turn=0;turn<plan.length;turn++){waitAim();if(S.phase==='over')break;const w=plan[turn],t=S.active;F(0,0,[['w',w]]);
    for(let i=0;i<20;i++)F(i%2?4:0,0);
    if(w==='bell'){for(let i=0;i<35;i++)F(1<<4,i?0:1<<4);F(0,0)}
    else if(w==='hook')F(1<<4,1<<4);
    else if(w==='cherub'){F(1<<4,1<<4);for(let i=0;i<300;i++)F(i<120?2|4:i<200?1:8,0)}
    else if(w==='grapnel'){for(let i=0;i<10;i++)F(4,0);for(let i=0;i<40;i++)F(1<<4,i?0:1<<4);F(0,0);for(let i=0;i<200;i++)F(0,0)}
    else if(w==='rope'){for(let i=0;i<30;i++)F(4,0);F(1<<4,1<<4);for(let i=0;i<200;i++)F(i%60<30?1:2|(i>100?4:0),0);F(1<<4,1<<4);for(let i=0;i<10;i++)F(0,0);F(1<<4,1<<4);for(let i=0;i<80;i++)F(2,0)}
    for(let i=0;i<500;i++)F(0,0);
    out.push([turn,w,S.phase,G.stateHash(),G.troopers.map(t=>t.hp).join(',')]);
    let k=0;while(S.phase!=='aim'&&S.phase!=='over'&&k<4000){F(0,0);k++}}
  out.push(['end',G.stateHash()]);return out}"""
async def run(seed):
    async with async_playwright() as p:
        b=await p.chromium.launch();ctx=await b.new_context();errs=[]
        await ctx.add_init_script("window.requestAnimationFrame=()=>0")
        pg=await ctx.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("file://"+HTML);await pg.wait_for_timeout(800)
        r=await pg.evaluate(SCRIPT,seed);await b.close();return r,errs
async def main():
    for seed in [1234,5,77]:
        a,ea=await run(seed);b,eb=await run(seed)
        print(seed,'IDENTICAL' if a==b else 'DIFFERENT',ea[:2],eb[:2])
        for row in a:print('  ',row)
asyncio.run(main())
