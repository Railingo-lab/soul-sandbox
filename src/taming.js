/* ================= taming and riding =================
   Animals come to trust whoever feeds them what they like. Once tamed they follow, wait where told, give wool and milk, fight or find things.
   Horses, cows and deer can be ridden with a saddle. The rider's own body does the moving (rideStep) and the animal is carried along,
   so riding works the same for a guest as for the host. o.pl says which player an animal belongs to: it knows the soul, not the body. */
const TAMESET={chew:5,calm:300,quick:3.4,     /* seconds between meals; how near a hand with food keeps it calm; walking faster than this scares it */
  give:240,love:60,rest:200,crowd:125,        /* seconds until the next wool or milk; how long a fed animal looks for a mate; rest after a young one; most animals */
  guard:340,far:1100,                         /* how far from its owner a dog goes for a monster; whistling fetches animals farther off than this */
  find:[240,420],                             /* seconds between things a fox brings */
  wind:12,rest_:9,hit:.35,throws:10};                   /* seconds of galloping, seconds to catch breath, share of blows that land on the mount, how hard a push has to be to throw the rider */
const LIKES={dog:['meat','cooked meat','bread'],cat:['meat','cooked meat','milk'],rabbit:['grass','herbs','apple'],sheep:['grass','herbs'],cow:['grass','apple'],horse:['apple','grass','bread'],deer:['apple','herbs','grass'],fox:['meat','cooked meat']};
/* how many meals until it trusts you */
const TRUST={dog:1,cat:2,rabbit:2,sheep:2,cow:2,horse:3,fox:4,deer:5};
/* v speed, up: jump, by and d: where the back is, len, zz: how far it lies down */
const RIDE={horse:{v:4.3,up:11.2,by:-9,d:11,len:25,zz:31},cow:{v:2.5,up:8,by:-3,d:13,len:26,zz:19},deer:{v:4,up:12.2,by:-4,d:9,len:17,zz:14}};
/* grown animals people can ride are bigger than they were */
const TALL={horse:1.45,cow:1.25,deer:1.3};
const BITE={dog:{d:.15,t:.75},fox:{d:.1,t:.8}},FINDS=['herbs','spices','apple','grass','leather','meat'];
const petName=o=>o.name||'the '+o.type,likesOf=o=>andList(LIKES[o.type]).replace(/ and ([^ ]+( meat)?)$/,' or $1'),grownBeast=o=>(o.size||1)>=1;
const myPet_=(c,o)=>!!c&&!!o&&!!o.owner&&o.owner===c.id;

/* ---- things ---- */
newThing('saddle',{r:12,bounce:.1},{leather:4,wood:3,iron:1},'Equipment','stand beside a tamed horse, cow or deer and press E');
newThing('barding',{r:13,bounce:.1},{iron:16,leather:3},'Equipment','armor for an animal with a saddle. It takes half the damage');
Object.assign(THINGS,{milk:{r:9,bounce:.1}});TABS.Items.push('milk');FOODS.milk={min:9,boon:{heal:1.25,tire:.85},drink:1,say:'Fresh and cold.'};TOMETIP.milk=': click to drink. For 9 minutes: '+boonText(FOODS.milk.boon);
STEPS.mail.opens.push('barding');LOCKOF.barding='mail';
ITEMART.saddle=function(){g.fillStyle='#5a3420';g.beginPath();g.moveTo(-12,-5);g.quadraticCurveTo(-11,-11,-7,-9);g.quadraticCurveTo(0,-3,7,-8);g.quadraticCurveTo(11,-11,12,-6);g.quadraticCurveTo(11,1,5,2);g.lineTo(-6,2);g.quadraticCurveTo(-12,1,-12,-5);g.fill();rect_('#8a5434',-6,-2,10,9,3);g.strokeStyle='#3a2216';g.lineWidth=1.6;g.beginPath();g.moveTo(-1,6);g.lineTo(-1,10);g.stroke();g.strokeStyle='#b9c3c8';g.beginPath();g.arc(-1,12,2.6,0,7);g.stroke()};
ITEMART.barding=function(){for(let i=0;i<3;i++)rect_(i%2?'#9fb0b8':'#b9c6cc',-12+i*8,-9+i*1.5,9,15,2.5);rect_('#6f5236',-12,-10,25,3,1);spot_(-8,-3,1.2,'#5f6d73');spot_(0,-1,1.2,'#5f6d73');spot_(8,0,1.2,'#5f6d73')};
ITEMART.milk=function(){rect_('rgba(225,238,242,.75)',-5,-9,10,18,3);rect_('#fbfaf4',-4,-4,8,12,2.5);rect_('#8a5434',-3,-12,6,4,1)};
Object.assign(SEE.human,{saddle:'Now I need someone to put this on.',barding:'Armor for four legs.',milk:'Still warm.'});

