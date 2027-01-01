/* ================= boats =================
   A boat is carried in the bag and put on water with a click. E steps aboard and ashore again. The one at the helm moves it: that body does the
   moving (boatStep), and the boat, the others aboard and the pets are carried along, the same way as with riding. */
const BOAT={raft:{n:'Raft',hw:46,dk:7,dr:7,v:2,acc:.035,seats:[0,-28],pets:1,row:1,tip:'click on water to put it down. Slow, and it holds two'},
  rowboat:{n:'Rowboat',hw:56,dk:4,dr:13,v:3.5,acc:.05,seats:[-6,26],pets:1,row:1,sit:1,tip:'click on water to put it down. Holds two'},
  sailboat:{n:'Sailboat',hw:96,dk:12,dr:20,v:4.6,acc:.03,seats:[-52,42,66,-26],pets:3,sail:1,tip:'click on water to put it down. Fast with the wind at its back. Holds four'},
  motorboat:{n:'Motorboat',hw:84,dk:8,dr:17,v:7.8,acc:.045,seats:[-34,-6,22,-58],pets:2,motor:1,sit:1,tip:'click on water to put it down. The fastest, while it has oil. Holds four'}};
const SAILS={near:130,can:240,most:720,paddle:1.5,land:.8,hold:520};   /* how close to step aboard; seconds from a can, the most it holds; speed without oil; speed when pushed over land */
const BOATCOST={raft:{wood:20,grass:3},rowboat:{wood:34,iron:3},sailboat:{wood:60,wool:6,iron:6},motorboat:{iron:30,wood:20,copper:10,'oil can':1}};
for(const k in BOAT)newThing(k,{r:14,bounce:.05},BOATCOST[k],'Equipment',BOAT[k].tip);
Object.assign(SEE.human,{raft:'It floats. That is all I ask.',rowboat:'Now I need two strong arms.',sailboat:'Let the wind do the work.',motorboat:'This thing is going to be loud.'});
/* ---- research ---- */
{const S_={rowing:{n:'Boat building',b:'Sea',at:1,t:40,req:['copper'],cost:{wood:30,iron:2},opens:['rowboat']},sailing_:{n:'Sailing',b:'Sea',at:2,t:80,req:['rowing','iron'],cost:{wood:40,copper:8,iron:8},opens:['sailboat']},
  motors_:{n:'Motorboats',b:'Sea',at:4,t:120,req:['sailing_','oil'],cost:{iron:30,copper:14,coal:10},opens:['motorboat']}};
  BRANCH.push('Sea');for(const k in S_){STEPS[k]=STEPS2[k]=S_[k];for(const i of S_[k].opens)LOCKOF[i]=k}}

/* ---- where the water is ---- */
const wetAt=(x,y)=>BODY[at_(x,y)]==='water';
/* the top of the water near a height, or null when there is none */
function waterTop(x,y){if(x<0||x>=W)return null;const X=Math.floor(x/CS);let Y=Math.floor((y-40)/CS);const end=Y+16;if(BODY[T[Y*CW+X]]==='water'){for(let k=0;k<60;k++,Y--)if(BODY[T[(Y-1)*CW+X]]!=='water')return T[(Y-1)*CW+X]?null:Y*CS;return null}
  for(;Y<end;Y++)if(BODY[T[Y*CW+X]]==='water'&&BODY[T[(Y+1)*CW+X]]==='water')return Y*CS;return null}
/* where a boat of this kind lies: the line of the water, or the ground */
function boatLie(B,x,y){let n=0,s=0;for(const d of[-.7,-.25,.25,.7]){const w=waterTop(x+d*B.hw,y);if(w!=null){n++;s+=w}}if(n>1)return{y:s/n,wet:1};let f=1e9;for(const d of[-.5,0,.5])f=Math.min(f,floorAt(x+d*B.hw,y-24));return{y:f-B.dr,wet:0}}
const boatById=id=>objs.find(o=>o.id===id&&BOAT[o.type]&&!o.holder)||null,boatOf=c=>c&&c.boat?boatById(c.boat):null;
let crews_=new Map();
function crewsNow(){crews_.clear();for(const c of chars)if(c.boat&&!c.dead&&!c.ghost&&!(c.limp>0)){let l=crews_.get(c.boat);if(!l)crews_.set(c.boat,l=[]);l.push(c)}for(const l of crews_.values())l.sort((a,b)=>(a.seat||0)-(b.seat||0)||a.id-b.id);return crews_}
const crewOf=o=>crews_.get(o.id)||[],helmOf=o=>{const l=crewOf(o);return l.length&&!l[0].seat?l[0]:null};
const deckOf=(o,B)=>o.y-B.dk;   /* o.y is the line of the water */

