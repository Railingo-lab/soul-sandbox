/* ================= building =================
   B (or the Build button) opens the building menu. Pick a piece and a shape, then click or drag to place it, right click to take
   it back. Survival uses what you carry. Creative is free. To add a piece, add a line to BPARTS; to add a shape, a line to SHAPES.
   Ladders and ropes are kept beside the land, not in it, so air, water and gas pass through them. */
const BUILDER={reach:200,         /* how far you can build in Survival, from the chest */
  far:900,                        /* and in Creative */
  every:.07,                      /* seconds between pieces while you drag */
  climb:2.8,slide:4,              /* how fast you climb, and go down a rope */
  ropeMost:45};                   /* the longest rope, in pieces of 20 */
const LADDER_=1,ROPE_=2,RUNGS=new Uint8Array(N_),rungKeys=new Set();   /* one entry for each 2 by 2 square */
const rungIx=(X,Y)=>(Y&~1)*CW+(X&~1);
function setRung(X,Y,v){const i=rungIx(X,Y);if(i<0||i>=N_)return;RUNGS[i]=v;if(v)rungKeys.add(i);else rungKeys.delete(i)}
const rungAt=(x,y)=>{const X=Math.floor(x/CS),Y=Math.floor(y/CS);if(X<0||Y<0||X>=CW||Y>=CH)return 0;const v=RUNGS[rungIx(X,Y)];return v&&v<3&&!SOLID(T[Y*CW+X])?v:0};
/* you can stand on the top of a ladder */
const rungTop=(a,b)=>rungKeys.size>0&&!(b&1)&&b>1&&RUNGS[rungIx(a,b)]===LADDER_&&RUNGS[rungIx(a,b-2)]!==LADDER_&&!SOLID(T[(b-1)*CW+a]);
const clearRungs=()=>{for(const i of rungKeys)RUNGS[i]=0;rungKeys.clear()};
KEEPS.rungs=[()=>[...rungKeys].map(i=>i*4+RUNGS[i]),v=>{clearRungs();for(const q of v||[]){const i=Math.floor(q/4);if(i>=0&&i<N_){RUNGS[i]=q%4;rungKeys.add(i)}}},()=>[]];

/* ---- climbing ---- */
/* true when the ladder or rope decides how this body moves */
function climbStep(c,up,dn,u){const at=y=>rungAt(c.x,y)||rungAt(c.x-8,y)||rungAt(c.x+8,y),feet=at(c.fl-3),chest=at(c.fl-40),below=at(c.fl+4),k=c.sz||1;
  if(!feet&&!chest&&!below||c.limp>0||c.held_){c.onRung=0;return false}
  const was=c.onRung>time-.2,low=SOLID(at_(c.x,c.fl-100*k-6));
  if(up&&(feet||chest)){if(!was&&u&&!(c.hvy>4)&&!feet)return false;c.onRung=time;c.hvy=0;c.rungHold=time+.3;
    if(!low&&at(c.fl-3-BUILDER.climb)){c.fl-=BUILDER.climb;rungPose(c,u);return true}
    if(!low&&feet){c.fl=Math.floor((c.fl-3)/20)*20;}return true}
  if(up&&c.rungHold>time){c.rungHold=time+.3;c.hvy=0;c.onRung=time;return below===ROPE_}
  if(dn&&(feet||below)){const v=(at(c.fl+4)||feet)===ROPE_?BUILDER.slide:BUILDER.climb,f=floorAt(c.x,c.fl-6,null,false);if(f<=c.fl+1){c.onRung=0;return false}c.onRung=time;c.hvy=0;c.fl=Math.min(f,c.fl+v);rungPose(c,u);return true}
  if(was){const f=floorAt(c.x,c.fl-6);if(f<=c.fl+1){c.onRung=0;return false}c.onRung=time;c.hvy=0;return true}
  return false}
function rungPose(c,u){if(!u){const X=(Math.floor(c.x/20)*20)+10,on=x=>rungAt(x,c.fl-3)||rungAt(x,c.fl-40),q=[X,X-20,X+20].find(on);if(q!=null){const l=on(q-20),r=on(q+20);c.x+=(q+(l&&!r?-10:r&&!l?10:0)-c.x)*.2}}c.ph+=.13;if(!(c.hcd>.02)&&!c.arc)c.reach={x:c.x+6*c.face,y:c.p.neck.y-14+Math.sin(c.fl*.12)*14};c.rungN=(c.rungN||0)+1;if(c.rungN%16===0&&typeof SND!=='undefined'&&SND.play)SND.play('s_wood',c.x,c.fl,{v:.35,gap:.1})}
function drawRungs(){if(!rungKeys.size||cam.z<.12)return;const [x0,x1,b0,b1]=vis;
  for(const i of rungKeys){const X=i%CW,Y=(i-X)/CW;if(X<x0-2||X>x1+2||Y<b0-2||Y>b1+2||SOLID(T[i])&&SOLID(T[i+CW+1]))continue;if(RUNGS[i]===3){const q=d=>RUNGS[i+d]===3;timberArt(X*CS,Y*CS,q(-2),q(2),q(-2*CW),q(2*CW));continue}rungArt(X*CS,Y*CS,RUNGS[i],RUNGS[i-2*CW]!==RUNGS[i],RUNGS[i+2*CW]!==RUNGS[i],null,RUNGS[i-2]===LADDER_,RUNGS[i+2]===LADDER_)}}
