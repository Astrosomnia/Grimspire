// Tiny, offline sound palette. Create audio only in a user gesture.
export function score(){
  let ctx,master,noise,on=true
  function unlock(){
    if(!on||!window.AudioContext)return
    if(!ctx){
      try{
        ctx=new AudioContext()
        master=ctx.createGain();master.gain.value=.45;master.connect(ctx.destination)
        noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
        const a=noise.getChannelData(0)
        for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
      }catch{on=false;return}
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }
  function note(from,to,duration,volume,type='sine',wait=0){
    const start=ctx.currentTime+wait
    let voice,out
    if(type==='noise'){
      voice=ctx.createBufferSource();voice.buffer=noise
      out=ctx.createBiquadFilter();out.type='lowpass';voice.connect(out)
    }else{voice=ctx.createOscillator();voice.type=type;out=voice}
    out.frequency.setValueAtTime(from,start)
    out.frequency.exponentialRampToValueAtTime(to,start+duration)
    const v=ctx.createGain();v.gain.setValueAtTime(.0001,start)
    v.gain.linearRampToValueAtTime(volume,start+.009)
    v.gain.exponentialRampToValueAtTime(.0001,start+duration)
    out.connect(v);v.connect(master);voice.start(start);voice.stop(start+duration+.01)
  }
  function play({kind,team}){
    if(!on||!ctx)return
    const chime=team?440:330
    switch(kind){
      case 'turn': note(chime,chime,.52,.13);note(chime*1.5,chime*1.5,.74,.11,'sine',.1);break
      case 'launch':note(210,48,.35,.6);note(870,165,.32,.24,'triangle');note(4600,490,.2,.28,'noise');break
      case 'break':note(134,29,.63,.79);note(7400,115,.72,.64,'noise');note(1700,100,.63,.27,'noise',.09);break
      case 'splash':note(2300,410,.57,.5,'noise');note(148,43,.36,.31);break
      case 'hurt':note(1300,340,.26,.15,'triangle');break
      case 'jump':note(95,224,.15,.16);break
      case 'boost':note(170,660,.24,.18,'triangle');note(1800,540,.17,.13,'noise');break
      case 'land':note(90,38,.13,.15);break
      case 'end':for(const [i,f] of [165,247,330,392,494].entries())note(f,f,2.25,.13,'sine',.17*i)
    }
  }
  return {unlock,play,set(enabled){on=enabled;if(master)master.gain.value=enabled?.45:0;if(enabled)unlock()}}
}