/* ---- putting it down, stepping aboard, packing it up ---- */
/* the nearest good place on the water for this boat, or null. Without a person, in Creative, anywhere will do */
function boatSpot(c,k,ax,ay){const B=BOAT[k],x0=c?c.x+cl(ax-c.x,-180-B.hw,180+B.hw):ax,y0=c?cl(ay,c.fl-260,c.fl+240):ay;
  for(const d of[0,20,-20,50,-50,90,-90,130,-130]){const x=x0+d,w=waterTop(x,y0)??waterTop(x,y0+100)??(c?waterTop(x,c.fl)??waterTop(x,c.fl+100):null);if(w==null||c&&Math.abs(x-c.x)>B.hw+SAILS.near-10||x<B.hw+20||x>W-B.hw-20)continue;
    if(![-1,-.5,0,.5,1].every(q=>{const X=x+q*B.hw;return wetAt(X,w+6)&&!SOLID(at_(X,w-14))&&!SOLID(at_(X,w-60))})||!wetAt(x,w+B.dr))continue;if(objs.some(o=>BOAT[o.type]&&!o.holder&&o.stuck&&Math.abs(o.y-w)<60&&Math.abs(o.x-x)<BOAT[o.type].hw+B.hw))continue;
    return{x,y:w}}return null}
function setAfloat(q,x,w,c){q.x=x;q.y=w;q.vx=q.vy=0;q.a=0;q.z=1;q.dir=c?c.face:1;q.fixed=true;q.stuck=1;q.pop=.4;q.thrower=null;if(!objs.includes(q))objs.push(q);ding('splash',x,w,{gap:.1});splash(x,w,'#7fb6d8',18);if(c&&!c.boatSaid){c.boatSaid=1;say(c,'E to step aboard.',3)}}
function launch(c,s){const k=s.o.type,a=reachTo(c,230);c.hcd=.4;c.face=Math.sign(a.ux)||c.face;const p=boatSpot(c,k,aimX,aimY);if(!p){if(c.sayT<=0)say(c,'It needs deeper water, close to me.',2);return}const q=spend(c);if(!q)return;setAfloat(q,p.x,p.y,c);handOn(c);hudSig=''}
/* ---- boats in the building menu: pick one and click on the water ---- */
GROUPS_.push('Boats');for(const k in BOAT)partOf_(k,{n:BOAT[k].n,group:'Boats',kind:'boat',cost:BOATCOST[k],d:BOAT[k].n+': '+BOAT[k].tip.replace('click on water to put it down','click on the water beside you')+'. E steps aboard'});
{const l0=layPart,p0=drawPlan;layPart=function(){const k=builder.part,p=BPARTS[k],c=hero;if(p.kind!=='boat')return l0.apply(this,arguments);builder.down=0;if(!openTo(k))return nay(c,needsStep(k)+'.');if(c){aimX=mouse.x;aimY=mouse.y;c.face=Math.sign(mouse.x-c.x)||c.face}const s=boatSpot(c,k,mouse.x,mouse.y);if(!s)return nay(c,'It needs deeper water, close to me.');if(!have_(c,p.cost))return nay(c,'I need '+costText(p.cost)+'.');payFor(c,p.cost);setAfloat(addThing(k,s.x,s.y),s.x,s.y,c);if(c){c.swing=1;c.reach={...reachTo(c,40)}}hudSig='';drawBuilder()};
  drawPlan=function(){const k=builder&&builder.part,p=k&&BPARTS[k];if(!p||p.kind!=='boat')return p0.apply(this,arguments);if(!builderOn())return;const c=hero;if(c&&c.ax!=null){mouse.x=(c.ax-innerWidth/2)/cam.z+cam.x;mouse.y=(c.ay-viewH()/2)/cam.z+cam.y}const s=boatSpot(c,k,mouse.x,mouse.y),B=BOAT[k],x=s?s.x:mouse.x,y=s?s.y:mouse.y;g.save();g.globalAlpha=s?.6:.3;drawThing({type:k,x,y,a:0,...THINGS[k],stuck:1,fixed:true,dir:c?c.face:1,pop:0});g.globalAlpha=1;g.lineWidth=1.6;g.strokeStyle=s&&openTo(k)&&have_(c,p.cost)?'rgba(150,235,140,.95)':'rgba(240,110,90,.9)';g.beginPath();g.ellipse(x,y+B.dr,B.hw+6,6,0,0,7);g.stroke();g.restore()}}
{const u0=useItem;useItem=function(c,s){if(s.o&&BOAT[s.o.type]){held=held?2:0;return launch(c,s)}return u0(c,s)}}
const boatNear=c=>{let b=null,bd=1e9;for(const o of objs){const B=BOAT[o.type];if(!B||o.holder||!o.stuck)continue;const d=Math.max(0,Math.abs(o.x-c.x)-B.hw);if(d<SAILS.near&&Math.abs(o.y-c.fl)<130&&d<bd){bd=d;b=o}}return b};
function aboard(c,o){const B=BOAT[o.type];crewsNow();const used=new Set(crewOf(o).map(q=>q.seat||0)),seat=B.seats.findIndex((_,i)=>!used.has(i));if(seat<0){say(c,'There is no room left.',2);return}
  c.boat=o.id;c.seat=seat;c.mv=0;c.mdir=o.dir||1;c.hvy=0;c.duck=false;c.stoop=undefined;c.climb=c.jump=c.trek=null;c.x=o.x+B.seats[seat]*c.mdir;c.fl=o.y-B.dk;ding('s_wood',c.x,c.fl,{gap:.1});ding('splash',o.x,o.y,{gap:.2,v:.3});
  if(!seatHint){seatHint=1;note(B.sail?'A D sail · E step off · faster with the wind':'A D steer · E step off')}}