/* a ladder two squares wide with its middle at x */
const wideRung=(x,y,ink)=>{rungArt(x-20,y,LADDER_,0,0,ink,false,true);rungArt(x,y,LADDER_,0,0,ink,true,false)};
const worldInk=()=>g;
function rungArt(x,y,v,top,end,ink,l,r){const g=ink||worldInk();if(v===LADDER_){/* l, r: the ladder goes on to that side, so no rail there */g.fillStyle='#4f331d';if(!l)g.fillRect(x+1,y,4,20);if(!r)g.fillRect(x+15,y,4,20);g.fillStyle='#8a5c33';if(!l)g.fillRect(x+1.8,y,2,20);if(!r)g.fillRect(x+15.8,y,2,20);for(const h of[3,13]){g.fillStyle='#4f331d';g.fillRect(x,y+h,20,4);g.fillStyle='#b98a55';g.fillRect(x,y+h,20,2)}return}
  g.lineCap='round';for(const [w,c] of[[4.4,'#5b4526'],[2.4,'#c2a068']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x+10,y);g.lineTo(x+10,y+(end?16:20));g.stroke()}g.strokeStyle='rgba(91,69,38,.8)';g.lineWidth=1;g.beginPath();for(let k=2;k<18;k+=4){g.moveTo(x+8.8,y+k+1.6);g.lineTo(x+11.2,y+k-.4)}g.stroke();
  if(top){g.fillStyle='#5b4526';g.fillRect(x+4,y-1,12,4)}if(end){g.fillStyle='#8a6d3e';g.beginPath();g.arc(x+10,y+16,3.6,0,7);g.fill()}}

/* ---- the pieces ---- */
/* kind: block fills squares, rung hangs beside the land, rope, door, thing is an object that stands on the floor */
const BPARTS={},partOf_=(id,q)=>BPARTS[id]=q;
for(const k in LAY)partOf_(k,{n:LAY[k][0],group:'Blocks',kind:'block',cell:LAY[k][1],cost:{[k]:4}});
partOf_('window',{n:'Window',group:'Structure',kind:'block',cell:()=>M.window,cost:{sand:4},d:'Lets light in and keeps weather out. It can replace a block in a wall you built'});
partOf_('wall',{n:'Back wall',group:'Structure',kind:'block',cell:()=>M.wallpaper,cost:{wood:1},d:'The inside of a room. You walk in front of it, and other pieces can rest on it'});
partOf_('floor',{n:'Planks',group:'Structure',kind:'block',cell:()=>M.platform,cost:{wood:1},d:'Stand on it, jump up through it, press S to drop'});
partOf_('ladder',{n:'Ladder',group:'Structure',kind:'rung',cost:{wood:1},d:'Two squares wide, one wood for each square. Drag up or down. W climbs, S goes down, and you can stand on top'});
partOf_('rope',{n:'Rope',group:'Structure',kind:'rope',cost:{wood:1},d:'Hang it from a ledge or a ceiling. It unrolls down to the floor'});
partOf_('timber',{n:'Mine timbers',group:'Structure',kind:'rung',v:3,cost:{wood:1},d:'Posts and beams that stand behind you. They hold up the roof of a mine, and other pieces can rest on them'});
partOf_('door',{n:'Door',group:'Structure',kind:'door',cost:{wood:8},d:'Opens by itself for people and shuts behind them. Set it into a wall and it cuts its own opening'});
for(const k of['workbench','stove','fireplace','anvil','barrel','chest','iron vault','crate'])partOf_(k,{n:capital(k),group:'Useful',kind:'thing',cost:RECIPE[k]||FCOST[k]||{wood:8}});
for(const k of['bed','cot','chair','table','sofa','bath','lamp','rug','shelf','painting','clock','throne'])partOf_(k,{n:capital(k),group:'Furniture',kind:'thing',cost:FCOST[k]||{wood:8}});
/* shapes, as squares from the pointer: right, and up */
const row_=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const SHAPES={
  one:{n:'One',c:[[0,0]]},big:{n:'Three by three',c:row_(9,i=>[i%3-1,Math.floor(i/3)-1])},
  up:{n:'Pillar',c:row_(6,i=>[0,i])},side:{n:'Beam',c:row_(6,i=>[i-2,0])},
  stairR:{n:'Stairs, right',c:row_(5,i=>[i,i])},stairL:{n:'Stairs, left',c:row_(5,i=>[-i,i])},
  brace:{n:'Brace, 3 by 8',c:row_(8,i=>[0,i]).concat([[-1,7],[1,7]])},
  frame:{n:'Room, 12 by 8',c:row_(12,i=>[i-6,0]).concat(row_(12,i=>[i-6,8]),row_(7,i=>[-6,i+1]),row_(7,i=>[5,i+1]))},
  fill:{n:'Wall, 10 by 7',c:row_(70,i=>[i%10-5,Math.floor(i/10)])}};
