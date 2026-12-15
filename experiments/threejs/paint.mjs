import {W,random} from "./arena.mjs"
import {sheet,gothic,backdrop,expose} from "./stage.mjs"
const iron="#100e1b", seam="#090c16"

const stone=['#242438','#262538','#171a27','#2c2938','#211e2e','#201d2d','#191827','#22202f']
const rock=['#191827','#161929','#131625','#232132','#262132','#141725','#1e1d2b','#221f2e','#1a1725']
const edge=(x)=>x>W*.56?'#94c7df':'#e9969d'

function block(p,r,x,y,w,h) {
  const {poly,rect,line}=p
  const c=r.pick(stone), d=r()*2.4+.6
  rect(x,y,w,h,seam)
  poly([[x+1,y+1],[x+1,y+h-d],[x+d,y+h],[x+w-1,y+h-1],[x+w-1,y+2]],c)
  line([[x+1,y+3],[x+1,y+h-d],[x+d,y+h-1],[x+w-2,y+h-1]],'#b39aaa48',1)
  rect(x+3,y+2,w-6,h*.28,'#00001026')
}
function rubble(p,r,x,y,w,h) {
  const {poly,line}=p
  const top=y+h, cut=x+w*r.pick([.14,.31,.5]), highlight=top-h*r()*.34
  const ridge=[[x,y+h*.56],[cut,top],[x+w*.84,highlight],[x+w,y+h*.24]]
  poly([...ridge,[x+w*.85,y],[x+w*.11,y-h*.1]],seam)
  poly([...ridge,[x+w*.81,y+2],[x+w*.16,y+1]],r.pick(rock))
  poly([ridge[0],ridge[1],ridge[2],[cut+w*.09,top-h*.26]],'#82708845')
  poly([ridge[1],[cut+w*.09,top-h*.26],[x+w*.24,y+1],[x+w*.09,y]],'#a4adbd19')
  line([ridge[0],ridge[1],ridge[2]],'#ac8ca446',1.1)
}
function cliff(p,r,t){
  const {line,poly,gradient,rect,glow}=p
  const {left,right,top,high}=t
  rect(left,-60,right-left,high+80,'#131320')
  // Offset the fracture courses to break the grid. Cut with the actual skyline.
  for(let y=-48;y<high;y+=r.int(26,41)){
    for(let x=left-40;x<right;){
      const w=r.int(28,96)
      rubble(p,r,x,y,w+6,r.int(37,66));x+=w
    }
  }
  for(let i=1;i<top.length;i++){
    const [x,y]=top[i-1], [b,v]=top[i]
    const depth=r.int(14,32)
    const lip=[[x,y],[b,v],[b-4,v-r.int(3,12)],[(x+b)*.5,y+(v-y)*.5-depth],[x+3,y-11]]
    poly(lip,r.pick(stone))
    line([[x,y-3],[b,v-3]],'#887281',3)
    if(v===y&&b-x>=36){
      block(p,r,x,y-11,b-x,11)
      rect(x+1,y-3,b-x-2,3,edge(x)+'52')
    } else {
      for(let u=0;u<8;u++){
        const k=r(),xx=x+k*(b-x),yy=y+k*(v-y)
        line([[xx,yy-4],[xx-3,yy-12],[xx+1,yy-18]],'#00031672',1.4)
      }
    }
  }
  for(let i=1;i<top.length-1;i++){
    if(r()<.45)continue
    const [x,y]=top[i]
    for(let j=0;j<6;j++)rubble(p,r,x+r.int(-23,27),y-r.int(15,39),r.int(9,26),r.int(6,18))
  }
  rect(left,0,right-left,high,gradient(0,0,0,high,'#02091798','#16182b52','#26223506'))
  const col=left+right>W?'#22d8ff':'#fa2e70'
  if(high>68 && right-left>190){
    const [cx,cy]=r.pick(top.filter(([x,y])=>y>53))
    const ww=26, h=Math.min(82,cy-28)
    if(cx>left+34 && cx<right-34 && h>38){
      const ar=gothic(cx,-10,ww*2,h)
      line(ar,iron,12);line(ar,'#635060',7);line(ar,'#151526',3)
      poly(ar,'#060916')
      for(let j=-2;j<=2;j++)rect(cx+j*9-2,0,3,h-12-Math.abs(j)*6,'#2a2736')
      glow(cx,0,58,42,col+'3f')
    }
  }
  // Fractures and smaller scree break up the broad rock planes.
  for(let q=0;q<(right-left)*high/510;q++){
    const x=left+r()*(right-left),y=r()*high
    rubble(p,r,x,y,r.int(3,14),r.int(2,7))
    if(r()<.27)line([[x-6,y+13],[x+7,y],[x+4,y-6],[x+12,y-20]],'#090a18ab',1.7)
  }
  line(top,edge(left)+'68',3.6)
  line(top,'#f6d4c9ca',1.3)
}
// Keep the gold glint for actual tread. Cold running lights live on the
// vertical face, below the playable lip, with gaps where fittings have failed.
function patina(p,t,r,team) {
  const {rect,line,poly,glow,oval}=p
  const neon=team?'#17def9':'#ff1d63', hi=team?'#9ffaff':'#ff94b4'
  const edges=t.kind==='rock'?t.top:t.kind==='stairs'?t.poly.slice(0,-2):t.poly.slice(0,2)
  for(let j=1;j<edges.length;j++){
    const a=edges[j-1],b=edges[j],span=b[0]-a[0],rise=b[1]-a[1]
    if(!span||Math.abs(rise/span)>2)continue
    line([[a[0],a[1]-2.7],[b[0],b[1]-2.7]],'#120e18',4)
    line([a,b],'#d9ad80cf',3.4)
    line([a,b],'#fae6c9cc',1.35)
    for(let k=0;k<Math.abs(span)/8;k++){
      const f=r(),x=a[0]+span*f,y=a[1]+rise*f, size=r.int(1,5)
      poly([[x-size,y+1],[x,y-r.int(1,4)],[x+size*.2,y]],'#372434a0')
    }
  }
  if(t.kind==='gallery'){
    const y=t.y
    for(let i=t.left+7;i<t.right-14;i+=27) {
      const w=Math.min(23,t.right-6-i)
      rect(i-1,y-10,w+2,5,'#080813')
      if(r()<.25)continue
      rect(i,y-8.8,w,2.6,neon)
      rect(i+1,y-8,w-2,1,hi)
      glow(i+w/2,y-8,30,16,neon+'58')
    }
    for(const x of t.cuts){
      rect(x-6,y-31,12,24,'#10101c')
      line([[x-6,y-24],[x-6,y-7],[x+5,y-7]],'#564956',1.7)
      for(let k=0;k<3;k++)rect(x-2,y-14-k*4,4,2,k===0?hi:neon)
      glow(x,y-14,24,26,neon+'4d')
    }
  }
  // Hairline fractures follow gravity across mortar. Soot collects below them.
  for(let j=0;j<(t.right-t.left)/17;j++){
    const x=r.int(t.left,t.right),y=t.kind==='rock'?r.int(2,t.high):t.high
    const k=r.int(-9,9),d=r.int(12,35)
    const trail=[[x,y-2],[x+k,y-7],[x+k-3,y-11],[x+2*k,y-d]]
    line(trail.map(([u,v])=>[u+1,v]),'#a5a2a332',1.2)
    line(trail,'#0004149c',r()*.9+.6)
    if(r()<.5)line([trail[1],[x+k+6,y-14],[x+11,y-21]],'#06040d9b',1)
    rect(x,y-d,1+r()*4,d*.7,'#0506104a')
  }
  if(t.kind==='rock'){
    for(let j=0;j<t.top.length-1;j++){
      const [x,y]=t.top[j], [u,v]=t.top[j+1]
      if(v!==y||u-x<38||y<61||r()<.62)continue
      const tint=x<W/2?'#ff1c65':'#19dffc'
      const a=x+6,b=y-21
      line([[a,b],[a,b-19],[a+14,b-31],[a+14,b-63]],'#050715',9)
      line([[a,b],[a,b-19],[a+14,b-31],[a+14,b-63]],'#676071',3)
      rect(a-5,b-13,11,18,'#0d0e1f')
      for(let u=0;u<3;u++)rect(a-3,b-10+4*u,7,2,tint)
      glow(a,b-4,36,28,tint+'70')
    }
  }
}
function brokenRim(p,cuts){
  const {line,g}=p
  g.save()
  g.globalCompositeOperation='source-atop'
  for(const {ring,x,y} of cuts){
    // A burned fracture has different material from old weathered masonry.
    const loop=[...ring,ring[0]]
    line(loop,'#090611b0',19)
    line(loop,'#423140',9)
    line(loop,x<W/2?'#8e5857':'#537489',2.5)
    const r=random(Math.imul(x,29)^y)
    for(let i=0;i<ring.length;i++){
      const [u,v]=loop[i],[b,h]=loop[i+1]
      const dx=(u-x)/62,dy=(v-y)/62
      const length=r.int(6,24), k=r.int(-5,5)
      const end=[u+dx*length,v+dy*length]
      line([[u,v],[u+dx*4,v+dy*4],[u+dx*8+k,v+dy*8+k],end],'#080512b5',r()*2+.6)
      // The empty contour runs anticlockwise. Only a facet that catches
      // light from above gets the old stone highlight. Break it into chips.
      if(b-u>0 && Math.abs(h-v)<(b-u)*1.8){
        const f=.42+r()*.56, chip=[u+(b-u)*f,v+(h-v)*f]
        line([[u,v],[b,h]],'#a88468',3.7)
        line([[u,v],chip],'#f8e3c4',2.2)
        p.poly([chip,[chip[0]+2,chip[1]+1],[chip[0]-1,chip[1]-4]],'#352534')
      }
    }
  }
  g.restore()
}

