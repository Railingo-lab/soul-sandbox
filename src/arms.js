/* ================= weapons, armor and damage types =================
   Every blow has a type. Weapons, monsters, peoples and armor all read the tables here, so to change the balance
   change a number: 1 is normal, 2 is twice the damage, .5 is half.
     cut slashing     stab stabbing    blunt blunt    pierce piercing (arrows, bolts, bullets)    bite bites and claws
     burn fire        cold cold        force force    shock lightning    dark forbidden magic     blast explosions */
const DAMAGE={cut:'slashing',stab:'stabbing',blunt:'blunt',pierce:'piercing',bite:'bites',burn:'fire',cold:'cold',force:'force',shock:'lightning',dark:'dark',blast:'blasts'};
Object.assign(FLESH.bleed,{cut:.08,stab:.085,pierce:.09,blunt:.03,cold:0,force:.004,shock:0,dark:.03});
/* what each monster fears and shrugs off */
const WEAK={
  blue:{blunt:.6,cut:1.4,stab:.8,pierce:.8,burn:1.4,cold:1.3},
  slime:{blunt:.5,cut:1.4,stab:.7,pierce:.7,burn:1.5,cold:1.4},
  dissolver:{blunt:.5,cut:.8,stab:.6,pierce:.6,burn:1.4,cold:1.7},
  bat:{pierce:1.5,cut:1.2,force:1.4},
  spider:{blunt:1.5,stab:1.1,pierce:.8,burn:1.5},
  skeleton:{blunt:1.7,cut:.8,stab:.45,pierce:.4,cold:.4,force:1.5,dark:.3},
  archer:{blunt:1.7,cut:.8,stab:.45,pierce:.4,cold:.4,force:1.5,dark:.3},
  king:{blunt:1.4,cut:.8,stab:.6,pierce:.5,cold:.5,force:1.4,dark:.2},
  ghoul:{cut:1.35,burn:1.5,stab:.8,pierce:.8,cold:.7,dark:.3},
  wraith:{cut:.45,stab:.35,blunt:.35,pierce:.35,burn:1.4,force:1.8,cold:.3,dark:.2},
  daemon:{burn:.5,cold:1.8,stab:1.2,blunt:.8,dark:.4},
  grub:{blunt:1.3,stab:1.2},
  worm:{stab:1.4,cut:1.1,pierce:1.1,blunt:.6},
  wyrm:{stab:1.4,cut:.6,blunt:.7,pierce:.9,cold:1.3},
  stalker:{force:1.6,burn:1.4,cut:1.1,cold:.8},
  golem:{cut:.35,stab:.35,pierce:.3,blunt:1.6,cold:1.9,burn:.5,force:1.3,blast:1.3},
  imp:{pierce:1.5,cold:1.8,burn:.5,force:1.3},
  devourer:{stab:1.3,blunt:.7,burn:.5,cold:1.5},
  saucer:{cut:.5,stab:.5,pierce:.8,blunt:1.3,shock:1.6,burn:.7}};
/* the same for peoples */
const FOLK={
  android:{cut:.6,stab:.65,pierce:.75,blunt:1.3,burn:.8,cold:.7,force:1.2},
  dwarf:{blunt:.85,burn:.7,cold:.7,stab:1.1},
  orc:{blunt:.8,cut:.95,pierce:1.15,shock:1.2},
  elf:{blunt:1.2,force:.7,burn:1.1,cold:.9},
  alien:{burn:1.3,blunt:1.15,cold:.7,force:.6,shock:.7},
  zombie:{cut:1.25,stab:.55,pierce:.55,burn:1.5,cold:.7,dark:.3}};
