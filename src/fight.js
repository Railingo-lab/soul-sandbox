/* ================= fighting by hand =================
   A swing hits whoever the blade passes over. The mouse picks the body part; without it the blade hits what it meets.
   Your own village, children and other people's pets are left alone unless you point at them. */
const STRIKE={sweep:.72,          /* part of a swing in which the blade moves; the rest is the follow through */
  edge:6,stop:.045,               /* how thick a blade is, and how long it bites when it lands */
  early:.28,                      /* a click this long before you are ready still counts */
  stagger:.24,                    /* seconds a monster needs to recover from a solid hit */
  reels:3,braced:1.3};            /* after this many in a row it braces itself, and for so many seconds no hit holds it back */
function reel(o,t){if(time>=(o.reelT||0))o.reel=0;if((o.reel||0)>=STRIKE.reels)return;o.reel=(o.reel||0)+1;o.reelT=time+STRIKE.braced;o.cd=Math.max(o.cd||0,t)}
/* the mana a staff shot takes, and how it comes back */
const MANA={fire:.3,frost:.2,rest:1.5,staff:14};
/* how far each blade reaches from the hand, as it is drawn */
const LONG={'wooden sword':42,sword:44,'metal sword':46,'golden sword':46,'flame sword':46,'war hammer':54,spear:78,dagger:25,'battle axe':52,halberd:82,pickaxe:40,axe:44,shovel:46,hoe:44};
let MET=null;const armLen=30;
const sweepAt=k=>{const e=Math.min(1,k/STRIKE.sweep);return e*e*(3-2*e)};
const hoverPart=o=>!o.foe&&o.p?partAt(o,aimX,aimY,14):null;
const aimedAt=(c,o)=>o.beast?Math.hypot(o.x-aimX,o.y-aimY)<o.r+12:!!hoverPart(o)||marked(c)===o;
/* people the player does not hit by accident */
/* playing together: two players can only hurt each other when both have PVP on and they are not on the same team */
const TEAMS=[['No team','#a6e3ff'],['Red','#ff7d70'],['Green','#86dd7a'],['Blue','#7fb0ff'],['Yellow','#ffdc6b'],['Purple','#d79bff']];
const plays_=c=>isPl(c)||NET.client&&NET.isHost(c);
const pals=(a,b)=>!!a&&!!b&&a!==b&&NET.on&&!!a.p&&!!b.p&&!a.foe&&!b.foe&&plays_(a)&&plays_(b)&&!(a.pvp&&b.pvp&&!(a.side>0&&a.side===b.side));
const rivals=(a,b)=>NET.on&&a!==b&&plays_(a)&&plays_(b)&&!pals(a,b);
/* the towns of everyone you play with count as friends too */
const ourTown=(c,t)=>!!t&&(c.town===t||NET.on&&plays_(c)&&chars.some(q=>q!==c&&q.town===t&&plays_(q)&&pals(c,q)));
/* the one friend you are really pointing at, when no enemy is near the pointer */
function pointOn(c){let b=null;for(const o of everyone()){if(o===c||o.dead)continue;if(o.foe||!alive(o)||!spared(c,o)){if([o.p.head,o.p.neck,o.p.hip].some(q=>Math.hypot(q.x-aimX,q.y-aimY)<34+(o.K?o.K.r:0)))return null}else if(!b&&partAt(o,aimX,aimY,3))b=o}return b}
function petOn(c){if(foes.some(f=>!f.dead&&Math.hypot(f.x-aimX,f.y-aimY)<40+f.K.r))return null;return beasts().find(o=>Math.hypot(o.x-aimX,o.y-aimY)<o.r+6)||null}
function spared(c,o){if(o.foe||!alive(o))return false;if(pals(c,o))return true;if(rivals(c,o))return false;const a=o.act;if(a&&a.who===c&&['brawl','battle','duel'].includes(a.type))return false;return young(o)||ourTown(c,o.town)||c.mate===o.id||(c.bond[o.id]||0)>.45}
function sparedPet(c,o){const w=ownerOf(o);return !!w&&(w===c||pals(c,w)||ourTown(c,w.town))}
const weaponOf=c=>{const s=cur(c);return s&&s.o&&WEP[s.o.type]?s.o.type:'fists'};
const bladeLen=(c,W_)=>W_.how==='punch'?W_.R:(LONG[baseOf(weaponOf(c))]||40)*1.3;
/* how far from the shoulder this weapon can hurt */
const reachOf=(c,W_)=>W_.how==='punch'?W_.R+6:W_.how==='swing'||W_.how==='dig'?armLen+bladeLen(c,W_):W_.how==='stab'?42+bladeLen(c,W_):1e9;
swing=function(c,W_,a){const f=Math.sign(a.ux)||c.face,A=Math.atan2(a.uy,a.ux),T_=W_.t*(has(c,'swift')?.8:1)*(c.need.energy<.08?1.35:1)*(hungry(c)?1.25:1),at=at_(aimX,aimY);
  /* a tool at work on the ground or a tree does not hurt bystanders */
  if(W_.how==='dig'&&at&&!FLUID(at)&&!GAS(at))c.workT=time+1.2;const work=W_.how==='dig'&&c.workT>time;
  c.face=f;c.punch=(c.punch||0)+1;c.arc={W:W_,A,f,t:0,T:T_,hit:new Set(),who:marked(c),on:pointOn(c),pet:petOn(c),work,low:26*Math.max(0,a.uy),th:A+(W_.how==='swing'||W_.how==='dig'?-1.75*f:0)};c.hcd=T_;c.need.energy=cl(c.need.energy-.0016*(W_.t/.4));din(c.x,c.p.neck.y,200)};
