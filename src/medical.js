/* ================= medicine =================
   Real materials: cloth from grass or wool, thread from wool, alcohol from apples, herbs. Every item treats something the body can suffer.
   Bandages and poultices are free to make; the rest is learned step by step. */
const MED={clean:200,cleanHeal:4,splintHeal:4,splintTo:.5,numb:150,numbTo:.85,early:25,draw:.3,drawMin:.6,give:.45,stitch:.2,tend:1000,tendTime:2.6,pick:1500,mats:10},
  MEDMAT=['cloth','thread','alcohol','herbs','grass','spices','wool','apple','leather'],BODYCRIP=(o,re)=>PARTK.filter(k=>re.test(k)&&!gone(o,k)&&cond(o,k)<FLESH.hurt),LIMBS_=/^(arm|leg|hand|foot)/;
{const med=(k,cost,tip,n)=>{newThing(k,{r:9,bounce:.1},cost,'Items',tip);if(n)YIELD[k]=n};
med('cloth',{grass:3},'for bandages and other medical things, woven from grass or wool');
med('wool cloth',{wool:1},'two pieces of cloth from wool',2);
med('thread',{wool:1},'for stitches',3);
med('alcohol',{apple:2,sand:2},'from fermented apples. For cleaning wounds and making medicine',2);
med('antiseptic',{alcohol:1,herbs:1},'click to clean a wound: hurt parts heal four times as fast for a while. Washes out a fresh zombie bite',2);
med('splint',{wood:4,cloth:1},'click to set a broken arm or leg: it can be used again at once and heals much faster');
med('antidote',{herbs:2,spices:1},'click to stop poison');
med('fever tonic',{herbs:3,alcohol:1},'click to cure the sickness from a bite, and poison');
med('painkiller',{herbs:2,spices:1,alcohol:1},'click to walk and fight with crippled limbs almost as if they were whole, for two and a half minutes',2);
med('suture kit',{thread:2,alcohol:1,iron:1},'click to stitch wounds: stops the worst bleeding and mends the head and body');
med('transfusion kit',{'glass jar':1,iron:1,cloth:1},'click to fill it with your own blood, or point at someone who agrees');
med('blood bottle',null,'click to give the blood to yourself or to someone near')}
RECIPE.bandage={cloth:1};YIELD.bandage=2;RECIPE.poultice={herbs:3,cloth:1};RECIPE.medicine={bandage:2,splint:1,antiseptic:1,leather:1};PLAIN.medicine='medkit';RECIPE.mask={iron:2,cloth:2,coal:3};
RECIPE['wooden foot']={wood:6,leather:1};RECIPE['peg leg']={wood:10,leather:1};RECIPE.hook={iron:3,leather:1};
BYHAND.push('cloth','wool cloth');SOME.push('cloth','thread','alcohol','antiseptic','fever tonic');SOME.splice(SOME.indexOf('medicine'),1);
Object.assign(TOMETIP,{bandage:': click to stop bleeding, also on someone else'});
/* the steps: one row of their own */
BRANCH.splice(BRANCH.indexOf('Body'),0,'Medicine');
Object.assign(STEPS,{firstaid:{n:'First aid',b:'Medicine',at:0,t:25,tech:'medicine',cost:{wood:10,herbs:3,cloth:2},opens:['splint','antidote']},
  clean:{n:'Clean wounds',b:'Medicine',at:1,t:45,req:['firstaid'],tech:'medicine',cost:{sand:10,coal:6,herbs:4},opens:['alcohol','antiseptic']},
  surgery:{n:'Surgery',b:'Medicine',at:3,t:85,req:['medicine','iron'],cost:{iron:14,cloth:6,alcohol:2},opens:['thread','suture kit']},
  blood:{n:'Blood transfusion',b:'Medicine',at:4,t:110,req:['surgery'],cost:{sand:16,silver:6,alcohol:3},opens:['transfusion kit']}});
Object.assign(STEPS.medicine,{b:'Medicine',at:2,req:['clean'],cost:{copper:6,herbs:6,alcohol:2},opens:['medicine','fever tonic','painkiller','mask']});
STEPS.limbs.at=3;
for(const k of['firstaid','clean','medicine','surgery','blood'])for(const i of STEPS[k].opens)LOCKOF[i]=k;