const GROUPS_=['Blocks','Structure','Useful','Furniture'];
let builder=null;   /* {part, shape, group, box, down, next, sig} while the menu is open */
let lastBuild={part:'wood',shape:'one',group:'Blocks'};
const freeBuild=()=>!survival(),builderOn=()=>!!builder&&(hero?!hero.ghost&&!hero.dead:freeBuild());
const shapesFor=p=>p.kind==='block'?p===BPARTS.floor?['one','side']:Object.keys(SHAPES):p.kind==='rung'?p.v===3?['brace','one','up','side']:['one','up']:['one'];
const have_=(c,q)=>freeBuild()||!!c&&Object.keys(q).every(k=>ownHas(c,k)>=q[k]);
const payFor=(c,q)=>freeBuild()||!!c&&ownPay(c,q);
const giveBack_=(c,q)=>{if(!c||freeBuild())return;for(const k in q)if(STUFF[k])c.bag[k]=(c.bag[k]||0)+q[k];else for(let i=0;i<q[k];i++)give_(c,k,c.x,c.fl-30);hudSig=''};
const inReach=(x,y)=>{const c=hero;if(!c)return freeBuild();return Math.hypot(x-c.p.neck.x,y-c.p.neck.y-12)<=(freeBuild()?BUILDER.far:BUILDER.reach)};
const RIPE=new Set(['stone bricks','wood','brick','metal','window','wallpaper','platform','glass'].map(n=>M[n]));
const partFrom=t=>Object.values(BPARTS).find(p=>p.kind==='block'&&p.cell()===t);
const quad_=(X,Y)=>[Y*CW+X,Y*CW+X+1,(Y+1)*CW+X,(Y+1)*CW+X+1];
const openCell=t=>!t||PH[t]===2||PH[t]===3;
const bodyIn=(X,Y,h=1)=>{const x=X*CS+10,y0=Y*CS,y1=y0+20*h;return chars.concat(foes).some(o=>!o.dead&&Math.abs(o.x-x)<(o===hero?19:22)&&y0<o.fl-1&&y1>o.fl-(o.foe?o.K.h:98*(o.sz||1)))};
/* may this square be laid here? extra: squares of the same shape that will be there by then */
function canPut(p,X,Y,extra){if(X<2||Y<2||X>CW-4||Y>CH-6)return false;const x=X*CS+10,y=Y*CS+10;if(!inReach(x,y))return false;if(built(x,y))return false;const new_=p.kind==='rung'?0:p.cell();
  /* a square that is partly ground is filled up, so uneven land does not get in the way */
  let free=0;for(const i of quad_(X,Y)){const t=T[i];if(p.kind==='rung'){if(!SOLID(t))free++;continue}if(t===new_)return false;if(openCell(t)||t===M.platform||t===M.wallpaper||p===BPARTS.window&&RIPE.has(t))free++;else if(!SOLID(t))return false}if(free<(p.kind==='rung'?2:1))return false;
  if(p.kind==='rung'&&RUNGS[rungIx(X,Y)])return false;
  if(p.kind!=='rung'&&SOLID(new_)&&bodyIn(X,Y))return false;
  /* it must rest against something, or against the rest of its own shape */
  if(freeBuild())return true;
  for(let k=-1;k<=2;k++)for(const i of[(Y-1)*CW+X+k,(Y+2)*CW+X+k,(Y+k)*CW+X-1,(Y+k)*CW+X+2]){const t=T[i];if(SOLID(t)||p.kind==='rung'&&SOLID(T[i+CW])||t===M.wallpaper||t===M.platform)return true}
  if(quad_(X,Y).some(i=>T[i]===M.wallpaper||SOLID(T[i])))return true;
  for(const [a,b] of[[0,-2],[0,2],[-2,0],[2,0]])if(extra&&extra.has(rungIx(X+a,Y+b))||RUNGS[rungIx(X+a,Y+b)])return true;return false}
/* the squares of the chosen shape at the pointer, in the order they can be laid */
function shapeAt(p,s){const wide=p===BPARTS.ladder,X0=Math.floor((wide?mouse.x-10:mouse.x)/CS)&~1,Y0=Math.floor(mouse.y/CS)&~1,todo=SHAPES[s].c.flatMap(([a,b])=>wide?[[X0+a*2,Y0-b*2],[X0+a*2+2,Y0-b*2]]:[[X0+a*2,Y0-b*2]]),done=new Set(),L=[];
  for(let go_=true;go_&&todo.length;){go_=false;for(let n=0;n<todo.length;n++){const [X,Y]=todo[n];if(canPut(p,X,Y,done)){done.add(rungIx(X,Y));L.push([X,Y,true]);todo.splice(n--,1);go_=true}}}
  return L.concat(todo.map(q=>[q[0],q[1],false]))}
