"""Jarred's notes of 28 Dec and the ten balance changes: each one played out in the real game.
python3 tools/test/dec28.py [picture folder]"""
import sys,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from gs import G
bad=0
def say(ok,name,got=''):
    global bad;bad+=not ok;print('PASS' if ok else 'FAIL',name,'' if ok else got,flush=True)
SETUP="""window.T8={go(tpl,type,floor,oath,mods){localStorage.clear();gtStart(true);GT.test=false;GT.panes={};GT.floor=floor||2;GT.plan[GT.floor-1]=gtRoute(GT.floor,type||'purge','mod');GT.plan[GT.floor-1].tpl=tpl||'open';GT.plan[GT.floor-1].seed=77;GT.plan[GT.floor-1].omen='';if(oath)gtTakeOath(oath);for(const k in mods||{})GT.mods[k]=mods[k];gtFloor();S.ctl[GT.me]='h';for(let i=0;i<900&&!(S.phase==='aim'&&S.team===GT.me);i++)simStep([0,0,0,0,[]]);$('#gtIntro').hidden=true;T8.me=S.team===GT.me&&S.active||troopers.find(t=>t.team===GT.me&&t.alive);S.active=T8.me;S.team=GT.me;T8.f=troopers.filter(t=>t.team===GT.foe&&t.alive)},
 flat(){for(let x=0;x<W;x++)for(let y=0;y<H;y++)solid[y*W+x]=y>=600?1:0;sump=H-40;S.wind=0;fires=[];crates=[];barrels=[];mines=[];graves=[];troopers=troopers.filter(t=>t===T8.me||T8.f.includes(t));let i=0;for(const t of troopers){t.x=t===T8.me?300:W-60-i++*50;t.y=599;t.vx=t.vy=0;t.air=t.skid=t.knocked=t.wet=false;t.gin=1}},
 run(n){for(let i=0;i<n;i++)simStep([0,0,0,0,[]])},
 boom(id,x,y,vx,vy){projs.push({w:WP[id],x,y,vx:vx||0,vy:vy||60,owner:T8.me,age:.5,fuse:0,rest:false});detonate(projs.pop())}};1"""
