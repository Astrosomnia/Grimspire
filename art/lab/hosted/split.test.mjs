// Main keeps the page's heavy blocks in files beside it (27 Dec 2026). The Forge must read them, test with them, and release them back split.
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {save,prepare,publish,preview,debugBuild} from './worker.mjs';import {ROOT,LAB,DEFAULTS,sha,json,build,joinPage,splitPage,gamePage,isSplit,loadSnapshot,releaseFiles} from './model.mjs';
const doc=JSON.parse(await readFile(new URL('../releases/weapons-v001/W04_grid.forge.json',import.meta.url),'utf8'));
const env={APP_ORIGIN:'https://forge.example',GITHUB_CLIENT_SECRET:'test-only-very-long-client-secret',GITHUB_APP_ID:'1',GITHUB_CLIENT_ID:'x',GITHUB_INSTALLATION_ID:'4',ALLOWED_GITHUB_USER_ID:'42'},user={id:42,login:'owner',csrf:'c'};
const art=p=>'// BEGIN GRIMSPIRE_ART_ADAPTER\nconst LAB_PAYLOAD='+JSON.stringify(p)+';\n// END GRIMSPIRE_ART_ADAPTER\n';
const whole='<!doctype html>\n<title>Grimspire</title>\n<!-- BEGIN GAME FILES -->\n<!-- END GAME FILES -->\n<script>\n// BEGIN GRIMSPIRE_SPRITES\nconst SPR_SRC={a:"$& $1"};\n// END GRIMSPIRE_SPRITES\n// BEGIN V2:statuedata\nconst COLD={rle:"a<$\'b"};\n// END V2:statuedata\n'+art({assets:{},revision:'old'})+'// BEGIN GRIMSPIRE_ART_RUNTIME\nx\n// END GRIMSPIRE_ART_RUNTIME\n</script>\n';
class Repo{constructor(files){this.n=0;this.c=new Map();this.refs={};this.prs=[];this.refs.main=this.add(files,null);this.refs[LAB]=this.add({},this.refs.main)}
 add(files,parent){const id=(++this.n).toString(16).padStart(40,'0');this.c.set(id,{files:{...files},parent});return id}
 key(files){return JSON.stringify(Object.entries(files).sort())}
 async head(b){return this.refs[b]} async commit(s){const c=this.c.get(s);return{sha:s,tree:{sha:this.key(c.files)},parents:c.parent?[{sha:c.parent}]:[]}}
 async file(p,ref,optional){const v=this.c.get(ref).files[p];if(v===undefined&&optional)return null;assert.notEqual(v,undefined,p);return v}
 async state(ref){const s=await this.file(ROOT+'/state.json',ref,true);return s?JSON.parse(s):{schema:1,current:null,revisions:[],integrations:[]}}
 async treeCommit(parent,files){return this.add({...this.c.get(parent).files,...files},parent)} async update(b,id){assert.equal(this.c.get(id).parent,this.refs[b]);this.refs[b]=id}
 async append(state,files,parent){const id=await this.treeCommit(parent,{...files,[ROOT+'/state.json']:json(state)});await this.update(LAB,id);return id}
 snapshot(id,ref){return loadSnapshot(this,id,ref)}
 async call(path,method='GET',data){if(path==='/git/trees'){const f=JSON.parse(data.base_tree);const files=Object.fromEntries(f);for(const e of data.tree)files[e.path]=e.content;return{sha:this.key(files)}}
  if(path.startsWith('/git/ref/heads/')){const s=this.refs[path.slice(15)];return s?{object:{sha:s}}:null} if(path==='/git/refs'){this.refs[data.ref.slice(11)]=data.sha;return{}}
  if(path.startsWith('/pulls?'))return this.prs;if(path==='/pulls'){const p={html_url:'https://github.com/x/pull/1'};this.prs.push(p);return p}
  if(path.endsWith('/check-runs'))return{check_runs:[]};if(path.endsWith('/status'))return{statuses:[]};throw Error(path)}}
