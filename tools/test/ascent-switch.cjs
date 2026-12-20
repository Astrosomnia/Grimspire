// Run with node tools/test/ascent-switch.cjs after applying the patch.
const fs=require('node:fs'), assert=require('node:assert/strict');
const src=fs.readFileSync('index.html','utf8');
function section(a,b){
  const i=src.indexOf(a), j=src.indexOf(b,i+1);
  assert(i>=0 && j>i,a);
  return src.slice(i,j);
}
const setup=new Function('S','GT','troopers',`
  const BONE="", isCPU=()=>S.team===1, TEAM=[{},{}], texts=[], sfx=()=>{}, curW=()=>({});
  ${section('function pickNext(team)','function aliveGroups(')}
  ${section('const SWAPS=2;', 'function finish()')}
  return {pickNext,canSwitch,switchTo};
`);
function game(gaunt=true,team=0){
  const S={cfg:{gaunt},team,ptr:[-1,-1],phase:'aim',swapsLeft:[2,2]}, GT={me:0};
  const squad=Array.from('ABCD',name=>({team,name,alive:true}));
  const {pickNext,canSwitch,switchTo}=setup(S,GT,squad);
  function begin(){S.swapped=false;S.active=pickNext(team);return S.active}
  begin();
  return {S,GT,squad,begin,canSwitch,switchTo};
}
// Every nonempty survivor set and previous actor, including a dead actor.
let cases=0;
for(let mask=1;mask<16;mask++)for(let prev=-1;prev<4;prev++){
  const {S,squad,begin,canSwitch,switchTo}=game();
  squad.forEach((t,i)=>t.alive=!!(mask&(1<<i)));
  S.ptr[0]=prev;S.swapsLeft[0]=0;begin();
  const live=squad.filter(t=>t.alive);
  const allowed=live.filter(t=>live.length===1||t!==squad[prev]);
  assert.equal(canSwitch(),allowed.length>1);
  const seen=new Set();
  for(let i=0;i<12;i++){seen.add(S.active);switchTo()}
  assert.deepEqual(seen,new Set(allowed));
  for(const t of squad){const before=S.active;switchTo(t);assert.equal(S.active,allowed.includes(t)?t:before)}
  assert.equal(S.swapsLeft[0],0);
  if(live.length>1)assert.notEqual(S.active,begin());
  cases++;
}
{
  const {S,GT,squad:[a,b,c,d],begin,switchTo}=game();
  switchTo(c);assert.equal(begin(),d);assert.equal(GT.resting,c);
  switchTo(c);assert.equal(S.active,d);
  for(const key of ['moved','fired','charging','jet','paused']){
    S[key]=true;switchTo();assert.equal(S.active,d);S[key]=false;
  }
  S.stag=true;switchTo(a);assert(d.stag);switchTo(d);assert(S.stag);
  S.ptr[0]=-1;assert.equal(begin(),a);switchTo(d);assert.equal(S.active,d);
}
for(const [gaunt,team] of [[false,0],[true,1]]){
  const {S,squad:[a,b],switchTo,canSwitch}=game(gaunt,team);
  switchTo(undefined,!!team);assert.equal(S.active,b);assert.equal(S.swapsLeft[team],1);
  switchTo(a,!!team);assert.equal(S.swapsLeft[team],2);
  S.swapsLeft[team]=0;assert.equal(canSwitch(!!team),false);
}
console.log(cases+' roster cases passed, plus commitments, rotation, stagger, floor reset and paid swaps');
