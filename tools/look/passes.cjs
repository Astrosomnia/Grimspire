const H=require('./harness.cjs');const fs=require('fs');
const [sd,zoom,tag]=[+process.argv[2]||23,+process.argv[3]||.7,process.argv[4]||'a'];
(async()=>{const B=await H.boot(require('path').join(__dirname,'../../index.html'),{w:1280,h:720,patches:require('./patches.cjs')});
const G=B.G,X=B.ctx.__X,C=B.ctx;await new Promise(r=>setTimeout(r,4000));
G.newGame('hot',sd,G.mkCfg('hot',[0,1]));
for(let i=0;i<90;i++){B.tick(1);await new Promise(r=>setImmediate(r))}
G.S.camFree=true;G.S.zoom=zoom;if(process.argv[5])G.camSet(+process.argv[5],+process.argv[6]);for(let i=0;i<40;i++){B.tick(1);await new Promise(r=>setImmediate(r))}
const g=B.main.getContext('2d');const out=tag+'_';
const pass=(name,f)=>{f&&f(true);B.seed(777);X.render(0);fs.writeFileSync(out+name+'.png',B.main.toBuffer('image/png'));f&&f(false)};
pass('F');C.__NOUI=true;
pass('Kb',on=>{C.__SKYK=on?'#000':undefined});
pass('Kw',on=>{C.__SKYK=on?'#fff':undefined});
pass('Mb',on=>{C.__SKYK=on?'#000':undefined;C.__NOPAR=on});
pass('Mw',on=>{C.__SKYK=on?'#fff':undefined;C.__NOPAR=on});
pass('T',on=>{for(const t of X.troopers)t.podded=on});
pass('F2');
// solid mask in screen space
const W=X.W,Hh=X.H,s=X.scale,cx=X.cam.x,cy=X.cam.y;const m=Buffer.alloc(1280*720);
for(let y=0;y<720;y++)for(let x=0;x<1280;x++){const wx=Math.floor(cx+x/s),wy=Math.floor(cy+y/s);m[y*1280+x]=(wx>=0&&wx<W&&wy>=0&&wy<Hh&&X.solid[wy*W+wx])?255:0}
fs.writeFileSync(out+'solid.raw',m);
fs.writeFileSync(out+'meta.json',JSON.stringify({sd,zoom,scale:s,cam:{x:cx,y:cy},W,H:Hh,sump:X.sump,sumpY:(X.sump-cy)*s,
 troopers:X.troopers.filter(t=>t.alive).map(t=>({x:(t.x-cx)*s,y:(t.y-cy)*s,team:t.team,face:t.face,name:t.name}))},null,1));
// close-up trooper captures at twice the zoom, from the game's own sprite renderer
const S_=G.S,z0=S_.zoom;S_.zoom=z0*2;X.render(0);const s2=X.scale;const tro=[];
X.troopers.filter(t=>t.alive).forEach((t,i)=>{X.cam.x=t.x-640/s2;X.cam.y=t.y-420/s2;
 const shot=n=>{B.seed(777);X.render(0);const d=g.getImageData(560,300,160,160);return d};
 const a=shot();for(const u of X.troopers)u.podded=true;const b=shot();for(const u of X.troopers)u.podded=false;
 const {createCanvas}=require('@napi-rs/canvas');
 for(const [n,d] of [['on',a],['off',b]]){const c=createCanvas(160,160);c.getContext('2d').putImageData(d,0,0);fs.writeFileSync(out+'tr'+i+'_'+n+'.png',c.toBuffer('image/png'))}
 tro.push({i,name:t.name,team:t.team,scale2:s2,fx:640-560,fy:420-300})});
fs.writeFileSync(out+'tro.json',JSON.stringify(tro));
console.log('done',s,cx,cy,s2);process.exit(0)})();
