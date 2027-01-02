/* ==== THE VOTIVE ==== (30 Dec, ChatGPT's stranger, the one Jarred liked: "A cheerful old man, two boots and several tons of cold wax. He's been facing the wrong way for years."
   Jarred: "The question is what it does for a run. I say it gives a relic unlock.")
   He never says a word, so what's written is what he does. He turns up, not often, once you've set somebody alight; oftener if you've a Flamer with a charge in it, because that's what he needs.
   Warm his boots and the wax lets go: he rocks, gets up, shuffles half a turn and sits down again facing the window. That's for good. After that you might come across the back of him.
     what it does for a run   Candle End, his Relic, which can't be had any other way: you leave with it if you've room, and it can turn up on every climb after
     walk away                and next time he's scraped an arrow in the wax with his heel
   It never costs you a door: both are there again after, whatever you did. rec.odd.wax {n, turned, drops}. The camera never moves, and the window's in view from the start. EVERY NUMBER IS IN WAXW. */
var WAXW={odds:.4,after:.15,x:168,step:[.75,.55,.35,.55,.35,1,.8,.8,.9,1.1]};
const waxHas=()=>(GT.inv&&GT.inv.flamer)||0;
ODD.wax={n:'The Votive',glow:'#ffb060',w:()=>waxHas()?1.4:.5,ok:()=>{if(!(GT.lit||GT.had&&GT.had.flamer))return false;if(GT.waxR===undefined)GT.waxR=Math.random();const r=oddRec('wax');return GT.waxR<(r.turned?WAXW.after:waxHas()?1:WAXW.odds)},
  room:(box,sc,st,no,go)=>{const t=st.again!==undefined?+st.again:-1,r=t>=0?{n:t>1?1:0,turned:t===3,drops:3}:oddRec('wax');if(t>=1&&t<3&&!waxHas())GT.inv.flamer=1;GT.odd='wax';gtL().odd='wax';$('#gtPickH').textContent='The Votive';st.free=1;
    const cards=glzEl('div','rcards one'),talk=glzEl('div','rtalk'),bub=sc.el.querySelector('.gsay'),say=x=>sc.talk(x);bub.classList.add('nar');st.pose=r.turned?'back':'front';st.arrow=!r.turned&&(r.n||0)>0;st.drops=r.drops||0;st.brow=!r.turned&&waxHas()>0;oddSave('wax',{n:(r.n||0)+1});
    if(r.turned){st.drops=Math.min(9,(r.drops||2)+1);oddSave('wax',{drops:st.drops});go.textContent='Back up';say('He\u2019s still watching the rain.');return}
    let armed=0,on=0;
    const warm=()=>{GT.inv.flamer--;if(GT.inv.flamer<1)delete GT.inv.flamer;on=1;oddSave('wax',{turned:1,drops:1});GT.picks.push('The Votive: warmed his boots');const room=(GT.relics||[]).length<RELW.max&&!(GT.relics||[]).includes('stub');deed('wax');if(room)(GT.relics||(GT.relics=[])).push('stub');
      draw();sfx('flame');
      // the wax lets go; he rocks, once, twice; he's up; round he goes; and down
      const S_=[[{seam:1},'The wax lets go.'],[{tilt:-1},'He rocks once.'],[{tilt:0}],[{tilt:1},'Twice.'],[{tilt:0}],[{up:1},'He gets up.'],[{pose:'side',tilt:.4}],[{pose:'side',tilt:-.4},'He takes his time.'],[{pose:'back',tilt:0}],[{up:0},'He sits back down.']];
      let i=0;const go1=()=>{if(!sc.el.isConnected)return;if(i<S_.length){const[o,x]=S_[i];Object.assign(st,o);sc.draw();if(x)say(x);if(i===5||i===9)noise(.12,180,.16,'lowpass');else if(i)noise(.05,420,.06,'lowpass');setTimeout(go1,(reduce?.25:1)*WAXW.step[i++]*1000);return}
        say('He can see the rain.');st.dropAt=performance.now()/1000+.9;end(room)};go1()};
    const end=room=>{const b=glzEl('div','rcard up wxr'),d=glzEl('span'),R=RELICS.stub;b.append(relIcon('stub',3));d.append(glzEl('em','','Relic'),glzEl('b','',R.n),glzEl('small','',R.s),glzEl('small','wxn',room?'He\u2019d been sitting on it. It\u2019s yours, and it can turn up on every climb from now on.':'He\u2019d been sitting on it. You\u2019ve no room for it this time, but it can turn up on every climb from now on.'));b.append(d);cards.replaceChildren(b);sfx('relbell');
      // the first drop's his. You can stay for the second
      let stay=0;go.disabled=false;go.textContent='Stay a while';go.addEventListener('click',e=>{if(stay===2)return;e.stopImmediatePropagation();if(stay)return;stay=1;go.disabled=true;st.drops=1;st.dropAt=performance.now()/1000+1.6;say('');setTimeout(()=>{if(!sc.el.isConnected)return;st.drops=2;oddSave('wax',{drops:2});stay=2;go.disabled=false;go.textContent='Back up';say('He doesn\u2019t look round.')},reduce?300:3200)},true)};
    const draw=()=>{if(on){cards.replaceChildren();talk.replaceChildren();go.disabled=true;go.textContent='Back up';return}const n=waxHas(),b=glzEl('button','rcard'),d=glzEl('span');b.type='button';
      d.append(glzEl('b','',armed?'Go on, then?':'Warm his boots'),glzEl('small','',!n?'You\u2019d need a Brimstone Flamer. One charge would do it':armed?'Touch again. That\u2019s one charge of the Flamer gone':`One charge of the Brimstone Flamer. You have ${n}`));b.append(d);b.classList.toggle('short',!n);
      b.addEventListener('click',()=>{if(!waxHas()){no(b);say('He looks where a Flamer would be.');return}if(!armed){armed=1;sfx('clink');draw();return}warm()});cards.replaceChildren(b);
      const q=glzEl('button','','What\u2019s behind you?');q.type='button';q.disabled=!!st.asked;q.addEventListener('click',()=>{st.asked=1;sfx('clink');say('He can\u2019t turn his head that far.');draw()});talk.replaceChildren(q)};
    go.textContent='Leave him';box.append(cards,talk);draw();say(st.arrow&&st.brow?'He\u2019s scraped an arrow in the wax, pointing at his boots. Then he sees the Flamer, and both his eyebrows go up.':st.arrow?'He\u2019s scraped an arrow in the wax with his heel. It points at his boots.':st.brow?'Both his eyebrows go up. He looks at the Flamer, then at his boots.':'He\u2019s very pleased to see you. He doesn\u2019t get up.')}};