/* ---- who rides what ---- */
const beastById=id=>objs.find(o=>o.beast&&o.id===id)||null;
let mountAt_=-1,ridersOf_=new Map();
function ridersNow(){if(mountAt_!==gridT||ridersOf_.size){mountAt_=gridT;ridersOf_.clear();for(const c of chars)if(c.mount&&!c.dead&&!(c.limp>0))ridersOf_.set(c.mount,c)}return ridersOf_}
const riderOf=o=>ridersOf_.get(o.id);
const mountOf=c=>c&&c.mount?beastById(c.mount):null;
const ridable=(c,o)=>myPet_(c,o)&&!!RIDE[o.type]&&!!o.saddle&&grownBeast(o);
/* how high the back is above the ground */
const backOf=o=>{const q=RIDE[o.type];return(BEAST[o.type].r-q.by+q.d-2)*(o.size||1)};
function mountUp(c,o){if(riderOf(o)||c.wet>8||c.limp>0||c.arr>0)return;const top=backOf(o)+85*(c.sz||1);if([-14,0,14].some(d=>SOLID(at_(o.x+d,o.y+o.r-top)))){say(c,'There is no room to sit up there.');return}
  c.mount=o.id;c.mdir=o.dir||1;c.mwind=1;c.mv=0;c.hvy=0;c.duck=false;c.stoop=undefined;c.climb=c.jump=c.trek=null;c.x=o.x;c.fl=Math.max(c.fl-30,o.y+o.r);if(!hintRide){hintRide=1;note('A D ride · Shift gallop · W jump · E get off · H whistle')}say(c,'Up we go, '+petName(o)+'.',2);cryOf(o)}
function dismount(c,why){const o=mountOf(c);c.mount=null;c.mv=0;c.hvy=why?-2:-4;c.fl-=2;if(o&&!why){c.x=cl(c.x-(c.mdir||1)*4,30,W-30)}}
let hintRide=0;const cryOf=(o,h)=>{if(typeof beastCry==='function')beastCry(o,h)};