with G(w=1280,h=760) as g:
    js=lambda c:json.loads(g.ev('JSON.stringify((()=>{'+c+'})())'))
    g.frames(2);g.p.wait_for_timeout(400);g.ev(SETUP)
    r=js("const D=(st,id,tier,w)=>{T8.go('open','purge',2,0,{[st]:id?[{id,tier}]:[]});T8.flat();const f=T8.f[0];f.x=600;f.hp=f.gtMax=500;f.gk='acolyte';T8.boom(w||st,600,588);return 500-f.hp};return {plain:D('frag'),shrap:[0,3].map(t=>D('frag','split',t)),mplain:D('mortar'),cluster:[0,3].map(t=>D('mortar','cluster',t)),galv:[0,1,2,3].map(t=>D('mortar','galvanic',t)),heavy:[0,1,2,3].map(t=>D('mortar','heavy',t))}")
    say(r['shrap'][0]>=r['plain']+10 and r['shrap'][1]>=r['plain']+20,'Shrapnel pays on whoever the blast hits',r)
    say(r['cluster'][0]>=r['mplain']+8 and r['cluster'][1]>=r['mplain']+22,'so does Cluster',r)
    say(all(a<b for a,b in zip(r['galv'],r['heavy'])),'Heavy hits harder than Galvanic at every rarity',r);print('   ',r)
    r=js("const O=[];for(const tier of [null,0,1,2,3]){let s=0,n=0;for(const d of [-20,-8,8,20]){T8.go('open','purge',2,0,{mortar:tier===null?[]:[{id:'pull',tier}]});T8.flat();const f=T8.f[0];f.x=600+d;f.hp=500;f.gk='acolyte';f.light=1.3;S.phase='resolve';S.fired=true;T8.boom('mortar',600,592,420,300);let x0=f.x;for(let i=0;i<240;i++)simStep([0,0,0,0,[]]);s+=f.x-x0}O.push(Math.round(s/4))}return O")
    say(all(v>r[0]*.7 for v in r[1:]),'Undertow keeps the shell\'s sideways throw (px: plain, then by rarity)',r);print('   ',r)
    r=js("return [0,1,2,3].map(t=>{T8.go('open','purge',2,0,{mortar:[{id:'pull',tier:t}]});T8.flat();T8.boom('mortar',600,592);return Math.round(GT_VORTEX[0].R)})")
    say(r==sorted(r) and len(set(r))==4,'and reaches further the rarer it is',r);print('   ',r)
    r=js("T8.go();const h=(k)=>{const o={x:500,y:500,vx:0,vy:0,team:GT.foe,light:GT_FOES[k].light||0,heavy:GT_FOES[k].heavy||0};vowHaul(T8.me,o);return Math.abs(Math.round(o.vx))};return ['peon','acolyte','pavise'].map(h)")
    say(r[0]==r[1]>r[2],'Belfry Hook hauls the light ones faster than the Pavise',r)
    r=js("T8.go('open','purge',3,'gunner');const O={c:new Set(),r:new Set(),p:new Set()};for(let i=0;i<300;i++){O.c.add(gtCrateType());const o=relOffer([]);if(o)O.r.add(o.relic)}O.placed=crates.map(c=>c.type);const o=relRec();o.panes=['butcher','redhand','ghost','mason','diver'];o.met=1;relSave(o);GT.bench=null;for(let i=0;i<40;i++){GT.bench=null;glzBench();for(const b of GT.bench)O.p.add(b.id)}return [[...O.c],O.placed,[...O.r],[...O.p]]")
    say(not({'arms','heavy'}&set(r[0]+r[1])) and 'rope' not in r[2] and not({'butcher','redhand'}&set(r[3])),'the Gunner is never offered what he can\'t use',r)
    r=js("T8.go('open','purge',2,0,{frag:[{id:'fire',tier:3}]});T8.flat();const f=T8.f[0];f.x=600;f.hp=400;T8.boom('frag',600,592);const a=[f.gtBurn,f.gtBurnD];const h=f.hp;gtBurnTick();const g2=T8.f[1];g2.hp=100;burnTrooper(g2,3);T8.me.gtBurn=0;burnTrooper(T8.me,3);return [a,h-f.hp,g2.gtBurn,g2.gtBurnD,T8.me.gtBurn||0,GT_FX.fire.sub(13,WP.frag.name)]")
    say(r[0]==[3,13] and r[1]==13 and r[2:5]==[3,6,0],'Pyre burns hotter by rarity, any flame sets the Risen Burning, and never your own',r);print('   ',r[5])
    r=js("T8.go('open','purge',2,0,{mortar:[{id:'frost',tier:3}]});T8.flat();const f=T8.f[0];f.x=600;f.hp=400;T8.boom('mortar',600,592);return f.gtFrost");say(r==2,'rarer Frost lasts two rounds',r)
    r=js("T8.go('open','purge',2,'rabble');const f=T8.f[0];S.active=T8.me;f.gk='thurifer';f.hp=70;const a=gtDmg(f,3);f.gk='pavise';return [a,gtDmg(f,20),GT_OATHW.abyss.picks,GT_DOCW.undertaker]");say(r==[70,17,1,6],'Rabble takes Thurifers too; the Abyss one pick; the Undertaker six',r)
    # ---- the playthrough
    r=js("return [ROOMW.altar.hp,ROOMS.altar.ok.toString().length>0]");say(r[0]==35,'the altar costs 35',r)
    r=js("const push=(k)=>{T8.go('open','purge',k==='mosaic'?4:2);T8.flat();const m=k?troopers.find(t=>k==='mosaic'?t.mosaic:t.tess):T8.f[0];if(!m)return null;m.x=600;m.hp=900;if(!k){m.light=0;m.heavy=0}if(k)m.mos=k==='mosaic'?['cobalt','violet','gold']:['cobalt'];S.active=T8.me;S.phase='resolve';S.fired=true;T8.boom('mortar',588,592);const n=m.mos?m.mos.slice():0;T8.run(200);return [Math.round(Math.abs(m.x-600)),n]};return [push(''),push('mosaic'),push('tessera')]")
    say(r[1] and r[1][0]<r[0][0]*.45 and 'violet' not in r[1][1],'the Mosaic barely moves while a panel stands, and a hard blow still breaks purple',r);say(r[2] and r[2][0]<r[0][0]*.7,'the Tessera resists too',r);print('   ',r)
    r=js("(()=>{T8.go('open','purge',4);const m=troopers.find(t=>t.mosaic),n=m.mos0.length,fit=mosFits(m.x,m.y),c=m.mos[0];mosBreak(m,c);const g=mosGlass(m).split(',');T8.go('open','purge',2);const t=troopers.find(t=>t.tess);return [n,fit,g.length,g[0]===c+'-',rzKind(m),rzKind(t),t.mos0.length,m.bh]})()")
    say(r[0]>=3 and r[1] and r[2]==r[0] and r[3] and r[4:7]==['mosaic','tessera',1],'the Mosaic stands where it has room, and a broken pane stays in the window, dark',r)
    r=js("T8.go();T8.flat();S.rose[GT.me]=[];S.feat=null;S.active=T8.me;T8.f.slice(0,2).forEach((f,i)=>{f.x=600+i*10;f.hp=30});S.phase='resolve';S.fired=true;T8.boom('mortar',604,594,420,200);T8.run(150);return [S.rose[GT.me].length,V2R.feats.map(f=>f.n),(S.feat||{}).g]")
    say(4<=r[0]<=6,'one Mortar shell, two kills and a throw: five or six glass, not eight',r);print('   ',r[0],'glass')
    r=js("T8.go();T8.flat();S.active=T8.me;const L=(id,dx,dy)=>{S.weapon[S.team]=id;return roseFar({x:300,y:599},{x:300+dx,y:599+dy})};return [L('mortar',600,0),L('frag',120,700),L('lance',900,0),L('rail',600,0)]");say(r==[True,False,False,True],'a Long shot is across, not down, and never the Orbital Lance',r)
    r=js("T8.go();T8.flat();const d=troopers.filter(t=>t.team===GT.me);const t=T8.me,o=Object.assign({},t,{name:'Fallen',alive:false,hp:0});troopers.push(o);graves=[{x:t.x,y:t.y,team:GT.me,name:'Fallen',rise:1}];S.phase='aim';S.fired=false;gtKneel();const p=[];for(let i=0;i<200;i++){simStep([0,0,0,0,[]]);p.push(S.phase)}return [o.alive,p.includes('retreat'),p.filter(x=>x==='retreat').length/60]")
    say(r[0] and r[1],'kneeling leaves you the usual seconds to move off',r)
    r=js("T8.go();S.paused=false;RUNX.el=null;RUNX.found=['bell'];runFrame(.1);const e=RUNX.el,tab=e.querySelector('.ftab').textContent;runFrame(1);S.paused=true;for(let i=0;i<100;i++)runFrame(.1);const h=e.hidden&&e.isConnected;S.paused=false;runFrame(.1);const back=!e.hidden,t=RUNX.t;for(let i=0;i<60;i++)runFrame(.1);RUNX.found=[{pane:'ghost'}];runFrame(.1);return [tab,h,back,t>3,e.isConnected,RUNX.el.querySelector('.ftab').textContent]")
    say(r==['Relic unlocked',True,True,True,False,'Window drafted'],'a Relic note waits while a crate is open, and says what it is',r)
    r=js("T8.go();GT.mods={mortar:[{id:'heavy',tier:1},{id:'wide',tier:2}],frag:[],rail:[]};GT.oath='abyss';gtTakeOath('abyss');const a=GT.mods.mortar.length;GIFT0.had=0;let done=0;roomGiftFit(()=>{done=1});const asks=!$('#gtPick').hidden&&$('#gtPickH').textContent;$('#gtPickL').lastChild.click();const kept=GT.mods.mortar.map(m=>m.id).join();const d1=done;GT.mods.mortar=[{id:'pull',tier:1}];GIFT0.had=1;roomGiftFit(()=>{});return [a,asks,kept,d1,GT.mods.mortar[0].tier]")
    say(r==[2,'Sockets full','heavy,wide',1,2],'recanting with full sockets asks what goes; a mod you hold goes up a rarity',r)
    r=js("T8.go('nave','purge',2);const t=T8.me,T=NS.tpl;let p=null;for(let x=T.L+60;x<T.R-60&&!p;x+=4){let y=1;while(y<NVC.spring&&!isSolid(x,y+1))y++;if(y<NVC.spring-60&&bodyClear(x,y))p=[x,y]}if(!p)return null;t.x=p[0];t.y=p[1];t.air=false;t.vx=t.vy=0;const h=naveHigh().length,y0=t.y,h0=t.hp;for(let i=0;i<5;i++)simStep([0,0,0,0,[]]);const said=texts.some(x=>/vault/.test(x.txt));S.phase='end';let n=0;while(n++<2000&&!(S.team===GT.me&&S.phase==='aim'&&n>400))simStep([0,0,0,0,[]]);return [h,said,Math.round(y0),Math.round(t.y),h0-t.hp,n]")
    say(r and r[0]==1 and r[1] and r[3]>r[2]+200,'stand on the Nave\'s roof and it drops you through as your turn ends',r);print('   ',r)
    r=js("T8.go();localStorage.clear();const O=[];for(let i=0;i<3;i++){S.feat=null;roseFeat('long',300,200,GT.me);O.push(glzDrawn('ghost'))}return [O,relRec().draft,glzDeed('ghost'),glzNext('cobalt')]");say(r[0]==[False,False,True] and r[3]=='steeplejack','three blue Feats and the Glazier draws the first of the blue ones',r);print('   ',r[2])
    say(not g.err,'no errors',g.err[:3])
    if len(sys.argv)>1:
        d=sys.argv[1]
        g.ev("T8.go('climb','purge',2);troopers.filter(t=>t.team===GT.foe&&t.alive).slice(0,3).forEach((f,i)=>{f.gin=1;f.x=T8.me.x+60+i*34;f.y=T8.me.y;f.gtBurn=3-i;f.gtBurnD=6});S.rose[GT.me]=[1,2,3,4,5,6,8,1,2,3,4,5,6,8];crates.push({x:T8.me.x-70,y:T8.me.y-90,vy:0,type:'forge',landed:false,para:true});RUNX.found=['bell'];1");g.frames(14);g.shot(d+'/fight.png')
        g.ev("T8.go('climb','purge',2);GT.floor=2;const a=gtRoute(3,'purge','mod'),b=gtRoute(3,'hunt','relic');a.omen='';b.omen='gale';b.how=(b.how||[]).concat(['Omen. '+OMEN_SAY.gale+'. Clear it for 3 more glass.']);S.phase='over';gtSpire(3,[{r:a,go(){}},{r:b,go(){}}]);document.querySelectorAll('.road')[1].click();1");g.p.wait_for_timeout(500);g.shot(d+'/road.png')
print(f'{bad} FAILED' if bad else 'all good')