/* armor: how much of each type gets through on the head or body, half as much help on arms and legs. pace: how fast you walk in it */
const SUIT={
  'padded armor':{blunt:.3,cut:.75,stab:.85,pierce:.8,bite:.65,cold:.6,burn:1.25,blast:.6,force:.6,pace:1},
  'leather armor':{cut:.6,stab:.65,pierce:.75,blunt:.7,bite:.5,cold:.8,blast:.8,pace:1},
  chainmail:{cut:.2,stab:.6,pierce:.75,blunt:.95,bite:.3,blast:.8,shock:1.3,pace:.95},
  'scale armor':{cut:.5,stab:.35,pierce:.35,blunt:.8,bite:.4,burn:.8,blast:.6,pace:.92},
  armour:{cut:.28,stab:.45,pierce:.55,blunt:.7,bite:.25,blast:.5,shock:1.4,pace:.86},
  'padded cap':{blunt:.35,cut:.75,stab:.85,pierce:.85,bite:.65,force:.6},
  'chain hood':{cut:.25,stab:.6,pierce:.75,blunt:.9,bite:.35},
  helmet:{cut:.3,stab:.4,pierce:.45,blunt:.6,bite:.3,blast:.5}};
/* the type of every weapon, and its strong and weak side.
   thru: share of the armor it ignores (below 0 armor works better against it)   bleed, sever: times as much   */
const EDGE={
  fists:{dt:'blunt'},'wooden sword':{dt:'blunt',tip:'cheap, and breaks nothing'},
  sword:{dt:'cut',tip:'good at everything, best at nothing'},'metal sword':{dt:'cut'},'golden sword':{dt:'cut',thru:-.15,tip:'very quick, but soft gold slides off armor'},
  'flame sword':{dt:'cut',tip:'sets things on fire, useless against things that live in fire'},
  'war hammer':{dt:'blunt',thru:.45,tip:'crushes bones, rock and plate armor, but slow'},
  spear:{dt:'stab',tip:'long reach, but bones and stone turn it aside'},
  dagger:{dt:'stab',thru:.35,tip:'finds the gaps in armor, but you have to stand very close'},
  'battle axe':{dt:'cut',sever:1.3,tip:'takes off limbs, but slow'},halberd:{dt:'cut',tip:'long reach, but slow and needs both hands'},
  boomerang:{dt:'blunt',tip:'comes back to you, weak against padding'},'throwing knife':{dt:'pierce',tip:'quick, can often be picked up again, stopped by armor'},
  crossbow:{dt:'pierce',thru:.5,tip:'goes through armor, but slow to load'},blunderbuss:{dt:'pierce',tip:'six pellets, best up close, poor against armor'},
  bow:{dt:'pierce',tip:'never runs out, poor against bones'},gun:{dt:'pierce',thru:.35,tip:'goes through armor, loud, needs iron'},
  pickaxe:{dt:'stab',thru:.3},axe:{dt:'cut'},shovel:{dt:'blunt'},hoe:{dt:'blunt'},staff:{dt:'blunt'}};