/* ---- what each thing does. can: why not, or nothing; does: the treatment ---- */
const POISONED=o=>o.venom>0,FRESHBITE=o=>o.sick>0&&time-(o.bittenT??-99)<MED.early;
const AID={
  bandage:{can:o=>o.bleed>0||BODYCRIP(o,/./).some(k=>cond(o,k)<FLESH.crippled)?'':'not bleeding',does(o){o.bleed=0;o.bandaged=time;if(o.limb)for(const k in o.limb)if(o.limb[k]<FLESH.crippled)o.limb[k]=Math.min(FLESH.crippled+.02,o.limb[k]+.12)},say:'That should hold.'},
  poultice:{can:o=>o.bleed>0||o.hp<=.97||wounded(o)?'':'not hurt',does(o){o.bleed=0;o.bandaged=time;o.hp=cl(o.hp+FARM.heal);if(o.limb)for(const k in o.limb)if(!gone(o,k))o.limb[k]=Math.min(1,o.limb[k]+.2)},say:'That stings. Then it helps.'},
  splint:{can:o=>BODYCRIP(o,LIMBS_).some(k=>!(o.splints&&o.splints[k]))?'':'not in need of a splint',does(o){const k=BODYCRIP(o,LIMBS_).filter(k=>!(o.splints&&o.splints[k])).sort((a,b)=>cond(o,a)-cond(o,b))[0];if(!k)return;o.splints={...o.splints,[k]:1};o.limb={...o.limb,[k]:Math.max(MED.splintTo,cond(o,k))}},say:'It is set. I can use it again.'},
  antiseptic:{can:o=>FRESHBITE(o)||!(o.cleanT>time)&&wounded(o)?'':'not in need of cleaning',does(o){if(FRESHBITE(o)){o.sick=0;o.bitten=null}o.cleanT=Math.round(time+MED.clean)},say:'Ah! That burns. It is clean now.'},
  antidote:{can:o=>POISONED(o)?'':'not poisoned',does(o){o.venom=0},say:'My head clears.'},
  'fever tonic':{can:o=>o.sick>0||POISONED(o)?'':'not sick',does(o){o.sick=0;o.venom=0;o.bitten=null},say:'The fever is breaking.'},
  painkiller:{can:o=>o.painT>time?'already numb':BODYCRIP(o,/./).length?'':'not in pain',does(o){o.painT=Math.round(time+MED.numb)},say:'I can hardly feel it now.'},
  'suture kit':{can:o=>o.bleed>0||['head','torso'].some(k=>cond(o,k)<.9)?'':'not in need of stitches',does(o){o.bleed=0;o.bandaged=time;o.hp=cl(o.hp+MED.stitch);if(o.limb){const L={...o.limb};for(const k of['head','torso'])if(L[k]!=null)L[k]=Math.min(1,L[k]+.5);for(const k in L)if(LIMBS_.test(k)&&!gone(o,k))L[k]=Math.min(1,L[k]+.15);o.limb=L}},say:'Stitched. That will hold.'},
  'blood bottle':{can:o=>o.hp<.95?'':'not short of blood',does(o){o.hp=cl(o.hp+MED.give);o.hpL=o.hp},say:'I feel warm again.'},
  medicine:{can:o=>o.hp<.98||o.sick>0||POISONED(o)||wounded(o)?'':'not hurt',does(o){o.hp=1;o.sick=0;o.venom=0;treat(o);o.hpL=1;o.cleanT=Math.round(time+MED.clean)},say:'Much better.'}};
