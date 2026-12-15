import {W,TOP,DEEP,generate,MAX_SEED,clamp} from './arena.mjs'
import {viewer} from './view.mjs'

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
  document.body.dataset.renderer=engine.gpu?'three':'static'
  function update(){
    const [x,y,w,h]=engine.view
    el('scale').textContent=Math.round(engine.zoom*100)+'%'
    el('out').disabled=engine.zoom<=1
    el('in').disabled=engine.zoom>=3.5
    if(!map.clientWidth)return
    map.width=map.clientWidth*2;map.height=map.clientHeight*2
    const g=map.getContext('2d')
    const sx=map.width/W,sy=map.height/(TOP+DEEP)
    g.setTransform(sx,0,0,-sy,0,sy*TOP)
    g.fillStyle='#10121d';g.fillRect(0,-DEEP,W,TOP+DEEP)
    g.fillStyle='#112b38';g.fillRect(0,-DEEP,W,DEEP)
    for(const t of current.terrain){
      g.beginPath();for(const p of t.poly)g.lineTo(...p);g.closePath()
      g.fillStyle='#56505c';g.fill();g.strokeStyle='#c5baba';g.lineWidth=2/sx;g.stroke()
    }
    for(const {team,x,y} of current.starts){
      g.fillStyle=team?'#17deff':'#ff3578';g.beginPath();g.ellipse(x,y+41,7/sx,7/sy,0,0,Math.PI*2);g.fill()
    }
    g.fillStyle='#ededff0e';g.fillRect(x,y,w,h);g.strokeStyle='#f6debb';g.lineWidth=4/sx;g.strokeRect(x,y,w,h)
  }
  function reset(){engine.focus(W/2,(TOP-DEEP)/2,1);update()}
  function load(seed,remember=true){
    const a=generate(seed)
    if(remember){
      trail.splice(at+1);trail.push(seed);at++
    }
    current=a
    input.value=String(seed)
    el('place').textContent=a.name
    el('type').textContent=a.family+'  /  '+(engine.gpu?'Ward survey':'Still view')
    el('jump').classList.add('idle')
    engine.set(a);reset()
    try{localStorage.setItem('grimspire.ward',String(seed))}catch{}
    try{history.replaceState(null,'','#seed='+seed)}catch{}
  }
  const initialSeed=[hash(),remembered(),String(initial)].find(valid)
  load(Number(initialSeed));el('busy').hidden=true
  if(!engine.gpu)say('WebGL unavailable. Showing the still terrain viewer.')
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
    if(!mask.hidden)say('Gold edges are solid. Coloured boxes mark squad starts.')
  }
  el('scale').onclick=reset
  el('in').onclick=()=>{engine.magnify(engine.zoom*1.35);update()}
  el('out').onclick=()=>{engine.magnify(engine.zoom/1.35);update()}
  function clean(){
    const hidden=document.body.classList.toggle('clean');el('restore').hidden=!hidden;el('feedback').hidden=true
  }
  el('hide').onclick=el('restore').onclick=clean
  window.addEventListener('keydown',e=>{
    if(e.target===input){if(e.key==='Escape'){input.value=String(current.seed);input.blur()}return}
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
    const btn={arrowleft:'back',arrowright:'forward',r:'roll',t:'terrain',h:'hide','+':'in','=':'in','-':'out',0:'scale'}[e.key.toLowerCase()]
    if(e.key==='Escape'&&!el('restore').hidden)clean()
    if(btn){e.preventDefault();el(btn).click()}
  })
  const points=new Map()
  const spans=()=>{const [a,b]=Array.from(points.values());return Math.hypot(a.x-b.x,a.y-b.y)}
  world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);points.set(e.pointerId,e)}
  world.onlostpointercapture=e=>points.delete(e.pointerId)
  world.onpointermove=e=>{
    if(!points.has(e.pointerId))return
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
    engine.magnify(engine.zoom*Math.exp(-e.deltaY*.0015),e.offsetX/world.clientWidth,e.offsetY/world.clientHeight);update()
  }
  world.ondblclick=e=>{if(engine.zoom>1)reset();else{engine.magnify(2,e.offsetX/world.clientWidth,e.offsetY/world.clientHeight);update()}}
  function scrub(e) {
    const b=map.getBoundingClientRect()
    engine.focus(clamp((e.clientX-b.x)/b.width,0,1)*W,TOP-(TOP+DEEP)*(e.clientY-b.y)/b.height)
    update()
  }
  map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);scrub(e)}
  map.onpointermove=e=>{if(map.hasPointerCapture(e.pointerId))scrub(e)}
  new ResizeObserver(update).observe(world)
  world.addEventListener('webglcontextlost',e=>{e.preventDefault();say('Graphics interrupted. Restoring your seed…')})
  world.addEventListener('webglcontextrestored',()=>location.reload())
}
start().catch(error=>{console.error(error);el('busy').textContent='The ward could not open. '+error.message})