/* riding: walk, gallop, jump, swim. Animals step over small bumps but do not climb walls or ladders */
function rideStep(c,o){const dt=1/60,B=RIDE[o.type],k=o.size||1,lf=keys.a||keys.arrowleft||pad.a,rt=keys.d||keys.arrowright||pad.d,up=keys.w||keys.arrowup||keys[' ']||pad.w,dn=keys.s||keys.arrowdown||pad.s,u=(rt?1:0)-(lf?1:0),wet=c.wet>8;
  c.trek=null;c.stuck=0;c.walk=0;c.pose='stand';c.duck=false;c.hcd=(c.hcd||0)-dt;if(!(c.hcd>.02)&&!c.arc)c.reach=null;c.strike=c.arc?c.strike:null;
  if(c.mwind<=0)c.mpuff=1;if(c.mwind>.35)c.mpuff=0;const fast=u&&(keys.shift||pad.r)&&!c.mpuff&&!wet;c.run=false;c.mwind=cl((c.mwind??1)+(fast?-dt/TAMESET.wind:dt/TAMESET.rest_));
  const goal=u*B.v*(fast?1.6:1)*(wet?.5:1)*(c.web>0?.5:1)*(o.life!=null?.7+.3*cl(o.life/PREY[o.type].hp):1);c.mv=(c.mv||0)+(goal-(c.mv||0))*(c.hvy?.05:.12);if(Math.abs(c.mv)<.08&&!u)c.mv=0;
  if(u){c.mdir=u;if(!c.arc&&!(c.hcd>0&&aimX))c.face=u}if(c.arc)c.face=c.arc.f;else if(c.hcd>0&&aimX)c.face=Math.sign(aimX-c.x)||c.face;
  const s=Math.sign(c.mv),head=backOf(o)+80*(c.sz||1);
  if(s){const nose=(B.len+10)*k,ax=c.x+s*nose+c.mv,tall=[28,46,60].some(h=>SOLID(at_(ax,c.fl-h*k*.9))),low=SOLID(at_(c.x+s*14+c.mv,c.fl-head))||SOLID(at_(c.x+s*14+c.mv,c.fl-head+28));
    if(tall||low){c.mv=0;if(low&&!tall&&u&&!(c.lowT>time)){c.lowT=time+6;say(c,'Too low to ride in there.',2)}}else if(c.x+c.mv>40&&c.x+c.mv<W-40){c.x+=c.mv;c.ph+=Math.abs(c.mv)*.05}else c.mv=0}
  const g_=Math.min(floorAt(c.x,c.fl-34,null,!dn),floorAt(c.x-12*k,c.fl-34,null,!dn),floorAt(c.x+12*k,c.fl-34,null,!dn)),roof=SOLID(at_(c.x,c.fl-head-8));c.hvy=c.hvy||0;
  if(c.hvy>=0&&c.fl>=g_-9){if(!(roof&&g_<c.fl-14))c.fl+=cl(g_-c.fl,-5,8);if(c.hvy>9)ding('land',c.x,c.fl,{gap:.2});c.hvy=0;if(up&&!roof&&!wet){c.hvy=-B.up;c.fl-=1}
    if(c.mv&&(c.hoof=(c.hoof||0)+Math.abs(c.mv))>46*k){c.hoof=0;ding('thunk',c.x,c.fl,{gap:.1,v:.35});if(Math.abs(c.mv)>5&&R()<.5)splash(c.x-s*20,c.fl-3,'#b9a789',1)}}
  else{c.hvy=Math.min(wet?1.6:17.5,c.hvy+(wet?.1:.42));if(wet&&(up||BODY[at_(c.x,c.fl-46*k)]==='water'))c.hvy=Math.max(-2.2,c.hvy-.5);if(c.hvy<0&&roof)c.hvy=0;const y0=c.fl;c.fl+=c.hvy;if(c.hvy>0){const f=floorAt(c.x,y0-6,null,!dn);if(c.fl>=f)c.fl=f}}
  hands(c,dt)}
{const h0=heroStep,fallSafe=FALL.safe;heroStep=function(c){const o=c.mount?mountOf(c):null;if(c.mount&&(!o||c.limp>0||c.dead||c.ghost)){const x=c.mount;dismount(c,1);if(!o&&x&&!(c.limp>0)&&!c.dead)knock(c,(c.mdir||1)*3,-4,1)}
    FALL.safe=c.mount?fallSafe*1.7:fallSafe;return c.mount?rideStep(c,o):h0(c)}}

/* the rider sits astride: the body is lifted onto the back and both legs hang on the near side */
{const t0=targets;targets=function(c){const o=c.mount&&!(c.limp>0)&&!c.dead?mountOf(c):null;if(!o)return t0(c);const z=c.sz||1,H=(backOf(o)+3)/z,mv=Math.abs(c.mv||0),up=H-58.6,bob=mv>.3?Math.abs(Math.sin(c.x*(mv>5?.03:.05)))*(mv>5?5:2.5):0,f=c.mdir||1,w=c.walk,fl=c.fl,s=c.stoop,face=c.face;
    c.walk=0;c.stoop=undefined;c.fl=fl-up-bob;let t;try{t=t0(c)}finally{c.walk=w;c.fl=fl;c.stoop=s}
    const lean=mv>5?f*7:mv>.3?f*2:0;for(const k of['neck','head','elA','haA'])if(t[k])t[k][0]+=lean;if(!c.reach){const n=t.neck,q=ik(n[0],n[1],n[0]+f*27,n[1]+30,22,22,f);t.elB=[q[0],q[1]];t.haB=[q[2],q[3]];if(!c.hold){t.elA=[...t.elB];t.haA=[...t.haB]}}
    const h=t.hip,sw=mv>.3?Math.sin(c.x*.05)*2:0,r=ik(h[0],h[1],h[0]+f*9+sw,h[1]+Math.min(46,H-8),30,30,-f);for(const l of['A','B']){t['kn'+l]=[r[0],r[1]];t['ft'+l]=[r[2],r[3]]}return t}}