/* a rope hangs from what is above or beside its top */
function ropeAt(){const X=Math.floor(mouse.x/CS)&~1;let Y=Math.floor(mouse.y/CS)&~1;const open=(X,Y)=>X>1&&X<CW-3&&Y>1&&Y<CH-4&&!quad_(X,Y).some(i=>SOLID(T[i])),hold=(X,Y)=>[(Y-1)*CW+X,(Y-1)*CW+X+1].some(i=>SOLID(T[i])||T[i]===M.platform||T[i]===M.wallpaper)||[Y,Y+1].some(b=>SOLID(T[b*CW+X-1])||SOLID(T[b*CW+X+2]))||T[Y*CW+X]===M.wallpaper;
  if(!open(X,Y))return{X,Y,n:0};for(let k=0;k<4&&!hold(X,Y)&&open(X,Y-2);k++)Y-=2;if(!hold(X,Y)||!inReach(X*CS+10,Y*CS+10)||built(X*CS+10,Y*CS+10))return{X,Y,n:0};
  let n=0;while(n<BUILDER.ropeMost&&open(X,Y+n*2)&&!RUNGS[rungIx(X,Y+n*2)])n++;return{X,Y,n}}
const ropeCost=n=>({wood:Math.ceil(n/3)});
function doorSpot(){const X=Math.floor(mouse.x/CS)&~1,made=t=>openCell(t)||t===M.wallpaper||RIPE.has(t);let f=Math.floor(mouse.y/CS);const ground=b=>[0,1].every(k=>SOLID(T[b*CW+X+k]));
  const free=b=>[0,1].every(k=>made(T[b*CW+X+k]));if(X<2||X>CW-4||f<16||f>CH-6)return{X,Y:f,h:0};
  /* down to the floor: the first solid row with open space beside it */
  const beside=b=>[-1,2].some(k=>!SOLID(T[b*CW+X+k]));for(let k=0;k<16&&f<CH-5&&!(ground(f)&&(!beside(f)||!free(f)));k++)f++;if(!ground(f))return{X,Y:f,h:0};
  let h=0;while(h<DOORH&&free(f-1-h))h++;const ok=h>=11&&inReach(X*CS+10,(f-h/2)*CS)&&!built(X*CS+10,(f-2)*CS)&&!bodyIn(X,f-h,h/2);return{X,Y:f-h,h,ok}}
function thingSpot(k){const q=THINGS[k],wall=q.wall,x=mouse.x,f=wall?0:floorAt(x,mouse.y-10),y=wall?mouse.y:f-q.r,hw=q.hw||q.r;let ok=inReach(x,Math.min(y,mouse.y+60))&&(wall||f-mouse.y<90)&&!SOLID(at_(x,y))&&!SOLID(at_(x-hw*.7,y))&&!SOLID(at_(x+hw*.7,y))&&!homes.some(h=>x>h.x0&&x<h.x1&&y<h.y+8&&y>h.y-300)&&objs.length<FULL;
  if(ok&&k!=='rug')ok=!objs.some(o=>o.fixed&&!o.holder&&o.type!=='rug'&&o.type!=='crop'&&!(!!THINGS[o.type]?.wall!==!!wall)&&Math.abs(o.x-x)<(hw+(o.hw||o.r))*.8&&Math.abs(o.y-y)<(q.r+o.r)*.8);return{x,y,ok}}
const nay=(c,s)=>{if(c&&!(c.nayT>time)&&!(c.sayT>0)){c.nayT=time+2.5;say(c,s,1.6)}};
/* ---- placing and taking back ---- */
function layPart(){const p=BPARTS[builder.part],c=hero;let n=0;if(c){aimX=mouse.x;aimY=mouse.y;c.face=Math.sign(mouse.x-c.x)||c.face}
  const need=()=>nay(c,'I need '+costText(p.cost)+'.');
  if(p.kind==='block'||p.kind==='rung'){for(const [X,Y,ok] of shapeAt(p,builder.shape)){if(!ok)continue;if(!have_(c,p.cost)){need();break}payFor(c,p.cost);if(p.kind==='rung')setRung(X,Y,p.v||LADDER_);else{const t=p.cell();const L=quad_(X,Y);if(p===BPARTS.window)for(const i of L)if(RIPE.has(T[i])){const q=partFrom(T[i]);if(q&&c&&!freeBuild())for(const k in q.cost)c.bag[k]=(c.bag[k]||0)+q.cost[k]/4;put(i,0)}if(L.some(i=>SOLID(T[i]))){for(const i of L)if(!SOLID(T[i]))put(i,t);if(typeof SND!=='undefined'&&SND.play)SND.play('place',mouse.x,mouse.y,{gap:.06})}else setSquare(X,Y,t,!!SINKS[builder.part]);if(SOLID(t)&&RUNGS[rungIx(X,Y)])setRung(X,Y,0)}n++}}
  else if(p.kind==='rope'){const r=ropeAt();let k=r.n;if(!k)return nay(c,'A rope needs a ledge or a ceiling to hang from.');while(k>0&&!have_(c,ropeCost(k)))k--;if(!k)return need();payFor(c,ropeCost(k));for(let i=0;i<k;i++)setRung(r.X,r.Y+i*2,ROPE_);n=k;builder.down=0}
  else if(p.kind==='door'){const d=doorSpot();if(!d.ok)return nay(c,'A door needs a floor and enough room.');if(!have_(c,p.cost))return need();payFor(c,p.cost);for(let b=0;b<d.h;b++)for(let a=0;a<2;a++){const i=(d.Y+b)*CW+d.X+a,q=partFrom(T[i]);if(q&&c&&!freeBuild())for(const k in q.cost)c.bag[k]=(c.bag[k]||0)+q.cost[k]/4;put(i,M.door)}n=1;builder.down=0}
  else{const q=thingSpot(builder.part);if(!q.ok)return nay(c,'Not here.');if(!have_(c,p.cost))return need();payFor(c,p.cost);const o=addThing(builder.part,q.x,q.y);if(c)o.mine=c.id;n=1;builder.down=0}
  if(n){if(c){c.swing=1;c.reach={...reachTo(c,40)}}if(p.kind!=='block'&&typeof SND!=='undefined'&&SND.play)SND.play('place',mouse.x,mouse.y,{gap:.06})}}