/* the points along the arm and the blade, up to the first wall */
function bladeLine(c,q,th,ex,straight){const W_=q.W,n=c.p.neck,x0=n.x,y0=n.y+12+(q.low||0),cx=Math.cos(th),sy=Math.sin(th),L=[],hand=c.p.haB,punch=W_.how==='punch';let bx=x0+cx*ex,by=y0+sy*ex;
  /* the blade starts where the hand really is, because that is where it is drawn */
  if(!punch&&!straight&&Math.hypot(hand.x-bx,hand.y-by)<34){bx=hand.x;by=hand.y}
  const len=punch?0:bladeLen(c,W_),add=(x,y,r)=>{if(r>24&&W_.how!=='dig'&&SOLID(at_(x,y)))return false;L.push([x,y]);return true};
  if(punch){for(let r=14;r<=W_.R*(.35+.65*q.r)+4;r+=7)if(!add(x0+cx*r,y0+sy*r,r))break;return L}
  const d=Math.hypot(bx-x0,by-y0)||1;for(let r=14;r<d;r+=8)if(!add(x0+(bx-x0)*r/d,y0+(by-y0)*r/d,r))return L;
  for(let r=0;r<=len;r+=7)if(!add(bx+cx*r,by+sy*r,d+r))return L;return L}