let seatHint=0;
/* the nearest dry place to stand beside the boat, or overboard */
function ashore(c,why){const o=boatOf(c),u=c.face||1;c.boat=null;c.seat=0;c.mv=0;if(!o||why)return;const B=BOAT[o.type];
  for(let d=0;d<B.hw+95;d+=10)for(const s of[u,-u]){const x=c.x+s*d,f=floorAt(x,o.y-70);if(Math.abs(x-o.x)<B.hw*.8||x<30||x>W-30)continue;if(f<o.y+16&&f>o.y-70&&!wetAt(x,f-10)&&!SOLID(at_(x,f-30))&&!SOLID(at_(x,f-80*(c.sz||1)))){c.x=x;c.fl=f;c.hvy=0;ding('land',x,f,{gap:.1,v:.4});return}}
  c.x=cl(o.x+u*(B.hw+16),30,W-30);c.fl-=4;c.hvy=-3}
function boatAsk(c,o,w){if(!c||!o||!BOAT[o.type]||!objs.includes(o)||o.holder||Math.hypot(o.x-c.x,o.y-c.fl)>420)return;crewsNow();
  if(w==='pack'){if(crewOf(o).some(q=>q!==c)){say(c,'Not while someone is aboard.',2);return}let k=Math.floor((o.fuel||0)/SAILS.can);objs=objs.filter(q=>q!==o);handTo(c,o.type);while(k-->0)handTo(c,'oil can');ding('pick',o.x,o.y,{gap:.1})}
  else if(w==='fuel'&&BOAT[o.type].motor){o.fuel=Math.min(SAILS.most,(o.fuel||0)+SAILS.can);ding('pour',o.x,o.y,{gap:.2})}}
const askBoat=(o,w)=>onGuest()?NET.boat(o,w):boatAsk(hero,o,w);
function packBoat(o){if(hero.boat===o.id)ashore(hero);askBoat(o,'pack')}
function fuelBoat(o){if(!BOAT[o.type].motor||(o.fuel||0)>SAILS.most-SAILS.can*.5||invHas(hero,'oil can')<1)return;invTake(hero,'oil can',1);askBoat(o,'fuel')}
{const n0=useNear;useNear=function(){const c=hero;if(c&&!c.ghost&&!c.dead&&!(c.limp>0)&&c.boat){ashore(c);return}
    if(c&&!c.ghost&&!c.dead&&!(c.limp>0)&&!c.mount&&c.inv&&!opened&&!shopT&&!boxT&&!TRADE&&!MART&&!PETC){const o=boatNear(c);if(o&&(c.wet>4||Math.abs(o.x-c.x)<BOAT[o.type].hw+SAILS.near||aimX&&Math.abs(aimX-o.x)<BOAT[o.type].hw&&Math.abs(aimY-o.y)<70)){aboard(c,o);return}}return n0()}}

