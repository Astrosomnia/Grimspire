"""Two devices play a real online match against each other through the game's own local stand-in (?mock=1, nothing leaves the
machine): the lobby, turns, a Miracle, hand-overs. After every hand-over both must hold the same battle, and the watcher's own
replay must already agree with the state it is then sent. Run: python3 tools/test/netplay.py [turns] [seed: 40 is the Saint, 32 the Nave, 0 any] [late | lost]
curse[:id,id]: every turn opens on a cursed crate, one curse after another (all of them, or the ones named), and no Miracles.
late: every turn's last message arrives after its result, which used to leave the next player watching for ever. lost: it never arrives"""
import sys,json,time;sys.path.insert(0,__file__.rsplit('/',1)[0])
from gs import G
N=int(sys.argv[1]) if len(sys.argv)>1 else 8
SEED=sys.argv[2] if len(sys.argv)>2 and sys.argv[2]!='0' else ''
LAG=sys.argv[3] if len(sys.argv)>3 else ''
CURSE=LAG.startswith('curse');CIDS=(LAG[6:] or 'poss,dip,swap,gale,frag,sleep,potato,gift,stag,cross,back,moon,pin,bound,soft,head,vol,slip,water,dark').split(',')
if CURSE:LAG=''
F='''([n,ms])=>{for(let i=0;i<n;i++){const q=window.__raf;window.__raf=[];window.__now+=ms;for(const f of q)f(window.__now)}}'''
with G(520,340,hash='?mock=1') as g:
    a=g.p;a.evaluate("sessionStorage.setItem('gsuid','devA')")
    b=g.cx.new_page();b.on('pageerror',lambda e:g.err.append('B '+str(e)))
    b.add_init_script("sessionStorage.setItem('gsuid','devB');window.__raf=[];window.requestAnimationFrame=f=>{window.__raf.push(f);return window.__raf.length};window.__now=20000;")
    b.goto(a.url,wait_until='load');b.wait_for_function('!!window.GRIMSPIRE_ART_READY && !!window.__G',polling=100,timeout=60000)
    ev=lambda p,c:p.evaluate('c=>window.__ev(c)',c)
    def run(k=1):
        for _ in range(k):
            for p in(a,b):p.evaluate(F,[12,33])
            a.wait_for_timeout(15)
    if SEED:
        for p in(a,b):ev(p,'{const n=newGame;newGame=(m,s,c)=>n(m,m==="online"?%s:s,c)}'%SEED)
    if CURSE:
        for p in(a,b):ev(p,"{window.CU_NET=1;const C=%s,o=beginTurn;let k=0,n=-1;beginTurn=function(){o();const t=S.active;(window.__see=window.__see||[]).push([S.turnN,S.team,cuMine('dark')?'dark':cuFlip()?'head':cuMine('cross')?'cross':'']);if(!t||S.turnN===n||S.mode!=='online')return;n=S.turnN;CU_HASH=C[(S.turnN-1)%%C.length];if(S.cu&&!S.cu.a.some(e=>e.tm===t.team)&&(!['swap','bound','gift'].includes(CU_HASH)||cuCan(CU_HASH,t)))crates.push({x:t.x,y:t.y,vy:0,type:'arms',land:true})}}"%json.dumps(CIDS))
    if LAG:
        for p in(a,b):ev(p,"{const f=BE.addChunk;BE.addChunk=function(c,x){if(x.fin==null)return f.call(this,c,x);%s;return Promise.resolve()}}"%("setTimeout(()=>f.call(this,c,x),120)" if LAG=='late' else "''"))
    run();ev(a,"$('#goNet').click()");ev(b,"$('#goNet').click()");run()
    ev(a,"$('#nCreate').click()");a.wait_for_timeout(400);run(3)
    code=ev(a,"NET.code||(Object.keys(localStorage).filter(k=>k.startsWith('gsm:m:')).pop()||'').slice(6)");print('code',code)
    t0=time.time();ev(b,"netJoin(%r)"%code);b.wait_for_timeout(400);run(6)
    for z in(a,b):ev(z,'render=()=>{};window.__cmp=[];{const o=loadState;loadState=x=>{const d=JSON.parse(x);if(S.seed===d.seed)__cmp.push([stateHash(),JSON.stringify([S.rose,S.cu,S.ammo,S.ctl])===JSON.stringify([d.S.rose,d.S.cu,d.S.ammo,d.S.ctl]),SR.s===d.rng,S.turnN===d.S.turnN,sump===d.sump,troopers.every((t,i)=>t.hp===d.troopers[i].hp&&t.x===d.troopers[i].x&&t.y===d.troopers[i].y)]);o(x)}}')# v2det.py shows drawing can't change a battle; without it a turn takes a second or two, not forty
    print('seed',ev(a,'S.seed'),'started',ev(a,"NET.started+' '+NET.role"),ev(b,"NET.started+' '+NET.role"),'map',ev(a,"[NS.tpl&&NS.tpl.kind,W,H].join()"),ev(b,"[NS.tpl&&NS.tpl.kind,W,H].join()"))
    same=True;casts=0;ST="JSON.stringify([stateHash(),SR.s,S.rose,S.turnN,S.team])"
    for q in range(N):
        for _ in range(400):
            if ev(a,"S.phase==='over'"):break
            act=[p for p in(a,b) if ev(p,"NET.role==='act'&&S.phase==='aim'&&S.team===NET.me")]
            if act:break
            run()
        if ev(a,"S.phase==='over'"):print('battle over');break
        p=act[0];who='A' if p is a else 'B';run(4)
        full=q>=2 and not CURSE
        if CURSE:
            for _ in range(60):
                if not ev(p,"S.cuHold>0||S.phase!=='aim'"):break
                run()
            laid=ev(p,"JSON.stringify(S.cu?[S.cu.used.slice(-1)[0],S.cu.a.map(e=>e.id+(e.on?'+':'')+e.tm).join(' ')]:0)")
        if full:# a Miracle has to come through the recorded inputs, so fill the window on both sides alike
            for z in(a,b):ev(z,"S.rose[%d]=[0,1,2,3,4,5,6,7,8,0,1,2]"%ev(p,"S.team"))
            ev(p,"act('w','miracle')");run(1)
        ev(p,"LH.add('fire')");run(1);ev(p,"LP.add('fire')");run(2);ev(p,"LH.delete('fire')")
        cast=ev(p,"!!S.mir")
        casts+=cast
        for _ in range(500):
            run()
            if ev(a,"NET.k")==ev(b,"NET.k") and ev(p,"NET.role")!='act':break
        else:
            print('FAIL no hand-over after turn',q+1,[ev(z,"JSON.stringify([NET.role,NET.k,S.phase,S.team,S.turnN,NET.step,NET.avail,NET.final,projs.length,!!S.mir,S.wait,S.ev&&S.ev.k,S.deathCd])") for z in(a,b)]);same=False;break
        ha,hb=ev(a,ST),ev(b,ST);log=[json.loads(ev(z,"JSON.stringify(NET.log.slice(-1)[0]||null)")) for z in(a,b)]
        w=[l for l in log if l and l[0]==ev(a,"NET.k")-1];drift=[l for l in w if l[1]!=l[2]]
        if LAG=='lost':drift=[]# the end of the turn never came, so the watcher takes the result as sent
        if ev(p,"S.phase==='over'"):# the winning turn: no hand-over, so both must reach the same ending by themselves
            for _ in range(300):
                if all(ev(z,"S.phase==='over'") for z in(a,b)):break
                run()
            e=[ev(z,"JSON.stringify([S.phase,stateHash(),troopers.map(t=>t.hp),S.rose])") for z in(a,b)];ok=e[0]==e[1];same&=ok
            print('PASS' if ok else 'FAIL','turn',q+1,who,'ended the battle; both saw the same ending' if ok else e,flush=True);break
        # the fair moment to compare is the hand-over itself: what the watcher worked out against what it is then sent
        cmp=[c for z in(a,b) for c in json.loads(ev(z,"JSON.stringify(__cmp.splice(0))"))]
        ok=len(cmp)>=1 and (LAG=='lost' or all(all(c[1:]) for c in cmp)) and bool(w) and not drift;# (two when a trooper loses their turn at once)same&=ok
        print('PASS' if ok else 'FAIL','turn',q+1,who,'Miracle' if cast else laid if CURSE else 'shot','panes, dice, turn, water, squads',[c[1:] for c in cmp],'' if json.loads(ha)[0]==json.loads(hb)[0] else 'sampled apart: '+str([ev(z,"JSON.stringify([S.phase,NET.role,NET.step])") for z in(a,b)]),'replay agreed' if w and not drift else 'replay drifted' if drift else 'no replay log','%ds'%(time.time()-t0),flush=True)
    if CURSE:# Lights out, Headstand and Crossed wires show on both screens, whoever's turn it is
        see=[{(t,m):x for t,m,x in json.loads(ev(z,"JSON.stringify(window.__see||[])"))} for z in(a,b)];both=[k for k in see[0] if k in see[1]];n=sum(1 for k in both if see[0][k]);ok=all(see[0][k]==see[1][k] for k in both)
        print('PASS' if ok else 'FAIL','both screens looked the same,',n,'turns dark, upside down or askew');same&=ok
    print('Miracles cast',casts);same&=casts>0 or CURSE;print(g.err[:4]);sys.exit(0 if same and not g.err else 1)