/* the body part a blow lands on: the one under the mouse, or what the blade meets when it points where you aimed */
function partMet(c,o,q,first){const h=hoverPart(o);if(h)return h;const L=bladeLine(c,q,q.A,q.sweeps?armLen:42,true),K=[];for(const [x,y] of L){const k=partAt(o,x,y,STRIKE.edge);if(k)K.push(k)}return K.length?K[Math.floor(R()*K.length)]:first}
arcStep=function(c,dt){const q=c.arc;if(!q)return;if(q.stop>0){q.stop-=dt;return}q.t+=dt;const k=q.t/q.T;if(k>=1){c.arc=null;if(!held)c.reach=null;return}
  const W_=q.W,n=c.p.neck,x0=n.x,y0=n.y+12+(q.low||0),sw_=q.sweeps=W_.how==='swing'||W_.how==='dig',was=q.th;
  if(sw_){q.th=q.A+q.f*(-1.75+2.75*sweepAt(k));q.r=1}else{q.th=q.A;q.r=Math.sin(Math.min(1,k*1.15)*Math.PI)}
  const cx=Math.cos(q.th),sy=Math.sin(q.th),h=sw_?armLen:12+30*q.r;c.face=q.f;c.reach={x:x0+cx*h,y:y0+sy*h};if(W_.how==='punch')c.strike={n:['jab','cross','shove'][c.punch%3],e:q.r};
  if(!sw_&&q.r<.35||sw_&&Math.abs(q.th-was)<.004)return;
  const near_=bladeLen(c,W_)+150,O=everyone().filter(o=>o!==c&&!o.dead&&!pals(c,o)&&!(o.sham>0)&&!q.hit.has(o)&&(o.K&&o.K.dig||Math.abs(o.x-c.x)<near_&&Math.abs((o.foe?o.y:o.fl)-c.fl)<near_+120)),A=beasts().filter(o=>!o.holder&&!q.hit.has(o)&&Math.abs(o.x-c.x)<near_&&Math.abs(o.y-c.fl)<near_+60);if(!O.length&&!A.length)return;
  /* fast blades cover a lot of ground in one step, so look at the way between as well */
  const steps=sw_?Math.max(1,Math.ceil(Math.abs(q.th-was)*(armLen+bladeLen(c,W_))/12)):1;let bit=0;
  for(let i=1;i<=steps;i++){const L=bladeLine(c,q,was+(q.th-was)*i/steps,h);
    for(const o of O){if(q.hit.has(o)||W_.how==='punch'&&q.hit.size)continue;let part=null;
      if(o.foe){const R_=Math.max(15,o.K.r*.85*(o.size||1)),pts=[o.p.head,o.p.neck,o.p.hip,{x:(o.p.neck.x+o.p.hip.x)/2,y:(o.p.neck.y+o.p.hip.y)/2},...coils(o)];if(!L.some(([x,y])=>pts.some(p=>Math.hypot(p.x-x,p.y-y)<R_)))continue}
      else{for(const [x,y] of L)if(part=partAt(o,x,y,STRIKE.edge))break;if(!part)continue;if(alive(o)&&o!==q.on&&(q.work||spared(c,o)))continue}
      q.hit.add(o);const u=sw_?Math.sign(o.x-c.x)||q.f:Math.cos(q.A);MET=o.foe?null:{o,k:partMet(c,o,q,part)};struck(c,o,W_,u,Math.min(.2,Math.sin(q.A)));MET=null;bit++;if(o.foe&&!o.dead&&W_.kb>=5)reel(o,STRIKE.stagger)}
    for(const o of A){if(q.hit.has(o)||W_.how==='punch'&&q.hit.size||(q.work||sparedPet(c,o))&&q.pet!==o)continue;if(!L.some(([x,y])=>Math.hypot(o.x-x,o.y-y)<o.r*.95+STRIKE.edge))continue;q.hit.add(o);strikeBeast(c,o,W_,sw_?Math.sign(o.x-c.x)||q.f:Math.cos(q.A));bit++}}
  if(bit)q.stop=STRIKE.stop*(W_.kb>=8?1.8:1)};