/* a ridden animal is drawn where its rider is */
{const d0=drawThing;drawThing=function(o){const c=o.beast&&!o.holder?ridersNow().get(o.id):null;if(!c)return d0(o);const {x,y,vx,ph,dir,st,scare,name}=o;const mv=c.mv||0;o.x=c.x;o.y=c.fl-o.r;o.vx=mv;o.dir=c.mdir||1;o.ph=c.x*(Math.abs(mv)>5?.03:.045);o.st='idle';o.scare=0;o.name='';
    try{d0(o);if(c===hero&&(c.mwind??1)<.98){const k=o.y+o.r+8;g.fillStyle='rgba(16,22,24,.6)';g.fillRect(o.x-26,k,52,5);g.fillStyle=c.mpuff?'#e0584a':'#d9c46a';g.fillRect(o.x-25,k+1,50*cl(c.mwind),3)}}finally{Object.assign(o,{x,y,vx,ph,dir,st,scare,name})}};
  const b0=chrBeast;chrBeast=function(o){g.save();b0(o);g.restore();const q=RIDE[o.type];if(!o.saddle||!q)return;const k=o.size||1,mv=Math.abs(o.vx)>.25,run=Math.abs(o.vx)>2,w=mv?Math.sin(o.ph*(o.type==='cow'?2:1.4)):0;g.save();g.scale(o.dir*k,k);if(o.st==='sleep')g.translate(0,q.zz);else if(run&&o.type!=='deer')g.translate(0,-Math.abs(w)*3);
    const y=q.by-q.d,s=q.len/25;g.translate(-1,y);g.scale(s,1);
    if(o.bard){g.fillStyle='#9fb0b8';g.strokeStyle='#4f5d63';g.lineWidth=1.2;for(const [a,b] of[[-23,14],[9,14]]){g.beginPath();g.roundRect(a,1.5,b,q.d*1.25,4);g.fill();g.stroke()}g.fillStyle='#5f6d73';for(const a of[-20,-12,12,20])g.fillRect(a,4,1.8,1.8)}
    g.fillStyle=o.bard?'#7d2f2a':'#3f6d8a';g.beginPath();g.roundRect(-11,-1,22,12,3);g.fill();g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-11,8,22,1.4);
    g.fillStyle='#5a3420';g.beginPath();g.moveTo(-10,-1);g.quadraticCurveTo(-10,-6,-6,-4);g.quadraticCurveTo(0,-1,5,-4);g.quadraticCurveTo(9,-7,9,-1);g.quadraticCurveTo(6,5,0,5);g.quadraticCurveTo(-8,5,-10,-1);g.fill();
    g.strokeStyle='#3a2216';g.lineWidth=1.3;g.beginPath();g.moveTo(0,4);g.lineTo(1,q.d*1.3);g.stroke();g.strokeStyle='#b9c3c8';g.beginPath();g.arc(1,q.d*1.3+2,2,0,7);g.stroke();g.restore()}}

/* ---- winning them over ---- */
const holds_=c=>c.hold&&c.hold.type;
/* a hand with the right food, moving slowly, does not scare it */
const calm_=(o,c)=>!!LIKES[o.type]&&isPl(c)&&!(o.hurtT>time)&&(c.walk||0)<TAMESET.quick&&LIKES[o.type].includes(holds_(c));
const lifeOf=o=>o.life==null?1:cl(o.life/(PREY[o.type].hp*(.5+.5*Math.min(1,o.size||1))));
/* a meal, on the side that runs the world */
function tameFeed(c,o,t){if(!c||!objs.includes(o)||!LIKES[o.type]||!LIKES[o.type].includes(t))return;const w=ownerOf(o);
  if(o.life!=null)o.life=Math.min(PREY[o.type].hp,o.life+.4);o.scare=0;o.st='eat';o.tm=3;o.goal=null;o.fedT=time;ding(t==='milk'?'drink':'eat',o.x,o.y,{gap:.3});
  if(w&&!w.dead){befriend(c,o);if(w===c&&grownBeast(o)&&!(o.bredT>time)){o.love=time+TAMESET.love;const m=objs.find(q=>q!==o&&q.type===o.type&&q.owner===o.owner&&q.love>time&&Math.abs(q.x-o.x)<260&&Math.abs(q.y-o.y)<120);
      if(m&&beasts().filter(q=>q.x<OW).length<TAMESET.crowd){for(const q of[o,m]){q.love=0;q.bredT=time+TAMESET.rest}const b=addThing(o.type,(o.x+m.x)/2,o.y-4);hatch(b,1);b.owner=o.owner;b.pl=o.pl;b.name=pick(PETN.filter(n=>!objs.some(q=>q.name===n)))||'Little one';say(c,'A little one! Hello, '+b.name+'.',3.5);remember(c,b.name+' the '+b.type+' was born')}}return}
  o.trust=(o.trust||0)+1;const need=TRUST[o.type];if(o.trust<need){fx.push({x:o.x,y:o.y-o.r-8,vx:0,vy:-.6,t:1.2,text:'♥',col:'#e9a7b5',float:1});say(c,o.trust>=need-1?'It almost trusts me.':'It is still careful. More food will help.',2.6);return}
  o.owner=null;o.grief=0;befriend(c,o);if(myPet_(c,o)){o.pl=c===hero&&!c.net?0:c.player||c.name;o.stay=null;o.trust=0}}