/* the new ones. L: length as drawn, two: needs both hands */
const NEWARMS={
  club:{n:'Club',how:'swing',d:.21,t:.46,R:84,kb:6,crit:.04,L:42,dt:'blunt',cost:{wood:8},tip:'made by hand from wood, good against bones, does little to armor'},
  mace:{n:'Mace',how:'swing',d:.3,t:.52,R:88,kb:7.5,crit:.04,L:46,dt:'blunt',thru:.5,cost:{iron:6,wood:4},tip:'breaks bones and ignores half of any armor, but short and hardly bleeds anyone'},
  flail:{n:'Flail',how:'swing',d:.34,t:.62,R:100,kb:8,crit:.06,L:58,dt:'blunt',thru:.3,wild:[.4,1.9],cost:{iron:7,wood:4},tip:'long and wild: one blow is a tap, the next is terrible'},
  quarterstaff:{n:'Quarterstaff',how:'swing',d:.16,t:.32,R:110,kb:9,crit:.04,L:64,dt:'blunt',two:1,cost:{wood:10},tip:'quick, long and keeps everyone away, but does little harm'},
  rapier:{n:'Rapier',how:'stab',d:.2,t:.27,R:112,kb:2,crit:.22,L:54,dt:'stab',thru:.3,cost:{iron:5,gold:1,wood:2},tip:'very quick, often hits something vital, nearly useless against bones'},
  katana:{n:'Katana',how:'swing',d:.31,t:.35,R:98,kb:4,crit:.14,L:54,dt:'cut',thru:-.3,sever:1.6,cost:{iron:9,coal:6,wood:3},tip:'takes off limbs, but armor stops it well'},
  greatsword:{n:'Greatsword',how:'swing',d:.5,t:.8,R:124,kb:9,crit:.07,L:72,dt:'cut',sever:1.2,two:1,cost:{iron:12,wood:4},tip:'cuts down everyone in front of you, but slow'},
  scythe:{n:'Scythe',how:'swing',d:.32,t:.64,R:112,kb:3,crit:.06,L:64,dt:'cut',bleed:2.2,two:1,cost:{iron:5,wood:9},tip:'wounds bleed twice as badly, no use on things without blood'},
  'war pick':{n:'War pick',how:'swing',d:.27,t:.56,R:86,kb:4,crit:.08,L:46,dt:'stab',thru:.85,cost:{iron:7,wood:4},tip:'made to punch through plate, slow and short'},
  pike:{n:'Pike',how:'stab',d:.36,t:.72,R:190,kb:9,crit:.06,L:112,dt:'stab',two:1,near:92,cost:{iron:4,wood:12},tip:'nobody reaches further, but it is no use once they are close'},
  sling:{n:'Sling',how:'shoot',d:.2,t:.5,kb:5,dt:'blunt',shot:'stone',v:12,g:.07,cost:{wood:3},tip:'made by hand, never runs out, good against bones, weak against padding'},
  longbow:{n:'Longbow',how:'shoot',d:.46,t:1,kb:5,dt:'pierce',thru:.2,shot:'arrow',v:17,g:.035,two:1,cost:{wood:14},tip:'hits hard from far away, but slow to draw'},
  'throwing axe':{n:'Throwing axe',how:'throw',d:.3,t:.42,kb:5,dt:'cut',sever:1.2,shot:'axe',v:11.5,g:.13,make:4,cost:{iron:5,wood:3},tip:'can take off a limb from a distance, but does not fly far'},
  javelin:{n:'Javelin',how:'throw',d:.44,t:.72,kb:6,dt:'pierce',thru:.3,shot:'javelin',v:14.5,g:.08,make:3,cost:{iron:3,wood:6},tip:'a heavy throw that pins armor, but slow'}};
SHOT.stone={col:'#8d8a82',r:3.4};SHOT.axe={};SHOT.javelin={};
const BALL={stone:'blunt',axe:'cut',glob:'blunt',acid:'burn',hex:'dark',ember:'burn',magma:'burn',flame:'burn'};
let SOME=['armour','boots','medicine','bread','meat','cooked meat','chainmail','padded armor','leather armor','scale armor'],PLAIN={armour:'plate armor'},called=k=>PLAIN[k]||k;
for(const k in NEWARMS){const q=NEWARMS[k];WEP[k]=q;EDGE[k]={dt:q.dt,tip:q.tip};if(q.L)LONG[k]=q.L;if(q.two)TWOHANDS.push(k);THINGS[k]={r:q.how==='throw'?8:10,bounce:.1,dir:1};RECIPE[k]=q.cost;if(q.make)YIELD[k]=q.make;KEEP.push(k);TABS.Equipment.push(k);if(q.how==='shoot')AIMED.push(k)}
TIP.sling=[13,0];TIP.longbow=[11,0];BYHAND.push('club','sling');
for(const k in WEP){const e=EDGE[baseOf(k)]||{dt:'blunt'};for(const f in e)if(f!=='tip'||e.tip&&!(baseOf(k)==='metal sword'))WEP[k][f]=e[f];BLADE[k]=WEP[k].dt}
if(WEP['silver sword'])WEP['silver sword'].tip='hurts the undead, even ghosts';
for(const [k,cost,r] of[['padded armor',{wood:6,food:4},14],['leather armor',{food:9},14],['chainmail',{iron:8},14],['scale armor',{iron:8,copper:6},14]]){THINGS[k]={r,bounce:.1,slot:'body'};RECIPE[k]=cost;KEEP.push(k);TABS.Equipment.push(k)}
for(const [k,cost] of[['padded cap',{food:3}],['chain hood',{iron:4}]]){THINGS[k]={r:11,bounce:.2,slot:'head'};RECIPE[k]=cost;KEEP.push(k);TABS.Equipment.push(k)}
RECIPE.armour={iron:14};