function strikeBeast(c,o,W_,u){critNow=R()<(W_.crit||0);const kb=W_.kb*(critNow?1.4:1)*(has(c,'strong')?1.4:1);fx.push({x:o.x-u*6,y:o.y,vx:0,vy:0,t:.35,col:'#fff',big:10});if(W_.burn)o.lit=Math.max(o.lit||0,W_.burn);o.vx=(o.vx||0)+u*kb*.8;o.vy=Math.min(o.vy||0,-1.4-kb*.15);hurtBeast(o,c,W_.d*might(c)*armF(c)*rnd(.85,1.15)*(critNow?2:1),u,o.x,o.y-o.r*.4,'hit');critNow=false}
boomStep=function(c,dt){const b=c.boom;if(!b)return;b.t+=dt;if(!b.back&&(b.t>.55||SOLID(at_(b.x+b.vx,b.y+b.vy)))){b.back=1;b.hit=new Set()}if(b.back){const X=c.p.neck.x-b.x,Y=c.p.neck.y+15-b.y,l=Math.hypot(X,Y)||1;if(l<26||b.t>4){c.boom=null;c.hcd=.08;return}const v=Math.min(13,6+b.t*5);b.vx+=(X/l*v-b.vx)*.2;b.vy+=(Y/l*v-b.vy)*.2}else{b.vx*=.98;b.vy*=.98}b.x+=b.vx;b.y+=b.vy;
  for(const o of everyone()){if(o===c||o.dead||pals(c,o)||o.sham>0||b.hit.has(o)||!o.foe&&alive(o)&&o!==b.who&&spared(c,o))continue;const part=o.foe?null:partAt(o,b.x,b.y,14)||partAt(o,b.x-b.vx/2,b.y-b.vy/2,14);if(o.foe?[o.p.head,o.p.neck,o.p.hip,...coils(o)].some(p=>Math.hypot(p.x-b.x,p.y-b.y)<Math.max(20,o.K.r)):part){b.hit.add(o);MET=o.foe?null:{o,k:hoverPart(o)||part};struck(c,o,b.W,Math.sign(b.vx)||1,0);MET=null;b.back=1}}
  for(const o of beasts())if(!b.hit.has(o)&&Math.hypot(o.x-b.x,o.y-b.y)<o.r+12&&!(sparedPet(c,o)&&!aimedAt(c,o))){b.hit.add(o);strikeBeast(c,o,b.W,Math.sign(b.vx)||1);b.back=1}};

/* ---- arrows, knives, bullets and magic ---- */
/* true when this dart or spell of the player's should pass through a living person */
const slipsBy=(q,c)=>!isPl(q.by)||pals(q.by,c)||(q.on===undefined?q.who:q.on)!==c&&spared(q.by,c);
/* the player's arrows can hit any part, legs too, and never skip over anyone */
function dartHits(q,c){const v=Math.hypot(q.vx,q.vy),n=Math.max(1,Math.ceil(v/6));if(!isPl(q.by)||c.foe)return[c.p.head,c.p.neck,c.p.hip,...coils(c)].some(p=>Math.hypot(p.x-q.x,p.y-q.y)<(c.foe?Math.max(18,c.K.r):18));
  for(let i=n-1;i>=0;i--){const x=q.x-q.vx*i/n,y=q.y-q.vy*i/n,k=partAt(c,x,y,5);if(k){q.x=x;q.y=y;MET={o:c,k:q.who===c&&q.part||k};return true}}return false}
