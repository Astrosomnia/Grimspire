"""30 Dec 2026: Jarred's balance list, one check each. python3 tools/test/dec30.py"""
import json, re
from pathlib import Path
from gs import G
bad = 0
def say(ok, what, got=''):
    global bad; bad += not ok; print('PASS' if ok else 'FAIL', what, '' if ok else json.dumps(got)[:600])
P = (Path(__file__).parent / 'panes.py').read_text()
START = re.search(r'^START = "(.*?)"#', P, re.M).group(1); HELP = re.search(r'HELP = r"""(.*?)"""', P, re.S).group(1)
with G(w=1280, h=720) as g:
    js = lambda c: json.loads(g.ev(f"JSON.stringify((()=>{{L2();{c}}})())"))
    g.frames(2); g.ev(START); g.ev(HELP)
    g.ev("window.F=(x0,x1,y)=>{for(let X=Math.max(0,x0)|0;X<Math.min(W,x1);X++)for(let Y=0;Y<H;Y++)solid[Y*W+X]=Y<y?0:1};window.KEEP=solid.slice();window.L2=()=>{T.f=troopers.filter(o=>o.team===GT.foe&&!o.warden).slice(0,2);while(T.f.length<2){gtMakeFoe('peon',true);const o=GT.pend.pop();Object.assign(o,{gin:1,x:W-60,y:surf(W-60)});troopers.push(o);T.f.push(o)}T.f.forEach(o=>{o.alive=true;o.gk='peon'})};window.turn=(t)=>{S.phase='resolve';S.fired=true;S.team=GT.me;S.active=t;S.turnN+=2;S.feat=null;S.rose[GT.me]=[]};window.did=k=>(S.feat&&S.feat.g&&S.feat.g[k])||0;window.dead=(o,t)=>{Object.assign(o,{alive:true,kc:0,hp:100,blood:0,upT:0,hbT:-99});}")
    # ---- whose kill it is
    r = js("T.stage('butcher',90,60);const t=S.active,[f,q]=T.f,O=[];turn(t);dead(f);f.hp=0;statKill(f,true);O.push(S.rose[GT.me].length);turn(t);dead(f);hurt(f,10);f.hp=0;statKill(f,true);O.push(S.rose[GT.me].length>0);turn(t);dead(f);hurt(f,10);S.turnN+=2;S.feat=null;S.rose[GT.me]=[];f.hp=0;statKill(f,true);O.push(S.rose[GT.me].length>0);turn(t);dead(f);hurt(f,10);S.turnN+=4;S.feat=null;S.rose[GT.me]=[];f.hp=0;statKill(f,true);O.push(S.rose[GT.me].length);dead(f);dead(q);return O")
    say(r == [0, True, True, 0], 'a kill is yours this turn and your next one. One you never touched, or touched two turns ago, pays nothing', r)
    r = js("const t=S.active,[f]=T.f,O=[];for(const gap of [1,3,5,7]){turn(t);dead(f);f.blood=1<<GT.me;f.bloodT=S.turnN-gap;hurt(f,10);f.hp=0;statKill(f);O.push(did('paid'))}dead(f);return O")
    say(r == [1, 1, 1, 0], 'Paid back: your next three turns', r)
    r = js("const t=S.active,m=troopers.find(o=>o.team===GT.me&&o!==t),[f]=T.f;dead(f);S.phase='event';S.active=null;S.ev={k:'rush',cur:{p:f}};m.kc=0;hurt(m,5);const h=m.hp;m.hp=0;statKill(m);const b=!!f.blood;m.hp=h;m.kc=0;S.ev=null;S.active=t;return [b,f.bloodT===S.turnN]")
    say(r == [True, True], 'somebody killed in the rush can be paid back too', r)
    r = js("const o=relRec();o.drowned=5;relSave(o);const t=S.active,[f]=T.f;GT.test=false;turn(t);dead(f);runDrown(f);const a=relRec().drowned;dead(f);hurt(f,10);runDrown(f);const b=relRec().drowned;GT.test=true;dead(f);return [a,b]")
    say(r == [5, 6], 'the Hollow only count the ones you put in the water', r)
    # ---- Feats
    r = js("const t=S.active,[f,q]=T.f;turn(t);dead(f);dead(q);hurt(f,5);hurt(q,5);f.hp=0;statKill(f);q.hp=0;statKill(q);const a=S.rose[GT.me].filter(c=>c===1).length;dead(f);dead(q);const y=f.y,x=f.x;f.x=t.x+60;f.y=t.y-210;turn(t);roseMark();hurt(f,5);f.hp=0;statKill(f);const u=did('high');dead(f);f.y=t.y-40;turn(t);roseMark();hurt(f,5);f.hp=0;statKill(f);const v=did('high');f.y=y;f.x=x;dead(f);return [a,u,v,PANES.steeplejack.feat]")
    say(r == [1, 1, 0, 'high'], 'Two at once pays one. Uphill: well above you, and it is the Steeplejack\'s', r)
    r = js("const t=S.active,[f]=T.f,O=[];const n=barrels.length;for(const d of [14,200]){turn(t);dead(f);t.x+=0;const b={x:f.x+d,y:f.y,vy:0,fuse:-1,alive:true};const tx=t.x;t.x=f.x-400;blowBarrel(b);t.x=tx;O.push(did('censer'))}turn(t);dead(f);S.gasq=[];const fx0=f.x,fy0=f.y;crates.length=0;crates.push({x:f.x+20,y:f.y,vy:0,type:'heavy',landed:true});const tx=t.x;t.x=f.x-400;explode(f.x+44,f.y-6,30,1);O.push(crates.length);S.slow=null;O.push(S.gasq.length===1&&!!S.gasq[0].wr);for(let i=0;i<40&&S.gasq.length;i++){f.x=fx0;f.y=fy0;f.air=false;updWard(1/60)}O.push(did('censer'));t.x=tx;solid.set(KEEP);dead(f);fires.length=0;return O")
    say(r == [1, 0, 0, True, 1], 'Chain reaction: a brazier or a Wrath crate that catches one of them', r)
    r = js("const o=troopers.find(t=>t.team===GT.foe&&!T.f.includes(t))||T.f[1],t=S.active,O=[];const s=[o.tess,o.mos0,o.mos];for(const mine of [1,0]){turn(t);dead(o);o.tess=true;o.mos0=['cobalt'];o.mos=['cobalt'];if(mine)hurt(o,3);o.hp=0;statKill(o);O.push(S.rose[GT.me].filter(c=>c===2).length)}[o.tess,o.mos0,o.mos]=s;dead(o);return O")
    say(r == [1, 0], 'a Tessera you kill pays one of its colour. One you did not, nothing', r)
    # ---- Relics
    r = js("GT.test=false;const o=relRec();o.relics=[];o.tot={};relSave(o);GT.tally={};GT.newRel=[];for(let i=0;i<49;i++)deed('grapnel');const a=relOpen('hook');GT.tally={};deed('grapnel');const b=relOpen('hook');deed('dmg',9999);const c=relOpen('tally');deed('dmg',1);const d=relOpen('tally');for(let i=0;i<9;i++)deed('drown');const e=relOpen('bell');GT.tally={};for(let i=0;i<9;i++)deed('drown');const f=relOpen('bell');deed('drown');const h=relOpen('bell');GT.test=true;RUNX.found.length=0;return [a,b,c,d,e,f,h]")
    say(r == [False, True, False, True, False, False, True], 'deeds: some count over every run, some in one', r)
    r = js("const o=relRec();o.relics=['coin'];relSave(o);GT.newRel=[];const a=[relOpen('charter'),!!RELICS.coin];const was=GT.me;GT.me=3;GT.relics=[];const L=new Set();for(let i=0;i<300;i++){const q=relOffer([]);if(q)L.add(q.relic)}GT.me=was;return a.concat([L.has('lantern'),Object.keys(RELICS).every(k=>relIcon(k).width>0)])")
    say(r == [True, False, False, True], 'the Coin went into the Charter, the Halo Guard are never offered the Lantern, and every Relic has its picture', r)
    r = js("const t=S.active,[f]=T.f;GT.relics=['tally'];GT.notch=0;turn(t);dead(f);f.hp=1000;hurt(f,150);const a=S.rose[GT.me].filter(c=>c===8).length;hurt(f,60);const b=S.rose[GT.me].filter(c=>c===8).length;GT.relics=[];dead(f);return [a,b,GT.notch]")
    say(r[:2] == [0, 1], 'Tally Stick: a pane every 200 damage', r)
    r = js("const t=S.active,[f]=T.f,O=[];GT.relics=['first'];for(const d of [10,30]){GT.fl.first=0;turn(t);dead(f);f.gk='acolyte';hurt(f,d);O.push(100-f.hp,GT.fl.first)}GT.relics=[];dead(f);return O")
    say(r == [10, 0, 60, 1], 'First Blood waits for a real hit', r)
    r = js("T.stage('butcher',90,60);GT.relics=['vane'];S.wind=.6;S.vane=0;const a=vaneCan();vaneGo();const b=S.wind;vaneGo();const c=S.wind;S.vane=0;S.fired=true;const d=vaneCan();S.fired=false;GT.relics=[];return [a,b,c,d]")
    say(r == [True, -.6, -.6, False], 'Weathercock: turns the wind once, before you fire', r)
    r = js("T.stage('butcher',90,60);const t=S.active,[f]=T.f;const PP=t.pane;t.pane=null;GT.relics=['hourglass'];S.ammo[GT.me].grapnel=0;roseTally().k=1;S.phase='resolve';S.fired=true;const a=hgGo(),o=[a,S.phase,S.timer,S.ammo[GT.me].grapnel,hasAmmo(WP.mortar),hasAmmo(WP.grapnel),hgGo()];S.hg=0;GT.relics=[];t.pane=PP;return o")
    say(r == [True, 'aim', 8, 1, False, True, False], 'Cracked Hourglass: eight seconds with your tools and a Grapnel, once', r)
    r = js("const t=S.active,[f]=T.f;GT.relics=['censer'];turn(t);dead(f);f.gtBurn=0;fires.length=0;runBlast(f.x,f.y);const p=fires.every(q=>q.py&&q.pt===1);burnTrooper(f,3,6,1);GT.relics=[];fires.length=0;const b=f.gtBurn;f.gtBurn=0;return [p,b]")
    say(r == [True, 1], 'Censer Chain: Burning for a round', r)
    # ---- Traits, Oaths, Doctrines, Mods
    r = js("const m=GT.me;const t=S.active,O=[];TRAITW;const is=facIs;GT.fl.given=0;const o=troopers.find(o=>o.team===GT.me&&o!==t);o.hp=70;const y=o.y,x=o.x;const old=troopers.map(q=>q.team);for(const q of troopers)q.team=q.team===m?2:9;GT.me=2;GT.foe=9;o.y=sump+20;O.push(runSave(o),o.hp,o.y<sump);o.y=sump+20;O.push(runSave(o));troopers.forEach((q,i)=>q.team=old[i]);GT.me=m;GT.foe=(m+2)%4;o.x=x;o.y=y;o.air=o.wet=false;return O")
    say(r == [True, 70, True, False], 'the Hollow: the first of yours to go under is given back, once a floor', r)
    r = js("const f0=GT.foe;GT.oath='ruin';const s=GT.solid0,O=[];for(const k of [.05,.09,.13]){GT.solid0=gtSolidN()/(1-k);O.push([gtOathExtra(),gtRuinTwo()])}GT.solid0=s;GT.oath=null;return O")
    say(r == [[0, False], [1, False], [1, True]], 'Ruin: a choice at 8%, a second reward at 12%', r)
    r = js("GT.oath='judgement';GT.judgeN=0;const [f]=T.f;crates.length=0;GT.judged={t:f,w:'mortar'};f.gtBy={w:'mortar',turn:S.turnN};gtOathOn('death',{t:f});const o=[GT.judgeN,crates.length];GT.oath=null;return o")
    say(r == [1, 0], 'Judgement: paid when the floor is cleared, not in a crate you may never reach', r)
    r = js("T.stage('butcher',90,120);const t=S.active,[f]=T.f,m=troopers.find(o=>o.team===GT.me&&o!==t);S.phase='resolve';S.fired=true;m.x=f.x-90;m.y=f.y;m.hp=60;t.x=f.x+16;t.y=f.y;const h=t.hp;dead(f);projs.length=0;GT_DOCS.martyr.on.death({t:m});const p=projs[0];for(let i=0;i<200&&projs.length;i++)updProjs(1/60);const o=[!!p,f.hp<100,t.hp===h];solid.set(KEEP);return o")
    say(r == [True, True, True], 'Martyrdom: hops to the nearest of them, and never hurts yours', r)
    r = js("T.stage('butcher',90,220);const t=S.active,[f]=T.f;S.phase='resolve';dead(f);f.x=t.x+150;f.y=surf(f.x);const O=[];for(const k of [0,160]){solid.set(KEEP);dead(f);f.x=t.x+150;f.y=surf(f.x);f.air=f.knocked=false;f.vx=f.vy=0;const p={w:WP.frag,x:t.x+50,y:surf(t.x+50)-30,vx:20,vy:60,owner:t,age:1,fuse:2.4,rest:false,shot:1,gtHop:k};projs.length=0;projs.push(p);const tr=[];for(let i=0;i<220&&projs.length;i++){updProjs(1/60);if(i%8===0)tr.push([p.x-t.x|0,p.y-t.y|0])}O.push(f.hp<100||[tr,f.y-t.y|0,f.x-t.x])}solid.set(KEEP);dead(f);return O")
    say(r[0] is not True and r[1] is True, 'Seeker Charge: after a bounce it hops to whoever is near', r)
    r = js("GT.mods.mortar=[{id:'plumb',tier:0}];const v=GT_MODS.mortar.plumb.v;GT.mods.mortar=[];return [v[0]<v[3],PANES.unresting.dear===undefined,glzCost('unresting')]")
    say(r == [True, True, 10], 'Plumb grows by rarity, and the Unrelenting is the usual price', r)
    # ---- the eight-pane Rose
    r = js("GT.oath='glass';S.rose[GT.me]=[];S.phase='aim';S.team=GT.me;V2R.view=GT.me;roseLight(GT.me,20,7,300,200);const o=[S.rose[GT.me].length,roseFull(GT.me),roseK(),Math.max(...roseMap(64,8).cls)-10];GT.oath=null;S.rose[GT.me]=[];roseLight(GT.me,20,7,300,200);o.push(S.rose[GT.me].length,roseK(),Math.max(...roseMap(64).cls)-10);V2R.shards=[];S.rose[GT.me]=[];return o")
    say(r == [8, True, 8, 7, 16, 12, 11], 'Oath of the Glass: eight panes and nothing behind them. Everyone else twelve and four', r)
    r = js("const C=FEATLIST().map(k=>FEATS[k].p<0?'sin':RC[FEATS[k].c]),o=[];for(const c of C)if(o[o.length-1]!==c)o.push(c);return [new Set(o).size===o.length,o[o.length-1],FEATLIST().length===Object.keys(FEATHOW).length]")
    say(r == [True, 'sin', True], 'what lights the glass is grouped by colour', r)
    # ---- rises, then waits
    r = js("T.stage('butcher',90,60);S.team=GT.me;const [f]=T.f;const O=[];for(const n of [S.turnN,S.turnN-2]){for(const o of troopers)if(o.team===GT.foe)o.gtNew=n;const ev=[];S.phase='event';gtEvents(ev);O.push(ev.includes('rush'))}for(const o of troopers)o.gtNew=0;S.ev=null;S.phase='aim';return O")
    say(r == [False, True], 'whoever has just risen waits a turn before they rush', r)
    # ---- the altar
    g.ev("(()=>{GT.test=false;GT.roster=troopers.filter(t=>t.team===GT.me).map((t,i)=>({name:t.name,hp:i?60:150}));GT.relics=[];GT.oath=null;GT.mods={mortar:[],frag:[],rail:[]};const o=relRec();o.met=1;relSave(o);window.R0=Math.random;Math.random=()=>.99;$('#gtPick').hidden=true;roomOpen('altar',()=>{})})()")
    r = js("const c=()=>[...document.querySelectorAll('.rcards .rcard')],hp=()=>GT.roster[0].hp,O=[c()[0].textContent.match(/(\\d+) health/)[1]];c()[0].click();O.push(hp(),c()[1].textContent.match(/(\\d+) health/)[1]);c()[1].click();O.push(hp(),[...document.querySelectorAll('.rcard.new')].length);document.querySelectorAll('.gsqb')[0].click();O.push(document.querySelectorAll('.rcard.up').length,document.querySelectorAll('.rcard.new').length);return O")
    say(r == ['35', 115, '45', 70, 1, 2, 0], 'Blood Altar: 35, 45, 55, and a turned card stays turned', r)
    r = js("GT.mods={mortar:[{id:'heavy',tier:3},{id:'wide',tier:3}],frag:[{id:'packed',tier:3},{id:'widec',tier:3}],rail:[{id:'hot',tier:3},{id:'extra',tier:3}]};GT.relics=['first','tithe','lantern'];let k=0;Math.random=()=>(k++?R0():.5);const o=roomAltarCard(0);Math.random=R0;return [o.tag,!!o.swap]")
    say(r == ['Forge', True], 'sockets full: the altar offers a swap instead of nothing', r)
    say(not g.err, 'no errors', g.err)
print('all good' if not bad else f'{bad} BAD')