/* ---- at the helm ---- */
function sailPush(x,u){const w=windAt(x);return 1+cl(w*u*1.1,-.35,.7)}
function boatStep(c,o){const dt=1/60,B=BOAT[o.type],crew=crewOf(o),lf=keys.a||keys.arrowleft||pad.a,rt=keys.d||keys.arrowright||pad.d,u=(rt?1:0)-(lf?1:0);
  c.trek=null;c.stuck=0;c.walk=0;c.pose='stand';c.duck=false;c.run=false;c.hvy=0;c.hcd=(c.hcd||0)-dt;if(!(c.hcd>.02)&&!c.arc)c.reach=null;c.strike=c.arc?c.strike:null;
  /* two in one seat: the later one moves over. Nobody at the helm: the first one takes it */
  {const twin_=crew.find(q=>q!==c&&(q.seat||0)===(c.seat||0)&&q.id<c.id);if(twin_){const used=new Set(crew.map(q=>q.seat||0)),k=B.seats.findIndex((_,i)=>!used.has(i));if(k<0){ashore(c);return}c.seat=k}else if(c.seat&&crew[0]===c)c.seat=0}
  if(c.arc)c.face=c.arc.f;else if(c.hcd>0&&aimX)c.face=Math.sign(aimX-c.x)||c.face;else if(u&&!c.seat)c.face=u;
  const helm=c.seat?helmOf(o):c;if(helm===c){
    if(c.bx==null||c.bfor!==o.id){c.bx=o.x;c.by=o.y;c.bfor=o.id}if(u)c.mdir=u;const lie=boatLie(B,c.bx,c.by),dry=!lie.wet,go_=B.motor&&o.fuel>0,v=dry?SAILS.land:B.motor?(go_?B.v:SAILS.paddle):B.sail?B.v*sailPush(c.bx,u||c.mdir):B.v;
    c.mv=(c.mv||0)+(u*v-(c.mv||0))*(u?B.acc:dry?.2:B.sail?.012:.02);if(Math.abs(c.mv)<.05&&!u)c.mv=0;const s=Math.sign(c.mv);
    if(s){const nose=c.bx+s*(B.hw+4)+c.mv,y=c.by;let stop=nose<20||nose>W-20;for(const h of[-10,-34,-70])if(SOLID(at_(nose,y+h)))stop=true;if(!stop&&lie.wet&&!wetAt(nose,y+8)&&SOLID(at_(nose,y+4)))stop=Math.abs(nose-c.bx)>0;
      if(B.sail&&SOLID(at_(c.bx+s*20,y-150)))stop=true;if(stop){if(Math.abs(c.mv)>3){ding('thump',nose,y,{gap:.5});splash(nose,y,'#8a5c33',5)}c.mv=0}else c.bx+=c.mv}
    c.by+=cl(lie.y-c.by,-3,dry?7:4);
    if(lie.wet&&Math.abs(c.mv)>.6){if(R()<Math.abs(c.mv)*.06)splash(c.bx+s*B.hw*.9,c.by-2,'#e4f2f8',B.motor&&go_?3:1);c.oar=(c.oar||0)+Math.abs(c.mv);if(c.oar>(B.row?150:320)){c.oar=0;ding('s_water',c.bx,c.by,{gap:.2,v:B.row?.9:.5})}if(B.motor&&go_)ding('motor',c.bx-s*B.hw,c.by,{gap:.28,v:.5})}
    if(u&&B.motor&&!go_&&!(c.dryT>time)){c.dryT=time+12;say(c,'No oil. This will take all day.',2.6)}
  }else c.mv=helm?helm.mv||0:0;
  seatAt(c,o,B);hands(c,dt)}