/* ---- what kind of blow it is ---- */
let HITW=null,HITQ=null,SPELLT=null,HITM=1;
const isArm=t=>!!t&&!!WEP[t]&&['swing','stab'].includes(WEP[t].how)&&t!=='wooden sword';
/* what a villager does with the weapon in hand */
const armD=c=>{const f=fightW(c);if(f&&TOOLHIT[f]&&(!c.arms||f==='axe'))return TOOLHIT[f];if(f){const w=WEP[f];return cl(w.d*.4/w.t,.2,.32)}if(c.blade||!c.hold||!isArm(c.hold.type))return c.blade?.27:.2;const w=WEP[c.hold.type];return cl(w.d*.4/w.t,.2,.32)};
const strikeWith=by=>HITQ?HITQ.w&&WEP[HITQ.w]||null:HITW||by&&by!==hero&&fightW(by)&&WEP[fightW(by)]||by&&by!==hero&&by.hold&&isArm(by.hold.type)&&!by.blade&&WEP[by.hold.type]||null;
blowType=function(by,how){if(how==='blast')return'blast';if(how==='magic')return SPELLT||HITQ&&BALL[HITQ.k]||'burn';if(how==='burn')return'burn';if(how==='rock')return'blunt';if(how==='shot')return HITQ&&BALL[HITQ.k]||'pierce';
  if(!by)return how==='cut'?'cut':'blunt';if(by.foe)return CLAWS[by.kind]||'cut';if(HITW)return HITW.dt||'blunt';if(by.species==='zombie')return by.lunge>0?'bite':'cut';if(isPl(by))return(WEP[weaponOf(by)]||{}).dt||'blunt';if(by.blade)return'cut';if(fightW(by))return(WEP[fightW(by)]||{}).dt||'blunt';
  return by.hold&&isArm(by.hold.type)?WEP[by.hold.type].dt:by.shaft?'stab':'blunt'};
