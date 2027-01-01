// Run once after a fresh sculpt bake. Keeps the stone masks, bronze, iron and
// authored cracks intact. The two scales of the figures share one chalk ramp.
// Usage from repo root with Node 22.2+ and npm install: node tools/colossus/finish.cjs
const fs=require('node:fs'),z=require('node:zlib'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const dir='src/v2/colossus/';
const stone=['0f121a','202530','333944','4c525e','656975','7b808a','989aa0','b2b1ad','e0d9c8'];
const shadow=['070911','101621','1c2635','2d3a4c','47566b','68788d','92a0b2'];
const word=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b};
function chunk(tag,bytes){
  const d=Buffer.concat([Buffer.from(tag),bytes]);
  return Buffer.concat([word(bytes.length),d,word(z.crc32(d))])
}
async function dress(file){
  const src=fs.readFileSync(dir+file),image=await loadImage(src),{width:w,height:h}=image;
  const q=createCanvas(w,h).getContext('2d');q.drawImage(image,0,0);
  const pix=q.getImageData(0,0,w,h).data;
  const at=src.indexOf('PLTE'),pal=Buffer.from(src.subarray(at+4,at+4+src.readUInt32BE(at-4)));
  assert.equal(src[25],3);assert.equal(src[24],8);
  const ids=new Map(),colors=file.endsWith('back.png')?shadow:stone;
  for(let i=1;i<pal.length/3;i++)ids.set(pal.readUIntBE(i*3,3),i);
  const b=Buffer.alloc(w*h);
  for(let j=0;j<b.length;j++)if(pix[j*4+3]){
    const i=j*4,idx=ids.get((pix[i]<<16)+(pix[i+1]<<8)+pix[i+2]);
    assert.ok(idx&&pix[i+3]===255);b[j]=idx
  }
  // Isolated pits disappear. Seams keep their one-pixel runs in any direction.
  const out=Buffer.from(b);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const j=y*w+x,v=b[j];if(!v||v>colors.length)continue;
    let above=0,below=0;
    for(const d of [-w-1,-w,-w+1,-1,1,w-1,w,w+1]){
      const n=b[j+d];if(!n||n>colors.length)continue;
      if(n>v)above++;else if(n<v)below++
    }
    if(above>=7||below>=7){
      const mid=[b[j-1],b[j+1],b[j-w],b[j+w]].sort((a,b)=>a-b)[1];
      if(mid>0&&mid<=colors.length)out[j]=mid
    }
  }
  Buffer.from(colors.join(''),'hex').copy(pal,3);
  const rows=Buffer.alloc((w+1)*h);
  for(let y=0;y<h;y++)out.copy(rows,y*(w+1)+1,y*w,y*w+w);
  const png=Buffer.concat([src.subarray(0,33),chunk('PLTE',pal),chunk('tRNS',Buffer.from([0])),
    chunk('IDAT',z.deflateSync(rows,{level:9})),chunk('IEND',Buffer.alloc(0))]);
  q.clearRect(0,0,w,h);q.drawImage(await loadImage(png),0,0);
  const check=q.getImageData(0,0,w,h).data;
  for(let i=3;i<pix.length;i+=4)assert.equal(check[i],pix[i]);
  fs.writeFileSync(dir+file,png);console.log(file,src.length,png.length)
}
(async()=>{for(const f of fs.readdirSync(dir))if(/-(art|back)\.png$/.test(f))await dress(f)})()
