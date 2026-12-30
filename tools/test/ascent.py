"""Run from the repository root with Playwright. CHROMIUM may point to a system binary.
python tools/test/ascent.py
python tools/test/ascent.py --bench path/to/index.html > turns.jsonl
"""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import gamefiles


def game(browser, source, phone=False):
    if phone:
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / 'phone.html'
            subprocess.run(['sh', 'tools/test/wrap.sh', source, path], check=True)
            src = gamefiles.join(path.read_text(), Path(source).resolve().parent)
    else:
        src = gamefiles.join(Path(source).read_text(), Path(source).resolve().parent)
    # Only the test copy exposes the private functions. Keep WebGL same-origin and block network.
    hooks = """window.testAscent={gtStartTest,GT_DEV,gtReward,gtCrate,gtModOffer,GT_MODS,
      GT_STAGES,gtStart,gtRoutes,gtRail,gtGet,gtBoss,localFrame,gtModLine,gtArsLine,gtFxOf,gtIntroOut,
      carve,gtNavBuild,gtNavFrom,updTrooper,walk,jump,bodyClear,DELUGE,SHAFT,VIGIL,vgTap,vgStart,vgSnap,vgMid,get sump(){return sump},set sump(v){sump=v},isRung,isSolid,get H(){return H},gtRoute,gtDoc,gtTake:typeof gtTake==='function'?gtTake:null,ray,detonate,
      gtGunner:typeof gtGunner==='function'?gtGunner:null,get tpl(){return NS.tpl}};"""
    assert src.count('window.__G={') == 1
    src = src.replace('window.__G={', hooks + 'window.__G={')
    pg = browser.new_page(viewport={'width': 390 if phone else 1366, 'height': 844 if phone else 768},
                          is_mobile=phone, has_touch=phone)
    errors = []
    pg.on('pageerror', lambda err: errors.append(str(err)))
    pg.add_init_script('window.requestAnimationFrame=()=>0')
    url = 'http://localhost/game'
    pg.route('**/*', lambda rt: rt.fulfill(content_type='text/html', body=src)
             if rt.request.url == url else rt.abort())
    pg.goto(url)
    pg.wait_for_function('!!window.GRIMSPIRE_ART_READY && !!window.__G', polling=100)
    pg.evaluate("""()=>{
      window.g=__G;window.s=g.S;window.a=testAscent;
      window.check=(v,msg)=>{if(!v)throw Error(msg)};
      window.el=q=>document.querySelector(q);
      window.pick=(i=0)=>{const rs=el('#gtPickL').querySelectorAll('.gtroads .road');if(rs.length){rs[Math.min(i,rs.length-1)].click();el('#gtPickL > button.go').click()}else el('#gtPickL').children[i].click()};
      window.f=(acts=[],h=0,p=0)=>g.simStep([h,p,0,0,acts]);
      window.until=cond=>{let i=0;while(!cond()){
        if(++i>5000)throw Error('timeout '+[s.phase,s.ev?.k,s.active?.name,s.turnN]);
        if(!el('#gtPick').hidden)pick();f()
      }return i};
      window.start=(floor,tpl='bridge',seed=41000,build='exec')=>{
        Object.assign(a.GT_DEV,{tpl,seed});a.gtStartTest(build,floor);window.gt=__GT();
        return until(()=>s.phase==='aim'||s.phase==='over')
      };
      window.pass=()=>{s.phase='end';return until(()=>s.phase==='over'||s.phase==='aim'&&s.team===gt.me)};
    }""")
    return pg, errors


def benchmark(pg):
    # Repeat the same opening and up to six passes. Exclude terminal transitions from wait times.
    for tpl in ['bridge', 'open', 'climb', 'room']:
        for seed in range(41000, 41003):
            for floor in range(1, 6):
                out = pg.evaluate("""([floor,tpl,seed])=>{
                  const intro=start(floor,tpl,seed),turns=[];
                  for(let i=0;i<6&&s.phase==='aim';i++){
                    const ticks=pass(),live=g.troopers.filter(t=>t.alive);
                    turns.push([ticks,live.filter(t=>t.team===gt.me).reduce((v,t)=>v+t.hp,0),
                      live.filter(t=>t.team===gt.foe).length,g.sump(),s.phase])
                  }
                  return {floor,tpl,seed,intro,turns}
                }""", [floor, tpl, seed])
                print(json.dumps(out), flush=True)


