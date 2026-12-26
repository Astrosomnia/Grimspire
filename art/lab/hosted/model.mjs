import {createHash} from 'node:crypto';
export const REPO='Astrosomnia/Grimspire', LAB='art/weapon-lab', ROOT='art/lab/hosted';
export const DEFAULTS={darkness:.66,emissive:1,bloom:0,scale:1,glowColor:'#59edff'};
export const SLOTS={W01:'mortar',W02:'rail',W03:'scatter',W04:'bolter',W05:'las',W06:'flamer',W07:'chain',W08:'fist',ARM:'single foreground arm',W09:'orbital lance',W10:'rappel wire',W11:'plasma cutter',W12:'frag charge',W13:'sun grenade',W14:'fusion mine',W15:'doomsday shell',W16:'fabricator',W18:'minigun',W19:'sentry turret',W20:'tracked drone',W21:'teleporter',W22:'grapnel',W23:'tolling bell',W24:'votive charge (held)',W25:'grave moth lantern',W26:'cherub reliquary',P01:'tolling bell (in flight)',P02:'votive satchel (thrown and stuck)',P03:'grave moth (flying)',P04:'cherub (flying)',P05:'grapnel hook',M01:'martyr charge',C02:'parachute',C03:'dropship',C04:'promethium tank / brazier',CRATE_ARMS:'arms crate',CRATE_HEAVY:'heavy crate',CRATE_MED:'medical crate',CRATE_TOOL:'tool crate',C06:'death marker',S01:'set piece: fallen saint head (sump)',S02:'set piece: toppled saint (ground)',S03:'set piece: gargoyle (ledge)',S04:'set piece: shattered arch (ground)',S05:'set piece: reliquary (ground)',S06:'set piece: pier pilings (sump)',S07:'set piece: pedestal saint (pinnacle)',S08:'set piece: hanging banner (hang)',S09:'set piece: colossal fallen head (sump)',K01:'kit: tower shaft',K02:'kit: tower spire',K03:'kit: tower crown',K04:'kit: broken crown',K05:'kit: bridge span',K06:'kit: bridge pier',K07:'kit: nave wall',K08:'kit: cathedral front',K09:'kit: jetty',K10:'landmark: collapsed nave',K11:'landmark: breached belfry',K12:'landmark: fallen arch',K13:'landmark: shattered dome',K14:'diagonal: fallen span',K15:'diagonal: flying buttress',K16:'diagonal: stair ramp',K17:'kit: snapped bridge stub',R05:'rock: cathedral crag',R06:'rock: sea stack',R07:'rock: overhang',R08:'rock: scree ramp',R09:'rock: rock-to-masonry footing',R10:'rock: terraced split crag',R11:'rock: natural arch',D01:'foreground: broken column',D02:'foreground: fallen slab',D03:'foreground: sunk arch',D04:'foreground: mooring posts',D05:'foreground: saint hand',D06:'foreground: barge ribs',R01:'rock: shore shelf',R02:'rock: basalt teeth',R03:'rock: split boulder',R04:'rock: talus bank',B01:'distant landmark: colossal saint',B02:'distant landmark: drowned dome',B03:'distant landmark: horizon bridge',SKY01:'skyline plate: near',SKY02:'skyline plate: near',SKY03:'skyline plate: near',SKY04:'skyline plate: near',SKY05:'skyline plate: middle',SKY06:'skyline plate: middle',SKY07:'skyline plate: middle',SKY08:'skyline plate: middle',SKY09:'skyline plate: far',SKY10:'skyline plate: far',SKY11:'skyline plate: far',SKY12:'skyline plate: far',TORSO:'trooper torso (arm and leg sockets)',THIGH:'trooper thigh (frame 1 near, 2 far)',SHIN:'trooper shin (frame 1 near, 2 far)',PROP:'ground prop',TROOPER:'trooper frame',BACKGROUND:'background'};
// Slots the game can take live: the held weapons, the arm, trooper parts, equipment and props it draws.
// PROP, TROOPER and BACKGROUND are placement previews only.
// Kit variants (K01a, K01b…) are slots of their own that share the base piece's size and joints.
export const kitVariant=k=>/^[KDRB]\d{2}[a-z]$/.test(k)&&k.slice(0,3) in SLOTS;
export const LIVE=k=>!['PROP','TROOPER','BACKGROUND'].includes(k)&&(k in SLOTS||kitVariant(k));
export class Problem extends Error{constructor(message,status=409){super(message);this.status=status}}
export const check=(ok,message,status)=>{if(!ok)throw new Problem(message,status)};
export const utf=s=>new TextEncoder().encode(s);
export const json=v=>JSON.stringify(v,null,2)+'\n';
export async function sha(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof s==='string'?utf(s):s)),n=>n.toString(16).padStart(2,'0')).join('')}
export function options(raw={}){const v={...DEFAULTS,...raw};check(Object.keys(v).length===Object.keys(DEFAULTS).length,'Unknown render setting');for(const[k,min,max]of[['darkness',0,1],['emissive',0,2],['bloom',0,30],['scale',.05,4]])check(typeof v[k]==='number'&&Number.isFinite(v[k])&&v[k]>=min&&v[k]<=max,'Invalid '+k);check(/^#[0-9a-f]{6}$/i.test(v.glowColor),'Invalid glow colour');return v}
export function sprite(d,slot='W04'){check(d&&d.forge===1,'Expected Forge sprite JSON');if(d.game_scale!==undefined)check(typeof d.game_scale==='number'&&Number.isFinite(d.game_scale)&&d.game_scale>=.05&&d.game_scale<=4,'Invalid asset scale');const{w,h}=d;check([w,h].every(n=>Number.isInteger(n)&&n>0&&n<=2048),'Invalid sprite dimensions');check(Array.isArray(d.frames)&&d.frames.length>0&&d.frames.length<=64,'Expected 1–64 animation frames');check(d.markers&&typeof d.markers==='object','Missing anchors');for(const p of Object.values(d.markers))check(p===null||(Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<w&&p[1]>=0&&p[1]<h),'Anchor outside sprite');if(slot.startsWith('W')&&!['W19','W20'].includes(slot))check(d.markers.grip||d.markers.pivot,'Place a grip or pivot before testing a weapon');if(slot==='THIGH')check(d.markers.hip&&d.markers.knee,'Place Hip (its joint) and Knee (where the shin hangs) before testing a thigh');if(slot==='SHIN')check(d.markers.knee,'Place Knee (its joint) before testing a shin');if(slot==='TORSO')check(d.markers.shoulder&&d.markers.hip,'Place Shoulder (where the arm attaches) and Hip (where it sits on the legs) before testing a torso');check(Number.isFinite(d.fps)&&d.fps>=1&&d.fps<=60,'Invalid animation speed');let body=false;const checked=new Set();for(const frame of d.frames){for(const k of['body','emis','trim','cloth','guts','height','back']){const src=frame[k];if(!src)continue;if(k==='body')body=true;check(typeof src==='string'&&src.startsWith('data:image/png;base64,'),'Layers must be embedded PNGs');if(checked.has(src))continue;checked.add(src);let bin;try{bin=Uint8Array.from(atob(src.slice(22)).slice(0,24),c=>c.charCodeAt(0))}catch{throw new Problem('Malformed PNG encoding')}check(bin.length>=24&&[137,80,78,71,13,10,26,10].every((x,i)=>bin[i]===x),'Invalid PNG');const v=new DataView(bin.buffer);check(v.getUint32(16)===w&&v.getUint32(20)===h,'PNG size differs from canvas');if(k==='body')body=true}}check(body,'The sprite needs a body layer');return d}
const BEGIN='// BEGIN GRIMSPIRE_ART_ADAPTER\n', END='// END GRIMSPIRE_ART_ADAPTER\n';
export function clean(source){if(!source.includes(BEGIN))return source;check(source.split(BEGIN).length===2&&source.split(END).length===2,'Ambiguous existing renderer adapter');const a=source.indexOf(BEGIN),b=source.indexOf(END,a);check(b>a,'Malformed renderer adapter');return source.slice(0,a)+source.slice(b+END.length)}
// Main carries the art renderer between RUNTIME markers; a build only inserts the payload above it.
// Legacy sources (before 1 Nov 2026) had no runtime and took it from the lab sandbox.
const RUNTIME='// BEGIN GRIMSPIRE_ART_RUNTIME\n';
// Main stores baked-in art smaller than the Forge saves it: lossless WebP, and "=slot/frame/layer" where a picture is used twice (tools/squash.py on main).
// A release is built from the Forge's own PNGs, so without this every release would put the big ones back. LAB_PAYLOAD.small on main says which PNG each small
// picture was; the same PNG gets the same small picture again. New art goes out as PNG and Claude's next build squashes it. Same input, same output: the
// release fingerprint depends on it.
const LAYERS=['body','emis','trim','cloth','guts','height','back'];
const pngKey=src=>createHash('sha256').update(src).digest('hex').slice(0,16);
export function carry(source,payload){
  const at=source.indexOf(BEGIN+'const LAB_PAYLOAD=');if(at<0)return payload;
  const from=at+(BEGIN+'const LAB_PAYLOAD=').length;let old;try{old=JSON.parse(source.slice(from,source.indexOf(';\n'+END,from)))}catch{return payload}
  if(!old.small)return payload;
  const layer=k=>{const[s,i,l]=k.split('/');return old.assets[s]?.frames[i]?.[l]},known=new Map();
  for(const[k,h]of Object.entries(old.small)){const v=layer(k);if(typeof v==='string'&&v.startsWith('data:image/webp;base64,'))known.set(h,v)}
  const small={},first=new Map(),assets={};
  for(const[slot,d]of Object.entries(payload.assets||{})){assets[slot]=!Array.isArray(d.frames)?d:{...d,frames:d.frames.map((f,i)=>{const o={...f};
    for(const l of LAYERS){const v=o[l];if(typeof v!=='string'||!v.startsWith('data:image/png;base64,'))continue;const h=pngKey(v),w=known.get(h);if(!w)continue;
      if(first.has(h)){o[l]='='+first.get(h);continue}const k=slot+'/'+i+'/'+l;first.set(h,k);small[k]=h;o[l]=w}
    return o})}}
  return{...payload,assets,small}}
// Since 27 Dec 2026 main keeps the page's heavy blocks in files of their own, so players don't download the art again when only the code changes.
// The Forge works on one whole page, as it always has: gamePage() puts the files back, build() swaps the payload, fingerprints are of the whole page,
// and releaseFiles() splits it again for main. tools/gamefiles.py on main does the same and must agree to the byte: change both.
const FILES='<!-- BEGIN GAME FILES -->\n',FILES_END='<!-- END GAME FILES -->\n';
const BLOCKS=[['assets/game/art.js',BEGIN,END],['assets/game/statues.js','// BEGIN V2:statuedata\n','// END V2:statuedata\n'],['assets/game/sprites.js','// BEGIN GRIMSPIRE_SPRITES\n','// END GRIMSPIRE_SPRITES\n']];
const stub=path=>'// LIVES IN '+path+'\n',count=(s,x)=>s.split(x).length-1;
export const isSplit=page=>page.includes(FILES);
function tags(page,now){check(count(page,FILES)===1&&count(page,FILES_END)===1,'The game\u2019s file list is damaged. Claude must restore the GAME FILES markers.');return page.slice(0,page.indexOf(FILES)+FILES.length)+now+page.slice(page.indexOf(FILES_END))}
export async function joinPage(page,read){if(!isSplit(page))return page;
  for(const[path,a,b]of BLOCKS){const s=stub(path);if(!page.includes(s))continue;const text=await read(path);check(count(page,s)===1&&text.startsWith(a)&&text.endsWith(b),path+' is not the block the game expects');page=page.replace(s,()=>text)}
  return tags(page,'')}
export function splitPage(page,up=''){const files={};let list='';
  for(const[path,a,b]of BLOCKS){check(count(page,a)===1&&count(page,b)===1,path+': its markers are missing or doubled in the game');const i=page.indexOf(a),j=page.indexOf(b,i)+b.length,text=page.slice(i,j),h=createHash('sha256').update(text).digest();
    files[path]=text;list+='<script src="'+up+path+'?v='+h.toString('hex').slice(0,10)+'" integrity="sha256-'+h.toString('base64')+'" onerror="gsLost()"></script>\n';page=page.slice(0,i)+stub(path)+page.slice(j)}
  return{page:tags(page,list),files}}
export async function gamePage(g,ref){return joinPage(await g.file('index.html',ref),path=>g.file(path,ref))}
// What a release writes to main. A release only ever changes the art, so the other blocks aren't sent again; the page's own hashes would refuse them if they differed.
export function releaseFiles(game,debug){if(!isSplit(game))return{'index.html':game,'debug/index.html':debug(game)};
  const s=splitPage(game);return{'index.html':s.page,'debug/index.html':splitPage(debug(game),'../').page,'assets/game/art.js':s.files['assets/game/art.js']}}
export function build(source,runtime,payload){payload=carry(source,payload);source=clean(source);check(!source.includes('const LAB_PAYLOAD='),'Unknown existing Forge renderer');const packed=JSON.stringify(payload).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  if(source.includes(RUNTIME)){check(source.split(RUNTIME).length===2,'Ambiguous art runtime in the game');return source.replace(RUNTIME,()=>BEGIN+'const LAB_PAYLOAD='+packed+';\n'+END+RUNTIME)}
  const hook='requestAnimationFrame(frame);\nif(document.fonts';check(runtime,'The game on main has no art runtime. Claude must restore the GRIMSPIRE_ART_RUNTIME section.');check(source.split(hook).length===2,'Game architecture changed. Claude must update the Forge adapter before testing this source.');check(!runtime.toLowerCase().includes('</script'),'Renderer must be JavaScript only');return source.replace(hook,BEGIN+'const LAB_PAYLOAD='+packed+';\n'+runtime+'\n'+END+hook)}
export function revision(id){check(typeof id==='string'&&/^[0-9TZa-f-]{15,60}$/.test(id),'Invalid revision ID');return ROOT+'/revisions/'+id}

// Schema 1 revisions stored full game copies. Schema 2 stores the payload and the main commit it was
// built on; the game is rebuilt from that commit and must match the recorded fingerprint.
export async function loadSnapshot(g,id,ref){const prefix=revision(id),m=JSON.parse(await g.file(prefix+'/manifest.json',ref));check(m.id===id,'Revision ID mismatch');const result={manifest:m};
  if((m.schema||1)<2){for(const name of['game.html','source.html','runtime.js','payload.json']){const raw=await g.file(prefix+'/'+name,ref);check(await sha(raw)===m.files[name],'Saved revision hash mismatch: '+name);result[name]=raw}return result}
  const payload=await g.file(prefix+'/payload.json',ref);check(await sha(payload)===m.files['payload.json'],'Saved revision hash mismatch: payload.json');
  const source=await gamePage(g,m.base_main),game=build(source,'',JSON.parse(payload));check(await sha(game)===m.files['game.html'],'Rebuilt test build does not match its fingerprint');
  return Object.assign(result,{'payload.json':payload,'game.html':game,'source.html':source,'runtime.js':''})}