const beastAt=(q,pad)=>beasts().find(o=>{if(sparedPet(q.by||{},o)&&q.pet!==o)return false;const v=Math.hypot(q.vx,q.vy),n=Math.max(1,Math.ceil(v/6));for(let i=0;i<n;i++)if(Math.hypot(o.x-q.x+q.vx*i/n,o.y-q.y+q.vy*i/n)<o.r+pad)return true;return false});
/* a fireball or frost bolt goes off among animals */
function beastBlast(q){for(const o of beasts()){if(Math.hypot(o.x-q.x,o.y-q.y)>58+o.r||q.by&&sparedPet(q.by,o)&&q.pet!==o)continue;if(q.kind==='fire'){o.lit=3.2;hurtBeast(o,q.by,.36*(q.boost||1),Math.sign(q.vx),o.x,o.y,'magic')}else{o.ice=3*(q.boost||1);hurtBeast(o,q.by,(q.d||.12)*(q.boost||1),Math.sign(q.vx),o.x,o.y,'magic')}}}
{const ticks0=foesTick,cast0=cast,bang0=bang,hands0=hands,act0=heroAct,use0=useItem,crit0=critter,perish0=perish,step0=step,aim0=drawAim,beast0=drawBeast;
  foesTick=function(){ticks0();for(const q of darts){if(q.t<=0||!q.by||!isPl(q.by))continue;const o=beastAt(q,4);if(!o)continue;q.t=0;splash(q.x,q.y,'#9a7148',5);o.vx+=Math.sign(q.vx)*2;o.vy=-1.5;hurtBeast(o,q.by,q.d,Math.sign(q.vx),q.x,q.y,'shot');if(q.drop&&R()<.75){const d=addThing(q.drop,q.x-q.vx,q.y-q.vy);if(q.fine)d.fine=q.fine;d.pop=0}}};
  cast=function(kind,by,w,x,y){const r=cast0(kind,by,w,x,y);if(kind==='bolt'&&!w){const o=beasts().filter(o=>Math.abs(o.x-x)<45+o.r&&Math.abs(o.y-(y??o.y))<140).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(o)hurtBeast(o,by,.9,0,o.x,o.y,'magic')}return r};
  bang=function(x,y,r=4){const L=beasts(),rad=45+r*9;bang0(x,y,r);for(const o of L){const d=Math.hypot(o.x-x,o.y-y);if(d<rad+o.r&&objs.includes(o)){o.vx+=(Math.sign(o.x-x)||1)*(3+r*.4);o.vy-=3+r*.3;hurtBeast(o,null,.12+(1-d/(rad+o.r+1))*r*.16,Math.sign(o.x-x)||1,o.x,o.y,'blast')}}};
  /* a click just before the weapon is ready is remembered */
  hands=function(c,dt){if(held===1&&!c.pressed&&c.hcd>0)c.early=time+STRIKE.early;c.pressed=held;hands0(c,dt);if(!held&&c.early>time&&!(c.hcd>0)&&!c.arc){c.early=0;const W_=WEP[weaponOf(c)];if(W_.how!=='dig'){heroAct(c)}}};
  heroAct=function(c){const d0=new Set(darts),s0=new Set(shots),on=pointOn(c),who=marked(c)||chars.find(o=>o!==c&&!o.dead&&hoverPart(o))||null,part=who&&hoverPart(who),pet=petOn(c);const W_=WEP[weaponOf(c)];if(W_.how==='shoot'&&who&&part)MET={o:who,k:part};if(c.hcd<=0)c.early=0;act0(c);MET=null;
    for(const q of[...darts.filter(q=>!d0.has(q)),...shots.filter(q=>!s0.has(q))]){q.who=who;q.on=on;q.part=part;q.pet=pet}};
  useItem=function(c,s){const t=s.o.type;if(t!=='meat'&&t!=='cooked meat')return use0(c,s);c.hcd=.35;hudSig='';
    if(t==='meat'&&byFire(c)){spend(c);const q=newItem('cooked meat');if(!stash(c,q)){q.x=c.x+c.face*20;q.y=c.fl-30;objs.push(q)}splash(c.x+c.face*24,c.fl-40,'#c98a4a',4);say(c,'That smells good.');return}
    if(c.need.food>.97){if(c.sayT<=0)say(c,'I am full.');return}spend(c);c.need.food=cl(c.need.food+(t==='meat'?.3:.8));say(c,t==='meat'?'Chewy. It would be better cooked.':'Mm. Good meat.')};
  critter=function(o){if(o.life!=null&&o.life<PREY[o.type].hp)o.life=Math.min(PREY[o.type].hp,o.life+1/6000);if(o.ice>0){o.ice-=1/60;o.vx*=.6;return}
    if(o.lit>0){o.lit-=1/60;o.scare=2;if(R()<.4)fx.push({x:o.x+rnd(-o.r,o.r),y:o.y-rnd(0,o.r),vx:0,vy:-.8,t:.5,col:R()<.5?'#f7a63a':'#e8552e',float:1});if(BODY[at_(o.x,o.y)]==='water')o.lit=0;else if((o.id+Math.floor(time*60))%20===0){hurtBeast(o,o.litBy||null,.04,0,o.x,o.y,'burn');if(!objs.includes(o))return}}
    crit0(o)};
  perish=function(o,how){const was=objs.includes(o),x=o.x,y=o.y;perish0(o,how);if(!was||!['burned','hunted','roasted','an explosion'].includes(how))return;const n=o.size<.7?0:PREY[o.type].meat;for(let i=0;i<n&&objs.length<FULL;i++){const m=addThing(o.type==='fish'?how==='hunted'?pick(['sardine','perch','trout']):'grilled fish':how==='hunted'?'meat':'cooked meat',x+rnd(-14,14),y-8);m.vx=rnd(-1.5,1.5);m.vy=-2}};
  step=function(){const r=step0.apply(this,arguments);if(!NET.client&&gridT%30===0){for(const o of objs)if(o.type==='meat'&&!o.holder&&(HOT_(at_(o.x,o.y))||HOT_(at_(o.x,o.y+o.r+4)))&&(o.heat=(o.heat||0)+1)>2){o.type='cooked meat';splash(o.x,o.y,'#c98a4a',4)}
      /* hunted animals are replaced after a while, by others that wander in from far away */
      if(RETURN.length&&RETURN[0].t<time){const q=RETURN.shift(),x=hero?hero.x+(R()<.5?-1:1)*rnd(1700,3200):q.x+(R()<.5?-1:1)*rnd(1500,3000);if(x>60&&x<W-60&&beasts().filter(q=>q.x<OW).length<120&&!FLUID(at_(x,surfaceY(x)-6)))addThing(q.type,x,surfaceY(x)-30)}}return r};
  /* the part under the mouse lights up when the weapon can reach it */
  drawAim=function(){const c=hero;if(c&&!c.dead&&c.ax!=null&&!opened){const W_=WEP[weaponOf(c)],n=c.p.neck,s=cur(c);if(!(s&&!(s.o&&WEP[s.o.type]))&&Math.hypot(aimX-n.x,aimY-n.y-12)<=reachOf(c,W_)+6){const o=chars.find(o=>o!==c&&!o.dead&&Math.abs(o.x-aimX)<90&&hoverPart(o));if(o)litPart(o,hoverPart(o));else{const b=beasts().find(b=>aimedAt(c,b));if(b){g.save();g.strokeStyle='rgba(255,226,120,.9)';g.lineWidth=2.5;g.beginPath();g.arc(b.x,b.y,b.r+7,0,7);g.stroke();g.restore()}}}}aim0()};
  drawBeast=function(o){beast0(o);if(o.ice>0){g.fillStyle='rgba(143,208,234,.5)';g.beginPath();g.roundRect(-o.r-5,-o.r-5,o.r*2+10,o.r*2+8,8);g.fill()}if(o.life!=null&&o.hurtT>time){const f=cl(o.life/PREY[o.type].hp);g.fillStyle='rgba(16,22,24,.7)';g.fillRect(-16,-o.r-16,32,5);g.fillStyle=f>.5?'#8ccf7e':f>.25?'#f2b950':'#e0584a';g.fillRect(-15,-o.r-15,30*f,3)}}}