function takePart(){const c=hero,X=Math.floor(mouse.x/CS)&~1,Y=Math.floor(mouse.y/CS)&~1,x=X*CS+10,y=Y*CS+10;if(!inReach(x,y))return;
  const o=objs.filter(o=>o.fixed&&!o.holder&&BPARTS[o.type]&&!(BOAT[o.type]&&crewOf(o).length)&&Math.abs(o.x-mouse.x)<(BOAT[o.type]?BOAT[o.type].hw:o.hw||o.r)&&Math.abs(o.y-mouse.y)<Math.max(o.r,12)).sort((a,b)=>Math.hypot(a.x-mouse.x,a.y-mouse.y)-Math.hypot(b.x-mouse.x,b.y-mouse.y))[0];
  if(o&&!homes.some(h=>o.x>h.x0&&o.x<h.x1&&o.y<h.y+8&&o.y>h.y-300)){if(o.items&&o.items.some(Boolean))return nay(c,'I should empty it first.');objs=objs.filter(q=>q!==o);giveBack_(c,BPARTS[o.type].cost);splash(o.x,o.y,'#c69a63',8);builder.down=0;return}
  const r=RUNGS[rungIx(X,Y)];if(r){if(r===ROPE_){let a=Y,n=0;while(RUNGS[rungIx(X,a-2)]===ROPE_)a-=2;for(;RUNGS[rungIx(X,a)]===ROPE_;a+=2){setRung(X,a,0);n++}giveBack_(c,ropeCost(n));builder.down=0}else{setRung(X,Y,0);giveBack_(c,(r===3?BPARTS.timber:BPARTS.ladder).cost);if(r===LADDER_){/* the other half too, when it is two wide */const at=a=>RUNGS[rungIx(X+a,Y)]===LADDER_,d=at(2)&&!at(4)&&!at(-2)?2:at(-2)&&!at(-4)&&!at(2)?-2:0;if(d){setRung(X+d,Y,0);giveBack_(c,BPARTS.ladder.cost)}}}splash(x,y,'#8a5c33',4);return}
  if(built(x,y))return nay(c,NOT_);const L=quad_(X,Y);
  if(L.some(i=>T[i]===M.door)){const d=DOORSEEN.find(d=>X>=d.a-1&&X<d.a+d.w&&Y>=d.b-1&&Y<d.b+d.h);if(d){for(let q=0;q<d.h;q++)for(let a=0;a<d.w;a++)put(d.i+q*CW+a,0);giveBack_(c,BPARTS.door.cost);splash(x,y,'#86582f',14);builder.down=0}return}
  let k=0;for(const i of L){const t=T[i];if(!t||openCell(t)||!RIPE.has(t)&&!(freeBuild()&&SOLID(t)))continue;const p=partFrom(t);put(i,0);k++;if(p&&c&&!freeBuild())for(const s in p.cost)c.bag[s]=(c.bag[s]||0)+p.cost[s]/4}
  if(k){hudSig='';splash(x,y,'#a9a28f',4)}else if(L.some(i=>SOLID(T[i])))nay(c,'That needs a pickaxe.')}

