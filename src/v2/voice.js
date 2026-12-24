/* ==== VOICES: the squad talks, a little ====
   Draw-only. The sim calls voice(); nothing here is state, and lines are picked with RR so no two devices need agree.
   Rare on purpose: VOICE.gap seconds apart at least, and most chances are passed up (VOICE.odds). */
const VOICE={gap:9,odds:{miss:.4,kill:.3,drown:.45,fell:.75,ff:.8,hurt:.45,last:1,floor:.8,idle:1,back:1,full:.7,multi:.8,cons:.6},hold:2.6,cps:34};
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
  full:['Look up.','It\u2019s whole again.'],
  cons:['Make it count.','Worth the glass.']};
/* and what only they would say. Three times in four a trooper reaches for one of their own.
   Ash Legion: old soldiers, tired, dry. Neon Choir: everything is music. The Hollow: already dead, unbothered. Halo Guard: proud, sorry, both at once */
const FLINES=[
 {miss:['Drop two. Again.','Barrel\u2019s cold.','In my day that hit.','Check the sights. Check them again.'],
  kill:['Carry on.','That\u2019s how it\u2019s done.','Wipe that down after.','Forty years of practice.'],
  drown:['Boots and all.','Should\u2019ve stayed on the wall.','The ward keeps its own.'],
  multi:['One shell. Count them.','Write that in the book.','Saves ammunition.'],
  fell:['{n} had the next watch. I\u2019ll take it.','Good trooper, {n}. Terrible cook.','Close the line. {n} is down.'],
  ff:['That goes on my record.','{n} will hear about this from me.'],
  hurt:['Had worse at breakfast.','Strap it. Move.','That\u2019s my good coat.'],
  last:['The Legion is still here.','One\u2019s enough to hold a door.'],
  floor:['My father fought on this stair.','Same mud. Higher up.','Boots dry? Good. Won\u2019t last.','They used to ring this bell for us.'],
  idle:['Orders?','Knees are going, sir.'],back:['Did I miss roll call?','Put me back on the wall.'],full:['Now they\u2019ll hear it in the ward.','Steady. Then all of it.'],cons:['Bless it and load it.']},
 {miss:['Flat.','Half a tone wide.','From the top.','Rest. Two. Three.'],
  kill:['And hold.','That was the low note.','Encore.','Resolved.'],
  drown:['They went under on the beat.','Listen to the bubbles. In key.','Fade out.'],
  multi:['Harmony.','That\u2019s a chord.','Everyone came in together.'],
  fell:['We\u2019re missing a tenor.','Leave a rest where {n} was.','{n} never could hold a note. I\u2019ll hold this one.'],
  ff:['Wrong page. Sorry, {n}.','{n} was standing on my cue.'],
  hurt:['I can still sing.','Something\u2019s out of tune in here.','Ringing. Lovely ringing.'],
  last:['Solo, then.','I know everyone\u2019s parts.'],
  floor:['Hear that? Three seconds of echo.','The whole stair is humming.','Who\u2019s singing upstairs?','Good room. Wasted on them.'],
  idle:['On your breath.','I\u2019m holding this note for you.'],back:['It\u2019s very quiet down there.','I kept the tune.'],full:['Every pane is singing.','Full voice.'],cons:['Bring it up a fifth.']},
 {miss:['It will get there.','I saw it land. Yesterday.','Close enough to be cold.','They have so little time to dodge.'],
  kill:['Welcome.','See? It\u2019s nothing.','You\u2019ll like it here.','That one was already gone.'],
  drown:['I left something down there. Say hello.','Breathe in. It\u2019s easier.','Home, for some.'],
  multi:['Bring your friends.','A full pew.','They\u2019ll have company.'],
  fell:['{n} again.','{n} will be back. Or won\u2019t notice.','Save {n} a place. Any place.'],
  ff:['{n} didn\u2019t mind.','We were going to lose {n} anyway.'],
  hurt:['Is that mine? Keep it.','Nothing important was in there.','I don\u2019t bleed. I leak.'],
  last:['It was always going to be me.','Finally. Quiet.'],
  floor:['I died on this floor.','The stairs remember me.','Somebody is counting us. Backwards.','They\u2019re not upstairs. They\u2019re under the stairs.'],
  idle:['We have forever. They don\u2019t.','Is it still today?'],back:['Oh. This again.','It was just getting comfortable.'],full:['It\u2019s looking at us.','Everything goes back in.'],cons:['Give it a little of us.']},
 {miss:['I am ashamed of that.','The light was in my eyes.','Forgive the wall.','Pride. That was pride.'],
  kill:['Go clean.','I\u2019ll light one for them.','Kneel next time.','Beautifully done, if I say so.'],
  drown:['Baptism. Late, but valid.','The water takes all kinds.','May they float better than they fought.'],
  multi:['A congregation.','Mass, by the look of it.','I shall try to be humble about that.'],
  fell:['{n} goes up ahead of us.','Polish {n}\u2019s halo. Properly.','I should have been faster, {n}.'],
  ff:['I\u2019ll take the lash for that. Sorry, {n}.','{n}, forgive me. Loudly, please.'],
  hurt:['It\u2019s only gilding.','Good. I\u2019d earned one.','Mind the finish.'],
  last:['Then I\u2019ll shine for four.','Gabriel, one more. Send me one more.'],
  floor:['They\u2019ve let the brass go.','Holy ground. Mostly.','Heads up. Backs straight. It\u2019s a church.','We used to keep this place lit.'],
  idle:['Patience is on the list.','I am posing. Hurry.'],back:['They sent me back. Too vain.','There was a queue.'],full:['Now they\u2019ll see it from the harbour.','Let it all in.'],cons:['Bow your heads. Then duck.']}];