function surfaces(arena,scale) {
  const p=sheet(scale), {g,rect,line,path,poly,gradient}=p
  const r=random(arena.seed^0x333b)
  for(const t of arena.terrain){
    g.save()
    path(t.poly);g.closePath();g.clip()
    if(t.kind==='rock')cliff(p,r,t)
    if(t.kind==='gallery'){
      const {left,right,y}=t
      rect(left,y-96,right-left,96,seam)
      for(let j=0;j<5;j++){
        for(let x=left-r.int(5,30);x<right;){
          const w=r.int(19,38);block(p,r,x,y-j*13-20,w,13);x+=w
        }
      }
      for (const arc of t.vaults){
        line(arc,'#0c0d1a',29)
        line(arc,'#554655',25)
        line(arc,'#262334',22)
        line(arc,'#191625',11)
        for(let i=1;i<arc.length-1;i++){
          const [x,v]=arc[i],d=Math.sign(4-i)
          line([[x,v],[x-8*d,v+9]],'#090a16',1.6)
          line([[x+1,v],[x-8*d+1,v+10]],'#85647c9e',1)
        }
        const x=arc[4][0]
        poly([[x-6,y-8],[x+6,y-8],[x+4,y-21],[x-4,y-21]],'#292338')
        rect(x-6,y-11,12,1.4,'#92707a')
      }
      for(let x=left;x<right;){
        const w=r.int(19,40)
        block(p,r,x,y-10,w,10)
        rect(x+.7,y-3.5,w-1.6,3.5,edge(x)+'70')
        rect(x+.7,y-1.4,w-1.6,1.4,'#ffdccada');x+=w
      }
      rect(left,y-13,right-left,2,'#090611')
      rect(left,y-16,right-left,1,'#82626e')
    }
    if(t.kind==='stairs') {
      const pts=t.poly
      poly(pts,gradient(0,t.low,0,t.high,'#101220','#2b2a39'))
      line(pts.slice(-2),'#857181',3)
      for(let j=1;j<pts.length-2;j+=2){
        const [x,y]=pts[j],[b]=pts[j+1]
        block(p,r,Math.min(x,b),y-11,Math.abs(x-b),11)
        line([pts[j],pts[j+1]],edge(x),3.2)
      }
    }
    patina(p,t,random(arena.seed^Math.imul(t.left+51,333)^t.high),t.left+t.right>=W)
    g.restore()
  }
  return p
}

