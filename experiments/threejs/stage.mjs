import {W,TOP,DEEP,random} from './arena.mjs'

// Layer artwork is drawn once per arena with positive Y up.
export function sheet(scale) {
  const c=document.createElement('canvas')
  c.width=W*scale;c.height=(TOP+DEEP)*scale
  const g=c.getContext('2d')
  g.setTransform(scale,0,0,-scale,0,TOP*scale)
  g.lineJoin='round'
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  function path(p){g.beginPath();for(const [x,y] of p)g.lineTo(x,y)}
  function poly(p,color){path(p);g.closePath();g.fillStyle=color;g.fill()}
  function line(p,color,w=1){path(p);g.lineWidth=w;g.strokeStyle=color;g.stroke()}
  function gradient(x,y,u,v,...colors){
    const l=g.createLinearGradient(x,y,u,v)
    colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c))
    return l
  }
  function oval(x,y,w,h,color,stroke=0){
    g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2)
    if(stroke){g.strokeStyle=color;g.lineWidth=stroke;g.stroke()}
    else{g.fillStyle=color;g.fill()}
  }
  function glow(x,y,w,h,color){
    g.save();g.translate(x,y);g.scale(w,h);g.globalCompositeOperation='lighter'
    const l=g.createRadialGradient(0,0,0,0,0,1)
    l.addColorStop(0,color);l.addColorStop(.33,color.slice(0,7)+'25');l.addColorStop(1,color.slice(0,7)+'00')
    rect(-1,-1,2,2,l);g.restore()
  }
  function stamp(img,x,y,w,h,alpha=1,flip=false){
    g.save();g.globalAlpha=alpha;g.translate(flip?x+w:x,y+h)
    g.scale(flip?-1:1,-1);g.drawImage(img,0,0,w,h);g.restore()
  }
  return {c,g,rect,path,poly,line,oval,gradient,glow,stamp}
}
function sky(p,a,images) {
  const {g,rect,stamp,poly,line,gradient,oval,glow}=p
  const r=random(a.seed^0xa73f), mx=r.int(500,1240), my=r.int(513,600), rad=r.int(106,148)
  const hue=r.pick(['#e73557','#e12555','#b93864','#d03850','#c92658'])
  rect(0,-160,W,TOP+170,gradient(0,-80,0,TOP,'#7ca8b3','#b27991','#f48b85',hue,'#261630'))
  glow(mx,my,580,460,'#ff394c7a')
  const flip=r()<.5
  stamp(images.clouds,0,100,W,785,.5,flip)
  g.save()
  g.beginPath();g.arc(mx,my,rad,0,Math.PI*2);g.clip()
  rect(mx-rad,my-rad,2*rad,rad*2,'#bc143e')
  g.globalCompositeOperation='screen'
  stamp(images.moon,mx-rad-4,my-rad-4,2*rad+8,2*rad+8)
  g.globalCompositeOperation='lighter'
  stamp(images.moon,mx-rad-4,my-rad-4,2*rad+8,2*rad+8,.51)
  g.restore()
  stamp(images.clouds,-20,r.int(65,160),W+50,650,.46,!flip)
  function tower(x,y,w,col){
    rect(x-w/2,-8,w,y+8,col)
    for(let j=-2;j<=2;j++){
      const tx=x+j*w*.24, ty=y+(2-Math.abs(j))*w*.56+r()*w*.44
      rect(tx-w*.063,y-w,w*.126,ty-y+w,col)
      poly([[tx-w*.084,ty],[tx,ty+w*(j===0?1.3:.54)],[tx+w*.084,ty]],col)
    }
    for(let j=0;j<12;j++)rect(x+r()*(w-6)-w/2+2,y-r()*104,1+r(),r.int(2,16),'#ff659860')
  }
  g.save();g.globalAlpha=.26
  for(let i=0;i<60;i++)tower(r()*W,r.int(155,357),r.int(9,44),'#46223e')
  g.restore()
  stamp(images.far,-85,15,W+175,610,.95,flip)
  rect(0,0,W,420,gradient(0,0,0,420,'#68b2c2','#4f718a7e','#ac496900'))
  g.save();g.globalAlpha=.5
  for(let k=0;k<4;k++){
    const x=r.int(-90,1530), y=r.int(208,343), n=r.int(3,7), s=r.int(42,64), col='#29273e'
    for(let j=0;j<n;j++){
      const b=x+j*s
      rect(b,y-8,s,10,col);rect(b-4,0,8,y+6,col)
      for(const d of [-1,1]) poly([[b+d*3,y-56],[b+d*9,y-27],[b+d*20,y-12],[b+d*s*.54,y-7],[b,y-6]],col)
      for(let u=0;u<s;u+=7)rect(b+u,y+1,2,4,col)
    }
    tower(x,y+r.int(26,90),r.int(26,52),col)
    tower(x+s*n,y+r.int(18,72),r.int(24,40),col)
  }
  g.restore()
  rect(0,0,W,180,gradient(0,0,0,180,'#7fbbcb','#628ea75c','#4f789a00'))
  glow(mx,60,484,155,'#ff5b731f')
  for(let i=0;i<8;i++){
    const x=mx+rad+r.int(32,200),y=my+r.int(-52,35),q=r()*.68+.4
    line([[x-5*q,y+q*1.4],[x-2*q,y+q],[x,y-q],[x+2*q,y+2*q],[x+4*q,y+3*q]],'#2a1935db',q)
  }
}
const iron='#100e1b',seam='#090c16'
export function gothic(x,b,w,h) {
  const s=b+h-w*.86
  return [[x-w/2,b],[x-w/2,s],[x-w*.46,s+w*.25],[x-w*.34,s+w*.49],
    [x-w*.16,s+w*.74],[x,b+h],[x+w*.16,s+w*.74],[x+w*.34,s+w*.49],
    [x+w*.46,s+w*.25],[x+w/2,s],[x+w/2,b]]
}
function pillar(p,x,b,t,w) {
  const {rect,gradient}=p
  if(t<=b)return
  const metal=gradient(x-w/2,b,x+w/2,b,'#544455','#1c1a2c','#393142','#131624','#090d19')
  rect(x-w/2,b,w,t-b,metal)
  for(let i=b;i<t;i+=18) rect(x-w/2,i,w,1,'#070911ac')
  rect(x-w*.33,b,w*.11,t-b,'#99859753');rect(x+w*.12,b,w*.1,t-b,'#0607168a')
  for(const y of [b+10,b+14,t-10,t-5]){
    rect(x-w*.66,y,w*1.32,4,metal);rect(x-w*.66,y+4,w*1.32,.9,'#ac8582')
  }
}
function chain(p,ax,ay,bx,by,sag,weight=2) {
  const {line,oval}=p,n=Math.ceil(Math.hypot(bx-ax,by-ay)/8)
  let last=[ax,ay]
  for(let i=1;i<=n;i++){
    const t=i/n,pt=[ax+t*(bx-ax),ay+t*(by-ay)-4*t*(1-t)*sag]
    line([last,pt],seam,weight)
    if(i%2)oval(pt[0],pt[1],weight*.78,weight*1.17,iron,1)
    last=pt
  }
}
function lantern(p,x,y,h) {
  const {rect,glow,oval,line,poly}=p
  line([[x,y+h],[x,y+6]],iron,1.6)
  glow(x,y,94,92,'#ff6f2143')
  poly([[x-7,y+6],[x,y+13],[x+7,y+6]],iron)
  oval(x,y,4.2,7.4,'#fff7bd')
  rect(x-6,y-7,12,2,iron);rect(x-9,y+5,18,2,iron)
  for(const d of [-1,1])line([[x+d*6,y+5],[x+d*4,y-6]],iron,1.4)
  glow(x,y,34,32,'#ff762674')
}
function flag(p,x,y,team,r,scale=1) {
  const {g,rect,poly,line,oval,gradient}=p
  g.save();g.translate(x,y);g.scale(scale,scale)
  const bg=team?'#053c53':'#60152c',rim=team?'#44dfff':'#fa598b',end=-r.int(77,110)
  rect(-24,-3,48,3,'#060812');rect(-25,0,50,1,'#957987')
  poly([[-17,-3],[17,-3],[17,end+12],[13,end+6],[13,end+30],[9,end+17],[4,end+10],[0,end],[-8,end+15],[-10,end+23],[-15,end+5],[-17,end+25]],
    gradient(-17,0,17,0,iron,bg,'#170f20',bg,iron))
  line([[-13,-5],[-13,end+31],[0,end+12],[13,end+31],[13,-5]],rim+'91',1)
  oval(0,-36,9,9,rim,1.3);line([[0,-15],[0,-60]],rim,1.6)
  if(team)line([[-11,-36],[11,-36]],rim)
  else line([[-12,-20],[0,-37],[12,-20]],rim,1.2)
  g.restore()
}
function rose(p,x,y,w,tint) {
  const {g,oval,line,glow}=p
  g.save();g.translate(x,y)
  oval(0,0,w+2,w+2,seam);oval(0,0,w,w,'#554656',3)
  oval(0,0,w-3,w-3,tint+'75',1.5)
  for(let i=0;i<12;i++){
    g.rotate(Math.PI/6)
    oval(0,w*.62,w*.147,w*.276,tint+'94')
    oval(0,w*.62,w*.147,w*.276,'#090c18',1.65)
    line([[0,0],[w*.18,w*.78]],seam,1.2)
  }
  oval(0,0,w*.32,w*.32,seam);oval(0,0,w*.217,w*.217,tint+'ce',1.5)
  glow(0,0,w*2.8,w*2.8,tint+'39')
  g.restore()
}
function machinery(p,x,y,w,h,team) {
  const {g,rect,line,gradient,oval}=p
  g.save();g.translate(x,y)
  const tint=team?'#38d6ff':'#ff3175'
  for(let i=0;i<3;i++){
    const xx=w*.22+i*12, top=h*(.48+i*.14)
    const run=[[xx,-20],[xx,top-10],[xx+6,top-2],[xx+13,top],[w,top]]
    line(run,seam,11);line(run,'#342537',7);line(run.map(([u,v])=>[u-1,v+2]),'#81616a',1.4)
    for(let k=0;k<top-12;k+=23){
      rect(xx-6,k,12,4,seam);rect(xx-6,k+4,12,1,'#986457')
    }
  }
  const u=w*.68,v=h*.37
  oval(u,v,18,18,iron);oval(u,v,16,16,gradient(u-10,v+16,u+4,v-16,'#78606a','#1d1622'),4)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    line([[u,v],[u+Math.cos(a)*15,v+Math.sin(a)*15]],'#674254',2)
  }
  oval(u,v,6,6,iron);oval(u,v,3,3,tint,1.4)
  g.restore()
}