const VOX={now:[],last:-99,used:{},turn:-1,shot:0,idle:0};
function voice(k,t,name){if(!t||!t.alive||t.risen||t.gk||S.train||S.phase==='title'||VOX.now.length)return;if(time-VOX.last<VOICE.gap&&time>=VOX.last&&k!=='fell'&&k!=='last')return;if(RR()>(VOICE.odds[k]||.4))return;
  const own=FLINES[t.team]&&FLINES[t.team][k],P=own&&RR()<.75?own:LINES[k];let L=P.filter(l=>!VOX.used[l]);if(!L.length){for(const l of P)VOX.used[l]=0;L=P}const l=L[RR()*L.length|0];VOX.used[l]=1;VOX.last=time;VOX.now=[{t,s:l.replace('{n}',name||''),at:time+(k==='fell'?1.5:.5),k}]}
const voicePal=(t,not)=>{const L=troopers.filter(o=>o.alive&&o.hp>0&&o.team===t.team&&o!==t&&o!==not&&!o.risen);return L.length?L[RR()*L.length|0]:null};
function voiceKill(t,aby){const a=S.active,multi=a&&a.alive&&!a.risen&&foe(a.team,t.team)&&S.feat&&S.feat.n===S.turnN&&S.feat.k>=2;if(multi&&VOX.now.length&&VOX.now[0].k==='fell')VOX.now=[];/* on a multi-kill the shooter gets the line */if(!t.risen&&!multi){const p=voicePal(t);if(p){const left=troopers.filter(o=>o.alive&&o.hp>0&&o!==t&&o.team===t.team).length;if(a&&a.team===t.team&&a!==t&&a.alive)voice('ff',a,t.name);else if(left===1)voice('last',p,t.name);else voice('fell',p,t.name)}}
  if(a&&a.alive&&foe(a.team,t.team)&&!a.risen){const n=S.feat&&S.feat.n===S.turnN?S.feat.k:1;voice(n>=2?'multi':aby?'drown':'kill',a)}}
function voiceHurt(t,d){if(!t.risen&&t.hp>0&&t.hp<=35&&d>=15)voice('hurt',t)}
function voiceTurn(){VOX.shot=0;VOX.idle=0;const a=S.active;if(a&&!a.risen&&S.cfg&&S.cfg.gaunt&&GT&&GT.vf!==GT.floor){GT.vf=GT.floor;voice('floor',voicePal(a)||a)}}
function voiceTurnEnd(){const a=S.active,st=S.stats;if(a&&a.alive&&!a.risen&&S.fired&&st&&st.turn===0&&!isCPU()&&['shell','grenade'].includes((WP[a.atk]||{}).kind))voice('miss',a)}
function voiceDraw(s){if(S.phase==='aim'&&!S.armed&&!isCPU()&&S.active){VOX.idle+=FRAME_DT||0;if(VOX.idle>24){VOX.idle=-60;voice('idle',voicePal(S.active)||S.active)}}
  for(const v of VOX.now){const u=time-v.at;if(u<0)continue;if(!v.t.alive||u>VOICE.hold+v.s.length/VOICE.cps){VOX.now=[];return}
    const n=Math.min(v.s.length,Math.ceil(u*VOICE.cps)),f=Math.min(1,(VOICE.hold+v.s.length/VOICE.cps-u)*3);ctx.font=`600 ${14*s}px "Chakra Petch",monospace`;const w=ctx.measureText(v.s).width+18*s,h=24*s,q=2*s,tx=v.t.x+(v.t.face||1)*1.5,head=v.t.y-(v.t.bh?v.t.bh+4:27);if(tx<cam.x-20||tx>cam.x+cw*s+20||head<cam.y||head>cam.y+ch*s)continue;
    // straight over their head, above the name. It goes with them. Only at the edge of the screen does the box lean in, and the tail still finds them;
    // too close to the top, it sits beside the head instead
    let x=clamp(tx,cam.x+w/2+8*s,Math.max(cam.x+w/2+8*s,cam.x+cw*s-w/2-8*s)),y=head-27*s,side=0;if(y-h<cam.y+(coarse?150:128)*s){side=tx+w+26*s<cam.x+cw*s?1:-1;x=tx+side*(w/2+16*s);y=head+h*.7}
    ctx.globalAlpha=f;const bx=x-w/2,by=y-h,B=(c,o)=>{ctx.fillStyle=c;ctx.fillRect(bx-o+q,by-o,w+o*2-q*2,h+o*2);ctx.fillRect(bx-o,by-o+q,w+o*2,h+o*2-q*2)};B('#07090f',q);
    const tq=clamp(tx,bx+10*s,bx+w-10*s),tail=(c,o)=>{ctx.fillStyle=c;if(side)for(let i=0;i<4;i++)ctx.fillRect((side>0?bx-(i+1)*q:bx+w+i*q),y-h/2-(4-i)*q/2-o,q,(4-i)*q+o*2);else for(let i=0;i<4;i++)ctx.fillRect(tq-(4-i)*q-o,y+i*q,(4-i)*2*q+o*2,q+o)};tail('#07090f',q);B('#e9e5da',0);tail('#e9e5da',0);
    ctx.fillStyle=TEAM[v.t.team].col;ctx.fillRect(bx+q,by+h-q*1.5,w-q*2,q*.75);
    ctx.fillStyle='#10131b';ctx.textAlign='left';ctx.fillText(v.s.slice(0,n),bx+9*s,y-h/2+4.4*s);ctx.textAlign='center';ctx.globalAlpha=1}}
