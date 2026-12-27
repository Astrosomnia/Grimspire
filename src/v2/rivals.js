/* ==== RIVALS (27 Dec, Jarred on the 2.4 doc: "Yes, of course. Immediate add. I don't think we need extra glass - just the regular amount")
   A floor where the enemy is another squad climbing the same spire: the machine opponent from Skirmish, four troopers of the faction across from you
   (GT.foe), in its own colours and with its own weapons. Kill all four. It pays like any floor: the reward you picked on the road, and glass only for
   panes you broke. Offered on the roads from floor 2. Hooks in index.html: gtSetup keeps that squad instead of swapping it for Risen, gtWon,
   pickNext (their own turn order, not the Risen gunner's), risenSkin (they keep their colours), gtRoutes and GT_OBJ, all through gtRival().
   Not yet: Panes for them (the Pane rules are written for your squad only). */
function gtRival(){return!!(S.cfg&&S.cfg.gaunt&&GT&&GT.plan&&GT.plan[GT.floor-1]&&GT.plan[GT.floor-1].type==='rivals')}
GT_FIGHTS.rivals={type:'rivals',name:'Rivals',foes:()=>[],sub:'Rivals. Another squad on the same climb',how:['Kill the other squad. They fight like you do.']};
SPIREWIN.FIGHT.rivals=[120,124,170];GT_RNAME.rivals='Rivals';
SPIREWIN.SYM.rivals=(c,x,y,r)=>{for(const s of[-1,1]){c.beginPath();c.arc(x+s*r*.3,y-r*.3,r*.16,0,7);c.stroke();c.beginPath();c.moveTo(x+s*r*.3,y-r*.12);c.lineTo(x+s*r*.3,y+r*.35);c.moveTo(x+s*r*.3,y+r*.35);c.lineTo(x+s*r*.12,y+r*.66);c.moveTo(x+s*r*.3,y+r*.35);c.lineTo(x+s*r*.48,y+r*.66);c.moveTo(x+s*r*.3,y);c.lineTo(x-s*r*.08,y-r*.12);c.stroke()}};
if(typeof TALEND!=='undefined'&&TALEND.road)TALEND.road.rivals='Rivals';