function dress(p,a,r) {
  const {g,rect,poly,line,gradient,glow,path,oval}=p
  const galleries=a.terrain.filter(t=>t.kind==='gallery')
  function highest(x,g) {
    let y=-18
    for (const t of galleries) if(t!==g && t.y<g.y && x>=t.left && x<=t.right) y=Math.max(y,t.y)
    return y
  }
  for(const t of galleries){
    const {cuts,y}=t
    const team=(t.left+t.right)/2>=W/2, color=team?'#21e2ff':'#ff2d67'
    const style=r.pick(['glass','works','open','open'])
    for(let j=0;j<cuts.length-1;j++){
      const l=cuts[j],b=cuts[j+1],w=b-l,m=(l+b)/2,low=highest(m,t)
      const h=a.ground[t.first+j], base=Math.max(low,h), rise=y-base
      if(style!=='open'&&r()<.81){
        const window=gothic(m,base-10,w*.64,rise-13)
        rect(l,low,w,y-low,gradient(l,low,l,y,'#182437','#292535','#110f1f'))
        if(style==='works'){
          rect(l,base,w,rise,gradient(l,base,l,y,'#252237','#110f1b'))
          machinery(p,l,base,w,rise,team)
        } else {
          poly(window,gradient(l,base,l,y,'#1d2b3c','#13131f'))
          const ww=Math.min(14,w*.16)
          for(let k=-1;k<=1;k++){
            const wx=m+k*ww*1.5, bot=base+5, height=Math.max(24,rise*.67-(k?24:8))
            const slit=gothic(wx,bot,ww,height)
            poly(slit,gradient(wx,bot,wx,bot+height,color+'23',color+'c5',color+'90'))
            line(slit,seam,2.3);rect(wx-1,bot,2,height,iron)
            for(let v=bot+14;v<bot+height-12;v+=18)rect(wx-ww/2,v,ww,1.5,seam)
          }
          glow(m,base+rise*.4,95,rise*.68,color+'2d')
        }
        line(window,'#14101e',9);line(window,'#554456',2)
      }
      // Recessed piers belong behind the playable cross-section.
      for(const x of j?[b]:[l,b]){
        const bottom=highest(x,t)
        pillar(p,x,bottom-6,y-6,19)
        for(const d of [-1,1]) {
          if(x===t.left&&d===-1 || x===t.right&&d===1)continue
          line([[x+d*7,y-97],[x+d*8,y-69],[x+d*13,y-51],[x+d*25,y-31],[x+d*41,y-20]],iron,6)
        }
      }
      if(r()<.26 && rise>113)lantern(p,m,y-68,54)
      else if(r()<.26)chain(p,l+5,y-27,b-5,y-29,r.int(44,72))
      if(r()<.25)flag(p,l+5,y-16,team,r,.87)
    }
    const slots=cuts.slice(1).map((v,j)=>[cuts[j],v]).filter(([l,b])=>
      !galleries.some(g=>g.y>y&&g.left<b&&g.right>l)&&!a.starts.some(u=>u.y===y&&u.x>l&&u.x<b))
    if(slots.length && r()<.82 && y<500){
      const [l,b]=r.pick(slots),x=(l+b)/2,w=b-l-15,h=r.int(110,162)
      const arc=gothic(x,y,w,h)
      g.save()
      const broken=r()<.42
      if(broken){path([[l-25,y-8],[b+30,y-8],[b+15,y+h*.27],[x+14,y+h*.52],[x+24,y+h*.6],[l+36,y+h+20],[l-25,y+h+45]]);g.closePath();g.clip()}
      line(arc,seam,18);line(arc,'#382f41',12);line(arc,'#150f20',5);line(arc,'#8c6576',1.2)
      const rr=w*.31
      rose(p,x,y+h-rr-13,rr,color)
      for(let k=-1;k<=1;k++) {
        const sub=gothic(x+k*w*.298,y,w*.28,h-rr*2-8)
        line(sub,'#100e1c',6);line(sub,'#514252',2)
      }
      for(const d of [-1,1]){
        const xx=x+d*w/2, yy=y+h-26
        pillar(p,xx,y,yy,15)
        poly([[xx-9,yy-3],[xx,yy+32],[xx+9,yy-3]],'#15111e')
        line([[xx-9,yy-3],[xx,yy+32]],'#9f6274',1.6)
        oval(xx,yy+33,2.8,3.7,iron)
      }
      g.restore()
      if(!broken && r()<.7) flag(p,l+6,y+h-26,team,r,.86)
    }
    for(const x of cuts) if(!galleries.some(g=>g.y>y&&x>=g.left&&x<=g.right)&&r()<.5){
      const h=r.int(14,36)
      pillar(p,x,y,y+h,11)
      poly([[x-6,y+h],[x,y+14+h],[x+6,y+h]],'#16121b')
      oval(x,y+h+11,2.7,3.5,'#1a1123')
    }
  }
  const lower=galleries.filter(t=>t.level===1)
  for(let i=1;i<lower.length;i++){
    const a=lower[i-1],b=lower[i],gap=b.left-a.right
    if(r()<.52&&gap<365 && Math.abs(a.y-b.y)<135){
      chain(p,a.right,a.y-24,b.left,b.y-24,gap*.25,2.8)
      if(r()<.5)chain(p,a.right,a.y-29,b.left,b.y-24,gap*.35,1.4)
    }
  }
}

export function backdrop(arena,images,scale) {
  const p=sheet(scale)
  sky(p,arena,images)
  dress(p,arena,random(arena.seed^0xc1cb25))
  return p.c
}
