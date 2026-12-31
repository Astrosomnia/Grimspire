// From the repo root, after npm install: node tools/test/art/footprints.cjs [reference commit]
// Compare the actual shipped pixels, including transparent chips, rather than the art revision tag.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const file='assets/game/art.js', ref=process.argv[2]||'69ab8815ebe68020cd0676a8be30d8b7bb801bf4';
function unpack(text){return JSON.parse(text.split('LAB_PAYLOAD=')[1].split(';\n')[0]).assets}
const old=unpack(execFileSync('git',['show',ref+':'+file],{encoding:'utf8',maxBuffer:48*1024*1024}));
const now=unpack(fs.readFileSync(file,'utf8'));
async function alpha(assets,k,i){
  let src=assets[k].frames[i].body;
  if(!src)return null;
  if(src.startsWith('=')){
    const [id,index,layer]=src.slice(1).split('/');
    src=assets[id].frames[index][layer]
  }
  const image=await loadImage(src),{width:w,height:h}=image;
  const g=createCanvas(w,h).getContext('2d');
  g.drawImage(image,0,0);
  const pixels=g.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h);
  for(let j=0;j<mask.length;j++)mask[j]=pixels[4*j+3];
  return {w,h,mask}
}
(async()=>{
  const ids=Object.keys(old).filter(k=>/^(SKY|[KRDSB])\d/.test(k));
  assert.ok(ids.length>0,'No environment assets in reference');
  let count=0;
  for(const id of ids){
    const a=old[id],b=now[id];
    assert.ok(b,'missing '+id);
    for(const key of ['base','w','h','game_scale'])assert.equal(a[key],b[key],id+' '+key);
    assert.equal(a.frames.length,b.frames.length,id+' frame count');
    for(let i=0;i<a.frames.length;i++){
      const l=await alpha(old,id,i),r=await alpha(now,id,i);
      if(!l&&!r)continue;
      assert.ok(l&&r&&l.w===r.w&&l.h===r.h,id+' body size');
      const diff=l.mask.findIndex((v,j)=>r.mask[j]!==v);
      assert.equal(diff,-1,id+' frame '+i+' alpha at '+diff%l.w+','+Math.floor(diff/l.w));
      count+=l.mask.length
    }
  }
  console.log(ids.length+' environment assets, '+count+' alpha values identical to '+ref);
})().catch(err=>{console.error(err);process.exitCode=1});