/* give what is in the hand. True when the click or key was used up by this */
function offer(c,o,t){if(!LIKES[o.type]||!LIKES[o.type].includes(t))return false;if(Math.abs(o.x-c.x)>o.r+75||Math.abs(o.y-c.fl)>95)return false;if(time-(o.fedT??-99)<TAMESET.chew){if(c.sayT<=0)say(c,'It is still chewing.',1.6);return true}
  o.fedT=time;spend(c);handOn(c);c.hcd=.5;c.face=Math.sign(o.x-c.x)||c.face;c.reach={x:o.x,y:o.y-o.r*.5};hudSig='';if(onGuest())NET.pet(o,'feed',t);else tameFeed(c,o,t);return true}
const onIt=(o,pad=16)=>Math.hypot(aimX-o.x,aimY-o.y)<o.r+pad;
{const u0=useItem;useItem=function(c,s){const t=s.o&&s.o.type;if(c===hero&&t){const L=beasts().filter(o=>LIKES[o.type]&&LIKES[o.type].includes(t)&&Math.abs(o.x-c.x)<o.r+75&&Math.abs(o.y-c.fl)<95),o=L.find(o=>onIt(o))||t==='grass'&&near(c,L);if(o&&offer(c,o,t))return}return u0(c,s)}}

/* ---- E, and the card of an animal ---- */
const byPet=(c,o)=>Math.abs(o.x-c.x)<o.r+60&&Math.abs(o.y+o.r-c.fl)<80;
function petUse(c,o){const t=holds_(c);c.face=Math.sign(o.x-c.x)||c.face;if(t&&offer(c,o,t))return true;
  if(ridable(c,o)&&!riderOf(o)){mountUp(c,o);return true}if(myPet_(c,o)){openPet(o);return true}
  const w=ownerOf(o);if(w&&!w.dead)say(c,'This is '+petName(o)+'. '+(o.type==='horse'?'Belongs':'It belongs')+' to '+w.name+'.',2.6);else if(LIKES[o.type])say(c,'It would like '+likesOf(o)+'. I need to hold some.',3);else return false;return true}
/* called when E found nothing else to do */
function petNear(c){ridersNow();const o=near(c,beasts().filter(o=>LIKES[o.type]&&byPet(c,o)));return !!o&&petUse(c,o)}
{const n0=useNear;useNear=function(){const c=hero;if(PETC){const o=PETC.o;shutPet();if(ridable(c,o)&&byPet(c,o)){ridersNow();mountUp(c,o)}return}if(c&&!c.ghost&&!c.dead&&c.mount){dismount(c);return}
    if(c&&!c.ghost&&!c.dead&&!(c.limp>0)&&c.inv&&!opened&&!shopT&&!boxT&&!TRADE&&!MART){const o=beasts().find(o=>LIKES[o.type]&&byPet(c,o)&&onIt(o,6));if(o){ridersNow();if(petUse(c,o))return}}return n0()}}