function litPart(o,k){const p=o.p,z=o.sz||1,S={head:[[p.head,p.head],17],torso:[[p.neck,p.hip],16],armA:[[p.neck,p.elA,p.haA],8],armB:[[p.neck,p.elB,p.haB],8],legA:[[p.hip,p.knA,p.ftA],10],legB:[[p.hip,p.knB,p.ftB],10],footA:[[p.ftA,{x:p.ftA.x+o.face*8,y:p.ftA.y}],10],footB:[[p.ftB,{x:p.ftB.x+o.face*8,y:p.ftB.y}],10],handA:[[p.haA,p.haA],8],handB:[[p.haB,p.haB],8]}[k];if(!S)return;const [L,w]=S;
  g.save();g.lineCap=g.lineJoin='round';const path=()=>{g.beginPath();g.moveTo(L[0].x,L[0].y);for(const q of L.slice(1))g.lineTo(q.x+.01,q.y)};g.globalAlpha=.42+.1*Math.sin(time*7);g.strokeStyle='#ffe278';g.lineWidth=w*2*z;path();g.stroke();g.restore()}

/* ---- animals can be hurt, run from it, and are worth eating ---- */
const PREY={dog:{hp:.9,meat:0},cat:{hp:.5,meat:0},rabbit:{hp:.22,meat:1},sheep:{hp:.8,meat:2},deer:{hp:1,meat:3},fox:{hp:.6,meat:1},bird:{hp:.15,meat:1},fish:{hp:.15,meat:1}},RETURN=[];
THINGS.meat={r:9,bounce:.15};THINGS['cooked meat']={r:9,bounce:.15};TABS.Items.push('meat','cooked meat');
const byFire=c=>objs.some(o=>HEARTH.includes(o.type)&&!o.holder&&Math.abs(o.x-c.x)<90&&Math.abs(o.y-c.fl)<110)||[-60,-40,-20,0,20,40,60].some(d=>[4,14,24,40].some(h=>HOT_(at_(c.x+d,c.fl-h))));
function hurtBeast(o,by,d,ux,x,y,how){if(!objs.includes(o)||!(d>0))return;const B=PREY[o.type];if(o.life==null)o.life=B.hp*(.5+.5*o.size);o.life-=d;o.hurtT=time+2.5;if(isPl(by))number(x,y,d);if(how==='magic'&&o.lit>0)o.litBy=by;if(how!=='burn')splash(x,y,bloody()?'#a3261f':'#f1ede2',how==='burn'?2:6,ux);
  o.st='run';o.scare=6;o.sx=by?by.x:x-(ux||1)*20;for(const q of beasts())if(q!==o&&Math.hypot(q.x-o.x,q.y-o.y)<260){q.scare=Math.max(q.scare||0,3);q.sx=o.sx}
  const w=ownerOf(o);if(w&&by&&by.p&&!by.foe&&w!==by&&!w.dead&&alive(w)&&!(o.angryT>time)){o.angryT=time+4;bond(w,by,-.35);feel(w,-.15);remember(w,by.name+' hurt '+o.name);if(Math.abs(w.x-by.x)<500&&Math.abs(w.fl-by.fl)<120){say(w,'Leave '+o.name+' alone!',2.5);react(w,by,'hit')}}
  if(o.life<=0){if(by&&by===hero){remember(by,'Hunted a '+o.type);if(!w&&RETURN.length<40)RETURN.push({type:o.type,x:o.x,t:time+rnd(150,300)})}perish(o,how==='burn'||how==='magic'&&o.lit>0?'roasted':how==='blast'?'an explosion':'hunted')}}
drawArc=function(c){const q=c.arc;if(!q||q.W.how==='punch')return;const n=c.p.neck,x=n.x,y=n.y+12+(q.low||0),len=bladeLen(c,q.W);if(q.W.how==='stab'){g.strokeStyle='rgba(255,255,255,'+.4*q.r+')';g.lineWidth=3;const r=12+30*q.r+len;g.beginPath();g.moveTo(x+Math.cos(q.A)*50,y+Math.sin(q.A)*50);g.lineTo(x+Math.cos(q.A)*r,y+Math.sin(q.A)*r);g.stroke();return}
  const a0=q.A+q.f*(-1.75+2.75*sweepAt(Math.max(0,q.t/q.T-.26))),r1=armLen+len,r0=armLen+len*.45;if(Math.abs(q.th-a0)<.02)return;for(let i=0;i<4;i++){const s=a0+(q.th-a0)*i/4;g.strokeStyle='rgba(255,255,255,'+(.05+.07*i)*(q.W.how==='dig'?.6:1)+')';g.lineWidth=r1-r0;g.beginPath();g.arc(x,y,(r0+r1)/2,q.f>0?s:q.th,q.f>0?q.th:s);g.stroke()}};
