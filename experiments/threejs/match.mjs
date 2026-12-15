import {W,TOP,DEEP,parts,clamp,MAX_SEED} from './arena.mjs'
import {STEP} from './motion.mjs'
import {duel,step,active,aim,setAim,fire,ready,strategy,STRIDE,TEAMS,SECOND_BONUS} from './duel.mjs'
import {viewer} from './view.mjs'
import {spectacle} from './spectacle.mjs'
import {score} from './sound.mjs'

const $=id=>document.getElementById(id)
const world=$('world'),mask=$('mask'),map=$('overview'),overlay=$('actors')
const params=new URLSearchParams(location.hash.slice(1))
const valid=s=>/^\d{1,10}$/.test(s)&&Number(s)<=MAX_SEED
const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0]%1000000
const text=(id,str)=>{if($(id).textContent!==str)$(id).textContent=str}
const pad=n=>String(n).padStart(2,'0')
const saved=(key,def)=>{try{return localStorage.getItem('grimspire.duel.'+key)??def}catch{return def}}
const store=(key,v)=>{try{localStorage.setItem('grimspire.duel.'+key,v)}catch{}}

async function main(){
  const images={far:$('far'),moon:$('moon'),clouds:$('clouds')}
  await Promise.all(Object.values(images).map(i=>i.decode()))
  const scene=viewer(world,mask,images)
  const actors=spectacle(overlay),audio=score()
  const touch=matchMedia('(pointer:coarse)').matches
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  $('keys').hidden=touch;$('touchhelp').hidden=!touch
  document.body.dataset.renderer=scene.gpu?'three':'flat'
  let s,cpu,desired,muted=false,paused=false,follow=true,drag=null
  let last=0,time=0,bank=0,queued=false,clock=0,cpuPlan,shake=0,wonAt=null
  let lastUI='',hint='',hintEnd=0,lastMap=-1
  const held=new Set(),contacts=new Map()
  const isCPU=()=>s.active===1&&cpu
  const enabled=()=>!paused&&s.phase==='play'&&!isCPU()
  function resetKeys(){
    queued=false;drag=null;held.clear();contacts.clear()
    for(const b of document.querySelectorAll('button.pressed'))b.classList.remove('pressed')
  }
  const say=(msg,seconds=2.1)=>{hint=msg;hintEnd=time+seconds}
  function start(seed,bot,first=0){
    resetKeys();cpu=bot;s=duel(seed,first);paused=false;follow=true
    bank=0;last=0;time=0;clock=0;cpuPlan=null;wonAt=null;lastUI='';lastMap=-1;shake=0
    $('pause').hidden=$('end').hidden=true
    $('stage').style.transform=''
    document.activeElement?.blur()
    actors.clear();scene.set(s.arena)
    $('seed').value=String(seed)
    text('name',s.arena.name);text('district',s.arena.family+'  /  Seed '+seed)
    text('mode',cpu?'vs CPU':'2 players')
    $('mode').title='Opponent and settings · '+s.arena.name+' · Seed '+seed
    try{history.replaceState(null,'','#seed='+seed+'&mode='+(bot?'cpu':'local'))}catch{}
    say(scene.gpu?'Drag to aim  ·  Jump twice to boost':'2D mode  ·  Drag to aim',7)
    focus(true);sync();overview()
  }
  function focus(snap,dt=.016){
    if(!follow)return
    const target=s.orb||(s.phase==='settle'&&s.last?s.last:s.phase==='won'&&s.winner>=0?s.actors[s.winner]:active(s))
    const [x,y,w,h]=scene.view
    const cx=x+w*.5,cy=y+h*.5
    const look=s.orb?s.orb.vx*.15:s.phase==='play'?aim(s).dir*w*.19:0
    const tx=clamp(target.x+look,w*.5,W-w*.5)
    const ty=clamp(316,h*.5-DEEP,TOP-h*.5)
    const k=snap||still.matches?1:1-Math.exp(-dt*(s.orb?12:7))
    if(snap||Math.abs(cx-tx)+Math.abs(cy-ty)>.2)scene.focus(cx+(tx-cx)*k,cy+(ty-cy)*k)
  }
  function overview(){
    if(!map.clientWidth)return
    const w=2*map.clientWidth,h=2*map.clientHeight
    if(map.width!==w||map.height!==h){map.width=w;map.height=h}
    const g=map.getContext('2d'),sx=w/W,sy=h/(TOP+DEEP)
    g.resetTransform();g.fillStyle='#11121e';g.fillRect(0,0,w,h)
    g.setTransform(sx,0,0,-sy,0,sy*TOP)
    g.fillStyle='#132735';g.fillRect(0,-DEEP,W,DEEP)
    for(const t of s.arena.terrain)for(const rings of parts(t)){
      g.beginPath()
      for(const ring of rings){g.moveTo(...ring[0]);for(const p of ring)g.lineTo(...p);g.closePath()}
      g.fillStyle='#474451';g.fill('evenodd');g.strokeStyle='#b0a3a5';g.lineWidth=2/sx;g.stroke()
    }
    const [x,y,vw,vh]=scene.view
    g.fillStyle='#fff3dc0b';g.fillRect(x,y,vw,vh)
    g.strokeStyle='#ceb99d';g.lineWidth=3/sx;g.strokeRect(x,y,vw,vh)
    const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r/sx,r/sy,0,0,Math.PI*2);g.fill()}
    for(const a of s.actors)if(!a.dead){
      if(a===active(s))dot(a.x,a.y+46,12,'#ffefd7')
      dot(a.x,a.y+46,8,a.team?'#28dbff':'#ff3067')
    }
    if(s.phase==='play'&&active(s).grounded)for(const [u,v] of actors.guide(s).points)dot(u,v,1.9,'#fce6cb')
    if(s.orb)dot(s.orb.x,Math.min(s.orb.y,TOP-22),7,'#fff7d6')
  }
  function sync(){
    const a=active(s),v=aim(s),play=enabled(),can=play&&ready(s)
    const phase=s.phase
    const note=time<hintEnd?hint:''
    const statusKey=[s.turn,phase,can,Math.round(s.left),a.boost,v.angle,v.power,v.dir,s.actors[0].hp,s.actors[1].hp,note,paused].join('|')
    if(lastUI===statusKey)return
    lastUI=statusKey
    document.body.classList.toggle('choir',s.active===1)
    for(const t of s.actors){
      text('hp'+t.team,String(t.hp));$('bar'+t.team).style.width=(100*t.hp/(t.team===s.first?100:100+SECOND_BONUS))+'%'
      $('side'+t.team).classList.toggle('go',s.active===t.team)
    }
    text('turn',pad(s.turn))
    text('whose',phase==='won'?'Duel over':(isCPU()?'Neon Choir · CPU':TEAMS[s.active]))
    text('notice',phase==='flight'?'Pulse in flight':phase==='settle'?s.reason:isCPU()?(cpuPlan?.route.length>clock?'Moving…':'Aiming…'):note)
    $('fuel').style.width=100*s.left/STRIDE+'%'
    for(const id of ['left','right','jump','flip','angle','power'])$(id).disabled=!play
    $('jump').classList.toggle('spent',!a.boost)
    $('flip').classList.toggle('west',v.dir<0)
    $('fire').disabled=!can
    text('action',can?'Fire':phase==='won'?'End':phase==='flight'?'In flight':phase==='settle'?'Impact':isCPU()?'CPU':!a.grounded?'Airborne':'Fire')
    for(const id of ['angle','power']){
      const range=$(id),n=v[id]
      range.value=String(n)
      range.style.setProperty('--fill',100*(n-Number(range.min))/(Number(range.max)-Number(range.min))+'%')
    }
    text('degrees',v.angle+'°');text('percent',v.power+'%')
    // The smoke test reads this compact state in place of pixel colours.
    world.dataset.match=[s.turn,s.active,phase,s.actors[0].hp,s.actors[1].hp,s.cuts.length].join(',')
  }
  function launch(){
    if(!enabled()||!fire(s))return
    follow=true;resetKeys();hintEnd=0;sync()
  }
  function adjust(angle,power,dir){
    if(!enabled())return
    setAim(s,angle,power,dir);hintEnd=0;sync()
  }
  $('angle').oninput=()=>adjust(Number($('angle').value),aim(s).power)
  $('power').oninput=()=>adjust(aim(s).angle,Number($('power').value))
  $('flip').onclick=()=>{follow=true;adjust(aim(s).angle,aim(s).power,-aim(s).dir)}
  $('fire').onclick=launch
  function drive(id){
    follow=true;hintEnd=0
    if(id==='jump')queued=true
    if(id!=='jump'&&!s.left)say('Movement spent',1.1)
  }
  for(const id of ['left','right','jump']){
    const b=$(id)
    b.onpointerdown=e=>{
      if(e.button!==0||!enabled())return
      e.preventDefault();b.setPointerCapture(e.pointerId)
      contacts.set(e.pointerId,id);b.classList.add('pressed');drive(id)
    }
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      contacts.delete(e.pointerId);b.classList.remove('pressed')
    }
    b.oncontextmenu=e=>e.preventDefault()
    b.onclick=e=>{
      if(!enabled()||e.detail!==0)return
      drive(id)
      if(id!=='jump'){contacts.set(id,id);setTimeout(()=>contacts.delete(id),150)}
    }
  }
  function aimDrag(e){
    if(!drag||drag.id!==e.pointerId||!enabled())return
    drag.u=e.clientX-drag.left;drag.v=e.clientY-drag.top
    const dx=drag.u-drag.x,dy=drag.y-drag.v,length=Math.hypot(dx,dy)
    if(length<8)return
    drag.moved=true
    const scale=clamp(world.clientWidth*.29,114,282)
    adjust(Math.atan2(dy,Math.abs(dx))*180/Math.PI,100*length/scale,dx<0?-1:1)
  }
  world.onpointerdown=e=>{
    if(e.button!==0||!enabled()||drag)return
    const {left,top}=world.getBoundingClientRect()
    drag={id:e.pointerId,left,top,x:e.clientX-left,y:e.clientY-top}
    world.setPointerCapture(e.pointerId)
  }
  world.onpointermove=aimDrag
  world.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    aimDrag(e)
    if(!drag.moved){follow=true;focus(true);say('Drag further for more power')}
    drag=null
  }
  world.onpointercancel=world.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
  world.oncontextmenu=e=>e.preventDefault()
  function pan(e){
    if(!enabled())return
    follow=false
    const b=map.getBoundingClientRect()
    scene.focus(W*(e.clientX-b.x)/b.width)
    overview()
  }
  map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);pan(e)}
  map.onpointermove=e=>{if(map.hasPointerCapture(e.pointerId))pan(e)}

  function choose(bot){
    desired=bot
    $('solo').setAttribute('aria-pressed',String(bot));$('local').setAttribute('aria-pressed',String(!bot))
  }
  function menu(){
    if(paused)return
    paused=true;resetKeys();$('end').hidden=true
    text('where',s.arena.name+'  /  '+s.arena.family)
    $('pause').hidden=false;$('error').hidden=true;$('seed').value=String(s.arena.seed)
    text('return',s.phase==='won'?'Back to result':'Resume')
    choose(cpu);$('close').focus({preventScroll:true});sync()
  }
  function resume(){
    if(!paused)return
    paused=false;last=0;$('pause').hidden=true;document.activeElement?.blur()
    if(s.phase==='won'){wonAt=null;results()}
    sync()
  }
  $('close').onclick=$('return').onclick=resume
  $('mode').onclick=$('menu').onclick=$('change').onclick=menu
  $('solo').onclick=()=>choose(true);$('local').onclick=()=>choose(false)
  $('pause').onclick=e=>{if(e.target===$('pause'))resume()}
  $('random').onclick=()=>{$('seed').value=String(randomSeed());$('error').hidden=true}
  $('options').onsubmit=e=>{
    e.preventDefault()
    const value=$('seed').value
    if(!valid(value)){
      text('error','Enter a seed from 0 to '+MAX_SEED+'.');$('error').hidden=false;return
    }
    start(Number(value),desired)
  }
  $('solids').onclick=()=>{
    mask.hidden=!mask.hidden
    $('solids').setAttribute('aria-pressed',String(!mask.hidden));scene.drawMask()
  }
  function sound(on){
    muted=!on;audio.set(on)
    for(const id of ['sound','audio'])$(id).setAttribute('aria-pressed',String(on))
    text('audio',on?'Sound on':'Sound off')
  }
  if(saved('sound','1')==='0')sound(false)
  $('audio').onclick=$('sound').onclick=()=>{sound(muted);store('sound',muted?'0':'1')}
  for(const name of ['pointerdown','keydown'])document.addEventListener(name,()=>audio.unlock(),true)
  $('rematch').onclick=()=>start(s.arena.seed,cpu,1-s.first)
  $('another').onclick=()=>start(randomSeed(),cpu)
  function results(){
    const winner=s.winner
    text('summary',s.arena.name+'  /  '+s.turn+' turn'+(s.turn===1?'':'s'))
    text('result',winner<0?'Mutual ruin':TEAMS[winner]+' wins')
    text('finish',s.reason==='Claimed by the flood'?'Lost beneath the flood.':(winner<0?'Neither trooper survived.':'The opposing armour broke.'))
    const table=$('scores');table.replaceChildren()
    for(const [tag,values] of [['b',[TEAMS[0],'',TEAMS[1]]],...['shots','hits','damage'].map((k,i)=>['span',[s.stats[0][k],['Pulses','Hits','Damage'][i],s.stats[1][k]]])]){
      values.forEach((value,i)=>{const t=document.createElement(i===1?'small':tag);t.textContent=value;table.appendChild(t)})
    }
    $('end').hidden=false;document.activeElement?.blur()
  }
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return
    const key=e.key.toLowerCase()
    if(key==='escape'){if(!e.repeat)paused?resume():menu();return}
    if(paused||!$('end').hidden){
      if(key==='tab'){
        const els=[...(paused?$('pause'):$('end')).querySelectorAll('button,input')]
        const index=els.indexOf(document.activeElement)
        if(index<0||e.shiftKey&&index===0||!e.shiftKey&&index===els.length-1){
          e.preventDefault();els[e.shiftKey?els.length-1:0].focus()
        }
      }
      return
    }
    if((key==='enter'||key===' ')&&e.target.matches('button:focus-visible')&&keyboardFocus)return
    if(key==='tab'){keyboardFocus=true;return}
    if(key==='m'||key==='t'){if(!e.repeat)$(key==='m'?'sound':'solids').click();return}
    if(key==='enter'||key===' '||key.startsWith('arrow'))e.preventDefault()
    if(!enabled())return
    if(['a','d','w',' '].includes(key)){
      if(!e.repeat&&!held.has(key)){held.add(key);drive(key==='a'?'left':key==='d'?'right':'jump')}
    }else if(key==='enter'&&!e.repeat)launch()
    else if(key==='f'&&!e.repeat)$('flip').click()
    else if(key.startsWith('arrow')){
      const v=aim(s),n=e.shiftKey?5:1
      adjust(v.angle+n*((key==='arrowup')-(key==='arrowdown')),v.power+n*((key==='arrowright')-(key==='arrowleft')))
    }
  })
  let keyboardFocus=false
  document.addEventListener('pointerdown',()=>{keyboardFocus=false},true)
  window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
  window.addEventListener('blur',resetKeys)
  document.addEventListener('visibilitychange',()=>{last=0;resetKeys()})
  function computer(){
    if(!cpuPlan)cpuPlan={from:{...aim(s)},...strategy(s)}
    const {from,target,route}=cpuPlan
    if(clock<route.length)return route[clock]
    const f=clamp((clock-route.length-29)/72,0,1),k=f*f*(3-2*f)
    setAim(s,from.angle+(target.angle-from.angle)*k,from.power+(target.power-from.power)*k,target.dir)
    if(clock>=route.length+147)fire(s)
  }
  function frame(now){
    const dt=last?clamp((now-last)*.001,0,.12):0
    last=now
    if(!paused&&!document.hidden){
      time+=dt;bank+=dt
      const move=Array.from(contacts.values())
      const axis=Number(held.has('d')||move.includes('right'))-Number(held.has('a')||move.includes('left'))
      const cuts=s.cuts.length,startTurn=s.turn
      while(bank>=STEP){
        const bot=s.phase==='play'&&isCPU()?computer():null
        if(bot)step(s,bot[0],bot[1])
        else step(s,enabled()?axis:0,enabled()&&queued)
        queued=false;clock++;bank-=STEP
        // Consume the handoff before taking input for the new turn.
        if(s.turn!==startTurn)break
      }
      if(cuts!==s.cuts.length){
        scene.set(s.arena)
        last=0
      }
      for(const e of s.events.splice(0)){
        if(e.kind==='turn'){
          follow=true;clock=0;cpuPlan=null;resetKeys();say(s.reason,1.65)
        }
        if(e.kind==='end'){wonAt=time;resetKeys()}
        if(e.kind==='break'&&!still.matches)shake=.24
        audio.play(e);actors.signal(e,time)
      }
      if(shake>0){
        shake=Math.max(0,shake-dt)
        const dx=Math.sin(time*134)*shake*13,dy=Math.sin(time*81)*shake*17
        $('stage').style.transform=shake?'translate('+dx+'px,'+dy+'px)':''
      }
      if(wonAt!==null&&time-wonAt>.86){
        results();wonAt=null
      }
      focus(false,dt)
      if(time-lastMap>.05){overview();lastMap=time}
      sync()
      const a=active(s)
      const position=[Math.round(a.x),Math.round(a.y),Number(a.grounded),Math.round(s.left)].join(',')
      if(position!==world.dataset.pose)world.dataset.pose=position
    }
    actors.draw(s,scene.view,world.width,world.height,time,drag,isCPU())
    if(!mask.hidden)scene.drawMask()
    requestAnimationFrame(frame)
  }
  start(valid(params.get('seed'))?Number(params.get('seed')):7,params.get('mode')!=='local')
  new ResizeObserver(()=>{focus(true);overview()}).observe(world)
  $('busy').hidden=true
  world.addEventListener('webglcontextlost',e=>{e.preventDefault()})
  world.addEventListener('webglcontextrestored',()=>{scene.set(s.arena);focus(true)})
  requestAnimationFrame(frame)
}
main().catch(e=>{console.error(e);$('busy').textContent='Unable to open the ward. '+e.message})