def regression(pg):
    pg.evaluate("""()=>{
      start(1,'room');check(a.tpl.kind==='room','keep');
      const positions=()=>JSON.stringify(g.troopers.map(t=>[t.name,t.x,t.y,t.hp]));
      const orig=positions();gt.docs.push('qm');gt.mods.rail=[];gt.found=5;
      el('#pRestart').click();until(()=>s.phase==='aim');
      check(positions()===orig && !gt.found && !a.gtDoc('qm') && a.gtGet('rail','pierce'),'restart');
      gt.docs.push('qm');a.gtCrate({type:'med',x:20,y:20},s.active);
      check(s.paused&&el('#gtPickL').children.length===4,'quartermaster');
      document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true}));
      check(s.paused,'crate pause');pick(3);check(s.active.hp===107&&!s.paused,'medicae');
      gt.roster=[{name:'A',hp:125},{name:'B',hp:35}];
      gt.perks.push('boots','blast');a.gtReward('rites',()=>{});
      [...el('#gtPickL').children].find(b=>b.textContent.includes('Last Unction')).click();
      check(gt.roster[0].hp===125&&gt.roster[1].hp===75,'overheal');
      for(let i=0;i<30;i++){
        a.gtReward('arms',()=>{});
        check(new Set([...el('#gtPickL').children].map(b=>b.textContent)).size===3,'unique arms')
      }
      el('#gtPick').hidden=true;
      const only=id=>a.gtModOffer(Object.entries(a.GT_MODS).flatMap(([w,mods])=>
        Object.keys(mods).map(k=>w+k)).filter(k=>k!==id));
      gt.mods.frag=[{id:'twin',tier:0}];
      const offer=only('fragtwin');check(offer.tier>=2,'no empty upgrade');offer.go();
      check(!only('fragtwin'),'fully upgraded');
      const saved=a.gtModLine(),count=gt.picks.length;
      a.gtTake(only('railfire'),()=>{});pick(3);check(saved===a.gtModLine()&&count===gt.picks.length,'declined mod');
      a.gtTake(only('railfire'),()=>{});pick(1);check(a.gtGet('rail','fire')&&count+1===gt.picks.length,'replaced mod');
      check(a.gtArsLine('las').includes('Pyre'),'shared laser mod');
      check(!a.gtFxOf('moth').length,'moth has no blast');
    }""")
    pg.evaluate("""()=>{
      start(a.GT_STAGES);const b=a.gtBoss(),actor=s.active;
      g.testClear();g.testFlat(50,900,350);
      Object.assign(actor,{x:100,y:349,face:1,aim:0});
      Object.assign(b,{x:250,y:349,face:-1,aim:0});
      const escort=g.troopers.find(t=>t.gk==='peon');
      Object.assign(escort,{x:375,y:349});
      check(a.ray(actor,145,337,1,0,350).victim===b&&!b.wdHitAt,'preview must not damage a part');
      a.gtRail(actor,145,337,1,0);
      check(b.hp<b.gtMax&&escort.hp<45,'pierce through the Warden');
      const acolyte={alive:true,gk:'acolyte'};
      gt.myTurns=2;check(a.gtGunner([b,acolyte])===acolyte,'covering fire');
      b.wdRage=true;check(a.gtGunner([b,acolyte])===b,'rage overrides escort');
      start(3,'bridge');const water=g.sump();
      for(const t of g.troopers)if(t.gk)t.alive=false;
      pass();check(gt.myTurns===2&&s.phase==='aim'&&g.sump()===water-gt.tide.step,'tide ended early');
      for(let i=2;i<=6;i++){
        for(const t of g.troopers)if(t.gk)t.alive=false;
        gt.pend=[];gt.shimmer=false;pass()
      }
      check(s.phase==='over'&&gt.lift,'survive six turns');
    }""")
    # (21 Dec) Undertow opens a vortex before the blast (drags Effigies in, then the normal blast throws them out);
    # the Frag's Implosion Charge throws them inward instead and leaves them huddled
    pg.evaluate("""()=>{
      const setup=mods=>{start(1,'bridge',41000,'');g.testClear();g.testFlat(30,950,355);
        const foe=g.troopers.find(t=>t.alive&&t.team===gt.foe),me=s.active;
        for(const t of g.troopers)if(t!==foe&&t!==me)t.alive=false;
        Object.assign(me,{x:80,y:354});Object.assign(foe,{x:400,y:354,vx:0,vy:0,hp:999});gt.mods={mortar:[],frag:[],rail:[],...mods};
        s.phase='resolve';s.fired=true;s.moved=true;s.locked=true;return [foe,me]};
      let [foe,me]=setup({mortar:[{id:'pull',tier:0}]});
      a.detonate({w:g.WP.mortar,x:450,y:352,owner:me,vx:0,vy:0,age:1});
      for(let i=0;i<22;i++)f();const mid=foe.x;check(mid>415,'Undertow drags in before the blast '+mid);
      for(let i=0;i<120;i++)f();check(foe.x<mid,'then the blast throws it out '+foe.x);
      const end=w=>{[foe,me]=setup(w);a.detonate({w:g.WP.frag,x:450,y:352,owner:me,vx:0,vy:0,age:1});for(let i=0;i<120;i++)f();return foe.x};
      const plain=end({}),imp=end({frag:[{id:'implode',tier:0}]});
      check(imp>plain+25,'Implosion Charge leaves it near the blast '+[plain,imp])
    }""")
    pg.evaluate("""()=>{
      start(1,'bridge',41000,'meteor');
      g.testClear();g.testFlat(30,950,355);
      const t=s.active;Object.assign(t,{x:385,y:354,face:1,aim:0});
      s.phase='resolve';s.fired=true;s.moved=true;s.locked=true;
      a.detonate({w:g.WP.mortar,x:360,y:353,owner:t,vx:0,vy:0,age:1});
      until(()=>s.phase!=='resolve');
      check(s.phase==='aim'&&s.second&&s.shots===1&&s.weapon[gt.me]==='rail','Blast Riding');
      f([['w','frag']]);check(s.weapon[gt.me]==='rail','no extra grenade');
      until(()=>!s.deathCam&&!t.skid&&!(t.down>0));f([],16,16);check(s.phase!=='aim'&&!s.second&&s.shots===0,'one slug only '+[s.phase,s.second,s.shots,t.air,t.down]);
      start(1,'bridge');g.testClear();g.testFlat(40,800,300);
      Object.assign(s.active,{x:300,y:299});
      const peons=g.troopers.filter(t=>t.gk==='peon');
      for(const t of g.troopers)if(t!==s.active&&!peons.includes(t))t.alive=false;
      peons.forEach((p,i)=>Object.assign(p,{x:240-i*60,y:299,stag:i===2}));
      pass();check(s.active.hp<=88&&s.active.hp>=64&&peons[1].x>180&&peons[2].x===120,'rush together, strike in turn, stagger stops one '+[s.active.hp,peons.map(p=>[p.x|0,p.y|0,p.alive])]);
      // (22 Dec) out of a pit, off a ledge, never across a chasm to the sump
      const col=(x0,x1,y)=>{for(let q=y+360;q>=y;q-=30)g.testFlat(x0,x1,q)};
      const lone=(build,at,hero)=>{start(1,'bridge');g.testClear();build();Object.assign(s.active,{x:hero[0],y:hero[1],hp:500,vx:0,vy:0,air:false});
        const ps=g.troopers.filter(t=>t.gk==='peon');for(const t of g.troopers)if(t!==s.active&&t!==ps[0])t.alive=false;gt.pend=[];
        return Object.assign(ps[0],{x:at[0],y:at[1],air:false,vx:0,vy:0})};
      let p=lone(()=>{col(40,900,355);col(40,270,300);col(340,900,300)},[300,354],[600,299]);pass();check(Math.abs(p.y-299)<2,'climbs out of a pit '+[p.x,p.y]);
      p=lone(()=>{col(340,900,400);col(40,340,300)},[300,299],[600,399]);pass();check(Math.abs(p.y-399)<2&&p.x>340,'drops off a ledge '+[p.x,p.y]);
      p=lone(()=>{col(600,900,300);col(40,340,300)},[300,299],[700,299]);pass();pass();check(p.alive&&p.x<342,'holds at a chasm '+[p.x,p.y]);
      pass();check(p.alive&&p.x>=600,'cut off for three rushes, it sinks and comes up on your side '+[p.x,p.y]);
    }""")
    # (22 Dec) Deluge: idle, the water takes all four in turn; at the top, whoever drowned comes back on 15
    pg.evaluate("""()=>{
      const go=()=>{Object.assign(a.GT_DEV,{tpl:null,seed:41000,fight:'escape'});a.gtStartTest('',2);window.gt=__GT();check(s.esc&&a.H===3840&&s.phase==='aim','Deluge starts')};
      go();const w0=a.sump;for(let i=0;i<300;i++)f();check(a.sump===w0,'the water waits for you');
      f([],2,0);let n=0;while(s.phase!=='over'&&++n<20000)f([],n%90<2?2:0);check(n<20000&&!gt.roster.length,'drowning all four ends the run '+n);
      go();f([],2,0);n=0;while(s.esc.i<1&&++n<6000)f();check(s.esc.lost.length===1,'one drowned');
      const E=s.esc;for(let y=a.tpl.top-1,x=60;x<500;x+=8)if(a.bodyClear(x,y)&&a.isSolid(x,y+1)){Object.assign(s.active,{x,y,vx:0,vy:0,air:false,wet:false});break}
      n=0;while(s.phase!=='over'&&++n<400)f();check(gt.roster.length===4&&gt.roster.filter(r=>r.hp===15).length===1,'the drowned come back '+JSON.stringify(gt.roster));
      // after a drowning: a small dip, then the water waits for you to move, then 3.5 s
      go();f([],2,0);let w1=0;n=0;while(!s.esc.drown&&++n<9000){w1=a.sump;f()}while(s.esc.drown||s.esc.to!==null)f();check(a.sump>w1&&a.sump-w1<60&&a.sump>s.active.y+20,'dips a tad '+[w1,a.sump,s.active.y]);
      const w2=a.sump;for(let i=0;i<300;i++)f();check(a.sump===w2,'waits for them');f([],2,0);for(let i=0;i<200;i++)f();check(a.sump===w2,'head start');for(let i=0;i<90;i++)f();check(a.sump<w2,'then it comes');
      // (Jarred) the same trooper as everywhere: walk and jump measured in the tower and on an ordinary map must match
      const J=32,F=16,feel=()=>{const t=s.active,x0=t.x,y0=t.y;for(let i=0;i<30;i++)f([],2);const walk=t.x-x0;for(let i=0;i<20;i++)f();const jx=t.x;let top=t.y,k=0;f([],J,J);do{f();top=Math.min(top,t.y)}while((t.air||t.crouch>0||t.recover>0)&&++k<200);return[walk,jx-t.x,y0-top,k].map(v=>v.toFixed(1)).join()};
      const flat=()=>{g.testClear&&g.testFlat(60,500,g.S.esc?3000:355);Object.assign(s.active,{x:120,y:g.S.esc?2999:354,vx:0,vy:0,air:false,face:1,clA:0})};
      go();s.esc.go=true;s.esc.hold=true;g.testFlat(60,500,3000);Object.assign(s.active,{x:120,y:2999,vx:0,vy:0,air:false,face:1,clA:0});const fa=feel();
      a.GT_DEV.fight=null;start(1,'bridge');g.testClear();flat();const fb=feel();check(fa===fb,'same walk and jump '+fa+' / '+fb);
      go();s.esc.hold=true;f([['w','frag']]);check(s.weapon[gt.me]==='frag','picks a weapon');const y1=s.active.y;f([],F,F);for(let i=0;i<20;i++)f([],F);check(s.charging&&s.active.y===y1,'fire draws the shot, it does not jump');f();check(g.projs.length===1,'thrown');f();f();check(s.phase==='aim'&&s.cd.frag>0,'you have your trooper back, frag cooling');
      const c=a.tpl.cracks.find(c=>!c.open);if(c){g.explode(c.x0+5,c.y1+4,30,0);check(c.open&&!a.isSolid((c.x0+c.x1)>>1,(c.y0+c.y1)>>1),'a blast opens a crack')}
      for(let i=0;i<60;i++)f();const n0=s.ammo[gt.me].jet;f([['w','jet']]);f([],F,F);for(let i=0;i<40;i++)f([],F);check(s.ammo[gt.me].jet===n0-1&&s.active.y<y1-40,'the pack flies '+[n0,s.ammo[gt.me].jet,s.active.y,y1]);
      a.GT_DEV.fight=null;start(1,'bridge');check(a.H===900&&!s.esc,'back to an ordinary map');
    }""")
    # (22 Dec) Vigil: dig in, spend, hold six turns; the Sentinel covers its arc and nothing behind it
    pg.evaluate("""()=>{
      const X=__GTX,to=(x,y)=>a.vgTap((x-g.cam.x)*X.scale,(y-g.cam.y)*X.scale),me=()=>g.troopers.filter(t=>t.team===gt.me&&t.alive);
      const go=()=>{Object.assign(a.GT_DEV,{tpl:'bridge',seed:41000,fight:'siege'});a.gtStartTest('',2);window.gt=__GT();g.testClear();g.testFlat(40,W1,355);let i=0;for(const t of me())Object.assign(t,{x:460+30*i++,y:354,air:false,vx:0,vy:0});for(let i=0;i<5;i++)f()};
      const W1=g.W-40;go();check(s.phase==='prep'&&s.prep.pts===7,'Vigil starts with digging in');
      s.prep.sel=0;to(400,340);check(Math.abs(me()[0].x-400)<8,'placed a trooper '+me()[0].x);
      s.prep.sel='sentry';to(620,340);s.prep.sel='mine';to(700,340);s.prep.sel='wall';to(660,340);check(s.prep.pts===1&&g.sentries.length===1,'spent '+s.prep.pts);
      s.prep.sel='sentry';to(640,340);check(g.sentries.length===1,'cannot overspend');for(let i=0;i<70;i++)f();
      a.vgStart();until(()=>s.phase==='aim'&&s.team===gt.me);check(gt.pend.length===4&&gt.myTurns===1,'first wave on its way');
      const q=g.sentries[0];gt.pend=[];gt.shimmer=false;const mk=x=>{const o={team:gt.foe,name:'T',x,y:354,vx:0,vy:0,hp:200,alive:true,face:1,aim:0,air:false,anim:0,lastPow:{},risen:true,gk:'peon',light:1.6,gtMax:200};g.troopers.push(o);return o};
      const back=mk(q.x-60);for(const t of me())t.x=300;q.f=1;q.a=0;q.turn=-1;const h0=back.hp;for(let i=0;i<120;i++)f();check(back.hp===h0,'nothing behind it');q.f=-1;q.turn=-1;for(let i=0;i<120;i++)f();check(back.hp<h0,'covers its arc '+back.hp);
      go();a.vgStart();until(()=>s.phase==='aim');for(const t of me())t.hp=999;let n=0;while(s.phase!=='over'&&++n<9)pass();check(gt.roster.length&&gt.lift,'held '+n);
      a.GT_DEV.fight=null;
    }""")
    # On this Climb the idle squad drowns. Use the starting pack to flee up the steps.
    pg.evaluate("""()=>{
      // this is about the water: Peons can find their way up now (22 Dec), so they're taken out of it
      // (23 Dec) and so are the gunners: a lucky shell at the one survivor says nothing about the water
      const rush=o=>!!o.gk,finish=()=>{for(let i=0;i<6&&s.phase==='aim';i++){for(const o of g.troopers)if(rush(o))o.alive=false;gt.pend=gt.pend.filter(o=>!rush(o));pass()}};
      // (21 Dec) the jet route below was recorded on the map before caves were opened round Effigies; keep that map here
      a.GT_DEV.open=false;
      start(3,'climb',41000);finish();
      check(s.phase==='over'&&!gt.lift,'idle Climb should flood');
      // (30 Dec) the same jet on a few maps, not one: the ledge it was recorded on moves whenever the generator does
      const tried=[];let made=false;for(let sd=41000;sd<41012&&!made;sd++){
      start(3,'climb',sd);
      const t=s.active,x=t.x,y=t.y;
      f([['w','jet']]);f([],16,16);
      for(let i=0;i<270&&s.active===t&&s.phase==='aim';i++){
        const thrust=i<92||t.vy>140&&i<175;
        const steer=Math.abs(t.x-x)<230?1:Math.abs(t.vx)>25?(t.vx>0?1:2):0;
        f([],(thrust?16:0)|steer);
        if(!t.air&&i>5)break
      }
      if(!(t.y<y&&s.usedJet)){tried.push([sd,'no higher']);continue}finish();made=!!(gt.lift&&t.alive&&gt.myTurns===6);tried.push([sd,made,gt.myTurns])}
      check(made,'Climb evacuation '+JSON.stringify(tried));
      a.GT_DEV.open=true;
    }""")
    # A gunner used to try a Chainblade it did not have, or hop in the sump until timeout.
    pg.evaluate("""()=>{
      for(const tpl of ['bridge','open']){
        start(3,tpl,41002);
        for(let i=0;i<4&&s.phase!=='over';i++){
          const frames=pass();check(frames<2400,'stalled machine phase on '+tpl+' / '+i)
        }
      }
    }""")
    # Force objective completions to exercise the real extraction, rewards and next-floor path.
    pg.evaluate("""()=>{
      el('#gtPickL').replaceChildren();a.gtStart()}""")
    pg.wait_for_selector('#gtPickL .faccard', state='attached')
    pg.evaluate("""()=>{
      const T_=setTimeout;window.setTimeout=(q,ms,...x)=>ms===420?(q(),0):T_(q,ms,...x);/* the doors take a moment to open */const fork=()=>{const d=document.querySelector('.rdoor');if(d)d.click()};
      window.gt=__GT();pick();check(el('#gtPickL').children.length===3,'oaths '+el('#gtPickL').children.length);pick();check(!!gt.oath,'oath taken');
      window.__GTLIFTA=5;
      const ship=()=>{for(let i=0;i<600;i++){if(__GTLIFT()==='done')return true;g.render(.05);__GTROSE(.05)}return false};/* (GV 248) it waits for the last of the glass to break */
      for(let floor=1;floor<=a.GT_STAGES;floor++){
        // the roads are random: dig in and start a Vigil, or step straight out of the top of a Deluge
        if(s.prep){for(let i=0;i<3;i++)f();check(g.troopers.some(t=>t.hp===67)||floor>2,'carry into a Vigil');a.vgStart()}
        if(s.esc){gt.glass=20;check(g.troopers.some(t=>t.hp===67)||floor>2,'carry into a Deluge');f([],2,0);const E=s.esc;for(let y=a.tpl.top-1,x=60;x<500;x+=8)if(a.bodyClear(x,y)&&a.isSolid(x,y+1)){Object.assign(s.active,{x,y,vx:0,vy:0,air:false,wet:false});break}
          let n=0;while(s.phase!=='over'&&++n<400)f();check(gt.roster.length===4,'out of the Deluge');check(ship(),'extraction');pick();if(el('#gtPickH').textContent==='Sockets full')pick();fork();el('#taleGo').click();el('#gtPickL>button.go').click();pick();continue}
        until(()=>s.phase==='aim');check(gt.floor===floor&&s.team===gt.me,'floor '+floor);
        if(floor===1){s.active.hp=67;s.ammo[gt.me].las=3}
        if(floor===2)check(g.troopers.some(t=>t.hp===67)&&s.ammo[gt.me].las===3,'carry');
        for(const t of g.troopers)if(t.gk||t.team!==gt.me)t.alive=false;/* a rival squad's floor has no Risen on it */
        gt.glass=20;gt.pend=[];gt.myTurns=6;pass();check(s.phase==='over','objective');
        if(floor===a.GT_STAGES)break;
        check(ship(),'extraction');if(el('#gtPick').classList.contains('clP')){const b=el('#gtPickL button.go');b.disabled=false;b.click();if(el('#gtPick').classList.contains('clP'))b.click()}/* the Collection counts what you saved first */pick();
        if(el('#gtPickH').textContent==='Sockets full')pick();
        fork();check(!el('#tale').hidden,'the way down');el('#taleGo').click();
        check(el('#gtPick').classList.contains('glz')&&(el('#gtPickL').querySelectorAll('.gcard').length>0||!!el('#gtPickL .shut')),'glazier');el('#gtPickL>button.go').click()
        check(el('#gtPickL').querySelectorAll('.gtroads .road').length===(floor===a.GT_STAGES-1?1:2),'routes');pick()
      }
      /* (31 Dec) glass still in the window breaks before the win is told, so let it */for(let i=0;i<600&&el('#eKick').textContent!=='The Bellwarden falls';i++){g.render(.05);__GTROSE(.05)}
      check(el('#eKick').textContent==='The Bellwarden falls','victory');
      el('#gtPickL').replaceChildren();el('#eAgain').click()}""")
    pg.wait_for_selector('#gtPickL .faccard', state='attached')
    pg.evaluate("""()=>{
      pick();pick();until(()=>s.phase==='aim');window.gt=__GT();
      check(gt.floor===1&&!gt.found&&s.active.hp>=95/* a bump on landing can cost a point */,'again '+[gt.floor,gt.found,s.active.hp,s.active.name,s.team===gt.me,gt.oath,a.tpl&&a.tpl.kind,g.troopers.filter(t=>!t.gk).map(t=>t.hp).join('/')]);
      for(const t of g.troopers)if(!t.gk)t.alive=false;
      pass();check(el('#eKick').textContent==='The squad fell','defeat');
    }""")


def screen(pg):
    pg.evaluate("""()=>{
      start(2,'climb');a.gtIntroOut();g.render(.016);
      // (24 Dec) the squad chips are gone: Switch trooper (X) does it, free until you move or fire
      check(el('#gtSquad').hidden,'no squad chips');const was=s.active;
      f([['s',-1]]);check(s.active!==was&&!s.armed,'free switch');
      a.gtRoutes();check(el('#gtPick').scrollWidth<=innerWidth,'route fit')
    }""")


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        bench = '--bench' in sys.argv
        for phone in ([False] if bench else [False, True]):
            page, errors = game(browser, sys.argv[2] if bench else 'index.html', phone)
            if bench:
                benchmark(page)
            else:
                if not phone:
                    regression(page)
                screen(page)
                if phone:
                    for width, height in [(320, 568), (812, 375)]:
                        page.set_viewport_size(dict(width=width, height=height))
                        page.evaluate("()=>check(el('#gtPick').scrollWidth<=innerWidth,'route fit')")
                print('PASS', 'portrait' if phone else 'desktop')
            assert not errors, errors
            page.close()
        browser.close()