/* where the boat is, on this screen: with the one at the helm, or where it was left */
const hullAt=o=>{const h=helmOf(o);return h&&h.bx!=null&&h.bfor===o.id&&Math.abs(h.bx-h.x)<220?{x:h.x-BOAT[o.type].seats[0]*(h.mdir||1),y:h.fl+BOAT[o.type].dk-swell(h.x),d:h.mdir||1,v:h.mv||0}:{x:o.x,y:o.y,d:o.dir||1,v:0}};
const swell=x=>Math.sin(time*1.5+x*.006)*2.2;
function seatAt(c,o,B){if(!c.seat){c.x=cl(c.bx+B.seats[0]*(c.mdir||1),30,W-30);c.fl=c.by-B.dk+swell(c.x);return}const h=hullAt(o);c.mdir=h.d;c.x=cl(h.x+B.seats[c.seat]*h.d,30,W-30);c.fl=h.y-B.dk+swell(c.x)}
{const h0=heroStep;heroStep=function(c){if(!c.boat){const r=h0(c);if(c.wet>8&&c.hvy&&!c.mount&&!(keys.s||keys.arrowdown||pad.s||keys.w||keys.arrowup||keys[' ']||pad.w)){/* you tread water by yourself; S dives, W still swims up */const k=c.sz||1,w=waterTop(c.x,c.fl-60*k);if(w!=null&&c.fl-w>40*k&&c.fl-w<135*k)c.hvy=cl((w+74*k-c.fl)*.06,-1.6,1.6)||.01}return r}const o=boatOf(c);if(!o||c.limp>0||c.dead||c.ghost||c.mount){ashore(c,1);return h0(c)}crewsNow();return boatStep(c,o)};
  /* seated: hips on the bench, knees up in front */
  const t0=targets;targets=function(c){const o=c.boat&&!(c.limp>0)&&!c.dead?boatOf(c):null,B=o&&BOAT[o.type];if(!B||!B.sit)return t0(c);const z=c.sz||1,f=c.mdir||1,w=c.walk,fl=c.fl,s=c.stoop,H=20;c.walk=0;c.stoop=undefined;c.fl=fl+(58.6-H)*z;let t;try{t=t0(c)}finally{c.walk=w;c.fl=fl;c.stoop=s}
    const h=t.hip,r=ik(h[0],h[1],h[0]+f*34,h[1]+(H-2)*z,30,30,-f);for(const l of['A','B']){t['kn'+l]=[r[0],r[1]];t['ft'+l]=[r[2],r[3]]}
    if(B.row&&!c.seat&&!c.reach){const k=Math.abs(c.mv||0)>.3?Math.sin(c.x*.05):0,n=t.neck,q=ik(n[0],n[1],n[0]+f*(26+k*9),n[1]+26-Math.abs(k)*3,22,22,f);for(const l of c.hold?['B']:['A','B']){t['el'+l]=[q[0],q[1]];t['ha'+l]=[q[2],q[3]]}for(const q_ of['neck','head'])if(t[q_])t[q_][0]+=f*k*3}return t}}

/* ---- the boats themselves, on the side that runs the world ---- */
const BOATPETS=new Map();
function boatsTick(){crewsNow();for(const o of objs){const B=BOAT[o.type];if(!B||o.holder||!o.stuck)continue;const h=helmOf(o);
    if(h&&h.bfor===o.id&&h.bx!=null){o.x=h.bx;o.y=h.by;o.dir=h.mdir||1;if(B.motor&&o.fuel>0&&Math.abs(h.mv||0)>SAILS.paddle+.2)o.fuel=Math.max(0,o.fuel-1/60)}
    else if(!(drag&&drag.o===o)&&(gridT+o.id)%4===0){const q=boatLie(B,o.x,o.y);if(Math.abs(q.y-o.y)>.5)o.y+=cl(q.y-o.y,-12,20)}}
  if(gridT%20===0||BOATPETS.size){if(gridT%20===0){BOATPETS.clear();for(const p of beasts()){if(p.owner==null||p.stay!=null||p.holder)continue;const w=ownerOf(p),o=w&&!w.dead&&w.boat?boatById(w.boat):null;if(!o||Math.abs(p.x-o.x)>BOAT[o.type].hw+190||Math.abs(p.y-o.y)>190)continue;let l=BOATPETS.get(o.id);if(!l)BOATPETS.set(o.id,l=[]);if(l.length<BOAT[o.type].pets)l.push(p)}}
    for(const [id,l] of BOATPETS){const o=boatById(id);if(!o)continue;const B=BOAT[o.type];l.forEach((p,i)=>{p.x=o.x+petSeat(B,i)*(o.dir||1);p.y=o.y-B.dk-p.r;p.vx=p.vy=0;p.dir=o.dir||1;p.st='idle';p.goal=null;p.scare=0;p.deck=o.id;p.deckN=i})}
    for(const p of objs)if(p.deck&&!(BOATPETS.get(p.deck)||[]).includes(p)){p.deck=0;p.vy=-3}}}