/* ---- the menu ---- */
document.head.appendChild(document.createElement('style')).textContent='#build{position:fixed;right:12px;top:12px;width:300px;max-height:calc(100vh - 130px);overflow:auto;z-index:3;background:rgba(22,32,35,.94);color:#f7f8f3;border-radius:12px;padding:12px 14px;box-sizing:border-box}#build[hidden]{display:none}#build h2{margin:0 0 6px;font-size:18px}#build p{margin:6px 0;font-size:12.5px;line-height:1.35;opacity:.85}#build .r{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}#build button{font:inherit;font-size:13px;color:#f7f8f3;background:#2f4449;border:0;border-radius:7px;padding:6px 9px;cursor:pointer}#build button[aria-pressed=true]{background:#8a6420}#build .g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#build .g button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px 5px;font-size:11.5px;line-height:1.15;text-align:center}#build .g small{opacity:.75;font-size:10.5px}#build .g button.no{opacity:.45}#build canvas{position:static;inset:auto;width:36px;height:36px;cursor:pointer;touch-action:auto}#build .s canvas{width:24px;height:24px}#build .s button{padding:4px}body.low #build{max-height:calc(100vh - 330px)}@media(max-width:640px){#build{width:min(300px,calc(100vw - 24px));max-height:46vh}#build .g{grid-template-columns:repeat(4,1fr)}}';
const buildBox=document.createElement('div');buildBox.id='build';buildBox.hidden=true;buildBox.setAttribute('role','region');buildBox.setAttribute('aria-label','Building');document.body.append(buildBox);
const partPics={};
function partPic(id){if(partPics[id])return partPics[id];const p=BPARTS[id];if(p.kind==='thing'||p.kind==='boat')return partPics[id]=icon(id);const c=document.createElement('canvas');c.width=c.height=72;const q=c.getContext('2d'),t=p.cell&&p.cell();q.imageSmoothingEnabled=false;
  if(p.kind==='block'&&id!=='wall'&&id!=='floor'){if(TILE[t]){q.drawImage(TILE[t],8,8,56,56)}else{q.fillStyle='rgb('+RGB[t].slice(0,3)+')';q.fillRect(8,8,56,56);q.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<9;i++)q.fillRect(12+i*19%48,12+i*31%48,7,7);q.fillStyle='rgba(0,0,0,.2)';q.fillRect(8,57,56,7);q.fillRect(57,8,7,56)}}
  else if(id==='wall'){q.fillStyle='#d6c4a0';q.fillRect(8,8,56,56);q.fillStyle='#bda983';for(let x=14;x<64;x+=14)q.fillRect(x,8,3,56)}
  else if(id==='floor'){q.drawImage(TILE[M.platform],0,0,40,16,6,28,60,18)}
  else if(id==='door'){for(const [c,x,y,w,h] of[['#4a2d16',20,4,32,64],['#8a5a32',23,7,26,58],['#734723',30,7,3,58],['#734723',39,7,3,58],['#4b5054',23,15,26,4],['#4b5054',23,50,26,4],['#d9a93a',43,34,4,4]]){q.fillStyle=c;q.fillRect(x,y,w,h)}}
  else{q.scale(1.6,1.6);q.translate(12.5,2);if(id==='timber'){timberArt(0,4,0,1,0,1,q);timberArt(0,24,0,0,1,1,q);timberArt(20,4,1,0,0,0,q);return partPics[id]=c}const v=id==='rope'?ROPE_:LADDER_;rungArt(0,0,v,true,false,q);rungArt(0,20,v,false,true,q)}return partPics[id]=c}
function shapePic(s){const c=document.createElement('canvas');c.width=c.height=48;const q=c.getContext('2d'),L=SHAPES[s].c,xs=L.map(a=>a[0]),ys=L.map(a=>a[1]),w=Math.max(...xs)-Math.min(...xs)+1,h=Math.max(...ys)-Math.min(...ys)+1,z=Math.min(14,40/Math.max(w,h));q.fillStyle='#f2d9a0';for(const [a,b] of L)q.fillRect(24+(a-Math.min(...xs)-w/2)*z+.4,24+(h/2-1-b+Math.min(...ys))*z+.4,z-.8,z-.8);return c}
const paste=(p,z)=>{const q=document.createElement('canvas');q.width=z.width;q.height=z.height;q.getContext('2d').drawImage(z,0,0);p.append(q)};
const builderSig=()=>builder.part+builder.shape+builder.group+(hero?hero.id:'')+freeBuild()+(typeof RES==='object'?RES.know.length:0)+(hero&&!freeBuild()?Object.keys(STUFF).map(k=>ownHas(hero,k)).join():'');
function drawBuilder(){if(!builder)return;const top=buildBox.scrollTop,p=BPARTS[builder.part],c=hero;builder.sig=builderSig();buildBox.replaceChildren();const head=el('div',null,buildBox);head.className='r';head.style.justifyContent='space-between';el('h2','Build',head);const x=el('button','Close',head);x.onclick=()=>closeBuilder();
  const gs=el('div',null,buildBox);gs.className='r';for(const n of GROUPS_){const b=el('button',n,gs);b.setAttribute('aria-pressed',builder.group===n);b.onclick=()=>{builder.group=n;const f=Object.keys(BPARTS).find(k=>BPARTS[k].group===n);if(BPARTS[builder.part].group!==n)pickPart(f);else drawBuilder()}}
  const G=el('div',null,buildBox);G.className='g';for(const k in BPARTS){const q=BPARTS[k];if(q.group!==builder.group)continue;const b=el('button',null,G);paste(b,partPic(k));el('span',q.n,b);if(!freeBuild())el('small',costText(q.kind==='rope'?{wood:1}:q.cost),b);b.setAttribute('aria-pressed',k===builder.part);b.title=(q.d||q.n)+(freeBuild()?'':'. Costs '+costText(q.cost)+(k==='rope'?' for every three pieces':''));if(!openTo(k)){b.className='no';b.title=needsStep(k)}else if(!have_(c,q.cost))b.className='no';b.onclick=()=>pickPart(k)}
  const S=shapesFor(p);if(S.length>1){const r=el('div',null,buildBox);r.className='r s';for(const s of S){const b=el('button',null,r);paste(b,shapePic(s));b.title=SHAPES[s].n;b.setAttribute('aria-label',SHAPES[s].n);b.setAttribute('aria-pressed',s===builder.shape);b.onclick=()=>{builder.shape=s;drawBuilder()}}}
  if(p.d)el('p',p.d+'.',buildBox);if(!openTo(builder.part)){const t=el('p',needsStep(builder.part)+'.',buildBox);t.style.color='#ffc27a';t.style.opacity='1';const s=el('button','Look at the research tree',buildBox);s.onclick=()=>openStudy()}if(touchy){const r=el('div',null,buildBox);r.className='r';for(const [n,v] of[['Place',0],['Take back',1]]){const b=el('button',n,r);b.setAttribute('aria-pressed',!!builder.take===!!v);b.onclick=()=>{builder.take=v;drawBuilder()}}}
  else el('p',(p.turn?'R or the wheel: '+(p.turn[0]==='up'?'direction':'size')+' ('+p.turn[(builder.turn||0)%p.turn.length]+'). ':S.length>1?'R or the wheel: shape. ':'')+'Click or drag: place. Right click: take back. B: close.',buildBox);buildBox.scrollTop=top}
