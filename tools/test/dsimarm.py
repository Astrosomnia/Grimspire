"""(15 Dec, Claude) Votive Charge, Grave Moth, Bell and the Cherub's held-point steering, run twice per seed
in fresh browsers: hashes must match. python3 dsimarm.py [path/to/index.html]"""
import asyncio, sys
from playwright.async_api import async_playwright
HTML = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/work/grimspire.html"
SCRIPT = """(seed)=>{const G=window.__G,S=G.S;G.newGame('hot',seed,G.mkCfg('hot',[0,1]));const out=[];const F=(h,p,acts)=>G.simStep([h,p,0,0,acts||[]]);
  const waitAim=()=>{let k=0;while(S.phase!=='aim'&&S.phase!=='over'&&k<4000){F(0,0);k++}return k};
  for(const tm of[0,1])Object.assign(S.ammo[tm],{votive:3,moth:3,cherub:3,bell:3});
  const plan=['votive','moth','votive-keep','moth','votive-det','cherub','moth','bell','votive','moth'];
  for(let turn=0;turn<plan.length;turn++){waitAim();if(S.phase==='over')break;const p=plan[turn],w=p.split('-')[0],t=S.active;F(0,0,[['w',w]]);
    for(let i=0;i<20;i++)F(i%2?4:0,0);const note=[];
    if(p==='votive'||p==='votive-keep'){for(let i=0;i<25;i++)F(4,0);for(let i=0;i<30;i++)F(1<<4,i?0:1<<4);F(0,0);for(let i=0;i<80;i++)F(t.face>0?1:2,0);
      note.push(G.votives.map(v=>[v.team,v.stuck,v.on,Math.round(v.x),Math.round(v.y)].join(':')).join('|'));
      if(p==='votive'){F(1<<4,1<<4);note.push('blown:'+G.votives.length)}}
    else if(p==='votive-det'){note.push('primed:'+G.votives.length);F(1<<4,1<<4);note.push('after:'+G.votives.length+':'+S.phase+':'+S.weapon[S.team])}
    else if(w==='moth'){F(1<<4,1<<4);let k=0;while(S.moth&&k<600){F(0,0);k++}note.push('moth frames '+k)}
    else if(w==='cherub'){F(1<<4,1<<4);const e=G.troopers.find(o=>o.alive&&o.team!==t.team);for(let i=0;i<360&&S.cherub;i++)F(0,0,i%20===0?[['c',i<200?[Math.round(e.x),Math.round(e.y-40)]:null]]:[])}
    else if(w==='bell'){for(let i=0;i<35;i++)F(1<<4,i?0:1<<4);F(0,0)}
    for(let i=0;i<500;i++)F(0,0);
    out.push([turn,p,S.phase,G.stateHash(),G.troopers.map(t=>t.hp).join(','),...note]);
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