const petSeat=(B,i)=>[B.hw*.62,B.hw*.3,-B.hw*.72][i]*(B.hw<60?.9:1);
{const s0=step;step=function(){crewsNow();const r=s0.apply(this,arguments);if(!onGuest()){if(gridT%30===0)for(const c of chars)if(c.boat&&c!==hero&&!c.net){c.boat=null;c.seat=0;c.mv=0}boatsTick()}
    /* the others aboard, on this screen, sit where the boat is */
    for(const [id,l] of crewsNow()){const o=boatById(id);if(!o)continue;for(const c of l)if(c!==hero&&c.seat&&c.p){const x=c.x,y=c.fl;const h=hullAt(o),B=BOAT[o.type],X=h.x+B.seats[c.seat]*h.d,Y=h.y-B.dk+swell(X);if(Math.hypot(X-x,Y-y)>260)continue;for(const k in c.p){const q=c.p[k];q.x+=X-x;q.px+=X-x;q.y+=Y-y;q.py+=Y-y}c.x=X;c.fl=Y}}return r};
  const c0=critter;critter=function(o){if(o.deck&&BOATPETS.get(o.deck)&&BOATPETS.get(o.deck).includes(o))return;return c0(o)};
  const k0=knock;knock=function(c,vx,vy,...a){if(c&&c.boat&&!c.dead&&boatOf(c)&&Math.hypot(vx||0,vy||0)<TAMESET.throws)return;return k0(c,vx,vy,...a)}}