/* how much a person's armor lets through */
function throughSuit(c,k,type,by){const A=SUIT[k==='head'?c.gear.head:c.gear.body];if(!A)return 1;let m=A[type]??1;const w=strikeWith(by),t=w&&!SPELLT&&w.thru||0;if(m<1)m=cl(1-(1-m)*(1-t),.05,1);return isLimb(k)?1-(1-m)*.5:m}
const folkTakes=(c,type)=>(FOLK[c.species]||{})[type]??1;
const suitPace=c=>c.gear&&SUIT[c.gear.body]&&SUIT[c.gear.body].pace||1;
const biteHeld=c=>1-((SUIT[c.gear.body]||{}).bite??.45);
const weakTo=(f,type)=>(WEAK[f.kind]||{})[type]??1;
const armedSilver=by=>by&&by.p&&!by.foe&&by.hold&&/^silver/.test(by.hold.type);
/* a word over the target when the type matters */
function sayType(o,x,y,m,armor){if(m>.75&&m<1.25||(o.typeT||0)>time)return;o.typeT=time+1.1;fx.push({x,y:y-34,vx:0,vy:-.7,t:1,text:m>=1.25?'weak spot':armor?'armor holds':'resists',col:m>=1.25?'#a6f08c':'#c3ccd0',num:13})}
{const foe2=hurtFoe,struck2=struck,beast2=strikeBeast,num2=number,act2=heroAct,slay2=slay,hat2=drawHat;
  number=function(x,y,d){const n=fx.length;num2(x,y,d);if(HITM!==1&&fx.length>n&&!critNow){const f=fx[fx.length-1];if(HITM>=1.25)f.col='#a6f08c';else if(HITM<=.75)f.col='#c3ccd0'}};
  hurtFoe=function(f,by,d,ux,x,y,how){if(f.dead)return;const type=blowType(by,how);let m=weakTo(f,type);if(f.K.undead&&how==='hit'&&armedSilver(by))m=Math.max(1,m)*1.3;if(f.frozen>0&&type==='blunt')m*=1.5;HITM=m;if(isPl(by)&&d>.02)sayType(f,x,y,m);foe2(f,by,d*m,ux,x,y,how);HITM=1};
  /* the weapon's own habits */
  const habit=(c,o,W_)=>{let k=1;if(W_.wild)k*=W_.wild[0]+R()*(W_.wild[1]-W_.wild[0]);if(W_.near&&Math.abs(o.x-c.x)<W_.near-20){k*=.35;if(c===hero&&!(c.tooT>time)&&c.sayT<=0){c.tooT=time+8;say(c,'Too close for this!',1.6)}}return k===1?W_:{...W_,d:W_.d*k}};
  struck=function(c,o,W_,ux,uy){const w=habit(c,o,W_);HITW=w;try{struck2(c,o,w,ux,uy)}finally{HITW=null}/* a heavy blunt blow stuns monsters for a moment */if(o.foe&&!o.dead&&w.dt==='blunt'&&w.kb>=5&&o.K.m<4)reel(o,.42)};
  strikeBeast=function(c,o,W_,u){const w=habit(c,o,W_);HITW=w;try{beast2(c,o,w,u)}finally{HITW=null}};
  heroAct=function(c){const d0=new Set(darts),t=weaponOf(c);act2(c);for(const q of darts)if(!d0.has(q)&&q.by===c)q.w=t};
  slay=function(f,by){const n=!f.dead;slay2(f,by);if(!n)return;for(const [t,p] of SPOILS[f.kind]||[])if(R()<p&&objs.length<FULL)addThing(t,f.x+rnd(-20,20),f.y-30)};
  drawHat=function(t){if(t==='padded cap'){g.fillStyle='#b79a6a';g.beginPath();g.arc(0,1,15,Math.PI,0);g.lineTo(15,7);g.lineTo(-15,7);g.closePath();g.fill();g.strokeStyle='#8d7348';g.lineWidth=1.4;g.beginPath();for(const x of[-8,0,8]){g.moveTo(x,6);g.quadraticCurveTo(x*.9,-6,x*.35,-13)}g.stroke()}
    else if(t==='chain hood'){g.fillStyle='#77848b';g.beginPath();g.moveTo(-14,18);g.quadraticCurveTo(-19,-15,0,-15);g.quadraticCurveTo(15,-14,13,0);g.quadraticCurveTo(3,-6,-1,3);g.lineTo(-3,20);g.closePath();g.fill();links_(-13,-11,10,17,3.4,(x,y)=>x<-3||y<-5)}else hat2(t)}}
const SPOILS={skeleton:[['war pick',.1]],archer:[['longbow',.12]],ghoul:[['leather armor',.05]],king:[['scythe',.7]],daemon:[['greatsword',.3]],worm:[['scale armor',.12]],wyrm:[['scale armor',.8]],spider:[['padded cap',.04]],imp:[['javelin',.1]]};
/* one shot from the newer bows and throws */
function shootFresh(c,t,W_,a,n){const thrown=W_.how==='throw';if(thrown)spend(c);const q={k:W_.shot,by:c,x:n.x+a.ux*24,y:n.y+10+a.uy*24,vx:a.ux*W_.v,vy:a.uy*W_.v-.4,g:W_.g,d:W_.d*(thrown?might(c):hungry(c)?.65:1)*(t==='longbow'&&c.species==='elf'?1.15:1),t:2.6};if(thrown)q.drop=t;darts.push(q);if(thrown){handOn(c);hudSig=''}}
function drawFlying(q){g.save();g.translate(q.x,q.y);if(q.k==='axe'){g.rotate(q.t*24*(q.vx<0?1:-1));g.scale(1.2,1.2);g.translate(0,8);ITEMART['throwing axe']()}else{g.rotate(Math.atan2(q.vy,q.vx)+Math.PI/2);g.scale(1.2,1.2);ITEMART.javelin()}g.restore()}
/* what the village makes, by people: each has its own taste in arms and armor */
const TASTE={human:['chainmail','armour','leather armor'],dwarf:['armour','scale armor','chainmail'],elf:['leather armor','chainmail'],orc:['padded armor','leather armor','scale armor'],android:['armour'],alien:['padded armor','scale armor']},
  TASTEW={human:['sword','mace','spear'],dwarf:['war hammer','mace','war pick'],elf:['rapier','katana','spear'],orc:['club','battle axe','flail'],android:['sword'],alien:['quarterstaff']};
