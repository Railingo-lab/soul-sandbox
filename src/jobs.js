/* ================= everybody has a job =================
   The trade decides the clothes and the tool. The tool is carried, swung at work and used to fight with when there is nothing better.
   Weapons and armor found lying around go home on a rack, and are fetched for a war or a raid. */
const TOOLKIT={farmer:'hoe',miner:'pickaxe',lumberjack:'axe',carpenter:'hammer',smith:'hammer',cook:'kitchen knife',tailor:'shears',healer:'quarterstaff',merchant:'dagger',engineer:'wrench',guard:'spear',hunter:'bow'},
  JOBSUIT={farmer:'#8a9a4e',miner:'#6d6a66',lumberjack:'#a8412f',carpenter:'#b98548',smith:'#4b4f55',cook:'#e6dfcf',tailor:'#8a5a94',healer:'#d8e4de',merchant:'#3f6b8f',engineer:'#4c7f86',guard:'#5d6b7c',hunter:'#4f6b3a'},
  /* what a tool is worth in a villager's fight. Bare hands do about .13, a sword .2 to .3 */
  TOOLHIT={hoe:.15,hammer:.18,'kitchen knife':.17,shears:.15,wrench:.17,pickaxe:.19,axe:.31,quarterstaff:.17,dagger:.19},
  POLES={hoe:26,spear:34,halberd:36,quarterstaff:22,pike:50,scythe:22},
  JOBSET={rack:4,near:1000,shy:260,wait:45,kit:22,far:1500,patrol:[5,12],hunt:[45,90],range:1500,shot:250,keep:2,meat:{deer:9,fox:4,rabbit:3},brave:.45,hunter:.15,tool:-.1};
for(const [k,d,t,R_,dt,cost,tip] of[['hammer',.17,.42,72,'blunt',{iron:2,wood:3},'a carpenter\'s and smith\'s tool, a short club in a fight'],['kitchen knife',.12,.22,62,'cut',{iron:1,wood:1},'for the kitchen, and quick in a corner'],['shears',.11,.3,60,'stab',{iron:2},'a tailor\'s tool, a poor weapon'],['wrench',.16,.4,70,'blunt',{iron:3},'an engineer\'s tool, heavy enough to hurt']]){
  WEP[k]={n:k[0].toUpperCase()+k.slice(1),how:'swing',d,t,R:R_,kb:3,crit:.04,dt,tip};LONG[k]=26;BLADE[k]=dt;newThing(k,{r:8,bounce:.1,dir:1},cost,'Equipment',tip)}
/* the hoe is a polearm: long, slow and weak */
Object.assign(WEP.hoe,{d:.13,t:.5,R:118,kb:5,dt:'cut',tip:'tills the ground for seeds. Held like a polearm it reaches far, but it is a weak weapon'});LONG.hoe=74;BLADE.hoe='cut';
ITEMART.hammer=()=>{rect_('#8a5c33',-1.8,-8,3.6,24,1);rect_('#59646a',-9,-15,18,8,1.5);rect_('#8b979d',-9,-15,18,2.5,1)};
ITEMART['kitchen knife']=()=>{rect_('#4a3420',-1.8,3,3.8,9,1.2);g.fillStyle='#c9d2d6';g.beginPath();g.moveTo(-2,3);g.lineTo(-2,-14);g.quadraticCurveTo(4,-9,4,3);g.fill()};
ITEMART.shears=()=>{g.lineWidth=2.4;g.strokeStyle='#7d4a86';for(const x of[-4,4]){g.beginPath();g.ellipse(x,9,3.4,4.4,0,0,7);g.stroke()}g.strokeStyle='#c9d2d6';g.lineWidth=3;g.beginPath();g.moveTo(-3,5);g.lineTo(3.5,-14);g.moveTo(3,5);g.lineTo(-3.5,-14);g.stroke()};
ITEMART.wrench=()=>{rect_('#77858c',-2.2,-9,4.4,23,1.6);g.strokeStyle='#77858c';g.lineWidth=4;g.beginPath();g.arc(0,-13,5,-.7,3.84);g.stroke()};

