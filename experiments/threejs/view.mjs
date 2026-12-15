import * as THREE from 'three'
import {W,TOP,DEEP,clamp,parts} from './arena.mjs'
import {painter} from './paint.mjs'

const H=TOP+DEEP
const vert=`
varying vec2 local;
void main(){local=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const water=`
uniform sampler2D frame;
uniform sampler2D air;
uniform vec4 player;
uniform vec4 view;
uniform float time;
varying vec2 local;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
vec3 ink(vec2 p){
 vec2 uv=(p+vec2(0.,136.))/vec2(1800.,900.);
 vec4 scene=texture2D(frame,uv);
 vec2 delta=(p-player.xy)/vec2(113.,96.);
 float f=1.-smoothstep(.22,1.,length(delta));
 // The rear plane stores low alpha. Never wash solid footing out.
 if(scene.a<.6 && f>.0){
   scene.rgb=mix(scene.rgb,texture2D(air,uv).rgb,.84*f*player.w);
 }
 vec3 neon=mix(vec3(1.,.06,.26),vec3(.02,.83,1.),player.z);
 scene.rgb+=neon*.14*f;
 return scene.rgb;
}
void main(){
 vec2 p=view.xy+view.zw*local;
 vec3 col=ink(p);
 if(p.y<0.){
   float d=-p.y;
   float z=d*.025;
   float band=floor(d*.9+sin(.02*p.x+time+z));
   float offset=hash(vec2(band,0.));
   float w=sin(d*1.8+time*.8+offset*20.+p.x*.017);
   float w2=sin(d*.7-time*1.34+p.x*.028+offset*12.);
   float x=p.x+(w+w2)*(.55+z*5.);
   float y=d*2.9+w*z*3.;
   vec3 mirror=ink(vec2(x,y));
   vec3 deep=vec3(.012,.031,.072)+vec3(.025,.081,.106)*exp(-.05*d);
   float dapple=hash(vec2(floor(p.x*.017+offset*7.+time*.09),band));
   col=mix(mirror*(.76+.36*dapple),deep,min(.87,.34+d*.0045));
   col+=smoothstep(.72,1.,w*w2)*vec3(.25,.36,.44)*(.16+.62*dapple)*exp(-.018*d);
   col+=step(.95,dapple)*vec3(.12,.34,.44)*.34*exp(-.01*d);
   col+=vec3(.24,.39,.52)*exp(-d*.93);
 } else {
   // A few glowing flecks in the air. No simulation entropy is consumed.
   vec2 v=vec2(p.x-time*4.,p.y-time*8.)/87.;
   vec2 cell=floor(v);
   float rnd=hash(cell);
   float intensity=smoothstep(.59,1.,rnd)*(.55+.45*sin(time*1.6+rnd*400.));
   vec2 loc=fract(v)-vec2(.15+.7*hash(cell+13.),.1+.8*hash(cell+47.));
   loc.x+=.07*sin(time*.9+rnd*60.);
   float dist=length(loc*vec2(1.,.78));
   col+=mix(vec3(1.,.46,.33),vec3(.21,.89,1.),smoothstep(650.,1350.,p.x))*
       intensity*((1.-smoothstep(.003,.016,dist))+.23*exp(-dist*13.));
 }
 vec2 edge=(local-.5)*2.;
 col*=1.-.185*pow(dot(edge,edge)*.55,2.);
 col+=(hash(floor(gl_FragCoord.xy))-.5)*.013;
 gl_FragColor=vec4(col,1.);
}`

// One camera for all layers. Static geometry is redrawn only on a new seed or cut.
// The last pass samples a window of the full-resolution scene, including its reflection.
function stage(canvas) {
  const renderer=new THREE.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'low-power'})
  const limit=renderer.capabilities.maxTextureSize
  const scale=limit>=3600 && !matchMedia('(pointer:coarse)').matches?2:limit>=2700?1.5:1
  const paint=painter(scale)
  const target=new THREE.WebGLRenderTarget(W*scale,H*scale,{
    minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,depthBuffer:true
  })
  const eye=new THREE.OrthographicCamera(0,W,TOP,-DEEP,1,2000)
  eye.position.z=1000
  const post=new THREE.Scene(), quad=new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  const uniforms={air:{value:null},player:{value:new THREE.Vector4()},time:{value:0},view:{value:new THREE.Vector4()},frame:{value:target.texture}}
  const effect=new THREE.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:water,depthTest:false,depthWrite:false})
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(2,2),effect)
  screen.frustumCulled=false;post.add(screen)

  function bake(arena,images){
    const world=new THREE.Scene(), resources=[]
    function own(r){resources.push(r);return r}
    function tex(art){
      const t=own(new THREE.CanvasTexture(art))
      t.generateMipmaps=false;t.minFilter=THREE.LinearFilter
      return t
    }
    function layer(c,z) {
      const mat=own(new THREE.MeshBasicMaterial({map:tex(c),transparent:true,blending:THREE.NoBlending,opacity:.12,depthWrite:false}))
      const mesh=new THREE.Mesh(own(new THREE.PlaneGeometry(W,H)),mat)
      mesh.position.set(W/2,TOP-H/2,z);mesh.renderOrder=z
      world.add(mesh)
    }
    // Flat layers and the projected faces share one explicit render order.
    const {rear,faces}=paint(arena,images)
    if(uniforms.air.value?.image!==rear.air){
      uniforms.air.value?.dispose()
      uniforms.air.value=new THREE.CanvasTexture(rear.air)
    }
    layer(rear,-120)
    const stone=tex(faces)
    const material=own(new THREE.ShaderMaterial({
      uniforms:{stone:{value:stone}},transparent:true,
      vertexShader:`
        varying vec2 world;
        varying vec3 norm;
        varying float depth;
        void main(){
          norm=normal;world=position.xy;depth=position.z;
          vec4 pos=modelViewMatrix*vec4(position,1.);
          pos.y-=position.z*.21;
          pos.x+=position.z*.045;
          gl_Position=projectionMatrix*pos;
        }`,
      fragmentShader:`
        uniform sampler2D stone;
        varying vec2 world;
        varying vec3 norm;
        varying float depth;
        float grain(vec2 p){vec3 a=fract(vec3(p.xyx)*.1337);a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
        void main(){
          vec3 pink=vec3(.99,.37,.44),blue=vec3(.23,.82,.99);
          vec3 rim=mix(pink,blue,smoothstep(740.,1100.,world.x));
          vec3 c;
          if(norm.z>.8){
            c=texture2D(stone,(world+vec2(0.,136.))/vec2(1800.,900.)).rgb;
          }else{
            float chip=grain(floor(world*.45+depth*.4));
            float top=clamp(norm.y,0.,1.);
            float seam=smoothstep(.0,1.2,mod(world.x,28.));
            c=mix(vec3(.055,.044,.096),mix(vec3(.54,.457,.435),rim,.145)*(.80+.27*chip),top);
            c*=.66+.34*seam;
            c+=rim*top*(.42*exp(-abs(depth+28.)*.54)+.19*exp(-abs(depth)*.34));
          }
          c+=rim*.24*exp(-abs(world.y)*.043);
          float grainA=grain(floor(world*1.7+depth));
          float veins=grain(floor(world*.27+grainA));
          c+=(grainA-.5)*.066+(veins-.5)*.038;
          if(grainA>.965 && veins>.47)c*=.52;
          gl_FragColor=vec4(c,1.);
        }`
    }))
    const points=ring=>ring.map(([x,y])=>new THREE.Vector2(x,y))
    for(const t of arena.terrain)for(const [outer,...holes] of parts(t)){
      const shape=new THREE.Shape(points(outer))
      for(const ring of holes)shape.holes.push(new THREE.Path(points(ring)))
      const geometry=own(new THREE.ExtrudeGeometry(shape,{depth:28,bevelEnabled:false,steps:1}))
      geometry.translate(0,0,-28)
      const solid=new THREE.Mesh(geometry,material)
      solid.renderOrder=1;world.add(solid)
    }
    renderer.setRenderTarget(target)
    renderer.render(world,eye);renderer.setRenderTarget(null)
    for(const res of resources)res.dispose()
  }
  return {bake,resize:(w,h)=>renderer.setSize(w,h,false),draw:(view,time,spot)=>{
    uniforms.player.value.set(...spot)
    uniforms.view.value.set(...view);uniforms.time.value=time;renderer.render(post,quad)
  }}
}

// Static reflections for a WebGL-disabled browser. Use the same polygons.
function flat(canvas) {
  const g=canvas.getContext('2d'), paint=painter(1)
  const source=document.createElement('canvas')
  source.width=W;source.height=H
  const c=source.getContext('2d')
  return {
    bake(a,imgs) {
      const {rear,faces}=paint(a,imgs)
      c.drawImage(rear,0,0)
      for(const t of a.terrain)for(const rings of parts(t)){
        c.save();c.beginPath()
        for(const ring of rings){
          c.moveTo(ring[0][0],TOP-ring[0][1])
          for(const [x,y] of ring)c.lineTo(x,TOP-y)
          c.closePath()
        }
        c.clip('evenodd')
        c.drawImage(faces,0,0)
        c.restore()
      }
      for(let i=0;i<DEEP;i++)c.drawImage(source,0,TOP-1-2*i,W,1,Math.sin(i*4)*i/9,TOP+i,W,1)
      c.fillStyle='#051123a6';c.fillRect(0,TOP,W,DEEP)
    },
    resize(w,h){canvas.width=w;canvas.height=h},
    draw([x,y,w,h]){g.drawImage(source,x,TOP-y-h,w,h,0,0,canvas.width,canvas.height)}
  }
}

export function viewer(canvas,mask,images) {
  const mq=matchMedia('(prefers-reduced-motion: reduce)')
  let gpu=!!canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'})
  const render=gpu?stage(canvas):flat(canvas)
  let world,zoom=1,center=[W/2,TOP-H/2],view=[0,-DEEP,W,H],last=0,dirty=true
  const overlay=mask.getContext('2d')
  let spot=[-9999,-9999,0,0]
  function drawMask(){
    const g=overlay
    g.resetTransform();g.clearRect(0,0,mask.width,mask.height)
    if (!world||mask.hidden) return
    const [x,y,w,h]=view
    const s=mask.width/w
    g.setTransform(s,0,0,-mask.height/h,-x*s,mask.height*(1+y/h))
    g.fillStyle='#080915ad';g.fillRect(0,-DEEP,W,H)
    for(const t of world.terrain)for(const rings of parts(t)){
      g.beginPath()
      for(const ring of rings){g.moveTo(...ring[0]);for(const [a,b] of ring)g.lineTo(a,b);g.closePath()}
      g.fillStyle='#65718a80';g.fill('evenodd')
      g.strokeStyle='#ffe4ac';g.lineWidth=2/s;g.stroke()
    }
    g.strokeStyle='#5fcfe9';g.lineWidth=1.4/s;g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.stroke()
    for(const p of world.actors||world.starts){
      if(p.dead)continue
      g.strokeStyle=p.team?'#40f2ff':'#ff3978'
      g.strokeRect(p.x-8,p.y,16,45)
      g.fillStyle=g.strokeStyle;g.beginPath();g.arc(p.x,p.y,4/s,0,Math.PI*2);g.fill()
    }
  }
  function frame(){
    const aspect=canvas.clientWidth/canvas.clientHeight
    const h=Math.min(H,W/aspect)/zoom,w=h*aspect
    center=[clamp(center[0],w/2,W-w/2),clamp(center[1],-DEEP+h/2,TOP-h/2)]
    view=[center[0]-w/2,center[1]-h/2,w,h]
    dirty=true;drawMask()
  }
  function resize(){
    const dpr=Math.min(2,devicePixelRatio,2700/canvas.clientWidth)
    mask.width=Math.round(canvas.clientWidth*dpr);mask.height=Math.round(canvas.clientHeight*dpr)
    render.resize(mask.width,mask.height);frame()
  }
  function tick(now){
    if(!document.hidden && world && (dirty || (gpu&&!mq.matches&&now-last>=1000/30-1))){
      render.draw(view,mq.matches?0:now*.001,spot);last=now;dirty=false
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  resize();new ResizeObserver(resize).observe(canvas)
  return {
    gpu,drawMask,
    illuminate(x,y,team,opacity){
      if(spot[0]!==x||spot[1]!==y||spot[2]!==team||spot[3]!==opacity)dirty=true
      spot=[x,y,team,opacity]
    },
    set(a){world=a;render.bake(a,images);frame()},
    get view(){return view},get zoom(){return zoom},
    focus(x,y=center[1],z=zoom){center=[x,y];zoom=clamp(z,1,3.5);frame()},
    pan(dx,dy){center[0]-=dx*view[2]/canvas.clientWidth;center[1]+=dy*view[3]/canvas.clientHeight;frame()},
    magnify(z,u=.5,v=.5){
      const current=zoom,target=clamp(z,1,3.5)
      center[0]+=(u-.5)*view[2]*(1-current/target)
      center[1]-=(v-.5)*view[3]*(1-current/target)
      zoom=target;frame()
    }
  }
}