const villageArmor=c=>pick(TASTE[c.species]||['armour']),villageArm=c=>R()<.5?'sword':pick(TASTEW[c.species]||['sword']);
/* ---- in words ---- */
const andList=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
const byType=(T_,ok)=>Object.keys(T_).filter(k=>DAMAGE[k]&&ok(T_[k])).map(k=>DAMAGE[k]);
function suitText(t){const A=SUIT[t];if(!A)return'';const best=byType(A,v=>v<=.4),some=byType(A,v=>v>.4&&v<=.65).slice(0,3),bad=byType(A,v=>v>.85);return': '+(best.length?'stops '+andList(best):'')+(some.length?(best.length?', some ':'some help against ')+andList(some):'')+(bad.length?', poor against '+andList(bad):'')+(A.pace<.9?', heavy':A.pace<1?', a little heavy':'')}
for(const k in WEAK){const w=byType(WEAK[k],v=>v>=1.3),r=byType(WEAK[k],v=>v<=.6);FOES[k].why+=(w.length?' Weak to '+andList(w)+'.':'')+(r.length?' Shrugs off '+andList(r)+'.':'')}
for(const k in FOLK){if(!RACE[k])continue;const w=byType(FOLK[k],v=>v>=1.15),r=byType(FOLK[k],v=>v<=.85);RACE[k].good+='. '+(r.length?'Resists '+andList(r):'')+(r.length&&w.length?'; ':'')+(w.length?(r.length?'weak to ':'Weak to ')+andList(w):'')}
/* ---- how they look ---- */
function links_(x0,y0,x1,y1,s,ok){g.strokeStyle='rgba(222,232,236,.75)';g.lineWidth=.9;for(let y=y0,r=0;y<=y1;y+=s,r++)for(let x=x0+(r%2)*s/2;x<=x1;x+=s)if(!ok||ok(x,y)){g.beginPath();g.arc(x,y,s*.36,0,3.6);g.stroke()}}
const rect_=(c,x,y,w,h,r=2)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},poly_=(c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()},curve_=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)g.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);g.stroke()},dot_=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
Object.assign(ITEMART,{
  club(){poly_('#7a5230',-2.5,10,2.5,10,6,-34,4,-42,-4,-42,-6,-34);poly_('#a87a48',-1,8,.5,8,1,-38,-2.5,-38);for(const [x,y] of[[3,-33],[-3,-27],[2,-22]])dot_('#5d3a22',x,y,1.5)},
  mace(){rect_('#6d4a2c',-2.2,-34,4.4,46,2);for(let i=-2;i<=2;i++)rect_(i%2?'#8b98a0':'#6b7880',i*4-2,-48,4,17,2);rect_('#c2cdd2',-8,-43,16,2.5,1);rect_('#4e5a61',-4,-33,8,3,1);poly_('#aab6bc',-2.5,-48,2.5,-48,0,-54)},
  flail(){rect_('#6d4a2c',-2.2,-26,4.4,38,2);rect_('#59646a',-3,-28,6,4,1);g.strokeStyle='#9aa6ac';g.lineWidth=1.6;for(let i=0;i<4;i++){g.beginPath();g.ellipse(i%2?1:-1,-31-i*4.4,1.9,2.6,0,0,7);g.stroke()}for(let i=0;i<8;i++){const a=i*Math.PI/4;poly_('#aab6bc',Math.cos(a-.35)*7,-53+Math.sin(a-.35)*7,Math.cos(a+.35)*7,-53+Math.sin(a+.35)*7,Math.cos(a)*12,-53+Math.sin(a)*12)}dot_('#6b7880',0,-53,7.5);dot_('#aab6bc',-2,-55,2.4)},
  quarterstaff(){rect_('#8a6238',-2.2,-64,4.4,92,2);rect_('#b98a55',-.8,-62,1.4,88,1);for(const y of[-64,23])rect_('#6b7880',-2.8,y,5.6,5,1);for(const y of[-14,2])rect_('#5d3a22',-2.8,y,5.6,8,1)},
  rapier(){poly_('#e8eef0',-1.5,-8,1.5,-8,.4,-54,-.4,-54);curve_('#d9a93a',2.2,-7,-8,0,-14,7,-8,9,0,2,4);rect_('#d9a93a',-8,-9,16,2.6,1);rect_('#3b2a1c',-1.8,-6,3.6,12,2);dot_('#d9a93a',0,8,2.6)},
  katana(){g.fillStyle='#dfe7ea';g.beginPath();g.moveTo(-2.6,-7);g.quadraticCurveTo(-4,-32,3,-55);g.lineTo(4.6,-50);g.quadraticCurveTo(1,-30,2.4,-7);g.closePath();g.fill();curve_('#9fb0b8',1.2,-1.8,-9,-2.6,-32,3.4,-51);g.fillStyle='#2b2b30';g.beginPath();g.ellipse(0,-6,6.5,2.4,0,0,7);g.fill();rect_('#7c2430',-2.2,-4,4.4,16,2);for(const y of[-1,4,9])poly_('#e8dcc0',-1.6,y,0,y-1.7,1.6,y,0,y+1.7)},
  greatsword(){poly_('#cfd9dd',-4.5,-10,4.5,-10,4,-66,0,-73,-4,-66);rect_('#8f9ca3',-.9,-62,1.8,50,1);rect_('#59646a',-12,-12,24,4.5,2);poly_('#59646a',-6,-12,6,-12,4,-18,-4,-18);rect_('#4d2d1c',-2.4,-8,4.8,20,2);dot_('#8f9ca3',0,14,3.6)},
  scythe(){curve_('#7a5230',4.6,-2,28,4,-10,0,-56);rect_('#5d3a22',-2,-6,9,3.5,1.5);g.fillStyle='#b9c5cb';g.beginPath();g.moveTo(-2,-60);g.quadraticCurveTo(24,-68,38,-40);g.quadraticCurveTo(22,-56,-1,-51);g.closePath();g.fill();curve_('#f1f6f8',1.5,1,-52,22,-56,37,-41)},
  'war pick'(){rect_('#6d4a2c',-2.3,-42,4.6,54,2);g.fillStyle='#8b98a0';g.beginPath();g.moveTo(-2,-46);g.quadraticCurveTo(12,-46,20,-34);g.quadraticCurveTo(10,-39,-2,-38);g.closePath();g.fill();rect_('#6b7880',-13,-47,12,10,2);rect_('#c2cdd2',-13,-47,3,10,1);poly_('#aab6bc',-2.5,-46,2.5,-46,0,-54)},
  pike(){rect_('#8a6238',-1.9,-96,3.8,128,2);rect_('#6b7880',-2.6,-98,5.2,9,1);poly_('#dbe3e6',0,-113,4.4,-100,1.8,-96,-1.8,-96,-4.4,-100);rect_('#c8553d',-2.8,-90,5.6,4,1);rect_('#59646a',-2.4,28,4.8,5,1)},
  sling(){curve_('#8a6238',1.8,-12,2,0,8,12,-2);curve_('#8a6238',1.8,-12,-2,0,-6,12,-2);rect_('#5d3a22',8,-6,9,8,4);dot_('#a8a59c',12.5,-3,3.4);rect_('#6d4a2c',-15,-3,6,6,2)},
  longbow(){g.strokeStyle='#5d3a22';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(-8,-34);g.quadraticCurveTo(22,0,-8,34);g.stroke();g.strokeStyle='#b98a55';g.lineWidth=1.3;g.beginPath();g.moveTo(-6,-30);g.quadraticCurveTo(20,0,-6,30);g.stroke();rect_('#c8553d',4,-5,5,10,2);g.strokeStyle='#e9e4d0';g.lineWidth=1.2;g.beginPath();g.moveTo(-8,-34);g.lineTo(-8,34);g.stroke()},
  'throwing axe'(){rect_('#7a5230',-1.8,-18,3.6,28,2);g.fillStyle='#8f9ca3';g.beginPath();g.moveTo(-2,-19);g.lineTo(8,-22);g.quadraticCurveTo(13,-14,8,-6);g.lineTo(-2,-11);g.closePath();g.fill();curve_('#e4ebee',1.6,8,-22,13,-14,8,-6)},
  javelin(){rect_('#8a6238',-1.5,-22,3,46,1.5);poly_('#cfd8dc',0,-34,3.8,-24,1.5,-20,-1.5,-20,-3.8,-24);rect_('#c8553d',-2,-19,4,3,1);poly_('#e9e4d0',-1.5,24,-4,27,-4,18,-1.5,15);poly_('#e9e4d0',1.5,24,4,27,4,18,1.5,15)},
  'padded armor'(){suitArt('padded armor')},'leather armor'(){suitArt('leather armor')},chainmail(){suitArt('chainmail')},'scale armor'(){suitArt('scale armor')},
  'padded cap'(){g.translate(0,8);drawHat('padded cap')},'chain hood'(){drawHat('chain hood')}});