/* ---- what is in a villager's hands ---- */
const hired=c=>!!c.trade&&!!GUILD[c.trade.k]&&!isPl(c)&&!c.inv&&alive(c)&&!c.dead&&grown(c);
function toolOf(c){if(!hired(c)||aged(c)&&c.trade.k!=='healer')return null;const k=c.trade.k;if(k==='guard'){const r=realmOf(townOf(c));return r&&r.know.includes('metal')?'sword':'spear'}return TOOLKIT[k]||null}
/* what they would fight with now; nothing for bare hands and for a weapon already held */
function fightW(c){if(!c||c.foe||isPl(c)||c.inv||c.species==='zombie')return null;if(c.hold&&isArm(c.hold.type)||c.blade)return null;if(c.arms&&WEP[c.arms])return c.arms;if(c.hold&&c.hold.type!=='bow')return null;const t=toolOf(c);return t==='bow'?'dagger':t}
const poleOf=c=>POLES[c.hold&&isArm(c.hold.type)?c.hold.type:fightW(c)]||0;
const realArms=c=>!!c.blade||!!c.arms||c.hold&&isArm(c.hold.type)||hired(c)&&['guard','hunter','lumberjack'].includes(c.trade.k);
const FIGHTING=['battle','brawl','duel','flee'],IDLEHANDS=['sleep','dine','eat','sit','drink','dance','court','hug','talk','pet','learn','rule','furn','heal','rest','bandage','bow','shoot','cast','radio','ride','bury','ponder'];
function toolShown(c){if(c.hold||c.blade||c.limp>0||c.dead||c.pose==='lie'||c.pose==='sleep'||c.wet>40||(handsOf(c)<1))return null;const a=c.act&&c.act.type;if(FIGHTING.includes(a))return fightW(c);if(IDLEHANDS.includes(a)&&!c.arms)return null;if(c.arms)return c.arms;
  if(!alive(c)||isPl(c)||c.inv||!grown(c))return null;if(a==='mine')return'pickaxe';if(a==='gather')return'axe';if(a==='harvest'||a==='toil'&&c.act.job&&c.act.job.crop)return'hoe';if(a==='build'||a==='furnish'||a==='demolish')return'hammer';if(c.pose==='sit'||c.climb)return null;return toolOf(c)}
function drawTool(c){const t=toolShown(c);if(!t)return;const h=c.p.haB,n=c.p.neck,z=c.sz||1,f=c.face,work=!!c.reach||c.act&&FIGHTING.includes(c.act.type);let a=t==='bow'?0:POLES[t]?f*.12:f*.4;if(work&&t!=='bow'){const k=cl((h.y-n.y+22)/62);a=f*(k*2-.75)}else if(c.walk>0)a+=Math.sin(c.ph)*.06;
  g.save();g.translate(h.x,h.y);g.scale(z,z);drawThing({type:t,x:t==='bow'?f*4:0,y:0,a,r:(THINGS[t]||{}).r||9,dir:f,holder:{face:f,p:c.p}});g.restore()}