const start=()=>{const s=splitPage(whole);return new Repo({'index.html':s.page,'debug/index.html':'old',...s.files})};
const body=g=>({expected_head:g.refs[LAB],slot:'W04',sprite:structuredClone(doc),settings:{...DEFAULTS},notes:'split',variant:'grid'});
test('Splitting and joining a page gives back the same page',async()=>{const s=splitPage(whole);assert(isSplit(s.page)&&!s.page.includes('LAB_PAYLOAD=')&&!s.page.includes('COLD='));assert.equal(await joinPage(s.page,async p=>s.files[p]),whole);assert.equal(await joinPage(splitPage(whole,'../').page,async p=>s.files[p]),whole);assert.equal(await joinPage('an older page',()=>assert.fail()),'an older page')});
test('A damaged file or list is refused',async()=>{const s=splitPage(whole);await assert.rejects(joinPage(s.page,async()=>'nonsense'),/not the block/);assert.throws(()=>splitPage(whole.replace('// END V2:statuedata\n','')),/markers/);assert.throws(()=>splitPage(whole.replace('<!-- END GAME FILES -->\n','')),/file list/)});
test('Test in game is one whole page: nothing left to load from the Forge',async()=>{const page=await preview(start(),body(start()));assert(page.includes('const COLD=')&&page.includes('const SPR_SRC=')&&page.includes('unsaved preview'));assert(!page.includes('src="assets/game'))});
test('A release goes back to main split, changes only the art file and the pages, and reads back to its fingerprint',async()=>{const g=start(),before={...g.c.get(g.refs.main).files},r=await save(g,body(g),user),p=await prepare(g,{revision:r.revision},user,env);
 assert.deepEqual(p.files.slice(0,3),['index.html','debug/index.html','assets/game/art.js']);await prepare(g,{revision:r.revision},user,env);
 await publish(g,{ticket:p.ticket,approve:true,game_hash:p.game_hash},user,env);const now=g.c.get(g.refs.main).files;
 assert.equal(now['assets/game/statues.js'],before['assets/game/statues.js']);assert.equal(now['assets/game/sprites.js'],before['assets/game/sprites.js']);assert.notEqual(now['assets/game/art.js'],before['assets/game/art.js']);assert(now['assets/game/art.js'].includes(r.revision)&&!now['index.html'].includes(r.revision));
 assert.equal(await sha(await gamePage(g,g.refs.main)),r.manifest.files['game.html']);assert(now['debug/index.html'].includes('src="../assets/game/art.js?v='));
 const again=await save(g,body(g),user);assert.equal(again.manifest.base_main,g.refs.main)});
test('A release branch with a changed statue file is refused',async()=>{const g=start(),r=await save(g,body(g),user),p=await prepare(g,{revision:r.revision},user,env);const c=g.c.get(g.refs[p.branch]);c.files['assets/game/statues.js']=c.files['assets/game/statues.js'].replace('a<','b<');await assert.rejects(publish(g,{ticket:p.ticket,approve:true,game_hash:p.game_hash},user,env),/outside the tested release/)});
test('The real game, when it is checked out beside this',async t=>{const root=process.env.GRIMSPIRE_MAIN;if(!root)return t.skip('set GRIMSPIRE_MAIN');const read=p=>readFile(root+'/'+p,'utf8'),page=await read('index.html'),one=await joinPage(page,read),s=splitPage(one);assert.equal(s.page,page);for(const[p,x]of Object.entries(s.files))assert.equal(x,await read(p));
 const st=JSON.parse(await readFile(new URL('./state.json',import.meta.url),'utf8')),raw=await readFile(new URL('./revisions/'+st.current+'/payload.json',import.meta.url),'utf8');
 const game=build(one,'',JSON.parse(raw)),out=releaseFiles(game,debugBuild);assert.deepEqual(Object.keys(out),['index.html','debug/index.html','assets/game/art.js']);assert.equal(await gamePage({file:async p=>out[p]??read(p)},'x'),game)});