let PETC=null;
function shutPet(){if(PETC){PETC.p.remove();PETC=null}}
function openPet(o){shutPet();if(shopT)closeStore();if(opened)toggleInv();const p=el('div',null,hud);p.className='store';p.setAttribute('role','dialog');p.setAttribute('aria-label',petName(o));PETC={o,p,sig:''};drawPet()}
const petSig=o=>[o.name,Math.round(lifeOf(o)*20),o.stay!=null,o.saddle,o.bard,o.size>=1,Math.max(0,Math.ceil(((o.giveT||0)-time)/5)),invHas(hero,'saddle'),invHas(hero,'barding'),o.type].join();
const PETSAY={dog:'Goes for monsters that come near you.',cat:'Good company.',rabbit:'Small, quick and soft.',sheep:'Grows wool you can shear.',cow:'Gives milk. Slow, but strong enough to ride.',horse:'The fastest way to travel with a saddle.',deer:'Jumps higher than a horse.',fox:'Bites monsters, and brings you things it finds.'};
function drawPet(){const {o,p}=PETC,c=hero;if(p.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;PETC.sig=petSig(o);p.replaceChildren();el('h2',petName(o)+' the '+(grownBeast(o)?'':'young ')+o.type,p);const x=el('button','Close',p);x.onclick=shutPet;
  el('p',PETSAY[o.type]+' Likes '+likesOf(o)+'. Health '+Math.round(lifeOf(o)*100)+'%.',p);
  const row=()=>{const d=el('div',null,p);d.className='acts';d.style.flexWrap='wrap';return d},b=(d,t,f,off,tip)=>{const q=el('button',t,d);q.disabled=!!off;if(tip)q.title=tip;q.onclick=()=>{f();if(PETC)drawPet()};return q};
  let d=row();if(o.saddle)b(d,'Ride (E)',()=>{shutPet();ridersNow();mountUp(c,o)},!grownBeast(o));
  if(o.stay!=null)b(d,'Follow me',()=>petDo(o,'follow'));else b(d,'Stay here',()=>petDo(o,'stay'));
  const wait=Math.ceil((o.giveT||0)-time);if((o.type==='sheep'||o.type==='cow')&&grownBeast(o))b(d,(o.type==='sheep'?'Shear':'Milk')+(wait>0?' (in '+minutes_(wait)+')':''),()=>petDo(o,'give'),wait>0);
  if(RIDE[o.type]){d=row();if(!o.saddle)b(d,'Put on a saddle',()=>{invTake(c,'saddle',1);handOn(c);hudSig='';petDo(o,'saddle')},!invHas(c,'saddle')||!grownBeast(o),invHas(c,'saddle')?'':'Make one at a workbench: 4 leather, 3 wood, 1 iron');else b(d,'Take off the saddle',()=>petDo(o,'unsaddle'));
    if(o.saddle){if(!o.bard)b(d,'Put on armor',()=>{invTake(c,'barding',1);handOn(c);hudSig='';petDo(o,'bard')},!invHas(c,'barding'),invHas(c,'barding')?'':'Barding is made at a workbench: 16 iron, 3 leather');else b(d,'Take off the armor',()=>petDo(o,'unbard'))}}
  d=row();const i=el('input',null,d);i.maxLength=16;i.value=o.name||'';i.setAttribute('aria-label','Name');i.style.cssText='min-width:0;flex:1';for(const e of['keydown','keyup'])i.addEventListener(e,q=>{q.stopPropagation();if(e==='keydown'&&q.key==='Enter'){i.blur();ok_()}if(e==='keydown'&&q.key==='Escape')shutPet()});const ok_=()=>{const n=i.value.trim().slice(0,16);i.blur();if(n)petDo(o,'name',n);if(PETC)drawPet()};b(d,'Rename',ok_);b(d,'Let it go',()=>{petDo(o,'free');shutPet()},0,'It goes back to living on its own')}
{const h0=hudTick;hudTick=function(){h0();if(!PETC)return;const o=PETC.o,c=hero;if(!c||c.ghost||c.dead||!objs.includes(o)||!myPet_(c,o)||c.mount||Math.abs(o.x-c.x)>220||opened)return shutPet();if(petSig(o)!==PETC.sig)drawPet()};
  const d0=drawHud;drawHud=function(){shutPet();return d0.apply(this,arguments)}}
addEventListener('keydown',e=>{if(PETC&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();shutPet()}},true);
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key.toLowerCase()!=='h'||!hero||hero.ghost||hero.dead||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||''))return;ding('whistle',hero.x,hero.fl-90,{gap:.8});if(onGuest())NET.pet(null,'whistle');else whistle(hero)});

