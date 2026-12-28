"""Whole climbs through the real screens. The machine fights with extra health; this clicks the menus, buys from the Glazier and presses V.
It skips the Deluge: the machine only knows how to take turns, so it stands there for good.
python3 tools/test/climb.py [runs] [true|false: Panes on]"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from gs import G
with G(w=412,h=860,phone=True) as g:
    g.frames(2);g.p.wait_for_timeout(500);g.p.evaluate("(()=>{const T=window.setTimeout;window.setTimeout=(f,ms,...a)=>ms===420?(f(),0):T(f,ms,...a)})()")# the doors take a moment to open
    g.ev("PANEW.on="+(sys.argv+["4","true"])[2 if len(sys.argv)>2 else -1]+";localStorage.clear()")
    for run in range(int((sys.argv+['4'])[1])):
        r=json.loads(g.ev("""(()=>{gtStart(true);GT.test=false;GT.panes=null;GT.oath=null;gtTakeOath('pyre');gtFloor();S.ctl[GT.me]='c';const log=[],tales=[];let i=0,ls=0,lt=-1,used={},L_,vis=0;
          const buff=()=>{for(const t of troopers)if(t.team===GT.me&&t.alive)t.hp=Math.max(t.hp,260)};let fl=0;for(;i<500000;i++){if(GT.floor!==fl&&S.phase!=='over'){fl=GT.floor;buff()}if(i%600===0&&S.phase!=='over')buff();if(S.phase==='over'){if(!$('#end').hidden)break;if(GT.lift){const t=GT.lift.then;GT.lift=null;t();continue}
              {const T=$('#tale');if(!T.hidden&&!T.classList.contains('out')){tales.push($('#taleL').textContent);$('#taleGo').click();continue}}if($('#gtPick').hidden)break;const cards=[...document.querySelectorAll('.gcard.can:not(.sold):not(.short)')];
              if($('#gtPick').classList.contains('glz')){vis++;const g0=GT.glass;let k=0;while(k++<4){const c=[...document.querySelectorAll('.gcard.can:not(.sold):not(.short)')][0];if(!c)break;c.click();const t=document.querySelector('.gsqb.ask');if(!t){break}t.click()}{const w=document.querySelector('.gwht:not(.short):not(:disabled)');if(w){w.click();const t=document.querySelector('.gsqb.ask');if(t){t.click();used.white=(used.white||0)+1}}}log.push([GT.floor,g0,GT.glass,Object.values(GT.panes).map(p=>p.id)]);$('#gtPickL>button.go').click()}
              else if(document.querySelector('.road')){([...document.querySelectorAll('.road')].find(b=>!/Deluge/.test(b.textContent))||document.querySelector('.road')).click();document.querySelector('#gtPickL>button.go').click();S.ctl[GT.me]='c'}
              else $('#gtPickL button').click();continue}
            if(!$('#gtPick').hidden){$('#gtPickL button').click()}
            if(S.phase==='aim'&&S.active&&S.active.team===GT.me){S.ctl[GT.me]='h';if(consCan())consGo();S.ctl[GT.me]='c'}
            if(S.phase!=='event'&&S.active&&S.active.team===GT.me&&S.active.pane){S.ctl[GT.me]='h';if(consCan())consGo();const c=pnCan();if(c==='go'){const id=S.active.pane.id;used[id]=(used[id]||0)+1;pnGo(0)}S.ctl[GT.me]='c'}
            simStep([0,0,0,0,[]]);V2R.smash=null;V2R.shards=[];V2R.feats=[];PN.th=[];{const m=$("#cuM");if(m&&!m.hidden){if(m._go)m._go()}}if(S.turnN!==lt){lt=S.turnN;ls=i}else if(i-ls>9000){{const t0=time,w0=S.wait;const tr=[];for(let q=0;q<3;q++){simStep([0,0,0,0,[]]);tr.push([time-t0,S.wait,S.hitstop,S.phase,S.turnN])}log.push('PROBE '+JSON.stringify([tr,S.slow,!!S.punch,S.cine,S.cuHold,S.hold,S.deathCam,!!V2R.smash,V2R.mq,S.deathCd,S.mir,S.cu,S.events,GT.lift,L_=gtL().type,GT.myTurns,S.prep?1:0,i-ls,S.team]))}log.push('STALL '+JSON.stringify([S.phase,S.fired,S.locked,S.timer,S.armed,S.charging,curW().id,AI.stage,AI.plan&&AI.plan.w,S.ctl,S.jet,S.weapon[GT.me],S.active&&S.active.pane,S.paused,!!$('#cuM')&&!$('#cuM').hidden,S.wait,settled(),S.ev,S.active&&S.active.name,troopers.filter(t=>t.alive&&(t.air||t.skid||t.wet||t.knocked||t.vx||t.vy||t.hp<=0)).map(t=>[t.name,t.x|0,t.y|0,t.vx,t.vy,t.air,t.skid,t.wet,t.anc,t.hp])]));break}}
          return JSON.stringify({floor:GT.floor,log,tales,used,hue:Object.keys(GT.hue||{}),rec:[relRec().panes,relRec().win],end:[...$('#eTale').children].map(p=>p.textContent)})})()"""))
        print(r,g.err[:3],flush=True);g.ev("$('#end').hidden=true")