const aidFor=(k,o)=>!o||o.dead||!alive(o)||o.foe?'beyond help':o.species==='android'?'a machine':AID[k].can(o);
/* the treatment itself, on the PC that runs the body */
function aidDo(k,o,by){if(!AID[k]||!o||o.dead||aidFor(k,o))return false;AID[k].does(o);o.hpL=o.hp;if(o===hero)hudSig='';if(o.sayT<=0||o===hero)say(o,by&&by!==o?'Thank you, '+by.name+'.':AID[k].say);if(by&&by!==o){bond(o,by,.3);bond(by,o,.1);remember(o,by.name+' treated me with '+an_thing(k))}return true}
/* someone treats somebody: their own body here, any other wherever it lives */
function aidGive(k,o,by){if(o===hero&&!onGuest()||o===by&&by===hero)return aidDo(k,o,by);if(onGuest())return NET.aid(k,o);if(o.net>0&&NET.aidTell)return NET.aidTell(k,o,by);return aidDo(k,o,by)}
{const u0=useItem;useItem=function(c,s){const t=s&&s.o&&s.o.type,no=q=>{if(c.sayT<=0)say(c,q);c.hcd=.35};if(!t)return u0(c,s);
  if(t==='alcohol'||t==='cloth'||t==='thread')return no(t==='alcohol'?'Better in medicine than in me.':'I could make something from this.');
  const w=marked(c),o=w&&Math.abs(w.x-c.x)<95&&Math.abs(w.fl-c.fl)<70?w:c;
  if(t==='transfusion kit'){if(o.species==='android')return no('There is no blood in there.');if(o!==c&&(o.net>0||(o.bond[c.id]||0)<.1||young(o)))return no(o.name+' does not want to give blood.');if(o.hp<MED.drawMin)return no(o===c?'I have no blood to spare.':o.name+' has no blood to spare.');spend(c);if(o===c){c.hp-=MED.draw;c.hpL=c.hp}else if(onGuest())NET.aid('draw',o);else drawBlood(o,c);give_(c,'blood bottle',c.x+c.face*30,c.fl-30);say(c,o===c?'A little dizzy. It is for a good cause.':'Thank you. This may save a life.');c.hcd=1;hudSig='';return}
  if(!AID[t])return u0(c,s);
  const why=aidFor(t,o);if(why)return no(why==='a machine'?'That does nothing for a machine.':why==='already numb'?'One is enough for now.':o===c?'I am '+why+'.':o.name+' is '+why+'.');
  spend(c);aidGive(t,o,c);c.hcd=.8;c.reach={x:o.p.hip.x,y:o.p.hip.y-10};if(o!==c)say(c,'Hold still.',1.5);hudSig=''}}
function drawBlood(o,by){if(!o||o.dead||o.hp<MED.drawMin)return;o.hp-=MED.draw;o.hpL=o.hp;say(o,'Take it, if it helps.');remember(o,'Gave blood for '+by.name);bond(by,o,.2)}

/* ---- the body heals by it ---- */
const healWith=(c,k)=>(c.cleanT>time?MED.cleanHeal:1)*(c.splints&&c.splints[k]?MED.splintHeal:1),numbed=(c,v,whole)=>c&&c.painT>time&&v<whole*MED.numbTo&&v>0?whole*MED.numbTo:v;
{const b0=bodyStep;bodyStep=function(c){b0(c);if(c.splints&&!((gridT+c.id)%30)){const L={};let n=0;for(const k in c.splints)if(!gone(c,k)&&cond(c,k)<.98){L[k]=1;n++}if(!n)c.splints=null;else if(n<Object.keys(c.splints).length)c.splints=L}}}
/* boards and cloth around a set limb */
function splintArt(c,k,x,y,ex,ey,w,lod){if(!c.splints||!c.splints[k]||lod<1)return;const a=Math.atan2(ey-y,ex-x),l=Math.max(8,Math.hypot(ex-x,ey-y));g.save();g.translate((x+ex)/2,(y+ey)/2);g.rotate(a);const L=l*.95;for(const s of[-1,1])rect_('#b98a4c',-L/2,s*w*.62-1.6,L,3.2,1);for(const u of[-.3,.3]){rect_('#efe7d2',u*L-2.4,-w*.75,4.8,w*1.5,1.4)}g.restore()}
{const f0=chrFront;chrFront=function(c,K,p){f0(c,K,p);if(c.splints)for(const [k,a,b,w] of[['armA','elA','haA','aw'],['armB','elB','haB','aw'],['legA','knA','ftA','lw'],['legB','knB','ftB','lw'],['handA','elA','haA','aw'],['handB','elB','haB','aw'],['footA','knA','ftA','lw'],['footB','knB','ftB','lw']])if(p[a]&&p[b])splintArt(c,k,p[a].x,p[a].y,p[b].x,p[b].y,(K[w]||7),2)}}