// Keep the painted sheets through a sequence of edits. Only the new scar
// needs ink. Both renderers clip the sheet with the surviving terrain.
export function painter(scale){
  let current,rear,stone,count
  return (arena,images)=>{
    const cuts=arena.cuts||[]
    if(arena!==current || cuts.length<count){
      rear=backdrop(arena,images,scale)
      stone=surfaces(arena,scale)
      current=arena;count=0
    }
    if(count<cuts.length){
      const fresh=cuts.slice(count)
      expose(rear,fresh);brokenRim(stone,fresh)
      count=cuts.length
    }
    return {rear:rear.c,faces:stone.c}
  }
}

// The pose is drawn from the feet. Animation never changes collision.
export function trooper(p,a,time,casting=null) {
  const {x,y,team,face,walk,grounded,vx,vy,kick,land}=a
  const {g,poly,line,rect,glow,oval,gradient}=p, c=team?'#16eaff':'#ff2266'
  g.save();g.translate(x,y);g.scale(face*.94,.94)
  const run=Math.min(1,Math.abs(vx)/180),phase=walk*.15
  const dip=land>0?Math.sin(Math.PI*land/13)*.12:0
  if(grounded)oval(0,0,19,2,'#00000aba')
  g.scale(1+dip*.34,1-dip)
  g.transform(1,0,.065*run,1,0,0)
  if(kick>0){
    const len=kick*1.5
    poly([[-13,25],[-8,27],[-14,18-len]],c)
    poly([[-12,24],[-9,25],[-13,18-len*.68]],'#fff6da')
    glow(-12,16,25,27,c+'84')
  }
  const dark='#070917', bevel='#757390', plate='#252536'

  const cloth=team?'#122341':'#721638'
  const bright=team?'#497193':'#d33a54'
  if(team){
    oval(-7,39,14,14,dark,2.4)
    oval(-7,39,14.6,14.6,'#90ddf5',.75)
    for(let i=0;i<6;i++){
      const a=i*.78-.12
      line([[-7-14*Math.sin(a),39+14*Math.cos(a)],[-7-18*Math.sin(a),39+18*Math.cos(a)]],dark,1.9)
    }
    for(let i=0;i<3;i++){
      g.beginPath();g.moveTo(-6,32)
      g.bezierCurveTo(-13,8+i*4,-22,2+i*3,-32+i*4,6)
      g.lineWidth=1.8;g.strokeStyle=dark;g.stroke()
    }
  } else {
    g.save();g.translate(-5,34);g.rotate(-.045*Math.sin(time*3)-.17*run-.00028*vy);g.translate(5,-34)
    poly([[-4,38],[-22,34],[-36,24],[-43,22],[-35,21],[-49,12],[-30,17],[-33,11],[-15,15],[-22,9],[-6,12],[0,24]],dark)
    poly([[-4,38],[-22,34],[-36,24],[-43,22],[-31,24],[-45,14],[-26,20],[-29,14],[-13,19],[-22,12],[-4,18]],cloth)
    poly([[-5,37],[-22,33],[-41,22],[-23,28]],bright)
    line([[-40,22],[-22,34],[-4,38]],'#ffabb0',1)
    line([[-30,18],[-18,25],[-4,29]],'#350e29',2);g.restore()
  }
  for (const k of [-1,1]){
    const foot=k*(grounded?10*(1-run)+Math.cos(phase)*run*11:10)
    const lift=grounded?Math.max(0,k*Math.sin(phase))*7*run:k>0?9:2
    const knee=foot*.58+lift*.85
    line([[k*3,23],[knee,12+lift*.75],[foot,3+lift]],dark,8)
    line([[k*4,20],[knee,13+lift*.75],[foot,4+lift]],plate,4)
    rect(foot-4,lift,11,4,dark)
    line([[knee-3,11+lift*.75],[knee,13+lift*.75],[knee+3,12+lift*.75]],bevel)
  }
  if(team){
    poly([[-8,27],[-18,5],[-4,1],[3,18],[8,5],[13,6],[7,27]],cloth)
    line([[-9,24],[-15,6],[-8,3]],bright,1.2)
  }
  g.translate(0,grounded?Math.sin(time*2)*.6+run*1.35*Math.cos(phase*2):0)
  poly([[-12,37],[-5,39],[8,36],[9,26],[5,18],[-7,18],[-12,27]],dark)
  poly([[-9,34],[6,35],[8,28],[2,25],[-6,28]],plate)
  line([[-9,21],[4,20]],'#745359',2)
  poly([[-8,47],[-4,51],[4,52],[9,48],[10,39],[5,35],[-5,36]],dark)
  poly([[-7,46],[-4,50],[5,51],[8,48],[1,47]],'#414054')
  line([[-7,46],[-4,51],[4,52],[8,49]],'#c6a4b3',1.1)
  line([[-11,37],[1,34],[7,36]],bright,2.5)
  const visor=team?[[7,47],[7,39]]:[[1,45],[10,44]]
  line(visor,c,3.4);line(visor,'#fff8ed',1.4);glow(6,44,17,13,c+'9e')
  line([[6,31],[6,27]],c,2.5)
  poly([[-12,35],[-5,36],[1,31],[-6,27],[-14,28]],plate)
  line([[-13,33],[-7,36],[-2,34]],bevel,1.5)
  line([[-11,29],[-7,23],[5,28]],dark,5)
  line([[-11,30],[-7,25],[1,28]],'#4d465f',1.7)
  if(casting){
    g.save();g.translate(1,31);g.rotate(casting.angle*Math.PI/180)
    line([[0,0],[13,-3],[25,0]],dark,8)
    line([[2,1],[13,-1],[22,1]],'#645767',2)
    poly([[14,3],[22,5],[27,3],[25,0],[27,-3],[18,-5],[13,-2]],dark)
    line([[18,3],[21,2],[22,-3]],c,2)
    const n=Math.sin(time*5)*.5+3.1
    glow(30,0,21,21,c+'cc')
    oval(30,0,n+1,n+1,c);oval(30,0,n-1,n-1,'#fff9e9')
    g.restore()
  }else{
    line([[1,31],[17,24],[25,19]],dark,4.5)
    line([[6,31],[18,25]],'#726880',1.3)
    rect(12,25,2.4,2,c)
  }
  glow(7,30,13,11,c+'4e')
  g.restore()
}
