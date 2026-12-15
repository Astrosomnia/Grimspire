import {sheet} from './stage.mjs'
import {trooper} from './paint.mjs'
import {active,aim,castPath} from './duel.mjs'
import {TOP,clamp} from './arena.mjs'

const tint=['#ff326b','#22e1ff']
const milk='#fff2d9'
export function spectacle(canvas){
  const p=sheet(0,canvas),{g,oval,line,poly,glow}=p
  const quiet=matchMedia('(prefers-reduced-motion: reduce)')
  let sparks=[],trail=[],track='',preview=null
  function signal(e,now){
    if(e.kind==='launch')trail=[]
    if(['hurt','jump','boost','break','launch','splash','out','land'].includes(e.kind))
      sparks.push({...e,now})
  }
  function flash(e,t,scale){
    const {x,y,kind}=e, neon=tint[e.team]
    if(kind==='hurt'){
      g.save();g.translate(x,y+70+42*t);g.scale(scale,-scale)
      g.globalAlpha=clamp((1.18-t)*3,0,1)
      g.font='bold 19px system-ui';g.textAlign='center'
      g.lineWidth=4;g.strokeStyle='#0b0a15';g.fillStyle=milk
      g.strokeText('−'+e.lost,0,0);g.fillText('−'+e.lost,0,0);g.restore();return
    }
    const blast=kind==='break',water=kind==='splash',out=kind==='out',jump=kind==='boost'
    const color=water?'#b5e6ff':neon
    const life=blast||out?.84:water?.62:.32
    if(t>=life)return
    const f=t/life
    g.save()
    g.globalAlpha=1-f
    if(blast){
      if(f<.36){
        glow(x,y,165,165,neon+'e0');glow(x,y,112,112,'#ffe6a9ca')
        oval(x,y,57*(1-f*2.6),57*(1-f*2.6),'#fff3cdce')
      }
      const radius=33+100*(1-(1-f)*(1-f))
      oval(x,y,radius,radius,neon,3.4*(1-f))
      oval(x,y,radius-4,radius-4,'#ffeace',1.5*(1-f))
      glow(x,y,200,42,neon+'76')
    }
    if(kind==='launch')glow(x,y,95,60,neon+'bc')
    if(water)oval(x,0,150*t,13*t,color,1.5)
    if(jump)oval(x,y+8,4+t*82,2+t*18,neon,2)
    if(out)glow(x,y+22,50,135,neon+'cd')
    if(!quiet.matches)for(let i=0,n=blast?65:out?50:water?26:11;i<n;i++){
      const angle=i*2.4+e.x, speed=28+(i*53)%224
      const vx=Math.cos(angle)*speed,vy=water?speed*1.5:blast?speed*1.3+75:out?115+speed:60-i*6
      const ax=x+vx*t*(out?.36:1)+(blast?Math.cos(angle)*41:0)
      const ay=y+t*vy-t*t*(out?78:421)+(blast?Math.sin(angle)*41:0)
      if(ay<0)continue
      if(blast&&i%3){
        const w=2+(i%7)
        g.save();g.translate(ax,ay);g.rotate(i+f*(i%2?5:-5))
        poly([[-w,1],[w,4],[w*.3,-w],[-w*.8,-w*.5]],i%2?'#342736':'#090c17')
        line([[-w,1],[w,4]],'#deac8d',1.4);g.restore()
      }else if(out){
        poly([[ax-2,ay],[ax,ay+4],[ax+2,ay],[ax,ay-4]],i%4?neon:milk)
      }else line([[ax,ay],[ax+vx*.022,ay+(vy-842*t)*.022]],i%5?color:milk,1.9)
    }
    g.restore()
  }
  function guide(s){
    const a=active(s),v=aim(s),key=[a.x,a.y,v.angle,v.power,v.dir,s.turn,s.cuts.length].join('/')
    if(track!==key){track=key;preview=castPath(s,v,88,3)}
    return preview
  }
  function trace(s,scale,bright){
    const {points,hit,x,y}=guide(s)
    let prev=[active(s).x,active(s).y+29]
    for(let i=0;i<points.length;i++){
      const [u,v]=points[i]
      if(Math.hypot(u-prev[0],v-prev[1])<Math.max(12,scale*8))continue
      const r=scale*(2.1-1.05*i/points.length)
      g.globalAlpha=bright?1-i/points.length*.5:.9-.74*i/points.length
      oval(u,v,r+1,r+1,'#110c1f94')
      oval(u,v,r,r,'#fff6e1');prev=[u,v]
    }
    g.globalAlpha=1
    if(hit==='stone'||hit==='body'){
      const size=7*scale
      for(const k of [-1,1]){
        const cross=[[x-size,y-size*k],[x+size,y+size*k]]
        line(cross,'#090715',4*scale);line(cross,'#ffd6aa',2*scale)
      }
    }
  }
  function comet(s,now,scale,ymax,offset){
    const o=s.orb
    if(o)trail.push({x:o.x,y:o.y,team:o.team,now})
    trail=trail.filter(q=>now-q.now<.33)
    for(let j=1;j<trail.length;j++){
      const a=trail[j-1],b=trail[j]
      const k=1-(now-a.now)/.33
      const pts=[[a.x,a.y],[b.x,b.y]]
      g.globalAlpha=.55*k;line(pts,tint[a.team],11*k)
      g.globalAlpha=k;line(pts,'#fff5dc',3*k)
    }
    g.globalAlpha=1
    if(!o)return
    const c=tint[o.team],x=o.x,y=o.y
    if(y>ymax-offset){
      const u=ymax-offset
      poly([[x,u],[x+8*scale,u-10*scale],[x-8*scale,u-10*scale]],milk)
      glow(x,u,35,35,c+'dc')
    }else{
      glow(x,y,55,55,c+'ed')
      oval(x,y,10,10,c);oval(x,y,6.5,6.5,milk)
      oval(x,y,16,16,c,1.3)
    }
  }
  function draw(s,view,w,h,now,drag,computer){
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;g.lineJoin='round'}
    g.resetTransform();g.clearRect(0,0,w,h)
    const [x,y,width,height]=view
    g.setTransform(w/width,0,0,-h/height,-x*w/width,h*(1+y/height))
    const scale=Math.max(1,width/canvas.clientWidth)
    const t=quiet.matches?0:now
    if(s.phase==='play'&&active(s).grounded)trace(s,scale,drag)
    for(const a of s.actors){
      if(a.dead)continue
      const current=a===active(s)&&s.phase==='play', aiming=current&&a.grounded&&Math.abs(a.vx)<16
      const face=a.face
      if(aiming)a.face=aim(s).dir
      trooper(p,a,t+a.team,aiming?aim(s):null)
      a.face=face
      if(!current)continue
      const xx=a.x,yy=Math.min(a.y+68+2*Math.sin(t*4),TOP-29),size=7*scale
      const mark=[[xx-size,yy+size*.6],[xx,yy],[xx+size,yy+size*.6]]
      line(mark,'#0b0915',6*scale);line(mark,milk,2.2*scale)
      if(a.boost)oval(xx,yy+size*1.15,2.3*scale,2.3*scale,tint[a.team])
      if(computer)glow(xx,yy+size*1.15,15,14,'#00caff9a')
    }
    comet(s,now,scale,y+height,canvas.clientWidth>canvas.clientHeight*1.55?height*.154:26*scale)
    sparks=sparks.filter(e=>now-e.now<1.2)
    for(const e of sparks)flash(e,now-e.now,scale)
    if(drag&&drag.moved){
      g.resetTransform();const sx=w/canvas.clientWidth,sy=h/canvas.clientHeight
      g.scale(sx,sy)
      const pts=[[drag.x,drag.y],[drag.u,drag.v]]
      line(pts,'#0d0c1888',4);line(pts,milk,1.4)
      oval(drag.x,drag.y,5,5,milk)
      oval(drag.u,drag.v,16,16,milk,1.6)
    }
  }
  return {draw,signal,guide,clear(){sparks=[];trail=[];track='';preview=null}}
}