/* ---- healers: they gather herbs and grass, make what the village lacks and treat whoever is hurt, players too ---- */
const goodOf=(t,k)=>(t.goods||[]).find(q=>q.o===k&&q.n>0),
  aidWanted=o=>o.species==='android'||o.dead||!alive(o)||o.limp>0&&o.hp<=0?[]:[...(FRESHBITE(o)?['antiseptic']:[]),...(o.sick>0?['fever tonic','medicine']:[]),...(POISONED(o)?['antidote','fever tonic']:[]),...(BODYCRIP(o,LIMBS_).some(k=>cond(o,k)<FLESH.crippled)?['splint','medicine']:[]),...(o.bleed>.004||cond(o,'torso')<.5||cond(o,'head')<.5?['suture kit','bandage']:[]),...(o.hp<.5?['medicine','poultice']:[]),...(o.hp<.8||wounded(o)?['poultice','antiseptic']:[])].filter(k=>!aidFor(k,o)),
  aidPick=(t,o)=>aidWanted(o).find(k=>goodOf(t,k));
function healersNeed(t){const n=k=>(t.goods||[]).filter(q=>q.o===k).reduce((n,q)=>n+q.n,0);const h=n('herbs'),g_=n('grass');return g_<MED.mats&&g_<=h*1.5?'grass':h<MED.mats?'herbs':g_<MED.mats?'grass':n('spices')<3?'spices':null}
{const c0=civicThink,v0=civic;civicThink=function(c,add,mine_,job){c0(c,add,mine_,job);const t=townOf(c);if(!t||!hired(c)||c.trade.k!=='healer'||c.trek||c.shaft)return;
  const w=near(c,chars.filter(o=>!o.dead&&alive(o)&&Math.abs(o.x-t.x)<MED.tend+400&&Math.abs(o.fl-c.fl)<200&&(isPl(o)?(o.bond&&c.bond[o.id]||0)>-.2:o.town===t.id)&&!enemy(c,o)&&aidPick(t,o)&&!chars.some(q=>q!==c&&q.act&&q.act.type==='tend'&&q.act.who===o)),MED.tend);
  if(w)add(6,'tend',null,{who:w});if(night()>.45||time<(c.pickT||0))return;const k=healersNeed(t);if(!k)return;let b=null,bd=MED.pick;for(const q of flora)if(q.k===k&&!(q.t>time)){const d=Math.abs(q.x-c.x);if(d<bd&&Math.abs(q.x-t.x)<MED.pick){bd=d;b=q}}if(b)add(1.5,'forage',null,{q:b,k})};
 civic=function(c,a,o,dt){const t=townOf(c);
  if(a.type==='tend'){const w=a.who;a.age=(a.age||0)+dt;a.t=0;const k=t&&w&&chars.includes(w)?aidPick(t,w):null;if(!k||a.age>30)return done(c,.4);if(Math.abs(w.x-c.x)>34&&w!==c){if(!go(c,w.x,30,1.6)&&c.stuck>1)return done(c,1);return}
    c.walk=0;c.pose=w.pose==='lie'?'sit':'stand';c.face=Math.sign(w.x-c.x)||c.face;c.reach={x:w.p.hip.x,y:w.p.hip.y-14+Math.sin(time*9)*4};a.s=(a.s||0)+dt;if(!isPl(w))w.wait=Math.max(w.wait||0,.4);if(a.s>MED.tendTime){const q=goodOf(t,k);dropGood(t,q.o,q.f);aidGive(k,w,c);say(c,pick(['Hold still. There.','You will live.','That should help.']),2.4);remember(c,'Treated '+w.name);learnTrade(c,1);done(c,.5)}return}
  if(a.type==='forage'){const q=a.q,i=flora.indexOf(q);a.age=(a.age||0)+dt;a.t=0;if(!t||i<0||q.t>time||a.age>25){c.pickT=Math.round(time+6);return done(c,.3)}if(!go(c,q.x,16))return;c.walk=0;c.pose='sit';c.reach={x:q.x,y:c.fl-6};a.s=(a.s||0)+dt;if(a.s>1.4){plantGone(i,rnd(...FARM.regrow));for(let n=0;n<(q.k==='grass'?3:2);n++)addGood(t,q.k,0,c.name);c.pickT=Math.round(time+rnd(3,9));if(R()<.15)say(c,pick(['These will do nicely.','Good for a fever.','Nature provides.']));done(c,.2)}return}
  return v0(c,a,o,dt)}}