function petDo(o,w,x){if(onGuest()){NET.pet(o,w,x);/* show it at once */if(w==='stay')o.stay=o.x;if(w==='follow')o.stay=null;if(w==='give')o.giveT=time+TAMESET.give;if(w==='saddle')o.saddle=1;if(w==='bard')o.bard=1}else petAsk(hero,o,w,x)}
/* everything a player does with an animal, on the side that runs the world */
function petAsk(c,o,w,x){if(w==='whistle')return whistle(c);if(!c||!o||!o.beast||!objs.includes(o)||Math.hypot(o.x-c.x,o.y-c.fl)>420){if(w==='saddle'||w==='bard')handTo(c,w==='bard'?'barding':w);return}if(w==='feed')return tameFeed(c,o,x);
  if(!myPet_(c,o)){if(w==='saddle'||w==='bard')handTo(c,w==='bard'?'barding':w);return}
  if(w==='stay'){o.stay=Math.round(o.x);o.goal=null;say(c,'Wait here, '+petName(o)+'.',2)}else if(w==='follow'){o.stay=null;say(c,'Come, '+petName(o)+'.',2)}
  else if(w==='name'){const n=String(x||'').replace(/[<>]/g,'').trim().slice(0,16);if(n){o.name=n;say(c,'You are '+n+' now.',2.4)}}
  else if(w==='free'){if(o.saddle)handTo(c,'saddle');if(o.bard)handTo(c,'barding');for(const k of['owner','pl','stay','name','saddle','bard','goal'])delete o[k];o.trust=0;o.st='walk';o.tm=4;say(c,'Go on. Be free.',2.6)}
  else if(w==='saddle'){if(o.saddle||!RIDE[o.type])return handTo(c,'saddle');o.saddle=1;say(c,'Easy now. There.',2)}else if(w==='unsaddle'){if(!o.saddle||riderOf(o))return;o.saddle=0;handTo(c,'saddle');if(o.bard){o.bard=0;handTo(c,'barding')}}
  else if(w==='bard'){if(o.bard||!o.saddle)return handTo(c,'barding');o.bard=1;ding('clang',o.x,o.y,{gap:.2,v:.6})}else if(w==='unbard'){if(o.bard){o.bard=0;handTo(c,'barding')}}
  else if(w==='give'&&!(o.giveT>time)&&grownBeast(o)){if(o.type==='sheep'){o.giveT=time+TAMESET.give;for(let i=0;i<2;i++)handTo(c,'wool');splash(o.x,o.y-6,'#f4f1e8',8);ding('slice',o.x,o.y,{gap:.2,v:.4})}else if(o.type==='cow'){o.giveT=time+TAMESET.give;handTo(c,'milk');ding('pour',o.x,o.y,{gap:.2})}cryOf(o)}}
/* animals that follow you come running; those too far off or out of reach turn up close by */
function whistle(c){if(!c)return;let n=0;for(const o of beasts()){if(!myPet_(c,o)||o.stay!=null||ridersOf_.has(o.id))continue;n++;const far=Math.abs(o.x-c.x)>TAMESET.far||Math.abs(o.y-c.fl)>200;o.st='follow';o.scare=0;
    if(far){const deep=c.fl>surfaceY(c.x)+160,h=(o.r*2+20);let done=false;for(const q of deep?[-50,50,-24,24,0]:[-640,640,-420,420,-80,80]){const x=c.x+q*(c.face||1),yf=floorAt(x,c.fl-60),y=deep||Math.abs(yf-c.fl)<260&&!SOLID(at_(x,c.fl-60))?yf:surfaceY(x);if(x<60||x>W-60||deep&&(Math.abs(y-c.fl)>60||[0,.5,1].some(k=>SOLID(at_(x,y-8-h*k))))||BODY[at_(x,y-12)])continue;o.x=x;o.y=y-o.r-2;o.vx=0;o.vy=-1;done=true;break}if(!done)continue}
    o.comeT=time+10}
  if(!n&&c.sayT<=0)say(c,'Nobody is listening.',2)}

