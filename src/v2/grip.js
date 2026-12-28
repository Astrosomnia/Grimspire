/* ==== SHOTS LEAVE THE BARREL ==== (sim: payload numbers only, no pictures) Runs last, after the Forge's own version.
   The Bell, Breacher and Guillotine fire from the muzzle you can see; so do the Acolyte's long gun, the Prior's cannon, and the Mosaic's and Tessera's open hands. */
{const d=labDocs.get('w_bell');if(d)d.game_scale=.92;// it was bigger than the trooper's chest
 const o3=origin;origin=function(t){let m=null;
  if(t.kind===undefined&&!t.warden){const id=S.weapon&&S.weapon[t.team],G=V2GUN[id];
    if(t.risen&&(t.mosaic||t.tess&&t.gk==='acolyte')){const a=clamp(t.aim||0,-1.5,1.45),h=MOSHAND[t.mosaic?'mosaic':'tessera'];m=[t.x+t.face*(h[0]+Math.cos(a)*h[2])*PX,t.y+1+(h[1]+Math.sin(a)*h[2])*PX]}// the open hand (mosaic.js)
    else if(t.risen&&(t.gk==='acolyte'||t.gk==='prior')){const a=clamp(t.aim||0,-1.5,1.45),C=Math.cos(a),Z=Math.sin(a),[u,py]=t.gk==='acolyte'?[45,RZGUNY]:[36,-29];m=[t.x+t.face*(1+C*u)*PX,t.y+1+(py+Z*u)*PX]}
    else if(id==='bell')m=relicPoint(t,'w_bell',[41,9]);
    else if(G){const h=relicHandLocal();m=labAimWorldPoint(t,[h[0]+(G.muz[0]-G.grip[0])*PX*G.k,h[1]+(G.muz[1]-G.grip[1])*PX*G.k])}}
  if(!m)return o3(t);
  // a long barrel can't poke through a wall or past somebody standing against it
  const cx=t.x,cy=t.y-13,L=Math.hypot(m[0]-cx,m[1]-cy),[dx,dy]=aimVec(t);for(let d=4;d<=L;d+=1){const x=cx+(m[0]-cx)*d/L,y=cy+(m[1]-cy)*d/L;if(isSolid(x,y)||troopers.some(o=>o.alive&&o!==t&&Math.abs(o.x-x)<5.5+(o.bw||0)&&y>o.y-(o.bh||BH)&&y<o.y+1))return[cx+(m[0]-cx)*(d-1)/L,cy+(m[1]-cy)*(d-1)/L,dx,dy]}
  return[m[0],m[1],dx,dy]}}