/* ---- how they look. The back of the hull is drawn with the things, the front over the people ---- */
const plank=(a,b,y0,y1,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(a,y0);g.lineTo(b,y0);g.lineTo(b,y1);g.lineTo(a,y1);g.fill()};
function hullPath(w,top,bot,bow,stern=8){g.beginPath();g.moveTo(-w,top);g.lineTo(w-6,top);g.quadraticCurveTo(w+2,top-bow,w+7,top-bow-3);g.quadraticCurveTo(w-2,bot-3,w-24,bot);g.lineTo(-w+stern+6,bot);g.quadraticCurveTo(-w+1,bot-3,-w,top);g.closePath()}
const BOATART={
  raft:{back(){},front(v){for(let i=0;i<7;i++){const x=-39+i*13;spot_(x,3,6.6,'#6b4526');spot_(x,3,5,'#a87848');spot_(x,3,2.2,'#7f5630')}rect_('#8a5c33',-46,-7,92,5,1.5);rect_('#b98a58',-46,-7,92,1.8,1);for(const x of[-30,2,32])rect_('#d8c08a',x,-8,3,14,1)},oar:1},
  rowboat:{back(){g.fillStyle='#5a3a1e';hullPath(56,-15,8,9);g.fill()},front(v){g.fillStyle='#8a5c33';hullPath(56,-13,13,9);g.fill();g.save();g.clip();plank(-60,66,-6,-4.4,'#6b4526');plank(-60,66,2,3.4,'#6b4526');plank(-60,66,8,14,'#5a3a1e');g.restore();g.strokeStyle='#c79a63';g.lineWidth=3;g.beginPath();g.moveTo(-56,-13);g.lineTo(50,-13);g.quadraticCurveTo(58,-22,63,-25);g.stroke()},oar:1},
  sailboat:{back(v,o,s){g.fillStyle='#4d3420';hullPath(96,-24,8,13,14);g.fill();/* mast and sails */rect_('#6b4a2c',4,-196,6,186,2);g.save();g.translate(7,0);const b=8+20*Math.min(1,Math.abs(s)),q=(c,f)=>{g.fillStyle=c;g.beginPath();f();g.fill()};
      q('#f3ecda',()=>{g.moveTo(-3,-190);g.quadraticCurveTo(-40-b*.6,-110,-80,-48);g.quadraticCurveTo(-40,-42+b*.2,-3,-48)});q('rgba(190,72,56,.9)',()=>{g.moveTo(-3,-132);g.quadraticCurveTo(-22-b*.4,-126,-39-b*.5,-122);g.lineTo(-55-b*.4,-92);g.quadraticCurveTo(-30,-92,-3,-98)});q('#e6dcc4',()=>{g.moveTo(3,-184);g.quadraticCurveTo(36+b*.5,-100,82,-40);g.quadraticCurveTo(38,-46+b*.3,3,-52)});
      g.strokeStyle='#6b4a2c';g.lineWidth=4;g.beginPath();g.moveTo(0,-46);g.lineTo(-84,-46);g.stroke();g.strokeStyle='rgba(60,48,36,.7)';g.lineWidth=1.2;g.beginPath();g.moveTo(0,-194);g.lineTo(92,-36);g.moveTo(0,-194);g.lineTo(-92,-24);g.stroke();g.restore();const w=s>=0?1:-1;g.fillStyle='#be4838';g.beginPath();g.moveTo(7,-206);g.lineTo(7+w*24,-201+Math.sin(time*7)*2);g.lineTo(7,-196);g.fill()},
    front(v){g.fillStyle='#7a5232';hullPath(96,-22,20,13,14);g.fill();g.save();g.clip();plank(-100,110,-14,-12.2,'#5a3a1e');plank(-100,110,-5,-3.4,'#5a3a1e');plank(-100,110,2,22,'#3f5d6b');plank(-100,110,2,3.6,'#e6dcc4');g.restore();g.strokeStyle='#c79a63';g.lineWidth=3.4;g.beginPath();g.moveTo(-96,-22);g.lineTo(90,-22);g.quadraticCurveTo(98,-35,103,-38);g.stroke()}},
  motorboat:{back(v){g.fillStyle='#39464b';hullPath(84,-20,8,10,4);g.fill();rect_('#2b3639',-100,-28,18,20,4);rect_('#c8553d',-100,-28,18,6,3);rect_('#46555a',-94,-8,6,26,1);if(Math.abs(v)>2){g.fillStyle='rgba(240,250,255,.7)';for(let i=0;i<4;i++){g.beginPath();g.arc(-104-i*9-Math.random()*6,2-Math.random()*8,5-i*.8,0,7);g.fill()}}g.fillStyle='rgba(180,220,236,.55)';g.beginPath();g.moveTo(34,-20);g.lineTo(48,-20);g.lineTo(38,-44);g.lineTo(31,-44);g.fill();g.strokeStyle='#dfe6e9';g.lineWidth=2;g.stroke()},
    front(v){g.fillStyle='#dfe6e9';hullPath(84,-18,17,10,4);g.fill();g.save();g.clip();plank(-90,100,-6,-1,'#c8553d');plank(-90,100,4,20,'#39464b');g.restore();g.strokeStyle='#8b9aa3';g.lineWidth=3;g.beginPath();g.moveTo(-84,-18);g.lineTo(78,-18);g.quadraticCurveTo(86,-28,91,-31);g.stroke()}}};
for(const k in BOAT)ITEMART[k]=function(){const s=k==='sailboat'?.13:15/BOAT[k].hw;g.save();g.scale(s,s);if(k==='sailboat')g.translate(0,80);BOATART[k].back(0,null,0);BOATART[k].front(0);g.restore()};
/* the hull leans with the speed and rocks with the swell */
function boatDraw(o,part){const B=BOAT[o.type],h=hullAt(o),A=BOATART[o.type];g.save();g.translate(h.x,h.y+swell(h.x));if(o.pop>0){const z=Math.max(.05,1-o.pop*2);g.scale(z,z)}const lean=boatLean(o,h);g.rotate(lean);g.scale(h.d,1);
  if(part)A.front(h.v,o);else A.back(h.v,o,windAt(h.x)*h.d+Math.abs(h.v)*.1);
  if(part&&A.oar&&helmOf(o)){const k=Math.abs(h.v)>.25?h.x*.05:.6,x=BOAT[o.type].seats[0]+20;g.strokeStyle='#d0a873';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x+Math.sin(k)*7,-30);g.lineTo(x-Math.sin(k)*24,12+Math.cos(k)*5);g.stroke();g.lineWidth=9;g.beginPath();g.moveTo(x-Math.sin(k)*21,5+Math.cos(k)*4);g.lineTo(x-Math.sin(k)*25,15+Math.cos(k)*5);g.stroke()}g.restore();
  if(part&&B.motor&&hero&&hero.boat===o.id){g.fillStyle='rgba(16,22,24,.6)';g.fillRect(h.x-32,h.y+24,64,6);g.fillStyle=(o.fuel||0)>40?'#d9a02b':'#e0584a';g.fillRect(h.x-31,h.y+25,62*cl((o.fuel||0)/SAILS.most),4)}}