/* ---- what they do on their own ---- */
const petFoe=(o,w)=>{let b=null,bd=1e9;for(const f of foes){if(f.dead||f.ally!=null||f.nap||f.K&&(f.K.dig||f.K.swim)||Math.abs(f.x-w.x)>TAMESET.guard||Math.abs((f.fl??f.y)-o.y)>110)continue;const d=Math.abs(f.x-o.x);if(d<bd){bd=d;b=f}}return b};
function petMind(o){const c=ridersOf_.get(o.id);
  if(c){/* carried along under its rider */o.x=c.x;o.y=c.fl-o.r;o.vx=(c.mv||0);o.vy=0;o.dir=c.mdir||1;o.st='idle';o.scare=0;o.goal=null;if(o.stay!=null)o.stay=Math.round(c.x);return true}
  if(TALL[o.type]&&o.size>=1&&o.size<TALL[o.type])o.size=Math.min(TALL[o.type],o.size+.002);
  if((gridT+o.id)%20)return false;const w=ownerOf(o);o.goal=null;o.goalN=30;o.goalV=1;
  if(o.pl!=null)o.grief=0;
  if(o.stay!=null){if(Math.abs(o.stay-o.x)>120){o.goal=o.stay;o.goalN=60}}
  if(!w){for(const p of chars)if(!p.dead&&Math.abs(p.x-o.x)<TAMESET.calm&&Math.abs(p.fl-o.y)<130&&calm_(o,p)){const chews=time-(o.fedT??-99)<TAMESET.chew;o.goal=chews?o.x:p.x;o.goalN=o.r+34;o.goalV=.75;break}return false}
  if(w.dead)return false;
  if(o.comeT>time){o.goal=w.x;o.goalN=80;o.goalV=Math.max(1.7,3/BEAST[o.type].v);if(Math.abs(o.x-w.x)<90)o.comeT=0;return false}
  if(BITE[o.type]&&grownBeast(o)&&lifeOf(o)>.3&&!(o.scare>0)){const f=petFoe(o,w);if(f){if(o.prey!==f.uidx&&!(o.barkT>time)){o.barkT=time+3;cryOf(o,true)}o.goal=f.x;o.goalN=o.r+8;o.goalV=2;o.look=1;const q=BITE[o.type];if(Math.abs(f.x-o.x)<o.r+(f.K.r||16)+22&&!(o.biteT>time)){o.biteT=time+q.t;o.vy=-2.6;o.dir=Math.sign(f.x-o.x)||1;ding('punch',o.x,o.y,{gap:.15,v:.5});hurtFoe(f,o,q.d*rnd(.85,1.2),o.dir,f.x,(f.p&&f.p.hip?f.p.hip.y:f.y),'cut');if(R()<.22)hurtBeast(o,f,rnd(.05,.12),-o.dir,o.x,o.y,'hit'),o.scare=Math.min(o.scare,lifeOf(o)<.3?4:.2)}return false}}
  if(o.type==='fox'&&isPl(w)&&o.stay==null&&night()<.6&&Math.abs(o.x-w.x)<260){if(!o.findT)o.findT=time+rnd(...TAMESET.find);else if(o.findT<time){o.findT=time+rnd(...TAMESET.find);const t=pick(FINDS);handTo(w,t);say(w,petName(o)+' brought me '+(t==='apple'?'an apple':'some '+t)+'.',3)}}
  return false}
{const c0=critter;critter=function(o){if(petMind(o))return;return c0(o)};
  const h0=hatch;hatch=function(o,baby){h0(o,baby);if(!baby&&TALL[o.type]){o.size=TALL[o.type];o.r=BEAST[o.type].r*o.size}};
  const s0=step;step=function(){ridersNow();const r=s0.apply(this,arguments);if(!onGuest()&&gridT%30===0){for(const c of chars)if(c.mount&&c!==hero&&!c.net){c.mount=null;c.mv=0}soulPets()}return r};
  /* blows meant for the rider sometimes land on the animal, and armor halves them */
  const w0=wound;wound=function(c,by,d,...a){if(c&&c.mount&&by&&by.foe&&d>0&&R()<TAMESET.hit){const o=mountOf(c);if(o){hurtBeast(o,by,d,...a.slice(0,3),'hit');return}}return w0(c,by,d,...a)};
  /* a rider is not thrown by a ball or a bump, only by a heavy blow */
  const k0=knock;knock=function(c,vx,vy,...a){if(c&&c.mount&&!c.dead&&mountOf(c)&&Math.hypot(vx||0,vy||0)<TAMESET.throws)return;return k0(c,vx,vy,...a)};
  const b0=hurtBeast;hurtBeast=function(o,by,d,...a){return b0(o,by,o&&o.bard?d*.5:d,...a)}}
/* a player's animals know the soul: when you wake up in another body they come to belong to that one */
function soulPets(){const me_=hero&&!hero.ghost&&!hero.dead&&hero.p?hero:null;for(const o of objs){if(!o.beast||o.pl==null||!o.owner)continue;const c=o.pl===0?me_:chars.find(c=>c.net&&!c.dead&&c.player===o.pl);if(!c||c.id===o.owner)continue;const w=ownerOf(o);if(w&&!w.dead&&!survival())continue;o.owner=c.id;if(Math.abs(o.x-c.x)<900&&c.sayT<=0)say(c,petName(o)+' still knows me.',3)}}