/* ---- clothes: a color for the trade, a hat, and an apron or a tabard ---- */
{const l0=chrLook;chrLook=function(c){const q=hired(c)&&!aged(c)&&JOBSUIT[c.trade.k];if(!q||c.royal)return l0(c);const o=c.cloth;c.cloth=q;try{return l0(c)}finally{c.cloth=o}}}
/* K and p: the look and the drawn body. Each people has its own head size and height, which the plain body c.p does not know */
function jobDress(c,K,p){if(!hired(c)||c.royal||c.limp>0&&c.dead)return;const k=c.trade.k,z=c.sz||1,f=c.face,n=p.neck,h=p.hip,hm=(K.m||{}),hz=(1+(1-z)*.55)*(hm.headSize||1),fill=(q,...P)=>{g.fillStyle=q;g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  if(!c.gear.body&&['smith','cook','carpenter','healer'].includes(k)){const q={smith:'#5a3a26',cook:'#fbf8ef',carpenter:'#8a6238',healer:'#b9473f'}[k],ax=(h.x-n.x),ay=(h.y-n.y),at=(u,s)=>[n.x+ax*u+s*z,n.y+ay*u];if(k==='healer'){const [x,y]=at(.42,f*4);g.fillStyle=q;g.fillRect(x-1.6*z,y-6*z,3.2*z,12*z);g.fillRect(x-6*z,y-1.6*z,12*z,3.2*z)}else{fill(q,at(.3,f*-1),at(.3,f*10),at(1.28,f*12),at(1.28,f*-6),at(.75,f*-4));g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.2*z;g.beginPath();const a=at(.78,f*-5),b=at(.78,f*11);g.moveTo(...a);g.lineTo(...b);g.stroke()}}
  if(c.gear.head)return;const H=p.head,hx=H.x-n.x,hy=H.y-n.y,dx=h.x-n.x,dy=h.y-n.y,/* from a picture, the head of somebody standing is drawn straight */A=K.fast&&dy>0&&Math.abs(dx)<dy*.3&&hy<0&&Math.abs(hx)<-hy*.45?0:Math.atan2(hy,hx)+Math.PI/2;g.save();g.translate(H.x,H.y);g.rotate(A);g.scale(f*hz*(hm.headW||1),hz*(hm.headH||1));g.translate(0,K.hatY+8);const el_=(q,x,y,a,b)=>{g.fillStyle=q;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()},r=(q,x,y,w,v,s=2)=>rect_(q,x,y,w,v,s);
  if(k==='farmer'){el_('#b48a3a',0,-9,20,3.6);el_('#d8b25c',0,-10.4,19,3);r('#d8b25c',-8.5,-19,17,9,4);r('#8a4a34',-8.5,-13,17,2.4,1)}
  else if(k==='miner'){r('#c99a2e',-12.5,-17,25,10,7);r('#a87c20',-13,-9,28,2.6,1);r('#5b4a20',7,-16,7,6,2);el_('#fff3c0',12,-13,2.6,2.6)}
  else if(k==='lumberjack'){r('#7d2c22',-12,-17,24,9.5,5);r('#5a1f18',-12.4,-10,24.8,3.4,1.5);el_('#7d2c22',0,-18,3,2.4)}
  else if(k==='cook'){r('#fbf8ef',-10,-13,20,6,1.5);el_('#fbf8ef',-5,-17,7,6);el_('#fbf8ef',5,-17,7,6);el_('#fbf8ef',0,-20,7,6);r('rgba(0,0,0,.14)',-10,-9,20,1.4,0)}
  else if(k==='guard'){r('#7e8b95',-12.5,-17.5,25,12,7);r('#aab6be',-12.5,-17.5,25,3,3);r('#56616a',-13,-7.6,26,2.6,1);r('#7e8b95',8,-8,3.4,8,1);const R_=realmOf(townOf(c));if(R_)r(R_.col,-2,-24,4,8,1.5)}
  else if(k==='hunter'){g.fillStyle='#3c5429';g.beginPath();g.moveTo(-14,-7);g.quadraticCurveTo(-8,-22,4,-18);g.lineTo(18,-7);g.fill();r('#2c3f1e',-14,-8.5,32,2.6,1);g.strokeStyle='#c8453d';g.lineWidth=2;g.beginPath();g.moveTo(-5,-15);g.lineTo(-14,-25);g.stroke()}
  else if(k==='engineer'){r('#3d3426',-12.6,-12.5,25.2,3,1);el_('#8fd0da',7,-11,4,3.4);g.strokeStyle='#3d3426';g.lineWidth=1.4;g.stroke()}
  else if(k==='merchant'){r('#2f4f6b',-11,-16,22,8,4);r('#d9a93c',-11.4,-10,22.8,2.6,1);el_('#2f4f6b',-3,-17,8,3.6)}
  else if(k==='smith'){r('#7a2f26',-12.2,-13,24.4,4.6,1.5);r('#7a2f26',-16,-12,5,8,1.5)}
  else if(k==='carpenter'){r('#8a6238',-11.5,-15.5,23,8,4);r('#6b4a28',2,-9.6,16,2.6,1)}
  else if(k==='tailor'){r('#8a5a94',-11,-16,20,7,4);r('#6b4374',-11,-10.4,20,2.4,1)}
  g.restore()}
{const b0=chrFront;chrFront=function(c,K,p){b0(c,K,p);if(cam.z>.2||chrPreview.get(c.p)==null)jobDress(c,K,p)}}

/* ---- nerve: a guard stands their ground, a cook with a knife a little ---- */
{const n0=nerve;nerve=function(c,z){let n=n0(c,z);if(hired(c)){const k=c.trade.k;if(k==='guard')n+=JOBSET.brave;else if(k==='hunter')n+=JOBSET.hunter;else if(!realArms(c)&&fightW(c))n+=JOBSET.tool}return n}}

/* ---- found weapons and armor ---- */
/* the axe is a digging tool for a player, but a real weapon in a villager's hands. Small tools are quick, and still no match for a sword */
const MEANWORTH={axe:.81,dagger:.55,'kitchen knife':.4,hammer:.42},weaponly=t=>t==='axe'||isArm(t),armsWorth=t=>{const w=t&&WEP[t];return MEANWORTH[t]||(w&&isArm(t)?w.d/w.t*(1+(w.R||80)/400):0)},suitWorth=t=>{const s=SUIT[t];if(!s)return 0;let n=0;for(const k of['cut','stab','blunt','pierce','bite'])n+=1-Math.min(1,s[k]??1);return n};
const slotSuit=t=>SUIT[t]&&THINGS[t]?THINGS[t].slot:null;
/* nobody is using it: not near a player, and not something a player has just put down */
function unattended(o){if(o.holder||o.fixed||o.furn||o.claim||o.lift||!objs.includes(o))return false;for(const c of chars)if(isPl(c)&&Math.abs(c.x-o.x)<JOBSET.shy&&Math.abs(c.fl-o.y)<260)return false;if(o.thrower&&(isPl(o.thrower)||o.thrower.inv)){o.leftT=o.leftT||Math.round(time);if(time-o.leftT<JOBSET.wait)return false}return true}
function betterThan(c,o,h){const L=(h&&h.rack||[]).map(q=>q.t),w=armsWorth(o.type),s=slotSuit(o.type);if(w){const own=Math.max(0,...L.map(armsWorth),armsWorth(c.arms),armsWorth(toolOf(c)),c.hold?armsWorth(c.hold.type):0);return w>own*1.08}if(s){const own=Math.max(0,suitWorth(c.gear[s]),...L.filter(t=>slotSuit(t)===s).map(suitWorth));return suitWorth(o.type)>own+.05}return false}
const rackOf=c=>{const h=homeOf(c);return h&&h.done&&!h.ruin?h:null},onDuty=c=>hired(c)&&c.trade.k==='guard';
const warned=c=>{const t=townOf(c);return!!t&&raids.some(z=>z.town===t.id&&!z.over)},atWarNow=c=>!!c.trek&&c.trek.k==='raid'||!!c.band||warned(c);
/* put on what hangs on the rack; what was worn before hangs there instead */
function suitUp(c,h){const K=h.rack||[];if(!K.length)return false;const left=[];c.kit=c.kit||{};for(const q of K){const s=slotSuit(q.t);if(s){if(suitWorth(q.t)>suitWorth(c.gear[s])){if(c.gear[s])left.push({t:c.gear[s],f:0});c.gear[s]=q.t;c.kit[s]=q.t;if(q.f)(c.fineW=c.fineW||{})[s]=[q.t,q.f]}else left.push(q)}else if(armsWorth(q.t)>armsWorth(c.arms)&&!(c.hold&&armsWorth(c.hold.type)>=armsWorth(q.t))){if(c.arms)left.push({t:c.arms,f:0});c.arms=q.t}else left.push(q)}h.rack=left;return true}
function hangUp(c,h){const K=[...(h.rack||[])];if(c.arms){K.push({t:c.arms,f:0});c.arms=null}for(const s in c.kit||{})if(c.gear[s]&&c.gear[s]===c.kit[s]){K.push({t:c.gear[s],f:0});delete c.gear[s]}c.kit=null;h.rack=K.slice(-JOBSET.rack-2)}
{const t0=think;think=function(c){if(!alive(c)||young(c)||isPl(c)||c.inv||!mats)return t0(c);const h=rackOf(c);
    if(h&&h.rack&&h.rack.length&&!c.kitN&&atWarNow(c)&&!c.arms&&Math.abs(h.x-c.x)<JOBSET.far&&c.fl<surfaceY(c.x)+90&&!chars.some(o=>enemy(c,o)&&Math.abs(o.x-c.x)<330)){c.kitN=1;start(c,'kitup',null,{h});return}
    if(!atWarNow(c)){c.kitN=0;if((c.arms||c.kit&&Object.keys(c.kit).length)&&!onDuty(c)&&h&&!c.trek){start(c,'kitoff',null,{h});return}}
    return t0(c)}}
{const r0=raidOn;raidOn=function(r,foe){const had=new Set(raids),x=r0(r,foe);for(const z of raids)if(!had.has(z))for(const id of z.ids){const c=byId(id),h=c&&!isPl(c)&&rackOf(c);if(h&&h.rack&&h.rack.length&&Math.abs(h.x-c.x)<JOBSET.far){c.kitN=1;c.wait=0;start(c,'kitup',null,{h})}}return x}}
{const d0=die;die=function(c,by){if(c&&!NET.client&&!isPl(c)&&c.arms&&!c.dead){const o=addThing(c.arms,c.x+rnd(-12,12),c.fl-50);if(o)o.fade=time+LITTER.dead;c.arms=null}return d0(c,by)}}
{const d0=dropHeld;dropHeld=function(c,ux){if(c&&c.arms&&!isPl(c)&&!NET.client){const o=addThing(c.arms,c.p.haB.x,c.p.haB.y);o.vx=ux*2;o.vy=-2;o.fade=time+LITTER.dead;c.arms=null}return d0(c,ux)}}

/* ---- the new trades at work ---- */
const wildPrey=t=>objs.filter(o=>o.beast&&JOBSET.meat[o.type]&&!o.holder&&!o.owner&&!o.pl&&o.pl!==0&&!o.name&&!o.bard&&Math.abs(o.x-t.x)<JOBSET.range&&Math.abs(o.y-surfaceY(o.x))<120);
{const c0=civicThink,v0=civic;
 civicThink=function(c,add,mine_,job){c0(c,add,mine_,job);const t=townOf(c);if(!t||!alive(c)||isPl(c)||!grown(c)||aged(c))return;const h=rackOf(c);
  if((h||onDuty(c))&&!c.carry_&&c.fl<surfaceY(c.x)+90){const o=near(c,objs.filter(o=>(weaponly(o.type)||slotSuit(o.type))&&!(THINGS[o.type]||{}).beast&&Math.abs(o.y-c.fl)<140&&betterThan(c,o,h)&&unattended(o)),JOBSET.near);if(o)add(1.5,'salvage',o)}
  if(!hired(c)||c.shaft||c.trek)return;const k=c.trade.k,dark=night(),free=!(time<(c.toilAt||0));
  if(k==='guard'){if(free&&(dark<.5||c.id%2===0))add(dark<.5?1.7:3.2,'patrol',null,{x:cl(rnd(t.a-60,t.b+60),LX0+20,LX1-20)})}
  else if(dark>.45)return;else if(k==='lumberjack'){if(!full(c)&&(t.res.wood||0)<900)collect(c,'wood',add,1.9)}
  else if(k==='hunter'&&free){const L=wildPrey(t).filter(o=>!taken(o,c)&&Math.abs(o.x-c.x)<1100),n={};for(const o of L)n[o.type]=(n[o.type]||0)+1;const q=near(c,L.filter(o=>n[o.type]>=JOBSET.keep),1100);if(q)add(2,'stalk',null,{q})}};
 civic=function(c,a,o,dt){const t=townOf(c);switch(a.type){
  case'patrol':a.age=(a.age||0)+dt;if(a.age>40)return done(c,.2);a.t=0;if(a.s||go(c,a.x,12,.8)){a.s=(a.s||0)+dt;c.walk=0;c.pose='stand';if(t&&!a.f){a.f=1;c.face=Math.sign(c.x-t.x)||1;if(R()<.06)say(c,pick(['All quiet.','Who goes there?','Nothing to report.','I keep my eyes open.']))}if(a.s>3){c.toilAt=Math.round(time+rnd(...JOBSET.patrol));if(c.trade&&R()<.3)learnTrade(c,.4);done(c)}}else if(c.stuck>.6)done(c,.5);return;
  case'stalk':{const q=a.q;a.age=(a.age||0)+dt;if(!t||!objs.includes(q)||q.holder||a.age>30)return done(c,.3);a.t=0;const d=Math.abs(q.x-c.x);c.face=Math.sign(q.x-c.x)||1;if(d>JOBSET.shot||!clear_(c.x,c.p.neck.y,q.x,q.y)){a.s=0;c.drawn=0;if(d<60)return done(c,1);go(c,q.x,JOBSET.shot-40,1.25);return}
    c.walk=0;c.pose='stand';a.s=(a.s||0)+dt;const n=c.p.neck,l=Math.hypot(q.x-n.x,q.y-n.y)||1;c.reach={x:n.x+(q.x-n.x)/l*40,y:n.y+(q.y-n.y)/l*40+4};c.drawn=cl(a.s/.9);if(a.s<1.05)return;a.s=0;c.drawn=0;a.n=(a.n||0)+1;fx.push({line:[n.x+c.face*22,n.y+4,q.x,q.y],t:.35,vx:0,vy:0,x:0,y:0,col:'#e8e2d0'});if(typeof SND!=='undefined'&&SND.play)SND.play('bow',c.x,c.fl-50,{gap:.1,v:.5});
    if(R()<.72){const had=new Set(objs),x=q.x;hurtBeast(q,c,rnd(.4,.7),c.face,q.x,q.y,'hit');if(!objs.includes(q)){let hide=0;const L=objs.filter(z=>!had.has(z)&&Math.abs(z.x-x)<120&&['meat','leather','wool'].includes(z.type));for(const z of L)if(z.type==='leather')hide++;objs=objs.filter(z=>!L.includes(z));t.res.food=(t.res.food||0)+JOBSET.meat[q.type];if(hide)addGood(t,'leather',0,c.name);say(c,pick(['That feeds us for a day.','A clean shot.','Meat for the village.']),2.5);remember(c,'Brought down a '+q.type);learnTrade(c,1);c.toilAt=Math.round(time+rnd(...JOBSET.hunt));return done(c,.5)}}if(a.n>5){c.toilAt=Math.round(time+20);done(c)}return}
  case'salvage':{const q=a.o;if(a.got){const h=rackOf(c);if(!h||a.t>24&&!(c.act.t=0)&&(a.long=(a.long||0)+1)>3){c.arms=c.arms||(weaponly(a.got.t)?a.got.t:null);c.carry_=0;return done(c)}a.t=Math.min(a.t,20);if(go(c,h.x,30,1.1)){h.rack=[...(h.rack||[]),a.got].sort((x,y)=>armsWorth(y.t)+suitWorth(y.t)-armsWorth(x.t)-suitWorth(x.t)).slice(0,JOBSET.rack+2);c.carry_=0;say(c,pick(['I hope I never need this.','Safe at home, just in case.','That goes on the wall.']),2.6);remember(c,'Hung '+an_thing(a.got.t)+' on the wall at home');a.got=null;done(c)}return}
    if(!q||!unattended(q)&&!(q.claim===c))return done(c,.4);if(go(c,q.x,20,1.1)){c.walk=0;c.reach=q;a.g=(a.g||0)+dt;if(a.g>.5){objs=objs.filter(z=>z!==q);c.reach=null;const got={t:q.type,f:q.fine||0};if(onDuty(c)){const s=slotSuit(got.t);if(s){c.gear[s]=got.t}else c.arms=got.t;say(c,'This will serve the village well.',2.6);remember(c,'Took up '+an_thing(got.t));return done(c)}a.got=got;c.carry_=1;say(c,'Nobody is using this.',2.2)}}return}
  case'kitup':{const h=a.h;if(!homes.includes(h)||a.t>25)return done(c);if(go(c,h.x,34,1.7)){c.walk=0;a.s=(a.s||0)+dt;if(a.s>.7){if(suitUp(c,h)){say(c,pick(['Now I am ready.','Where is my '+(c.arms||'armor')+'? There.','For '+(t?t.name:'us')+'!']),2.4)}done(c,.05)}}return}
  case'kitoff':{const h=a.h;if(!homes.includes(h)||a.t>25){if(!homes.includes(h))c.kit=null;return done(c,2)}if(go(c,h.x,34)){hangUp(c,h);done(c,.4)}return}}
  return v0(c,a,o,dt)}}
{const r0=release;release=function(c){if(c&&c.act&&c.act.type==='salvage'&&c.act.got){const g_=c.act.got;c.carry_=0;const h=rackOf(c);if(h)h.rack=[...(h.rack||[]),g_].slice(-JOBSET.rack-2)}return r0(c)}}
/* followers fetch their things before they go along */
{const a0=ruleAsk;ruleAsk=function(c,w,a,b){const r=a0(c,w,a,b);if(w==='hire'){const W=byId(a);if(W&&W.band)W.kitN=0}if(w==='trade_'){const W=byId(a);if(W&&W.trade&&W.trade.k===b)W.trade={...W.trade,set:1}}return r}}
