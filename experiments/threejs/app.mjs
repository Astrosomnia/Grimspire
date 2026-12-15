import {W,TOP,DEEP,generate,MAX_SEED,clamp,parts} from './arena.mjs'
import {viewer} from './view.mjs'

import {trial,tick,breach,STEP} from './motion.mjs'
import {cast} from './actors.mjs'
const el=id=>document.getElementById(id)
const world=el('world'),map=el('map'),input=el('seed'),mask=el('mask')
const initial=7
const valid=s=>/^\d{1,10}$/.test(s)&&Number(s)<=MAX_SEED
const hash=()=>new URLSearchParams(location.hash.slice(1)).get('seed')
const remembered=()=>{try{return localStorage.getItem('grimspire.ward')}catch{return null}}
let timer
function say(message){
  clearTimeout(timer);el('feedback').textContent=message;el('feedback').hidden=false
  timer=setTimeout(()=>el('feedback').hidden=true,2600)
}
async function start(){
  const images={far:el('far'),moon:el('moon'),clouds:el('clouds')}
  await Promise.all(Object.values(images).map(i=>i.decode()))
  const engine=viewer(world,mask,images)
  let current,trail=[],at=-1
  const layers=cast(el('actors'))
  const keys=new Set(),contacts=new Map()
  let sim,following=true,cutting=false,aim=null,tap=null,queued=false
  let lastTime=0,bank=0,lastPaint=0,lastMap=0,reveal=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const actor=()=>sim.actors[sim.active]
  function clearControls(){
    keys.clear();contacts.clear();queued=false;tap=null
    for(const btn of document.querySelectorAll('#pad button'))btn.classList.remove('pressed')
  }
  function locate(snap,dt=.016){
    const a=actor()
    if(!a||a.respawn)return
    const [x,y,w,h]=engine.view
    const cx=x+w/2,cy=y+h/2
    const target=a.x+a.vx*.23
    const dx=target-cx,dy=a.y+45-cy
    const k=snap?1:1-Math.exp(-dt*7)
    const ux=clamp(cx+dx-(snap?0:clamp(dx,-w*.12,w*.12)),w/2,W-w/2)-cx
    const uy=clamp(cy+dy-(snap?0:clamp(dy,-h*.16,h*.16)),h/2-DEEP,TOP-h/2)-cy
    if((w<W-.01&&(Math.abs(ux)>.1||snap))||(h<TOP+DEEP-.01&&(Math.abs(uy)>.1||snap))){
      engine.focus(cx+k*ux,cy+k*uy)
    }
  }
  function select(i){
    clearControls();sim.active=i;following=true
    locate(true);update()
    el('walkhint').hidden=true
    el('prompt').firstElementChild.textContent='Drag to explore'
    el('prompt').lastElementChild.textContent='Pinch to zoom'
  }
  function drive(f){
    el('walkhint').hidden=true
    if(!following){following=true;locate(true)}
    if(f==='boost')queued=true
  }
  for(const id of ['left','right','boost']){
    const b=el(id)
    b.onpointerdown=e=>{
      if(e.button!==0)return
      e.preventDefault();b.setPointerCapture(e.pointerId);contacts.set(e.pointerId,id)
      b.classList.add('pressed');drive(id)
    }
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
      contacts.delete(e.pointerId);b.classList.remove('pressed')
    }
    b.oncontextmenu=e=>e.preventDefault()
    b.onclick=e=>{if(e.detail===0){drive(id);if(id!=='boost'){
      const key=id==='left'?'a':'d';keys.add(key);setTimeout(()=>keys.delete(key),145)
    }}}
  }
  el('swap').onclick=()=>select((sim.active+1)%sim.actors.length)
  function mode(on){
    cutting=on;aim=null;tap=null
    document.body.classList.toggle('cutting',on)
    el('cut').setAttribute('aria-pressed',String(on))
    el('walkhint').hidden=true
  }
  el('cut').onclick=()=>{
    mode(!cutting)
    say(cutting?'Tap solid stone to break it. Use ↻ to restore the ward.':'Breach off')
  }
  el('rebuild').onclick=()=>{
    mode(false);load(current.seed,false);say('Ward restored')
  }
  const toWorld=e=>{
    const b=world.getBoundingClientRect(),[x,y,w,h]=engine.view
    return {x:x+w*(e.clientX-b.left)/b.width,y:y+h*(1-(e.clientY-b.top)/b.height)}
  }
  function hitPoint(e){
    const p=toWorld(e)
    if(cutting) {
      if(p.y<0||!breach(sim,p.x,p.y)){say('Aim at a solid edge or a floor');return}
      el('feedback').hidden=true
      current.cuts=sim.cuts
      engine.set(current);lastTime=0;update()
    }else{
      const near=sim.actors.map((a,i)=>({i,d:Math.hypot(p.x-a.x,p.y-a.y-25)})).sort((a,b)=>a.d-b.d)[0]
      if(near.d<Math.max(32,engine.view[2]*24/world.clientWidth))select(near.i)
    }
  }
  function animate(now){
    const dt=lastTime?Math.min(.12,(now-lastTime)/1000):0;lastTime=now
    const has=(l,m,n)=>keys.has(l)||keys.has(m)||Array.from(contacts.values()).includes(n)
    const axis=Number(has('d','arrowright','right'))-Number(has('a','arrowleft','left'))
    if(!document.hidden && document.activeElement!==input){
      bank+=dt
      while(bank>=STEP){tick(sim,axis,queued);queued=false;bank-=STEP}
    }
    const a=actor(), active=sim.actors.some(t=>!t.grounded||t.respawn||t.vx||t.land)
    if(following && !tap)locate(false,dt)
    if(sim.events.some(e=>e.kind==='empty')){
      load(current.seed,false);say('No footing left. Ward restored.');requestAnimationFrame(animate);return
    }
    for(const e of sim.events.splice(0)){
      layers.signal(e,now*.001)
      if(e.kind==='restore'&&a.x===e.x&&a.y===e.y&&following)locate(true)
    }
    const under=sim.arena.terrain.some(t=>t.kind==='gallery' && a.x>=t.left-60 && a.x<=t.right+60 && a.y<t.y-36 && a.y>t.y-285)
    const target=under?1:0
    reveal=reduced.matches?target:reveal+(target-reveal)*Math.min(1,dt*10)
    if(Math.abs(reveal-target)<.01)reveal=target
    engine.illuminate(a.x,a.y+26,a.team,reveal)
    if(active||now-lastPaint>32||aim||world.width!==el('actors').width){
      layers.draw(sim,engine.view,world.width,world.height,now*.001,aim)
      if(!mask.hidden)engine.drawMask()
      lastPaint=now
      el('boost').classList.toggle('empty',!a.boost)
      world.dataset.pose=[sim.active,Math.round(a.x),Math.round(a.y),Number(a.grounded),sim.cuts.length].join(',')
    }
    if(now-lastMap>80 && map.clientWidth){update();lastMap=now}
    requestAnimationFrame(animate)
  }
  window.addEventListener('blur',clearControls)
  document.addEventListener('visibilitychange',()=>{lastTime=0;clearControls()})
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
  const jumpKeys=[' ','arrowup','enter','w']
  window.addEventListener('keydown',e=>{
    if(e.target===input){if(e.key==='Escape'){input.value=String(current.seed);input.blur()}return}
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const key=e.key.toLowerCase()
    if(['arrowleft','arrowright','a','d',...jumpKeys].includes(key)){
      if((key==='enter'||key===' ')&&e.target.matches('button:focus-visible')&&e.target.dataset.keyfocus)return
      e.preventDefault()
      if(!e.repeat&&!keys.has(key)){keys.add(key);drive(jumpKeys.includes(key)?'boost':'walk')}
      return
    }
    if(e.repeat)return
    if(key==='tab')document.body.classList.add('keys')
    const btn={'[':'back',']':'forward',n:'roll',r:'rebuild',t:'terrain',b:'cut',h:'hide',x:'swap','+':'in','=':'in','-':'out',0:'scale'}[key]
    if(key==='escape'){
      mode(false);el('feedback').hidden=true
      if(!el('restore').hidden)clean()
    }
    if(btn){e.preventDefault();el(btn).click()}
  })
  document.addEventListener('focusin',e=>{
    if(e.target===input)clearControls()
    if(e.target.matches('button')&&document.body.classList.contains('keys'))e.target.dataset.keyfocus='1'
  })
  document.addEventListener('pointerdown',e=>{
    document.body.classList.remove('keys')
    if(e.target.closest('button'))delete e.target.closest('button').dataset.keyfocus
  },true)


  document.body.dataset.renderer=engine.gpu?'three':'static'
  function update(){
    const [x,y,w,h]=engine.view
    el('scale').textContent=Math.round(engine.zoom*100)+'%'
    el('out').disabled=engine.zoom<=1
    el('in').disabled=engine.zoom>=3.5
    if(!map.clientWidth)return
    if(map.width!==map.clientWidth*2)map.width=map.clientWidth*2
    if(map.height!==map.clientHeight*2)map.height=map.clientHeight*2
    const g=map.getContext('2d')
    const sx=map.width/W,sy=map.height/(TOP+DEEP)
    g.setTransform(sx,0,0,-sy,0,sy*TOP)
    g.fillStyle='#10121d';g.fillRect(0,-DEEP,W,TOP+DEEP)
    g.fillStyle='#112b38';g.fillRect(0,-DEEP,W,DEEP)
    for(const t of current.terrain)for(const rings of parts(t)){
      g.beginPath()
      for(const ring of rings){g.moveTo(...ring[0]);for(const p of ring)g.lineTo(...p);g.closePath()}
      g.fillStyle='#56505c';g.fill('evenodd');g.strokeStyle='#c5baba';g.lineWidth=2/sx;g.stroke()
    }
    for(const a of sim.actors){
      const {team,x,y}=a
      if(a===actor()){g.fillStyle='#fff';g.beginPath();g.ellipse(x,y+41,12/sx,12/sy,0,0,Math.PI*2);g.fill()}
      g.fillStyle=team?'#17deff':'#ff3578';g.beginPath();g.ellipse(x,y+41,7/sx,7/sy,0,0,Math.PI*2);g.fill()
    }
    g.fillStyle='#ededff0e';g.fillRect(x,y,w,h);g.strokeStyle='#f6debb';g.lineWidth=4/sx;g.strokeRect(x,y,w,h)
  }
  function reset(){following=true;engine.focus(W/2,(TOP-DEEP)/2,1);locate(true);update()}
  function load(seed,remember=true){
    const a=generate(seed)
    if(remember){
      trail.splice(at+1);trail.push(seed);at++
    }
    current=a;sim=trial(a);a.actors=sim.actors;a.cuts=sim.cuts
    clearControls();layers.clear();bank=0;lastTime=0;aim=null;reveal=0
    input.value=String(seed)
    el('place').textContent=a.name
    el('type').textContent=a.family+'  /  '+(engine.gpu?'Traversal':'Traversal · 2D')
    el('jump').classList.add('idle')
    engine.set(a);reset()
    try{localStorage.setItem('grimspire.ward',String(seed))}catch{}
    try{history.replaceState(null,'','#seed='+seed)}catch{}
  }
  const initialSeed=[hash(),remembered(),String(initial)].find(valid)
  load(Number(initialSeed));el('busy').hidden=true
  requestAnimationFrame(animate)
  if(!engine.gpu)say('WebGL unavailable. Movement and breaching work in 2D.')
  window.addEventListener('hashchange',()=>{
    if(valid(hash())&&Number(hash())!==current.seed)load(Number(hash()))
  })
  function browse(d){
    if(at+d>=0&&at+d<trail.length){at+=d;load(trail[at],false);return}
    const s=(current.seed+d)>>>0
    if(d<0) {trail.unshift(s);load(s,false)} else load(s)
  }
  el('back').onclick=()=>browse(-1)
  el('forward').onclick=()=>browse(1)
  input.onfocus=()=>input.select()
  input.oninput=()=>el('jump').classList.remove('idle')
  input.form.onsubmit=e=>{
    e.preventDefault()
    if(!valid(input.value)){say('Choose a seed from 0 to 4294967295.');input.focus();return}
    input.blur()
    if(Number(input.value)===current.seed){input.value=String(current.seed);reset();return}
    load(Number(input.value))
  }
  el('roll').onclick=()=>load((crypto.getRandomValues(new Uint32Array(1))[0]%999999)+1)
  el('terrain').onclick=()=>{
    mask.hidden=!mask.hidden;el('terrain').setAttribute('aria-pressed',String(!mask.hidden));engine.drawMask()
    if(!mask.hidden)say('Gold edges are solid. Coloured boxes follow the troopers.')
  }
  el('scale').onclick=reset
  el('in').onclick=()=>{engine.magnify(engine.zoom*1.35);update()}
  el('out').onclick=()=>{engine.magnify(engine.zoom/1.35);update()}
  function clean(){
    const hidden=document.body.classList.toggle('clean');el('restore').hidden=!hidden;el('feedback').hidden=true
  }
  el('hide').onclick=el('restore').onclick=clean
  const points=new Map()
  const spans=()=>{const [a,b]=Array.from(points.values());return Math.hypot(a.x-b.x,a.y-b.y)}
  world.onpointerdown=e=>{
    if(e.button!==0)return
    world.setPointerCapture(e.pointerId);points.set(e.pointerId,e)
    tap=points.size===1?e:null
    if(cutting)aim=toWorld(e)
  }
  world.onpointerup=e=>{
    if(tap&&tap.pointerId===e.pointerId&&points.size===1)hitPoint(e)
    tap=null;points.delete(e.pointerId)
    if(e.pointerType!=='mouse')aim=null
  }
  world.onpointerleave=()=>aim=null
  world.onlostpointercapture=e=>{points.delete(e.pointerId);tap=null}
  world.onpointermove=e=>{
    if(cutting)aim=toWorld(e)
    if(!points.has(e.pointerId))return
    if(tap&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<6)return
    following=false;tap=null
    const prev=points.get(e.pointerId),old=points.size===2?spans():0
    points.set(e.pointerId,e)
    if(points.size===1)engine.pan(e.x-prev.x,e.y-prev.y)
    if(old>0){
      const [a,b]=Array.from(points.values()),box=world.getBoundingClientRect()
      engine.magnify(engine.zoom*spans()/old,((a.x+b.x)*.5-box.x)/box.width,((a.y+b.y)*.5-box.y)/box.height)
    }
    update()
  }
  world.onwheel=e=>{
    e.preventDefault()
    following=false
    engine.magnify(engine.zoom*Math.exp(-e.deltaY*.0015),e.offsetX/world.clientWidth,e.offsetY/world.clientHeight);update()
  }
  world.ondblclick=e=>{if(cutting)return;following=false;if(engine.zoom>1)reset();else{engine.magnify(2,e.offsetX/world.clientWidth,e.offsetY/world.clientHeight);update()}}
  function scrub(e) {
    following=false
    const b=map.getBoundingClientRect()
    engine.focus(clamp((e.clientX-b.x)/b.width,0,1)*W,TOP-(TOP+DEEP)*(e.clientY-b.y)/b.height)
    update()
  }
  map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);scrub(e)}
  map.onpointermove=e=>{if(map.hasPointerCapture(e.pointerId))scrub(e)}
  new ResizeObserver(()=>{if(following)locate(true);update()}).observe(world)
  world.addEventListener('webglcontextlost',e=>{e.preventDefault();say('Graphics interrupted. Restoring your seed…')})
  world.addEventListener('webglcontextrestored',()=>location.reload())
}
start().catch(error=>{console.error(error);el('busy').textContent='The ward could not open. '+error.message})