/* each kind of body armor: base colour, trim colour */
const SUITCOL={'padded armor':['#b79a6a','#8d7348'],'leather armor':['#7d5232','#5a3820'],chainmail:['#77848b','#dee8ec'],'scale armor':['#5f7f74','#a9cdbd'],armour:['#8b9aa3','#b9c5cb']};
function suitArt(t){const [a,b]=SUITCOL[t];rect_(a,-14,-14,28,28,7);poly_('rgba(20,24,28,.55)',-5,-15,5,-15,0,-8);g.save();g.beginPath();g.roundRect(-14,-14,28,28,7);g.clip();if(t==='chainmail')links_(-13,-7,14,14,4.4);else{g.strokeStyle=b;g.lineWidth=1.5;g.beginPath();if(t==='padded armor')for(let i=-28;i<=28;i+=7){g.moveTo(i,-14);g.lineTo(i+28,14);g.moveTo(i,14);g.lineTo(i+28,-14)}else if(t==='scale armor')for(let y=-6,r=0;y<14;y+=5,r++)for(let x=-14+(r%2)*3.5;x<16;x+=7){g.moveTo(x+3.5,y);g.arc(x,y,3.5,0,Math.PI)}else{g.moveTo(0,-8);g.lineTo(0,14)}g.stroke();if(t==='leather armor'){rect_(b,-14,4,28,4,0);rect_('#d9a93a',-3,3,6,6,1);for(const y of[-6,-2])rect_('#d8c49a',-3,y,6,1.4,.5)}}g.restore()}
/* the same on a person's chest: called while the body is being put together */
function suitOn(L,K,tw,hw){const t=K.arm,[a,b]=SUITCOL[t]||SUITCOL.armour,len=K.len*.78;chrF(L,chrTorso(K,1,len,tw+2,hw+2),a);if(!SUITCOL[t]||t==='armour'){chrF(L,chrP(p=>p.roundRect(-1,7,tw*.6,K.len*.42,3)),b,0,1);return}
  const w=y=>tw-1;if(t==='leather armor'){chrS(L,chrLine([0,5,0,len-3]),b,1.6,1);chrF(L,chrP(p=>p.rect(-tw-1,len*.72,tw*2+2,4)),b,0,1);return}
  chrS(L,chrP(p=>{if(t==='padded armor')for(let y=6;y<len-2;y+=7){p.moveTo(-w(y),y);p.lineTo(0,y+4);p.lineTo(w(y),y)}else{const s=t==='chainmail'?4:6;for(let y=6,r=0;y<len-1;y+=s*.8,r++)for(let x=-w(y)+(r%2)*s/2;x<w(y);x+=s){p.moveTo(x+s*.4,y);p.arc(x,y,s*.4,0,Math.PI)}}}),b,t==='chainmail'?.8:1.2,1)}
const iconZ=t=>t==='pike'?.78:(LONG[t]||0)>60?1.02*80/Math.max(80,LONG[t]):1.45,iconY=t=>t==='pike'?40:t==='greatsword'||t==='scythe'||t==='quarterstaff'?22:(LONG[t]||0)>60?26:t==='dagger'?10:19;
WEP['golden sword'].d=.26;