const boatLean=(o,h)=>Math.sin(time*1.1+h.x*.004)*.014-(BOAT[o.type].motor?cl(h.v/90,-.06,.06):0)*1;
{const d0=drawThing;drawThing=function(o){if(BOAT[o.type]&&o.stuck&&!o.holder){boatDraw(o,0);return}if(o.deck&&!o.holder){const b=boatById(o.deck);if(b){const h=hullAt(b),B=BOAT[b.type],{x,y,dir}=o;o.x=h.x+petSeat(B,o.deckN||0)*h.d;o.y=h.y-B.dk-o.r+swell(o.x);o.dir=h.d;try{d0(o)}finally{o.x=x;o.y=y;o.dir=dir}return}}return d0(o)};
  const f0=drawFalling;drawFalling=function(){crewsNow();const [a,b]=VX();for(const o of objs)if(BOAT[o.type]&&o.stuck&&!o.holder&&o.x>a-260&&o.x<b+260&&(!hero||hero.boat===o.id||inSight(o.x,o.y-20)))boatDraw(o,1);return f0.apply(this,arguments)}}

/* ---- a small panel while aboard ---- */
let boatP=null,boatSig='';
function boatPanel(){const c=hero,o=c&&!c.ghost&&!c.dead&&c.boat?boatOf(c):null;if(!o){if(boatP){boatP.remove();boatP=null;boatSig=''}return}const B=BOAT[o.type],cans=B.motor?invHas(c,'oil can'):0,alone=crewOf(o).length<2,s=[o.id,cans,Math.round((o.fuel||0)/10),alone,c.seat].join();if(boatP&&boatP.isConnected&&s===boatSig)return;boatSig=s;if(!boatP||!boatP.isConnected)boatP=el('div',null,hud);boatP.replaceChildren();
  boatP.style.cssText='position:absolute;top:64px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;padding:8px 12px;border-radius:10px;background:rgba(22,30,32,.86);pointer-events:auto;font-size:14px;white-space:nowrap';boatP.setAttribute('role','group');boatP.setAttribute('aria-label',B.n);
  el('b',B.n,boatP);if(c.seat)el('span','Passenger',boatP);const bt=(t,f,off)=>{const q=el('button',t,boatP);q.disabled=!!off;q.onclick=()=>{q.blur();f()}};if(B.motor){el('span',o.fuel>0?'Oil for '+Math.max(1,Math.round(o.fuel/60))+' min':'No oil',boatP);bt('Fill up ('+cans+(cans===1?' can)':' cans)'),()=>fuelBoat(o),!cans||(o.fuel||0)>SAILS.most-SAILS.can*.5)}bt('Step off (E)',()=>ashore(c));if(alone)bt('Pack up',()=>packBoat(o))}
{const d0=draw;draw=function(){const r=d0.apply(this,arguments);boatPanel();return r}}
/* in the building menu a boat shows whole */
{const pic0=partPic,mine={};partPic=function(k){if(!BOAT[k])return pic0(k);if(mine[k])return mine[k];const S=88,c=document.createElement('canvas');c.width=c.height=S;const z=S/(BOAT[k].hw*2+14);g.save();try{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,S,S);g.translate(S/2,S*(BOAT[k].sail?.8:.56));g.scale(z,z);const o={...newItem(k),x:0,y:0,a:0,z:1,stuck:1,fixed:true,dir:1,pop:0};g.translate(0,-swell(0));boatDraw(o,0);boatDraw(o,1)}finally{g.restore()}c.getContext('2d').drawImage(cv,0,0,S,S,0,0,S,S);return mine[k]=c}}
