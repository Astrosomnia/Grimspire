import {sheet} from './stage.mjs'
import {trooper} from './paint.mjs'
import {RADIUS} from './motion.mjs'

export function cast(canvas){
  const p=sheet(0,canvas),{g,oval,line,poly,glow}=p
  const quiet=matchMedia('(prefers-reduced-motion: reduce)')
  let effects=[]
  function signal(e,now){
    if(quiet.matches)return
    const blast=e.kind==='break',water=e.kind==='splash'
    const color=water?'#bceaff':blast?'#ffb370':e.team?'#24eaff':'#ff2c62'
    effects.push({...e,now,color,blast,water})
  }
  function particle(e,t){
    const {x,y,blast,water,color}=e
    const count=blast?38:water?22:9
    g.save()
    g.globalAlpha=Math.max(0,1-t*1.6)
    if(t<.2 && blast)glow(x,y,108,108,'#ffb14e80')
    if(water)oval(x,0,t*130,t*9,color,1.5)
    if(e.kind==='boost')oval(x,y+11,4+t*30,2+t*15,color,2)
    for(let i=0;i<count;i++){
      const angle=i*2.4+e.x,speed=12+(i*53)%126, vx=Math.cos(angle)*speed
      const vy=water?speed*1.8:blast?speed*1.55+40:75-i*6
      const ax=x+vx*t+(blast?Math.cos(angle)*46:0)
      const ay=y+t*vy-t*t*366+(blast?Math.sin(angle)*43:0)
      if(ay<0)continue
      if(blast&&i%3){
        const w=3+(i%6)
        poly([[ax-w,ay],[ax+w,ay+4],[ax,ay-w]],i%2?'#312633':'#090e1a')
        line([[ax-w,ay],[ax+w,ay+4]],'#eab897',1)
      }else line([[ax,ay],[ax+vx*.018,ay+(vy-730*t)*.018]],color,1.7)
    }
    g.restore()
  }
  function draw(s,view,w,h,now,aim){
    const [x,y,width,height]=view
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;g.lineJoin='round'}
    g.resetTransform();g.clearRect(0,0,w,h)
    g.setTransform(w/width,0,0,-h/height,-x*w/width,h*(1+y/height))
    const time=quiet.matches?0:now
    for(let i=0;i<s.actors.length;i++){
      const a=s.actors[i], neon=a.team?'#21e5ff':'#ff265f'
      if(a.respawn)continue
      const active=i===s.active
      if(a.grounded)glow(a.x,a.y+2,active?50:28,12,neon+'71')
      trooper(p,a,time+i)
      if(active && !document.body.classList.contains('clean')){
        const xx=a.x,yy=a.y+66+Math.sin(time*4)*2.4
        const size=Math.max(8,5*width/canvas.clientWidth)
        const mark=[[xx-size,yy+size*.6],[xx,yy],[xx+size,yy+size*.6]]
        line(mark,'#0c0b16',6.5);line(mark,'#fff5da',3.3)
        glow(xx,yy+6,17,13,neon+'5a')
        if(a.boost)oval(xx,yy+9,2.4,2.4,'#fff2cc')
      }
    }
    effects=effects.filter(e=>now-e.now<.625)
    for(const e of effects)particle(e,now-e.now)
    if(aim){
      g.setLineDash([5,5])
      oval(aim.x,aim.y,RADIUS,RADIUS,'#fff1ce',1.8);g.setLineDash([])
      oval(aim.x,aim.y,3,3,'#fff1ce')
    }
  }
  return {draw,signal,clear(){effects=[]}}
}