function pickPart(k){builder.part=k;builder.group=BPARTS[k].group;if(BPARTS[k].group==='Structure'||!shapesFor(BPARTS[k]).includes(builder.shape))builder.shape='one';drawBuilder()}
const turnShape=d=>{const t_=BPARTS[builder.part].turn;if(t_){builder.turn=((builder.turn||0)+d+t_.length)%t_.length;drawBuilder();return}const S=shapesFor(BPARTS[builder.part]);builder.shape=S[(S.indexOf(builder.shape)+d+S.length)%S.length];drawBuilder()};
function openBuilder(){if(builder||hero&&(hero.ghost||hero.dead)||!hero&&!freeBuild())return;if(opened)toggleInv();if(shopT)closeStore();if(tool)setTool(null);if(!hero){select(null)}held=held2=0;builder={...lastBuild,down:0,next:0,take:0};document.body.classList.toggle('low',!hero);buildBox.hidden=false;cv.style.cursor='crosshair';drawBuilder()}
function closeBuilder(){if(!builder)return;lastBuild={part:builder.part,shape:builder.shape,group:builder.group};builder=null;buildBox.hidden=true;cv.style.cursor=''}
/* the part you are about to place, where it will go */
function drawPlan(){if(!builderOn())return;const p=BPARTS[builder.part],c=hero;if(c&&c.ax!=null){mouse.x=(c.ax-innerWidth/2)/cam.z+cam.x;mouse.y=(c.ay-viewH()/2)/cam.z+cam.y}const ok_=have_(c,p.cost),col=ok=>ok&&ok_?'rgba(150,235,140,.95)':'rgba(240,110,90,.9)';g.save();g.lineWidth=1.6;
  if(p.kind==='block'||p.kind==='rung'){const rgb=p.cell?RGB[p.cell()].slice(0,3):null;for(const [X,Y,ok] of shapeAt(p,builder.shape)){g.globalAlpha=ok?.6:.25;if(rgb){g.fillStyle='rgb('+rgb+')';g.fillRect(X*CS,Y*CS,20,20)}else if(p.v===3){const L=shapeAt(p,builder.shape),has=(a,b)=>L.some(q=>q[0]===X+a&&q[1]===Y+b)||RUNGS[rungIx(X+a,Y+b)]===3;timberArt(X*CS,Y*CS,has(-2,0),has(2,0),has(0,-2),has(0,2))}else{const L=shapeAt(p,builder.shape),has=a=>L.some(q=>q[2]&&q[0]===X+a&&q[1]===Y);rungArt(X*CS,Y*CS,LADDER_,0,0,null,has(-2),has(2))}g.globalAlpha=.9;g.strokeStyle=col(ok);g.strokeRect(X*CS+.8,Y*CS+.8,18.4,18.4)}}
  else if(p.kind==='rope'){const r=ropeAt();g.globalAlpha=.65;for(let i=0;i<r.n;i++)rungArt(r.X*CS,(r.Y+i*2)*CS,ROPE_,!i,i===r.n-1);g.globalAlpha=1;g.strokeStyle=col(r.n>0);g.strokeRect(r.X*CS+1,r.Y*CS+1,18,18)}
  else if(p.kind==='door'){const d=doorSpot(),h=Math.max(d.h,2),y=d.h?d.Y:d.Y-DOORH;g.globalAlpha=.6;g.fillStyle='#8a5a32';g.fillRect(d.X*CS,y*CS,20,(d.h||DOORH)*CS);g.globalAlpha=1;g.strokeStyle=col(d.ok);g.strokeRect(d.X*CS+1,y*CS+1,18,(d.h||DOORH)*CS-2)}
  else{const q=thingSpot(builder.part);g.globalAlpha=.6;drawThing({type:builder.part,x:q.x,y:q.y,a:0,...THINGS[builder.part],pop:0});g.globalAlpha=1;g.strokeStyle=col(q.ok);g.beginPath();g.ellipse(q.x,q.y+THINGS[builder.part].r,(THINGS[builder.part].hw||THINGS[builder.part].r)+5,5,0,0,7);g.stroke()}
  if(c){g.globalAlpha=.35;g.strokeStyle='#fff';g.setLineDash([5,8]);g.lineWidth=1.2;g.beginPath();g.arc(c.p.neck.x,c.p.neck.y+12,freeBuild()?BUILDER.far:BUILDER.reach,0,7);g.stroke()}g.restore()}
{const step4=step,tick4=hudTick,hud4=drawHud,leave4=leaveSoul,tiles4=drawTiles,aim4=drawAim,inv4=toggleInv,duck4=duckStep,pause4=pauseMenu,draw5=draw,tool4=setTool,draw6=drawEyes;
  /* the pointer belongs to the builder while the menu is open. These run before the world's own listeners */
  const mine=e=>builderOn()&&e.target===cv&&card.hidden&&!pinch&&!onScreen,spot_=e=>{mouse=at(e);if(hero){hero.ax=e.clientX;hero.ay=e.clientY;aimX=mouse.x;aimY=mouse.y}};
  addEventListener('pointerdown',e=>{if(!mine(e)||e.button===1||e.pointerType==='touch'&&touches.size)return;if(e.pointerType==='touch')touches.set(e.pointerId,{x:e.clientX,y:e.clientY});e.stopPropagation();e.preventDefault();spot_(e);builder.down=e.button===2||builder.take?2:1;builder.next=0;builder.last=null;builderWork()},true);
  addEventListener('pointermove',e=>{if(!mine(e))return;if(e.pointerType==='touch'&&!builder.down)return;e.stopPropagation();spot_(e);if(builder.down)builderWork()},true);
  for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerType==='touch'&&builder)touches.delete(e.pointerId);if(builder&&builder.down){builder.down=0;if(e.target===cv)e.stopPropagation()}},true);
  addEventListener('wheel',e=>{if(!mine(e)||!hero||e.ctrlKey)return;e.stopPropagation();e.preventDefault();const n=performance.now();if(n-(builder.wheelT||0)>90&&e.deltaY){builder.wheelT=n;turnShape(Math.sign(e.deltaY))}},{capture:true,passive:false});
  addEventListener('keydown',e=>{if(onScreen||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='b'&&!e.repeat&&card.hidden){builder?closeBuilder():openBuilder()}else if(builder&&k==='escape'&&card.hidden){e.stopImmediatePropagation();closeBuilder()}else if(builder&&k==='r'&&!e.repeat)turnShape(e.shiftKey?-1:1)},true);
  const builderWork=()=>{if(!builder||!builder.down)return;const n=performance.now();/* a ladder stays straight while you drag */if(builder.last&&builder.part==='ladder'&&builder.down===1)mouse.x=builder.last.x;const m={x:mouse.x,y:mouse.y},l=builder.last,far=l?Math.hypot(m.x-l.x,m.y-l.y):0,work=()=>{if(builder.down===2)takePart();else layPart()};
    /* a quick drag fills in the squares between where the pointer was and where it is */
    if(builder.shape==='one'&&far>12){const k=Math.min(90,Math.ceil(far/10));for(let i=1;i<=k&&builder.down;i++){mouse.x=l.x+(m.x-l.x)*i/k;mouse.y=l.y+(m.y-l.y)*i/k;work()}mouse.x=m.x;mouse.y=m.y;builder.last=m;return}
    if(n<builder.next)return;builder.next=n+BUILDER.every*1000*(builder.shape==='one'?1:3);builder.last=m;work()};
  step=function(){const r=step4.apply(this,arguments);if(builder&&builderOn()){if(hero&&!(hero.limp>0)||!hero)builderWork()}return r};
  draw=function(){if(builder&&!builderOn())closeBuilder();if(builder&&paused)builderWork();if(!hero&&builder)planDue=1;const r=draw5.apply(this,arguments);planDue=0;return r};
  let planDue=0;
  drawEyes=function(){const r=draw6.apply(this,arguments);if(planDue){planDue=0;drawPlan()}return r};
  drawAim=function(){if(builderOn())drawPlan();else aim4()};
  drawTiles=function(){tiles4();drawRungs()};
  hudTick=function(){tick4();if(builder&&hero&&builder.sig!==builderSig())drawBuilder()};
  drawHud=function(){hud4();if(!hero||hero.ghost)return;const L=hud.querySelectorAll('.me button'),o=L[L.length-1];if(o){const b=el('button','Build');b.title='Building menu (B)';b.onclick=()=>{builder?closeBuilder():openBuilder();b.blur()};o.after(b)}};
  toggleInv=function(){if(builder&&!opened)closeBuilder();return inv4.apply(this,arguments)};
  leaveSoul=function(){closeBuilder();return leave4.apply(this,arguments)};
  setTool=function(t){if(t&&builder)closeBuilder();return tool4.apply(this,arguments)};
  duckStep=function(c,dn,climbing,wet){return duck4(c,dn&&!rungAt(c.x,c.fl+4),climbing||c.onRung>time-.1,wet)};
  const b=el('button','Building',tabs);b.className='quiet';b.title='Blocks, ladders, ropes, doors and furniture (B)';b.onclick=()=>{builder?closeBuilder():openBuilder()};worldB.before(b);
  AFTERLOAD.push(()=>closeBuilder())}