LABEL.tend='Treating a patient';LABEL.forage='Gathering plants for medicine';
GUILD.healer.makes=[['bandage'],['poultice'],['cloth'],['splint'],['alcohol',{food:5,sand:1}],['antiseptic'],['antidote'],['fever tonic'],['medicine',{bandage:2,splint:1,antiseptic:1},'medicine']];
GUILD.tailor.makes.push(['cloth']);
for(const q of[['medicine|medicine',{silver:4}],['fever tonic',{silver:2}],['antidote',{silver:1}],['alcohol',{copper:4}],['suture kit',{silver:3}]])WARES.push(q);WANTS.push(['cloth',4,{copper:3}],['bandage',3,{silver:1}]);
/* ---- pictures ---- */
{const bottle=(col,lab,cork='#8a5c33')=>()=>{rect_('rgba(200,226,232,.75)',-6,-7,12,17,3);rect_(col,-5,-2,10,11,2);rect_('rgba(200,226,232,.75)',-3,-12,6,6,1);rect_(cork,-3.4,-14,6.8,3.4,1);if(lab)rect_(lab,-5,0,10,5,.5)},cross=(x,y,s,q)=>{rect_(q,x-s*.33,y-s,s*.66,s*2,.4);rect_(q,x-s,y-s*.33,s*2,s*.66,.4)};
Object.assign(ITEMART,{cloth(){rect_('#cfc3a2',-10,-7,20,14,2);rect_('#e6dcc0',-10,-7,20,4.4,2);g.strokeStyle='#b5a883';g.lineWidth=1;for(const y of[-1,3]){g.beginPath();g.moveTo(-9,y);g.lineTo(9,y);g.stroke()}},
  thread(){rect_('#8a5c33',-8,-9,16,4,1);rect_('#8a5c33',-8,5,16,4,1);rect_('#e8e2d2',-6,-5,12,10,1);g.strokeStyle='#b9b09a';g.lineWidth=1;for(const y of[-3,0,3]){g.beginPath();g.moveTo(-6,y);g.lineTo(6,y+1);g.stroke()}},
  alcohol:bottle('#e2c98a'),
  antiseptic(){bottle('#a8582c','#f3ead6')();cross(0,2.5,2,'#c8453d')},
  antidote(){bottle('#5fae6a','#f3ead6')();leaf_(0,2.4,3,.4,'#3f7f49')},
  'fever tonic':bottle('#c45a7c','#f3ead6'),
  painkiller(){rect_('#e8e2d2',-7,-6,14,14,3);rect_('#5f86b5',-7,-9,14,5,2);for(const [x,y] of[[-3,1],[2,3],[1,-1]])spot_(x,y,1.8,'#c8453d')},
  splint(){rect_('#b98a4c',-6,-14,4,28,1);rect_('#a5783d',2,-14,4,28,1);for(const y of[-8,5])rect_('#efe7d2',-8,y,16,4.4,1.4)},
  'suture kit'(){rect_('#7a4a34',-11,-8,22,16,3);rect_('#efe7d2',-8.5,-5.5,17,11,1.5);g.strokeStyle='#8d989e';g.lineWidth=1.8;g.beginPath();g.arc(-1,-2,5,.3,2.7);g.stroke();g.strokeStyle='#c8453d';g.lineWidth=1;g.beginPath();g.moveTo(4,0);g.quadraticCurveTo(8,4,1,4);g.stroke()},
  'transfusion kit'(){rect_('rgba(200,226,232,.85)',-6,-11,12,16,3);g.strokeStyle='#c98a8a';g.lineWidth=1.8;g.beginPath();g.moveTo(0,5);g.quadraticCurveTo(0,12,8,10);g.stroke();rect_('#8d989e',8,9,5,1.6,.4)},
  'blood bottle'(){rect_('rgba(200,226,232,.85)',-6,-11,12,18,3);rect_('#b3271f',-5,-6,10,12,2);rect_('#8d989e',-3,-14,6,4,1);cross(0,0,2.4,'#fff')}});ITEMART['wool cloth']=ITEMART.cloth}
