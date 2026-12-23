/* ==== VOICES: the squad talks, a little ====
   Draw-only. The sim calls voice(); nothing here is state, and lines are picked with RR so no two devices need agree.
   Rare on purpose: VOICE.gap seconds apart at least, and most chances are passed up (VOICE.odds). */
const VOICE={gap:9,odds:{miss:.4,kill:.3,drown:.45,fell:.75,ff:.8,hurt:.45,last:1,floor:.8,idle:1,back:1,full:.7,multi:.8},hold:2.6,cps:34};
const LINES={
  miss:['Wind.','Ranging shot.','Nobody saw that.','That was a warning.','It pulls left.','I meant that.'],
  kill:['Next.','Sit down.','One less.','Stay down this time.','Sleep.'],
  drown:['Can\u2019t swim in plate.','Mind the step.','Watch your footing.'],
  multi:['Did you all see that?','Ring the bell.','Stand closer together next time.'],
  fell:['{n}. No.','{n} owed me money.','Leave the helmet. {n} would want the helmet.','I\u2019ll tell them about {n}.','Keep moving. {n} would.','That should\u2019ve been me.'],
  ff:['That was me.','Sorry, {n}.','{n} was in the way.'],
  hurt:['I\u2019m fine.','Is that all mine?','Still got one good arm.','It only hurts when I stand.'],
  last:['Just me, then.','Somebody remember this.','Four of us came up here.'],
  floor:['How many stairs is it?','Water\u2019s higher than yesterday.','Smells like a church.','Who\u2019s counting floors?','Listen. No birds.','I don\u2019t like the quiet.'],
  idle:['Any time.','We\u2019re all waiting.','Take the shot.'],
  back:['How long was I out?','I saw the bottom.','You came back for me.'],
  full:['Look up.','It\u2019s whole again.']};
const VOX={now:[],last:-99,used:{},turn:-1,shot:0,idle:0};
function voice(k,t,name){if(!t||!t.alive||t.risen||t.gk||S.train||S.phase==='title'||VOX.now.length)return;if(time-VOX.last<VOICE.gap&&time>=VOX.last&&k!=='fell'&&k!=='last')return;if(RR()>(VOICE.odds[k]||.4))return;
  let L=LINES[k].filter(l=>!VOX.used[l]);if(!L.length){for(const l of LINES[k])VOX.used[l]=0;L=LINES[k]}const l=L[RR()*L.length|0];VOX.used[l]=1;VOX.last=time;VOX.now=[{t,s:l.replace('{n}',name||''),at:time+(k==='fell'?1.5:.5),k}]}
const voicePal=(t,not)=>{const L=troopers.filter(o=>o.alive&&o.team===t.team&&o!==t&&o!==not&&!o.risen);return L.length?L[RR()*L.length|0]:null};
function voiceKill(t,aby){const a=S.active,multi=a&&a.alive&&!a.risen&&foe(a.team,t.team)&&S.feat&&S.feat.n===S.turnN&&S.feat.k>=2;if(multi&&VOX.now.length&&VOX.now[0].k==='fell')VOX.now=[];/* on a multi-kill the shooter gets the line */if(!t.risen&&!multi){const p=voicePal(t);if(p){const left=troopers.filter(o=>o.alive&&o.team===t.team).length;if(a&&a.team===t.team&&a!==t&&a.alive)voice('ff',a,t.name);else if(left===1)voice('last',p,t.name);else voice('fell',p,t.name)}}
  if(a&&a.alive&&foe(a.team,t.team)&&!a.risen){const n=S.feat&&S.feat.n===S.turnN?S.feat.k:1;voice(n>=2?'multi':aby?'drown':'kill',a)}}
function voiceHurt(t,d){if(!t.risen&&t.hp>0&&t.hp<=35&&d>=15)voice('hurt',t)}
function voiceTurn(){VOX.shot=0;VOX.idle=0;const a=S.active;if(a&&!a.risen&&S.cfg&&S.cfg.gaunt&&GT&&GT.vf!==GT.floor){GT.vf=GT.floor;voice('floor',voicePal(a)||a)}}
function voiceTurnEnd(){const a=S.active,st=S.stats;if(a&&a.alive&&!a.risen&&S.fired&&st&&st.turn===0&&!isCPU()&&['shell','grenade'].includes((WP[a.atk]||{}).kind))voice('miss',a)}
function voiceDraw(s){if(S.phase==='aim'&&!S.armed&&!isCPU()&&S.active){VOX.idle+=FRAME_DT||0;if(VOX.idle>24){VOX.idle=-60;voice('idle',voicePal(S.active)||S.active)}}
  for(const v of VOX.now){const u=time-v.at;if(u<0)continue;if(!v.t.alive||u>VOICE.hold+v.s.length/VOICE.cps){VOX.now=[];return}
    const n=Math.min(v.s.length,Math.ceil(u*VOICE.cps)),f=Math.min(1,(VOICE.hold+v.s.length/VOICE.cps-u)*3);ctx.font=`600 ${13*s}px "Chakra Petch",monospace`;const w=ctx.measureText(v.s).width+16*s,h=22*s,tx=v.t.x,x=clamp(tx,cam.x+w/2+8*s,Math.max(cam.x+w/2+8*s,cam.x+cw*s-w/2-8*s)),y=clamp(v.t.y-(v.t.bh?v.t.bh+12:30)-32*s,cam.y+(coarse?190:210)*s,cam.y+ch*s-150*s);if(tx<cam.x-40||tx>cam.x+cw*s+40)continue;
    ctx.globalAlpha=f;ctx.fillStyle='#07090f';ctx.fillRect(x-w/2-1.5*s,y-h-1.5*s,w+3*s,h+3*s);ctx.fillStyle='#e6e4de';ctx.fillRect(x-w/2,y-h,w,h);ctx.beginPath();{const q=clamp(tx,x-w/2+8*s,x+w/2-8*s);ctx.moveTo(q-5*s,y-.5*s);ctx.lineTo(q+5*s,y-.5*s);ctx.lineTo(q,y+6*s)}ctx.fill();
    ctx.fillStyle='#10131b';ctx.textAlign='left';ctx.fillText(v.s.slice(0,n),x-w/2+8*s,y-h/2+4.6*s);ctx.textAlign='center';ctx.globalAlpha=1}}
