"""The Guillotine mod on the Mortar: it drops where you press, the fall adds what the card says, an Amen at the top still counts,
the Hood gives it without a socket and doubles it, and a shell nobody presses for is an ordinary Mortar shell.
Run: python3 tools/test/guillotine.py"""
import json
from gs import G
RUN="""(o=>{Object.assign(GT_DEV,{tpl:'bridge',seed:41000});gtStartTest('',2);let i=0;while(S.phase!=='aim'&&i++<6000)simStep([0,0,0,0,[]]);
  GT.mods.mortar=o.tier==null?[]:[{id:'guillo',tier:o.tier}];GT.relics=o.hood?['hood']:[];
  const t=S.active,F=1<<KBIT.indexOf('fire'),v=troopers.find(q=>q.team===GT.foe&&q.gk==='peon'&&q.alive);v.hp=v.gtMax=900;for(const q of troopers)if(q.team===GT.foe&&q!==v)q.x=v.x+(q.x<v.x?-400:400);
  S.weapon[S.team]='mortar';S.wind=0;t.aim=-1;S.charge=.7;const n0=projs.length;launch();const p=projs[n0];p.x=v.x-(o.dx??60);p.y=v.y-o.up;p.vx=o.vx??150;p.vy=o.vy??-120;p.age=.2;
  let n=0,top=0,mult=0,at=null,was=S.rose[GT.me].length;const pre=gtShellPre;gtShellPre=q=>{const r=pre(q);if(q===p){mult=r?r.d:1;at=[Math.round(q.x-v.x),q.gl?1:0,q.am]}return r};
  try{while(projs.includes(p)&&n++<900){let k=0;if(o.press==='over'&&!top&&p.x>=v.x-2&&!p.gl)k=top=1;if(o.press==='top'&&!top&&p.vy>-6&&!p.gl)k=top=1;simStep([0,k?F:0,0,0,[]])}}finally{gtShellPre=pre}
  return JSON.stringify({mult:+mult.toFixed(3),dx:at&&at[0],blade:at&&at[1],am:at&&at[2],hp:900-v.hp})})"""
ok=True
def t(g,name,o,f):
    global ok
    r=json.loads(g.ev(RUN+f"({json.dumps(o)})"));good=bool(f(r));ok&=good;print('PASS' if good else 'FAIL',name,r)
with G(w=600,h=400) as g:
    g.frames(2)
    plain=dict(up=330,press=None)
    t(g,'no mod, pressed anyway: a Mortar shell',dict(up=330,press='over'),lambda r:not r['blade'] and r['mult']==1)
    t(g,'mod, never pressed: a Mortar shell',dict(tier=3,**plain),lambda r:not r['blade'] and r['mult']==1)
    t(g,'common, long drop: +25%',dict(tier=0,up=330,press='over'),lambda r:r['blade'] and abs(r['dx'])<=16 and abs(r['mult']-1.25)<.01)
    t(g,'legendary, long drop: +90%',dict(tier=3,up=330,press='over'),lambda r:r['blade'] and abs(r['mult']-1.9)<.01)
    t(g,'legendary, short drop: less',dict(tier=3,up=110,press='over',vy=-20),lambda r:r['blade'] and 1.05<r['mult']<1.6)
    t(g,'pressed at the very top: a blade and an Amen',dict(tier=0,up=330,press='top',vy=-260,vx=20,dx=16),lambda r:r['blade'] and r['am']==1)
    t(g,'the Hood alone: +50%',dict(hood=1,up=330,press='over'),lambda r:r['blade'] and abs(r['mult']-1.5)<.01)
    t(g,'the Hood on a rare: doubled',dict(hood=1,tier=1,up=330,press='over'),lambda r:r['blade'] and abs(r['mult']-1.8)<.01)
    n=g.ev("(()=>{gtStartTest('',2);GT.mods={mortar:[],frag:[],rail:[]};const o={};for(let i=0;i<4000;i++){const m=gtModOffer([],0);o[m.name]=(o[m.name]||0)+1}return JSON.stringify([o.Guillotine||0,Object.keys(o).length,ARS.filter(w=>!w.off&&w.id==='guillo').length,GT_ARMS.flat().includes('guillo')])})()")
    a=json.loads(n);good=a[0]>0 and a[2]==0 and not a[3];ok&=good;print('PASS' if good else 'FAIL','offered as a mod, gone as a weapon',a,g.err[:2])
raise SystemExit(0 if ok else 1)
