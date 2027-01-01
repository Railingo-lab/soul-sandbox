/* ================= bodies: parts that can be hurt, crippled and lost =================
   Every being has a head, a torso, two arms, two hands, two legs and two feet. Nothing is stored for a healthy
   body, so worlds saved before this simply load with whole bodies.
     c.limb  {part: 0..1}   condition of parts that are not perfect
     c.lost  {part: year}   parts that are gone for good
     c.fit   {part: item}   what replaces a lost part
     c.bleed                blood lost per second        c.hp  the blood that is left
   A foot belongs to its leg and a hand to its arm: when the limb goes, that goes with it.
   armB is the hand that holds things, armA the other one.
   Every number that sets how brutal this is sits in FLESH. */
const FLESH={frail:{head:2,torso:1.3,armA:2.8,armB:2.8,legA:2.5,legB:2.5,footA:3.6,footB:3.6,handA:3.8,handB:3.8},  /* how fast each part breaks */
  chance:{head:8,torso:28,armA:12,armB:12,legA:12,legB:12,footA:5,footB:5,handA:4,handB:4},                  /* where a blow lands when nobody aims */
  crippled:.3,hurt:.75,         /* below these a part is crippled, or hurt */
  shock:.5,                     /* blood lost at once, for each point of damage */
  bleed:{cut:.065,pierce:.08,bite:.05,blast:.05,blunt:.006,burn:0},          /* bleeding per point of damage, each second */
  opens:{cut:.85,pierce:.8,stab:.65,bite:.5,blast:.6,blunt:.1,dark:.5,burn:0,cold:0,shock:0,force:.1},      /* chance that a blow opens a wound that bleeds */
  stump:.045,clot:.035,most:.12,/* bleeding from a lost limb, how fast wounds close, and the worst it gets */
  sever:.7,                     /* chance that a cutting blow takes off a part that is already crippled */
  behead:.5,                    /* chance that a killing cut to the head takes it off */
  mercy:.6,                     /* chance that villagers stop fighting once one of them loses a limb */
  huge:2.5,hugeHit:.3,          /* monsters this heavy can tear off a healthy limb with a hit this hard */
  heal:.0022,healCrippled:.0011,clinic:8,rest:3,                             /* recovery each second, and what speeds it up */
  cutTime:25,                   /* seconds in which losing a bitten limb still stops the sickness */
  crawl:.2,hop:.45,             /* speed with both legs gone, and with one gone */
  noFoot:.5,badFoot:.75,        /* how useful a leg is with its foot gone, and with it crippled */
  badHand:.7,                   /* how useful an arm is with its hand crippled */
  npcFit:45};                   /* seconds before a villager gets a replacement made */
const FITS={'metal hand':{hand:1,use:1,col:'#8f9ca3'},'wooden foot':{foot:1,use:.85,col:'#8a5a32'},'metal foot':{foot:1,use:1,col:'#8f9ca3'},'peg leg':{leg:1,use:.8,col:'#8a5a32'},'metal leg':{leg:1,use:1,col:'#8f9ca3'},hook:{arm:1,hand:1,use:.8,col:'#9aa6ac'},'metal arm':{arm:1,use:1,col:'#8f9ca3'}};
const BLADE={'war hammer':'blunt',shovel:'blunt',hoe:'blunt',boomerang:'blunt',staff:'blunt','wooden sword':'blunt',gun:'blunt',bow:'blunt',crossbow:'blunt',blunderbuss:'blunt',spear:'pierce',dagger:'pierce',pickaxe:'pierce','throwing knife':'pierce'};
const CLAWS={blue:'blunt',slime:'blunt',dissolver:'burn',golem:'blunt',skeleton:'pierce',spider:'bite',bat:'bite',grub:'bite',worm:'bite',wyrm:'bite',ghost:'blunt',saucer:'burn'};
const TWOHANDS=['bow','crossbow','blunderbuss','war hammer','battle axe','halberd'];
const PARTN={head:'head',torso:'body',armA:'arm',armB:'arm',legA:'leg',legB:'leg',footA:'foot',footB:'foot',handA:'hand',handB:'hand'},PARTK=['head','torso','armA','armB','legA','legB','footA','footB','handA','handB'],LIMBOF={footA:'legA',footB:'legB',handA:'armA',handB:'armB'},ENDOF={legA:'footA',legB:'footB',armA:'handA',armB:'handB'};
const isLimb=k=>k!=='head'&&k!=='torso',isFoot=k=>k[0]==='f',isHand=k=>PARTN[k]==='hand',own=(c,k)=>!!(c.lost&&c.lost[k]!=null),cond=(c,k)=>gone(c,k)?0:c.limb&&c.limb[k]!=null?c.limb[k]:1,gone=(c,k)=>own(c,k)||!!LIMBOF[k]&&own(c,LIMBOF[k]),fitOf=(c,k)=>c.fit&&c.fit[LIMBOF[k]&&own(c,LIMBOF[k])?LIMBOF[k]:k]||null;
const useOf=(c,k)=>gone(c,k)?FITS[fitOf(c,k)]?.use||0:cond(c,k)<FLESH.crippled?numbed(c,.5,1):1;
const handUse=(c,k)=>own(c,k)?FITS[fitOf(c,k)]?.use||0:!gone(c,k)&&cond(c,k)<FLESH.crippled?FLESH.badHand:1,armUse=(c,k)=>useOf(c,k)*handUse(c,ENDOF[k]);
const handsOf=(c,fine)=>['armA','armB'].filter(k=>armUse(c,k)>0&&!(fine&&(fitOf(c,k)==='hook'||fitOf(c,ENDOF[k])==='hook'))).length;
const armF=c=>{if(!c||!c.limb&&!c.lost)return 1;const a=armUse(c,'armA'),b=armUse(c,'armB');return a+b===0?.7:Math.max(b,a*.85)*(Math.min(a,b)===0?.85:1)};
const footUse=(c,k)=>own(c,k)?FITS[fitOf(c,k)]?.use||FLESH.noFoot:!gone(c,k)&&cond(c,k)<FLESH.crippled?FLESH.badFoot:1;
const legF=c=>{if(!c.limb&&!c.lost)return 1;const a=useOf(c,'legA')*footUse(c,'footA'),b=useOf(c,'legB')*footUse(c,'footB');return a+b===0?FLESH.crawl:a===0||b===0?FLESH.hop*Math.max(a,b):(a+b)/2};
const crawling=c=>!!c.lost&&useOf(c,'legA')+useOf(c,'legB')===0;
let GORE='full';try{GORE=localStorage.getItem('soul-gore')||'full'}catch{}
const bloody=()=>GORE==='full'?1:GORE==='some'?.4:0;
const wet_=c=>c.species==='zombie'?false:c.species!=='android';
/* the blood drop and the wound both use the colour of whoever it is */
const BLOODNOW=c=>BLOOD[c.species]||'#a3261f';

/* ---- where a blow lands ---- */
function segAway(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,k=cl(((x-a.x)*dx+(y-a.y)*dy)/l);return Math.hypot(a.x+dx*k-x,a.y+dy*k-y)}
function partAt(c,x,y,r){const p=c.p;let b=null,bd=r;const t=(k,d)=>{if(d<bd&&!gone(c,k)){bd=d;b=k}};t('head',Math.hypot(p.head.x-x,p.head.y-y)-13);t('torso',segAway(x,y,p.neck,p.hip)-2);t('armA',Math.min(segAway(x,y,p.neck,p.elA),segAway(x,y,p.elA,p.haA))-3);t('armB',Math.min(segAway(x,y,p.neck,p.elB),segAway(x,y,p.elB,p.haB))-3);t('legA',Math.min(segAway(x,y,p.hip,p.knA),segAway(x,y,p.knA,p.ftA))-5);t('legB',Math.min(segAway(x,y,p.hip,p.knB),segAway(x,y,p.knB,p.ftB))-5);t('footA',Math.hypot(p.ftA.x+c.face*5-x,p.ftA.y-4-y)-10);t('footB',Math.hypot(p.ftB.x+c.face*5-x,p.ftB.y-4-y)-11);t('handA',Math.hypot(p.haA.x-x,p.haA.y-y)-8);t('handB',Math.hypot(p.haB.x-x,p.haB.y-y)-9);return b}
function anyPart(c){let n=0;const L=PARTK.filter(k=>!gone(c,k)),w=k=>FLESH.chance[k]*(k==='head'&&c.species==='zombie'?2.5:1);for(const k of L)n+=w(k);n*=R();for(const k of L)if((n-=w(k))<=0)return k;return'torso'}
function blowType(by,how){if(how==='blast')return'blast';if(how==='magic')return'burn';if(how==='rock')return'blunt';if(how==='shot')return'pierce';if(!by)return how==='cut'?'cut':'blunt';if(by.foe)return CLAWS[by.kind]||'cut';if(by.species==='zombie')return by.lunge>0?'bite':'cut';
  const t=by.hold&&WEP[by.hold.type]?by.hold.type:null;if(by===hero)return t?BLADE[t]||'cut':'blunt';if(by.blade)return'cut';if(t&&['sword','golden sword','flame sword','battle axe','halberd','axe','spear','dagger'].includes(t))return BLADE[t]||'cut';return by.shaft?'pierce':'blunt'}

/* ---- being hurt ---- */
wound=function(c,by,d,ux,x,y,how='hurt',part='body'){if(c.foe)return hurtFoe(c,by,d,ux,x,y,how);
  if(!c.dead&&(has(c,'ward')&&c.ward<=0||c.guard)){c.guard=0;pop(c);return}
  const type=blowType(by,how);let k=MET&&MET.o===c&&MET.k||(part==='head'?'head':null);if(!k&&how==='shot')k=partAt(c,x,y,14);k=k&&!gone(c,k)?k:anyPart(c);
  if(by&&by.p&&(how==='hit'||how==='cut'))d*=by.foe?by.armOff?.55:1:armF(by);
  const held_=throughSuit(c,k,type,by),nature=folkTakes(c,type);HITM=held_*nature;d*=HITM;if(c.frozen>0)d*=type==='blunt'?2:1.5;d*=race(c,'tough');if(by&&by===hero&&!c.dead)sayType(c,x,y,HITM,held_<=.75);
  splash(x,y,BLOODNOW(c),Math.round((c.dead?4:10)*Math.max(bloody(),.15)),ux);if(!c.dead&&alive(c)&&c.sayT<=0&&d<c.hp&&R()<.4)say(c,fresh(OUCH[c.species]||OUCH.human),1.4);
  if(c.dead){HITM=1;for(const q of P)c.p[q].px-=ux*2;return}
  if(by&&by===hero)number(x,y,d);HITM=1;
  c.lastPart=k;c.bledBy=by&&by.name?{name:by.name,foe:by.foe||0}:null;const blast=type==='blast',who=by?by.name:BLAME?BLAME:how==='rock'?'Falling rocks':'A giant hand';let dead=false;
  if(blast){const n=d>.7?3:d>.35?2:1;dead=harm(c,'torso',d*.7,type,by,ux);for(let i=0;i<n;i++)dead=harm(c,anyPart(c),d*rnd(.45,.8),type,by,ux)||dead}else dead=harm(c,k,d,type,by,ux);
  const z=c.species==='zombie';c.hp-=d*(z?.4:FLESH.shock*(k==='head'?1.3:1));
  if(!z&&R()<(FLESH.opens[type]??.3))c.bleed=Math.min(FLESH.most,(c.bleed||0)+d*(FLESH.bleed[type]||0)*((strikeWith(by)||{}).bleed||1)*(c.species==='elf'?1.25:1));
  if(z&&c.hp<=0&&!dead&&!c.again&&how==='hit'&&R()<.5){c.again=1;c.hp=.5;c.hpL=.5;c.sham=rnd(3,6);knock(c,ux*3,-2,3);return}
  if(c.hp<=0||dead){const off=gone(c,'head');c.hp=0;const b=by&&by.p?by:null;die(c,b);c.bleed=0;if(off)c.rise=0;knock(c,ux*4,-2,1e9);return}
  if(alive(c)){remember(c,who+(how==='shot'?' shot me':blast?' blew me up':' hurt me'));feel(c,by&&by.foe?-.12:-.3);if(by&&!by.foe&&by.id)bond(c,by,-.6);if(!(c.screamT>time))say(c,c.species==='android'?'Hull breach.':c.species==='alien'?'I am leaking!':how==='shot'?"I've been shot!":'Argh!')}
  if(c.hp<.2||c.hp<.35&&R()<.4||z&&R()<.3||(k[0]==='l'||isFoot(k))&&cond(c,k)<FLESH.crippled&&R()<.5)knock(c,ux*3,-1.5,1.4);else{for(const q of['neck','head'])c.p[q].px-=ux*5;if(alive(c)&&by&&by.p)react(c,by,how)}};
/* one part takes the damage. true when that kills */
function harm(c,k,d,type,by,ux){if(gone(c,k))return false;const z=c.species==='zombie',v0=cond(c,k),kid=alive(c)&&young(c);let v=v0-d*FLESH.frail[k]*(isLimb(k)&&c.species==='orc'?.7:1);
  /* neighbours with bare fists stop before they kill */
  if(type==='blunt'&&!isLimb(k)&&by&&!by.foe&&by!==hero&&alive(by)&&alive(c))v=Math.max(v,.12);
  c.limb=c.limb||{};
  if(!isLimb(k)){c.limb[k]=Math.max(0,v);if(v>0)return false;if(z&&k==='torso'){c.limb[k]=.02;return false}if(k==='head'&&!kid&&(z||R()<FLESH.behead)&&(type==='cut'||type==='blast'||z||type==='bite'&&by&&by.K&&by.K.m>=FLESH.huge))sever(c,'head',by,ux);return true}
  if(v<=0){const big=by&&by.K&&by.K.m>=FLESH.huge&&d>=FLESH.hugeHit,off=!kid&&(big||type==='blast'&&d>.3||z&&v0<.6||v0<FLESH.crippled&&(type==='cut'||type==='bite'&&d>.12)&&R()<FLESH.sever*((strikeWith(by)||{}).sever||1)*(c.species==='orc'?.6:1));if(off){sever(c,k,by,ux);return false}v=.02}
  c.limb[k]=v;if(v<FLESH.crippled&&v0>=FLESH.crippled&&alive(c)){say(c,isFoot(k)?'My foot! I can hardly walk on it!':k[0]==='l'?'My leg! I cannot stand on it!':isHand(k)?'My hand! I cannot close it!':'My arm! I cannot feel my hand!',2.4);c.screamT=time+1.5;if((k==='armB'||k==='handB')&&c!==hero&&c.hold&&R()<.5)drop(c,ux*2,-2)}return false}
/* a part comes off, for good */
function sever(c,k,by,ux=0){if(gone(c,k))return;const z=c.species==='zombie';c.lost=c.lost||{};c.limb=c.limb||{};c.fit=c.fit||{};const off=k,wd=k==='head'?'head':PARTN[k],leg_=k[0]==='l',ft_=ENDOF[k],bare=!!ft_&&own(c,ft_);const obj=wd,from=k==='head'?c.p.neck:k==='armA'?c.p.elA:k==='armB'?c.p.elB:k==='legA'?c.p.knA:k==='legB'?c.p.knB:k==='footA'?c.p.ftA:k==='footB'?c.p.ftB:k==='handA'?c.p.haA:c.p.haB;
  if((c.bitten===k||ft_&&c.bitten===ft_)&&c.sick>0&&time-(c.bittenT??-99)<FLESH.cutTime){c.sick=0;c.bitten=null;if(alive(c))remember(c,'Lost the '+PARTN[k]+' that was bitten, and lived')}
  if(ft_){delete c.limb[ft_];delete c.fit[ft_];delete c.lost[ft_]}delete c.limb[k];delete c.fit[k];c.lost[k]=Math.floor(time/YEAR);c.lostT=time;if(!z&&k!=='head')c.bleed=Math.min(FLESH.most,(c.bleed||0)+FLESH.stump*(LIMBOF[k]?.5:1));
  /* what it held falls, and a good arm takes over as the main one */
  if(off==='armB'||off==='handB'){dropHeld(c,ux);if(armUse(c,'armA')>0)swapSides(c)}
  if(bloody()){splash(from.x,from.y,BLOODNOW(c),Math.round(22*bloody()),ux);
    const of={...c,act:null,hold:null,bond:{},memory:[],kin:{par:[],kids:[]},gear:k==='head'&&c.gear.head?{head:c.gear.head}:{},lost:bare?{[leg_?'footB':'handB']:1}:null,limb:null,fit:null,dead:false,burn:0,frozen:0,limp:1e9,walk:0,pose:'stand',inv:null,bag:{},todo:null,arc:null,claim:null,seat:null,mate:0,town:0,p:Object.fromEntries(P.map(q=>[q,{...c.p[q]}]))};
    const o=addThing('limb',from.x,from.y);Object.assign(o,{part:obj,of,r:k==='head'?12:6,vx:ux*rnd(2,5)+rnd(-1,1),vy:rnd(-6,-3),a:rnd(-1,1),pop:0,until:time+100});const L=objs.filter(q=>q.type==='limb');if(L.length>36)objs=objs.filter(q=>q!==L[0])}
  if(k==='head'){if(c.gear.head)delete c.gear.head;return}
  if(z){if(R()<.4)say(c,'Hhhh.')}else{say(c,c.species==='android'?'Limb detached. Limb detached!':'MY '+wd.toUpperCase()+'!',3);c.screamT=time+2;feel(c,-.3);remember(c,'Lost '+(wd==='arm'?'an arm':'a '+wd)+(by&&by.name?' to '+by.name:''));if(c.town&&!c.dead)tell(c.name+' lost '+(wd==='arm'?'an arm':'a '+wd)+(by&&by.name?' to '+by.name:'')+'.',c)}
  if(!z&&c!==hero&&by&&by.p&&!by.foe&&by!==hero&&alive(by)&&alive(c)&&R()<FLESH.mercy){for(const w of[by,c])if(w.act&&['brawl','battle','duel'].includes(w.act.type))release(w);by.wait=Math.max(by.wait,3);say(by,pick(['Enough. Go home.','That is enough.','Yield, or lose the other one.']),2.5)}
  if(leg_||isFoot(off))knock(c,ux*4,-2,1.5);if(!handsOf(c)){if(c.blade){c.blade=0;addThing('sword',c.x,c.fl-40)}letGo(c)}hudSig=''}
function dropHeld(c,ux){if(c.blade){c.blade=0;const o=addThing('sword',c.p.haB.x,c.p.haB.y);o.vx=ux*2;o.vy=-2;o.pop=0}if(c===hero&&c.inv){const s=cur(c);if(!s||!s.o||c.hold!==s.o)return;const o=spend(c);if(!o)return;o.x=c.p.haB.x;o.y=c.p.haB.y;o.vx=ux*2;o.vy=-2;o.thrower=c;o.air=1;o.z=1;if(!objs.includes(o))objs.push(o)}else if(c.hold)drop(c,ux*2,-2)}
function swapSides(c){for(const m of[c.limb,c.lost,c.fit])if(m)for(const n of['arm','hand']){const A=n+'A',B=n+'B',a=m[A],b=m[B];if(b==null)delete m[A];else m[A]=b;if(a==null)delete m[B];else m[B]=a}if(c.bitten&&PARTK.includes(c.bitten)&&/^(arm|hand)/.test(c.bitten))c.bitten=c.bitten.slice(0,-1)+(c.bitten.endsWith('A')?'B':'A')}
function letGo(c){if(c===hero&&c.inv)handOn(c);else if(c.hold)drop(c,0,-1)}
/* medicine, a healer or a good night in the infirmary: bleeding stops and broken parts mend. Lost ones stay lost */
function treat(c,full){c.bleed=0;c.hurtT=null;if(c.limb)for(const k in c.limb)c.limb[k]=full||c.limb[k]>=FLESH.crippled?1:.6;c.bandaged=time}
const wounded=c=>(c.bleed||0)>.002||!!c.limb&&PARTK.some(k=>!gone(c,k)&&cond(c,k)<.95);
/* another way to stop the sickness: take the bitten part off in time */
const canCut=c=>c.sick>0&&c.bitten&&isLimb(c.bitten)&&!gone(c,c.bitten)&&time-(c.bittenT??-99)<FLESH.cutTime&&!young(c);

/* ---- every moment ---- */
function bodyStep(c){const dt=1/60;
  if(c.dead){c.wasD=1;c.bleed=0;return}
  if(c.wasD){/* brought back: whatever killed them is mended, but not the limbs */c.wasD=0;c.bleed=0;if(c.limb)for(const k of['head','torso'])if(c.limb[k]!=null)c.limb[k]=Math.max(.6,c.limb[k]);if(gone(c,'head')){delete c.lost.head;objs=objs.filter(o=>!(o.type==='limb'&&o.part==='head'&&o.of.id===c.id))}c.hpL=c.hp}
  if(c.hpL!=null&&c.hp-c.hpL>.22)treat(c);c.hpL=c.hp;
  if(c.bleed>0){if(!wet_(c)&&c.species!=='android')c.bleed=0;else{const slow=c.species==='dwarf'?1.6:c.species==='elf'?.8:1;c.bleed-=c.bleed*dt*(FLESH.clot*slow+(c.burn>0?1.2:0));if(c.bleed<.0012)c.bleed=0;
      if(c.species==='android'){c.need.energy=cl(c.need.energy-c.bleed*dt*1.2);c.hp=Math.max(.05,c.hp-c.bleed*dt*.4)}else c.hp-=c.bleed*dt;
      if(bloody()&&R()<c.bleed*4*bloody()){const p=c.p[R()<.5?'hip':'neck'];fx.push({x:p.x+rnd(-9,9),y:p.y+rnd(-6,24),vx:rnd(-.3,.3),vy:.4,t:.9,col:BLOODNOW(c)})}
      if(c.hp<=0){c.hp=0;const w=c.bledBy;die(c,null);if(alive(c)){remember(c,'Bled to death');tell(c.name+' bled to death'+(w&&w.name?' after a fight with '+w.name:'')+'.',c)}knock(c,0,-1,1e9);return}
      if(c.hp<.25&&c.sayT<=0&&R()<.01)say(c,pick(['So much blood...','I am cold.','Help me. Please.','Everything is grey.']),2)}}
  if(crawling(c)&&!(c.limp>0)&&bloody()&&c.walk>0&&R()<.03)splash(c.x,c.fl-2,BLOODNOW(c),1);
  if((gridT+c.id)%30)return;
  if(c.limb){const t=townOf(c),fast=(t&&hasB(t,'clinic')&&Math.abs(c.x-t.x)<2500?FLESH.clinic:1)*(c.pose==='lie'?FLESH.rest:1)*race(c,'heal');let any=false;for(const k in c.limb){if(c.limb[k]>=1||gone(c,k)){delete c.limb[k];continue}any=true;if(!(c.bleed>0)&&c.species!=='zombie')c.limb[k]=Math.min(1,c.limb[k]+.5*fast*healWith(c,k)*(c.limb[k]<FLESH.crippled?FLESH.healCrippled:FLESH.heal))}if(!any)c.limb=null}
  if(c===hero||!alive(c)||c.limp>0||c.arr>0)return;const calm=!(c.act&&['flee','brawl','battle','duel','bow','bandage','escape'].includes(c.act.type));
  if(!handsOf(c)&&c.hold)drop(c,0,-1);
  const threat=()=>foes.some(f=>!f.dead&&Math.abs(f.x-c.x)<170)||chars.some(w=>!w.dead&&w!==c&&Math.abs(w.x-c.x)<170&&(w.species==='zombie'||w.act&&w.act.o===c&&['brawl','battle','duel','hunt'].includes(w.act.type)));
  if(!calm&&c.bleed>.015&&handsOf(c)&&!young(c)&&c.act.type!=='bandage'&&!threat()){release(c);start(c,'bandage',null,{who:c});return}
  if(calm){/* bandage yourself first, then whoever is near */
    if(c.bleed>.004&&handsOf(c)&&!young(c)){start(c,'bandage',null,{who:c});return}
    if(!young(c)&&handsOf(c)&&c.trait.kind>.3){const w=chars.find(w=>w!==c&&!w.dead&&alive(w)&&w.bleed>.006&&Math.abs(w.x-c.x)<420&&Math.abs(w.fl-c.fl)<90&&(c.bond[w.id]||0)>-.1);if(w){start(c,'bandage',null,{who:w});return}}
    if(c.limb&&PARTK.some(k=>cond(c,k)<FLESH.crippled&&!gone(c,k))&&c.species!=='android'&&handsOf(c)){const m=near(c,freeObj(c,o=>o.type==='medicine'));if(m)start(c,'heal',m)}
    if(canCut(c)&&c.trait.brave>.6&&(c.blade||c.hold&&BLADE[c.hold.type]!=='blunt'&&WEP[c.hold.type])&&time-c.bittenT>4&&R()<.12){say(c,'Better the '+PARTN[c.bitten]+' than all of me!',3);sever(c,c.bitten,null)}}
  /* the village makes them a replacement */
  if(c.lost&&!(c.bleed>0)&&time-(c.lostT||0)>FLESH.npcFit*(c.species==='elf'?.5:1)&&R()<.1){const k=PARTK.find(k=>k!=='head'&&own(c,k)&&!fitOf(c,k)),t=townOf(c),r=t&&realmOf(t);if(!k||!t||Math.abs(c.x-t.x)>2500)return;const has_=(m,n)=>(t.res[m]||0)>=n&&(t.res[m]-=n,true);
    if(c.species==='android'){if(has_('iron',8)){delete c.lost[k];c.fit&&delete c.fit[k];say(c,'Replacement '+PARTN[k]+' installed.',3);remember(c,'Got a new '+PARTN[k]);feel(c,.2)}return}
    const metal=r&&r.know.includes('engineering')&&has_('iron',12),it=isFoot(k)?metal?'metal foot':has_('wood',6)?'wooden foot':null:k[0]==='l'?metal?'metal leg':has_('wood',10)?'peg leg':null:metal?isHand(k)?'metal hand':'metal arm':(t.res.wood||0)>=2&&has_('iron',3)?(t.res.wood-=2,'hook'):null;if(it){fitOn(c,k,it);say(c,leg0_(k)?'It is not much, but I can stand.':'It will do. It will have to do.',3.5)}}}
const leg0_=k=>k[0]==='l'||isFoot(k);
function fitOn(c,k,it){c.fit=c.fit||{};c.fit[k]=it;remember(c,'Learned to live with a '+it);feel(c,.15);hudSig=''}
/* tying up a wound, your own or someone else's */
LABEL.bandage='Tying up a wound';
function bandageAct(c,a,dt){const w=a.who;a.t+=dt;if(!w||w.dead||!chars.includes(w)||!(w.bleed>0)||a.t>14||!handsOf(c))return done(c,.3);if(w===c||Math.abs(w.x-c.x)<34||go(c,w.x,30,1.6)){c.walk=0;c.face=Math.sign(w.x-c.x)||c.face;c.pose='sit';a.s=(a.s||0)+dt*race(c,'heal')*armF(c);c.reach={x:(w===c?c.p.hip.x+c.face*10:w.p.hip.x),y:w.p.hip.y-14+Math.sin(time*9)*4};if(w!==c){w.wait=Math.max(w.wait,.4);if(w.act&&!['flee','brawl','battle'].includes(w.act.type))release(w)}
  if(a.s>2.6){w.bleed=0;w.bandaged=time;if(w!==c){bond(w,c,.3);bond(c,w,.1);say(w,'Thank you, '+c.name+'.');remember(w,c.name+' stopped the bleeding');remember(c,'Bandaged '+w.name)}else say(c,'There. That should hold.');done(c,.6)}}}

/* ---- items ---- */
Object.assign(THINGS,{bandage:{r:8,bounce:.1},'wooden foot':{r:8,bounce:.15},'metal foot':{r:8,bounce:.1},'metal hand':{r:8,bounce:.1},'peg leg':{r:10,bounce:.15},hook:{r:9,bounce:.15},'metal arm':{r:10,bounce:.1},'metal leg':{r:10,bounce:.1},limb:{r:8,bounce:.2,fixed:true}});
Object.assign(RECIPE,{bandage:{wood:3},'wooden foot':{wood:6},'metal foot':{iron:6,copper:2},'metal hand':{iron:6,copper:2},'peg leg':{wood:10},hook:{iron:3,wood:2},'metal arm':{iron:10,copper:3},'metal leg':{iron:12,copper:3}});YIELD.bandage=3;KEEP.push('bandage','wooden foot','metal foot','metal hand','peg leg','hook','metal arm','metal leg');TABS.Items.push('bandage','wooden foot','metal foot','metal hand','peg leg','hook','metal arm','metal leg');
{const S='rgba(20,28,32,.9)',lineTo_=(c,w,...q)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.stroke()},box_=(c,x,y,w,h,q=2)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,q);g.fill()};
const footShape=(a,b)=>{g.beginPath();g.moveTo(-7,-9);g.lineTo(2,-9);g.lineTo(3,-2);g.quadraticCurveTo(11,-1,11,6);g.lineTo(-7,6);g.closePath();g.fillStyle=a;g.fill();g.strokeStyle=b;g.lineWidth=2;g.lineJoin='round';g.stroke()};
var ITEMART={bandage(){box_('#d9cfb4',-9,-7,18,14,5);box_('#f5efdf',-8,-6,16,12,5);g.strokeStyle='#cbbf9f';g.lineWidth=1.3;g.beginPath();g.arc(0,0,3.4,0,7);g.stroke();box_('#f5efdf',5,2,9,5,1)},
  'metal hand'(){box_('#3a4448',-6,-11,12,15,4);box_('#aebcc4',-4,-9,8,11,3);for(const x of[-4,0,4]){lineTo_('#3a4448',5,x,3,x+.6,8);lineTo_('#aebcc4',2.6,x,3,x+.6,8)}lineTo_('#3a4448',5,5,-3,8,1);lineTo_('#aebcc4',2.6,5,-3,8,1);box_('#5fd6c8',-2,-7,4,3,1)},
  'wooden foot'(){footShape('#a87446','#4a2d16');box_('#7a5230',-7,-10,9,6,2)},'metal foot'(){footShape('#aebcc4','#3a4448');box_('#5fd6c8',-5,-6,4,3,1)},
  'peg leg'(){box_('#5a3a20',-7,-13,14,9,3);box_('#8a5a32',-6,-12,12,7,2);lineTo_('#5a3a20',6,0,-4,0,12);lineTo_('#a87446',3.6,0,-4,0,11)},
  hook(){box_('#5a3a20',-7,-12,14,9,3);box_('#7a5230',-6,-11,12,7,2);g.lineCap='round';for(const [c,w] of[['#3a4448',5],['#c5d0d6',2.8]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(0,-3);g.lineTo(0,2);g.arc(-4,4,6,-.3,2.6);g.stroke()}},
  'metal arm'(){lineTo_('#3a4448',8,-12,0,2,0,12,-5);lineTo_('#aebcc4',5,-12,0,2,0,12,-5);box_('#5fd6c8',0,-2,4,4,2)},
  'metal leg'(){lineTo_('#3a4448',8,-3,-12,-3,8,6,9);lineTo_('#aebcc4',5,-3,-12,-3,8,6,9);box_('#5fd6c8',-5,-3,4,4,2)}};
const thing0=drawThing;drawThing=function(o){const f=ITEMART[o.type];if(!f&&o.type!=='limb')return thing0(o);if(o.type==='limb'&&!bloody())return;g.save();g.translate(o.x,o.y);if(o.pop>0){const k=-o.pop/.4,z=Math.max(.01,1+2.7*k*k*k+1.7*k*k);g.scale(z,z)}g.rotate(o.a||0);if(o.z>1&&o.holder)g.scale(o.z,o.z);if(o.type==='limb'){const left=o.until-time;if(left<4)g.globalAlpha=cl(left/4);drawLimb(o)}else{if(o.holder&&WEP[o.type]&&(AIMED.includes(o.type)?o.dir||1:o.holder.arc&&o.holder.arc.f||o.holder.face)<0)g.scale(-1,1);f(o)}g.restore()}}

/* ---- drawing ----
   Lost parts are left out and a stump or a replacement is drawn instead. The limb itself is
   still drawn by the game's own art (or the picture model), so new art works here too. */
const steel=K=>{if(K.steel_)return K.steel_;const S={up:'#8f9ca3',upE:'#3a4448',fo:'#a9b6bd',foE:'#3a4448',leg:'#8f9ca3',legE:'#3a4448',hd:'#c5d0d6',hdE:'#3a4448',br:'#5fd6c8',brE:'#3a4448',ft:'#6e7c86'},k=Object.create(K);k.near={...K.near,...S};k.far={...K.far,...S,up:'#74838d',leg:'#74838d'};return K.steel_=k};
const arm0=chrArm,leg0=chrLeg,fArm0=chrFastArm,fLeg0=chrFastLeg;
function stumpEnd(c,x,y,w){const raw=c.bleed>0&&bloody()>.5||c.dead;chrDot(x,y,w*1.05,raw?BLOODNOW(c):'#e8e0cc');if(!raw)chrDot(x,y,w*.5,'#cbbf9f')}
function lostArm(c,K,p,far,lod,k,whole){const it=fitOf(c,k);if(it==='metal arm')return whole(c,steel(K),p,far,lod);const C=far?K.far:K.near,n=p.neck,e=far?p.elA:p.elB,h=far?p.haA:p.haB,w=K.aw,s=it?.95:.6,x=n.x+(e.x-n.x)*s,y=n.y+(e.y-n.y)*s;chrLimb(n.x,n.y,x,y,w*1.05,w*.95,C.up,C.upE,lod);if(!it)return stumpEnd(c,x,y,w);
  const hx=x+(h.x-x)*.62,hy=y+(h.y-y)*.62,a=Math.atan2(hy-y,hx-x);chrLimb(x,y,hx,hy,w*1.05,w*.9,'#7a5230','#3a2414',lod);cg.save();cg.translate(hx,hy);cg.rotate(a);cg.lineCap='round';for(const [col,lw] of[['#3a4448',5],['#d5dfe4',2.8]]){cg.strokeStyle=col;cg.lineWidth=lw;cg.beginPath();cg.moveTo(0,0);cg.lineTo(5,0);cg.arc(9,-4*c.face,5.5,1.9*c.face,-1.7*c.face,c.face>0);cg.stroke()}cg.restore()}
function lostLeg(c,K,p,far,lod,k,whole){const it=fitOf(c,k);if(it==='metal leg')return whole(c,steel(K),p,far,lod);const C=far?K.far:K.near,q=far?p.knA:p.knB,f=far?p.ftA:p.ftB,w=K.lw,s=it?1:.6,x=p.hip.x+(q.x-p.hip.x)*s,y=p.hip.y+(q.y-p.hip.y)*s;if(it){chrLimb(x,y,f.x,f.y+2,w*.5,w*.36,'#a87446','#4a2d16',lod)}chrLimb(p.hip.x,p.hip.y,x,y,w*1.08,w*.95,C.leg,C.legE,lod);if(it)chrLimb(x+(f.x-x)*-.08,y+(f.y-y)*-.08,x+(f.x-x)*.22,y+(f.y-y)*.22,w*1.05,w*.85,'#7a5230','#3a2414',lod);else stumpEnd(c,x,y,w)}
/* an arm that has lost its hand */
const noHand=(c,far)=>!!c.lost&&own(c,far?'handA':'handB'),wristOf=(h,e,d)=>{if(!d)return h;const x=h.x-e.x,y=h.y-e.y,l=Math.hypot(x,y)||1;d=Math.min(d,l*.6);return{x:h.x-x/l*d,y:h.y-y/l*d}};
function handStump(c,far,x,y,dx,dy,w,lod){const it=fitOf(c,far?'handA':'handB');if(!it)return stumpEnd(c,x,y,w*.85);const l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,f=c.face;if(it==='hook'){chrLimb(x-ux*w*.6,y-uy*w*.6,x+ux*w*.5,y+uy*w*.5,w*1.02,w*.9,'#7a5230','#3a2414',lod);cg.save();cg.translate(x+ux*w*.6,y+uy*w*.6);cg.rotate(Math.atan2(uy,ux));cg.lineCap='round';for(const [col,lw] of[['#3a4448',5],['#d5dfe4',2.8]]){cg.strokeStyle=col;cg.lineWidth=lw*w/5.4;cg.beginPath();cg.moveTo(0,0);cg.lineTo(w*.7,0);cg.arc(w*1.45,-w*.7*f,w,1.9*f,-1.7*f,f>0);cg.stroke()}cg.restore();return}
  chrLimb(x-ux*w*.4,y-uy*w*.4,x+ux*w*1.1,y+uy*w*1.1,w*.95,w*.95,'#a9b6bd','#3a4448',lod);if(lod>0)for(const q of[-.55,0,.55])chrSeg(x+ux*w*1.4-uy*w*q,y+uy*w*1.4+ux*w*q,x+ux*w*2.2-uy*w*q,y+uy*w*2.2+ux*w*q,w*.42,'#8f9ca3')}
/* a leg that has lost its foot */
const noFoot=(c,far)=>!!c.lost&&own(c,far?'footA':'footB');
function footStump(c,far,ex,ey,fx_,fy,w,lod){const it=fitOf(c,far?'footA':'footB');if(!it)return stumpEnd(c,ex,ey,w*.85);const m=it==='metal foot',A=m?'#a9b6bd':'#a87446',B=m?'#3a4448':'#4a2d16',f=c.face,y=fy-w*.1;chrLimb(ex,ey,fx_,y,w*.95,w*.6,m?'#8f9ca3':'#7a5230',B,lod);chrLimb(fx_-f*w*.4,y,fx_+f*w*1.6,y+w*.05,w*.62,w*.5,A,B,lod)}
/* a wound shows where it is */
function sore(c,k,x,y,w,lod){if(!c.limb||c.limb[k]==null||lod<1||!bloody())return;const v=c.limb[k];if(v>=FLESH.hurt)return;const b=BLOODNOW(c);chrOv(x,y,w*(v<FLESH.crippled?1:.65),w*(v<FLESH.crippled?1.3:.8),b);if(c.bandaged&&!(c.bleed>0)&&time-c.bandaged<200){chrOv(x,y,w*1.15,w*.95,'#efe7d2');chrOv(x,y,w*.45,w*.35,b)}}
const limbWrap=(whole,lostF,kA,kB,jA,jB,wide)=>function(c,K,p,far,lod){const k=far?kA:kB;if(gone(c,k))return lostF(c,K,p,far,lod,k,whole);whole(c,K,p,far,lod);if(c.limb){const j=p[far?jA:jB];sore(c,k,j.x,j.y,K[wide],lod);if(wide==='lw'&&!noFoot(c,far)){const q=p[far?'ftA':'ftB'];sore(c,far?'footA':'footB',q.x+c.face*2,q.y-K.lw*.8,K.lw*.7,lod)}if(wide==='aw'&&!noHand(c,far)){const q=p[far?'haA':'haB'];sore(c,far?'handA':'handB',q.x,q.y+1,K.aw*.65,lod)}}};
chrArm=limbWrap(arm0,lostArm,'armA','armB','elA','elB','aw');chrFastArm=limbWrap(fArm0,lostArm,'armA','armB','elA','elB','aw');chrLeg=limbWrap(leg0,lostLeg,'legA','legB','knA','knB','lw');chrFastLeg=limbWrap(fLeg0,lostLeg,'legA','legB','knA','knB','lw');
/* called from chrBody just before the neck and head are drawn: true when there is no head to draw */
function headless(c,p,K,lod){if(c.limb&&c.limb.torso!=null&&c.limb.torso<FLESH.hurt)sore(c,'torso',(p.neck.x+p.hip.x)/2,(p.neck.y+p.hip.y)/2,K.tw*.5,Math.max(lod,1));if(!gone(c,'head'))return false;chrLimb(p.neck.x,p.neck.y,p.neck.x+(p.head.x-p.neck.x)*.25,p.neck.y+(p.head.y-p.neck.y)*.25,5,5,K.neck,K.neckE,lod);stumpEnd(c,p.neck.x+(p.head.x-p.neck.x)*.3,p.neck.y+(p.head.y-p.neck.y)*.3,5);return true}
/* picture models: the same, with their own six pictures */
const LIMBPIC={armA:['neck','elA','haA','upper-arm','lower-arm'],armB:['neck','elB','haB','upper-arm','lower-arm'],legA:['hip','knA','ftA','upper-leg','lower-leg'],legB:['hip','knB','ftB','upper-leg','lower-leg']};
/* the foot is an optional picture too, drawn over the end of the lower leg, which then stops at the ankle.
   It lies flat on the ground and only tilts as the foot lifts. It belongs to its leg and goes with it */
const FOOT={ankle:5,sole:2.6,lift:8,cut:.67};  /* cut: how much of a lower leg with a painted boot is leg */
/* where the ankle and the sole are in the picture, found from the picture itself */
function footSpots(I){if(I.spots)return I.spots;const w=I.width,h=I.height,o={x:w*.33,sole:h,top:0};try{const q=document.createElement('canvas');q.width=w;q.height=h;const x=q.getContext('2d',{willReadFrequently:true});x.drawImage(I,0,0);const d=x.getImageData(0,0,w,h).data,full=y=>{let n=0,s=0;for(let a=0;a<w;a++)if(d[(y*w+a)*4+3]>60){n++;s+=a}return[n,s]};let t=0,b=h-1;while(t<h&&!full(t)[0])t++;while(b>t&&!full(b)[0])b--;if(b>t){let n=0,s=0;for(let y=t;y<=t+(b-t)*.15;y++){const [u,v]=full(y);n+=u;s+=v}o.x=s/n;o.sole=b+1;o.top=t}}catch{}return I.spots=o}
function footPic(c,m,bone,K_,F_){const z=c.sz||1,I=m.foot,o=footSpots(I),s=44*z/m.head.height,dx=F_.x-K_.x,dy=F_.y-K_.y,l=Math.hypot(dx,dy)||1,A=FOOT.ankle*z,e={x:F_.x-dx/l*A,y:F_.y-dy/l*A};bone(m['lower-leg'],K_,e);
  let a=Math.atan2(dy,dx)-Math.PI/2;if(a<-Math.PI)a+=Math.PI*2;const loose=c.limp>0||c.pose==='lie',up=loose?1:cl((c.fl-F_.y)/(FOOT.lift*z));a*=loose?1:.6*up;
  g.save();g.translate(e.x,e.y+(F_.y-e.y-A)*(1-up));g.rotate(a);g.scale(c.face*s,s);g.drawImage(I,-o.x,(FOOT.ankle+FOOT.sole)*z/s-o.sole);g.restore()}
/* the hand is an optional picture, drawn over the end of the lower arm, which then stops at the wrist. It turns with the forearm */
const HAND={wrist:4.5,cut:.68};   /* wrist: how far the wrist is above the middle of the hand. cut: how much of a lower arm with a painted hand is arm */
function handPic(c,m,bone,K_,F_){const z=c.sz||1,I=m.hand,o=footSpots(I),s=44*z/m.head.height,e=wristOf(F_,K_,HAND.wrist*z);bone(m['lower-arm'],K_,e);g.save();g.translate(e.x,e.y);g.rotate(Math.atan2(F_.y-K_.y,F_.x-K_.x)-Math.PI/2);g.scale(c.face*s,s);g.drawImage(I,-o.x,-o.top-z/s);g.restore()}
function noHandPic(c,m,bone,K_,F_,far){const z=c.sz||1,I=m['lower-arm'],old=cg,e=m.hand?wristOf(F_,K_,HAND.wrist*z):F_,dx=e.x-K_.x,dy=e.y-K_.y,l=Math.hypot(dx,dy)||1,h=l*1.25,w=h*I.width/I.height,k=m.hand?.9:HAND.cut,t=1.25*k-.125;g.save();g.translate((K_.x+e.x)/2,(K_.y+e.y)/2);g.rotate(Math.atan2(dy,dx)-Math.PI/2);g.scale(c.face,1);g.drawImage(I,0,0,I.width,I.height*k,-w/2,-h/2,w,h*k);g.restore();cg=g;handStump(c,far,K_.x+dx*t,K_.y+dy*t,dx,dy,4.6*z,2);cg=old}
/* a lower leg that has lost its foot: the leg picture stops at the ankle */
function noFootPic(c,m,bone,K_,F_,far){const z=c.sz||1,I=m['lower-leg'],old=cg,dx=F_.x-K_.x,dy=F_.y-K_.y,l=Math.hypot(dx,dy)||1,n=m.foot?FOOT.ankle*z/l:0,e={x:F_.x-dx*n,y:F_.y-dy*n},L=l*(1-n),h=L*1.25,w=h*I.width/I.height,k=m.foot?.88:FOOT.cut;g.save();g.translate((K_.x+e.x)/2,(K_.y+e.y)/2);g.rotate(Math.atan2(dy,dx)-Math.PI/2);g.scale(c.face,1);g.drawImage(I,0,0,I.width,I.height*k,-w/2,-h/2,w,h*k);g.restore();
  const t=(1.25*k-.125)*L/l,x=K_.x+dx*t,y=K_.y+dy*t;cg=g;footStump(c,far,x,y,F_.x,F_.y,5.4*z,2);cg=old}
function limbPic(c,m,bone,k){const [a,b,e,U,L_]=LIMBPIC[k],p=c.p,A=p[a],B=p[b],E_=p[e],z=c.sz||1,old=cg;if(!gone(c,k)){bone(m[U],A,B);const fk=ENDOF[k],arm_=k[0]==='a';if(arm_&&own(c,fk))noHandPic(c,m,bone,B,E_,k==='armA');else if(arm_&&m.hand)handPic(c,m,bone,B,E_);else if(k[0]==='l'&&own(c,fk))noFootPic(c,m,bone,B,E_,k==='legA');else if(m.foot&&k[0]==='l')footPic(c,m,bone,B,E_);else bone(m[L_],B,E_);if(c.limb){cg=g;sore(c,k,B.x,B.y,5*z,2);if(k[0]==='l'&&!own(c,fk))sore(c,fk,E_.x+c.face*2*z,E_.y-4*z,4*z,2);if(arm_&&!own(c,fk))sore(c,fk,E_.x,E_.y,3.6*z,2);cg=old}return}
  const it=fitOf(c,k),s=it?1:.6,q={x:A.x+(B.x-A.x)*s,y:A.y+(B.y-A.y)*s};bone(m[U],A,q);if(!it){cg=g;stumpEnd(c,q.x,q.y,5*z);cg=old;return}const metal=it.startsWith('metal'),col=metal?'#a9b6bd':it==='hook'?'#7a5230':'#a87446';g.lineCap='round';for(const [cl_,w] of[['#2f3639',metal?11:8],[col,metal?7:5]]){g.strokeStyle=cl_;g.lineWidth=w*z;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(E_.x,E_.y);g.stroke()}if(it==='hook'){g.strokeStyle='#d5dfe4';g.lineWidth=3*z;g.beginPath();g.arc(E_.x+4*c.face*z,E_.y+3*z,6*z,3.4,7.4);g.stroke()}}
const NECK=.3; /* how far the neck picture runs on below the neck joint, so the collar always covers its end */
/* the neck is an optional seventh picture, drawn behind the torso: top of the picture at the head, bottom at the body.
   It is not a part that can be hurt. When the head comes off, the lower half stays on the body */
function neckPic(c,m,bone){const I=m.neck,p=c.p,z=c.sz||1;if(!I)return;const a=p.head,b={x:p.neck.x+(p.neck.x-a.x)*NECK,y:p.neck.y+(p.neck.y-a.y)*NECK};if(!gone(c,'head'))return bone(I,a,b);
  const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,h=l*1.25,w=h*I.width/I.height,k=.52;g.save();g.translate((a.x+b.x)/2,(a.y+b.y)/2);g.rotate(Math.atan2(dy,dx)-Math.PI/2);g.scale(c.face,1);g.drawImage(I,0,I.height*k,I.width,I.height*(1-k),-w/2,h*(k-.5),w,h*(1-k));const old=cg;cg=g;stumpEnd(c,0,h*(k-.5),w*.42);cg=old;g.restore()}
/* a set with a neck picture has its torso cut at the collar, so it is drawn at the same scale as the head and a long dress stays long.
   Sitting or lying, the hem stops at the knees. Sets of six pictures are drawn as they always were */
function torsoPic(c,m,bone){const p=c.p,I=m.torso,z=c.sz||1;if(!m.neck)return bone(I,p.neck,p.hip);const dx=p.hip.x-p.neck.x,dy=p.hip.y-p.neck.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,s=44*z/m.head.height,up=l*.125,along=q=>(q.x-p.neck.x)*ux+(q.y-p.neck.y)*uy;
  const w=I.width*s,h=Math.max(l*1.25,Math.min(I.height*s,Math.max(along(p.knA),along(p.knB))+up+12*z));g.save();g.translate(p.neck.x,p.neck.y);g.rotate(Math.atan2(dy,dx)-Math.PI/2);g.scale(c.face,1);g.drawImage(I,-w/2,-up,w,h);g.restore()}
function headPic(c){if(!gone(c,'head'))return true;const m=modelOf(c);if(!m||!m.neck){const old=cg;cg=g;stumpEnd(c,c.p.neck.x,c.p.neck.y-3,6*(c.sz||1));cg=old}return false}
/* a part lying on the ground */
function drawLimb(o){const c=o.of,z=c.sz||1,m=modelOf(c);g.scale(z,z);const red=()=>chrDot(-19,0,5.5,BLOOD[c.species]||'#a3261f');
  if(o.bone){g.lineCap='round';for(const [col,w] of[['#6a6454',7],['#e6e0c8',4.6]]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(-14,0);g.lineTo(0,2);g.lineTo(14,-1);g.stroke()}return}
  if(o.part==='head'){if(m){const h=44,w=h*m.head.width/m.head.height;g.drawImage(m.head,-w/2,-h/2,w,h)}else{const K=chrLook(c),lod=Math.max(1,chrBegin(c));chrDraw(K.head,lod);chrFace(c,K,'dead',lod);chrDraw(K.front,lod);if(c.gear.head){g.translate(0,K.hatY);drawHat(c.gear.head)}}return}
  if(o.part==='hand'){if(m){const I=m.hand||m['lower-arm'],q=footSpots(I),s=m.hand?44/m.head.height:22/I.height,y0=m.hand?0:I.height*HAND.cut;g.save();g.rotate(-Math.PI/2);g.drawImage(I,0,y0,I.width,I.height-y0,-(m.hand?q.x:I.width/2)*s,-5,I.width*s,(I.height-y0)*s);g.restore()}else{const K=chrLook(c),w=K.aw;chrBegin(c);const C=K.near;for(const [q,x] of[[-.6,2],[0,2.3],[.6,2]])chrLimb(0,w*q,w*x,w*q,w*.42,w*.36,C.hd,C.hdE,2);chrLimb(0,-w*.4,w*1.1,-w*1.5,w*.42,w*.36,C.hd,C.hdE,2);chrLimb(0,0,w*.7,0,w*.95,w*.95,C.hd,C.hdE,2)}chrDot(-5,0,3.8,BLOOD[c.species]||'#a3261f');return}
  if(o.part==='foot'){if(m){const I=m.foot||m['lower-leg'],q=footSpots(I),s=m.foot?44/m.head.height:37.5/I.height,y0=m.foot?0:I.height*FOOT.cut;g.drawImage(I,0,y0,I.width,I.height-y0,-q.x*s,-6,I.width*s,(I.height-y0)*s)}else{const K=chrLook(c),lod=Math.max(1,chrBegin(c));g.scale(c.face,1);chrDraw(K.near.F,lod)}chrDot(0,-6,4.6,BLOOD[c.species]||'#a3261f');return}
  const arm=o.part==='arm',bare=!arm&&own(c,'footB'),nub=arm&&own(c,'handB');if(m){const pic=(I,x)=>{const h=27,w=h*I.width/I.height;g.save();g.translate(x,0);g.rotate(-Math.PI/2);g.drawImage(I,-w/2,-h/2,w,h);g.restore()};pic(m[arm?'upper-arm':'upper-leg'],-10);if(nub?!m.hand:bare&&!m.foot){const I=m[arm?'lower-arm':'lower-leg'],h=27,CUT=arm?HAND.cut:FOOT.cut,w=h*I.width/I.height;g.save();g.translate(10,0);g.rotate(-Math.PI/2);g.drawImage(I,0,0,I.width,I.height*CUT,-w/2,-h/2,w,h*CUT);g.restore()}else if(arm&&m.hand){pic(m['lower-arm'],8);if(!nub){const I=m.hand,q=footSpots(I),s=44/m.head.height;g.save();g.translate(18,0);g.rotate(-Math.PI/2);g.scale(s,s);g.drawImage(I,-q.x,-q.top);g.restore()}}else if(bare)pic(m['lower-leg'],8);else if(!arm&&m.foot){pic(m['lower-leg'],8);const I=m.foot,q=footSpots(I),s=44/m.head.height;g.save();g.translate(20,0);g.rotate(-Math.PI/2);g.scale(s,s);g.drawImage(I,-q.x,(FOOT.ankle+FOOT.sole)/s-q.sole);g.restore()}else pic(m[arm?'lower-arm':'lower-leg'],10);red();return}
  const K=chrLook(c),lod=Math.max(1,chrBegin(c)),p={neck:{x:-19,y:0},hip:{x:-19,y:0},elA:{x:0,y:4},haA:{x:18,y:0},elB:{x:0,y:4},haB:{x:18,y:0},knA:{x:1,y:4},ftA:{x:22,y:0},knB:{x:1,y:4},ftB:{x:22,y:0}};(arm?arm0:leg0)(c,K,p,false,lod);red()}

/* ---- hooks into the rest of the game ---- */
{const mind1=mind,act1=act,go1=go,targets1=targets,take1=take,start1=start,bite1=bite,maul1=maul,cast1=cast,swap1=swap,hand1=handOn,use1=useItem,hact1=heroAct,hstep1=heroStep,hud1=drawHud,tick1=hudTick,aim1=drawAim,soul1=showSoul,fresh1=refresh,hurtFoe1=hurtFoe,foe1=foeStep,things1=things,about0=drawWorlds;
  mind=function(c){const m0=c.memory[0];mind1(c);if(!chars.includes(c))return;if(c.memory[0]==='Patched myself up'&&m0!=='Patched myself up')treat(c);bodyStep(c)};
  act=function(c){if(c.act.type==='bandage')return bandageAct(c,c.act,1/60);return act1(c)};
  go=function(c,x,tol,run){const f=legF(c);if(f===1)return go1(c,x,tol,run);const x0=c.x,r=go1(c,x,tol,run);c.x=x0+(c.x-x0)*f;c.walk*=f;return r};
  /* without legs a body drags itself along */
  targets=function(c){if(!crawling(c)||c.pose==='lie'||c.alt>12)return targets1(c);const pose=c.pose,s=c.seatT,q=c.seat;c.pose='sit';c.seat=false;c.seatT=time+.2;const t=targets1(c);c.pose=pose;c.seatT=s;c.seat=q;const f=c.face,n0=[...t.neck],lean=c.walk>0?Math.sin(time*7)*5:0;t.neck=[t.hip[0]+f*(33+lean),t.hip[1]-20];t.head=[t.neck[0]+f*13,t.neck[1]-10];const dx=t.neck[0]-n0[0],dy=t.neck[1]-n0[1];for(const k of['elA','haA','elB','haB'])if(!(c.reach&&k==='haB'))t[k]=[t[k][0]+dx,Math.min(c.fl-2,t[k][1]+dy)];return t};
  const kit1=openKit;openKit=function(c){const had=c.inv;kit1(c);if(!had&&c.inv&&c.species!=='zombie'){const i=c.inv.indexOf(null);if(i>=0)c.inv[i]={o:newItem(c.species==='android'?'battery':'bandage'),n:3}}};
  take=function(c,o){return handsOf(c)?take1(c,o):false};
  const HANDY=['mine','build','chop','craft','gather','harvest','furnish','shoot','grudge','bow','demolish','wreck','dig'];
  start=function(c,type,o,extra){if(c.lost&&!handsOf(c)&&HANDY.includes(type)){c.wait=Math.max(c.wait,1);if(!c.act)start1(c,'wander',null,{x:cl(c.x+rnd(-200,200),50,W-50)});return}return start1(c,type,o,extra)};
  bite=function(c,o){const s=o.sick>0;c.lunge=.4;bite1(c,o);if(!s&&o.sick>0&&!o.dead){o.bitten=o.lastPart;o.bittenT=time;if(o===hero&&canCut(o))say(o,'My '+PARTN[o.bitten]+'! If I cut it off now...',4)}};
  maul=function(c,o){if(!handsOf(c))return bite(c,o);return maul1(c,o)};
  cast=function(kind,by,w,...a){const r=cast1(kind,by,w,...a);if(kind==='mend'&&w&&!w.dead&&!w.foe)treat(w,true);return r};
  swap=function(a,b){swap1(a,b);for(const k of['limb','lost','fit','bleed','bitten','bittenT','sick','hpL','lostT','splints','cleanT','painT']){const t=a[k];a[k]=b[k];b[k]=t}};
  handOn=function(c){if(c.lost&&!handsOf(c)){if(c.hold){const h=c.hold;c.hold=null;h.holder=null;objs=objs.filter(x=>x!==h)}return}return hand1(c)};
  useItem=function(c,s){const t=s.o.type,w=marked(c),o=w&&Math.abs(w.x-c.x)<95&&Math.abs(w.fl-c.fl)<70?w:c,no=q=>{if(c.sayT<=0)say(c,q);c.hcd=.35};
    if(t==='bandage'){if(!(o.bleed>0)&&!(o.limb&&PARTK.some(k=>cond(o,k)<FLESH.crippled&&!gone(o,k))))return no(o===c?'I am not bleeding.':o.name+' is not bleeding.');spend(c);o.bleed=0;o.bandaged=time;if(o.limb)for(const k in o.limb)if(o.limb[k]<FLESH.crippled)o.limb[k]=Math.min(FLESH.crippled+.02,o.limb[k]+.12);c.hcd=.8;c.reach={x:o.p.hip.x,y:o.p.hip.y-10};if(o!==c){bond(o,c,.3);remember(o,c.name+' stopped the bleeding');say(o,'Thank you.')}else say(c,'That should hold.');hudSig='';return}
    if(FITS[t]){const foot=FITS[t].foot,leg=FITS[t].leg||foot,hand=FITS[t].hand,ks=foot?['footB','footA']:leg?['legA','legB']:[...hand?['handB','handA']:[],...FITS[t].arm?['armB','armA']:[]],k=ks.find(k=>own(o,k)&&!fitOf(o,k))||ks.find(k=>own(o,k)&&fitOf(o,k)!==t);if(!k)return no(o===c?(foot?'I have no foot to replace.':'I still have '+(leg?'my legs.':hand?'my hands.':'my arms.')):o.name+' does not need that.');if(o.bleed>0)return no('The bleeding has to stop first.');const old=fitOf(o,k);spend(c);fitOn(o,k,t);if(armUse(o,'armA')>0&&!armUse(o,'armB'))swapSides(o);if(old){const q=newItem(old);if(!stash(c,q)){q.x=c.x;q.y=c.fl-30;objs.push(q)}}say(o,leg?'I can walk again.':'I have a hand again. Of a sort.',3);if(o!==c)bond(o,c,.4);c.hcd=.6;hudSig='';return}
    if((t==='medicine'||t==='potion')&&wounded(c)&&c.species!=='android'){spend(c);c.hp=1;c.sick=0;c.venom=0;treat(c);c.hpL=1;say(c,'Much better.');c.hcd=.35;hudSig='';return}
    if(t==='battery'&&c.species==='android'&&(wounded(c)||c.hp<.95||c.need.energy<.9)){spend(c);c.hp=c.need.energy=1;treat(c);c.hpL=1;say(c,'Power restored.');c.hcd=.35;hudSig='';return}
    return use1(c,s)};
  heroAct=function(c){if(!c.limb&&!c.lost)return hact1(c);const s=cur(c),t=s&&s.o?s.o.type:'fists',W_=WEP[t];if(c.hcd>0&&!(c.arc&&c.arc.W.how==='dig'))return;
    if(s&&W_){const n=handsOf(c);if(!n){swing(c,WEP.fists,reachTo(c,40));if(!(c.noHandT>time)){c.noHandT=time+8;say(c,'I have no hands. I can only kick.')}return}if(TWOHANDS.includes(t)&&(n<2||t==='bow'&&handsOf(c,true)<2)){if(!(c.noHandT>time)){c.noHandT=time+4;say(c,'I need two good hands for this.')}c.hcd=.3;return}}
    const h0=c.hcd,d0=c.digT;hact1(c);const f=1/armF(c);if(c.hcd>0&&c.hcd!==h0){c.hcd*=f;if(c.arc&&c.arc.t===0)c.arc.T*=f}if(c.digT>0&&c.digT>(d0||0))c.digT*=f};
  heroStep=function(c){const v0=c.hvy||0,x0=c.x,y0=c.fl,f=legF(c),up=keys.w||keys.arrowup||keys[' ']||pad.w;hstep1(c);
    if(f!==1){const s=f*(c.run?1/1.6*(f>.85?1.3:1):1);c.x=x0+(c.x-x0)*s;c.walk*=s;if(v0>=0&&c.hvy<-8)c.hvy*=f<.3?.35:f<.6?.68:.9}
    if(c.lost&&!handsOf(c)&&up&&c.hvy===0&&c.fl===y0-2)c.fl=y0};
  drawHud=function(){hud1();const c=hero;if(!c||!hb.hp)return;const r=hb.hp.parentNode.parentNode;r.hidden=true;r.style.display='none';const box=el('div');box.className='bodybox';const q=document.createElement('canvas');q.width=132;q.height=168;q.setAttribute('role','img');box.append(q);hb.body=q;hb.parts=el('div',null,box);hb.parts.className='parts';r.after(box);hb.cut=el('button','Cut it off',box);hb.cut.hidden=true;hb.cut.onclick=()=>{if(canCut(c)){say(c,'Do it. Do it now.',2);sever(c,c.bitten,null);hb.cut.blur()}};hb.bodySig=''};
  hudTick=function(){tick1();const c=hero;if(!c||c.ghost||!hb.body)return;bodyPanel(c,hb.body,hb.parts,'#f7f8f3');hb.cut.hidden=!canCut(c);if(!hb.cut.hidden)hb.cut.textContent='Cut off the bitten '+PARTN[c.bitten]};
  /* the name of the part you are pointing at */
  drawAim=function(){aim1();const c=hero;if(!c||c.dead||c.ax==null)return;let o=null,k=null;for(const q of chars){if(q===c||q.dead||Math.abs(q.x-c.x)>170)continue;k=partAt(q,aimX,aimY,14);if(k){o=q;break}}if(!o)return;const v=cond(o,k),s=PARTN[k]+(v<FLESH.crippled?', crippled':v<FLESH.hurt?', hurt':'');g.save();g.font='700 13px "Segoe UI",sans-serif';g.textAlign='left';g.lineWidth=3.5;g.lineJoin='round';g.strokeStyle='rgba(16,22,24,.85)';g.fillStyle=partCol(v);g.strokeText(s,aimX+14,aimY-8);g.fillText(s,aimX+14,aimY-8);g.restore()};
  showSoul=function(){soul1();const c=selected;if(!c)return;const r=live.bars.hp&&live.bars.hp.parentNode.parentNode;if(!r)return;r.firstChild.textContent=c.species==='android'?'Hull':'Blood';const box=el('div');box.className='bodybox light';const q=document.createElement('canvas');q.width=132;q.height=168;box.append(q);live.body=q;live.parts=el('div',null,box);live.parts.className='parts';r.before(box);bodyPanel(c,q,live.parts,'#1d2a2c')};
  refresh=function(){fresh1();if(selected&&live.body&&live.body.isConnected)bodyPanel(selected,live.body,live.parts,'#1d2a2c')};
  /* monsters come apart too */
  hurtFoe=function(f,by,d,ux,x,y,how){if(f.dead)return;const K=f.K,bony=['skeleton','archer','king'].includes(f.kind),man=bony||['ghoul','daemon','stalker','golem','imp'].includes(f.kind);let head=false;if(isPl(by)&&(how==='hit'||how==='cut')&&(man||K.dig)&&Math.hypot(aimX-f.p.head.x,aimY-f.p.head.y)<Math.max(20,K.r*.9)){head=true;d*=1.6}
    if(by&&by.p&&!by.foe&&(how==='hit'||how==='cut'))d*=armF(by);const h0=f.hp/K.hp;hurtFoe1(f,by,d,ux,x,y,how);if(f.dead||f.hp<=0)return;const h=f.hp/K.hp,bit=()=>{if(!bloody())return;const o=addThing('limb',f.x,f.y-K.h*.5);Object.assign(o,{part:'bone',bone:1,of:{species:'human',sz:K.r>30?1.6:1},vx:ux*3+rnd(-2,2),vy:-4,pop:0,until:time+40})};
    if(head&&R()<.3&&by.sayT<=0)number(x,y-14,0);
    if(bony&&!f.armOff&&h<.5&&h0>=.5&&how!=='magic'){f.armOff=1;bit()}if((bony||f.kind==='ghoul')&&!f.slow&&h<.28){f.slow=.45;if(bony)bit()}
    if(f.kind==='spider'){const n=Math.floor((1-h)*7);if(n>(f.legsOff||0)){f.legsOff=n;f.slow=1-.1*n;splash(f.x,f.y-14,K.col,5,ux)}}
    if(f.kind==='daemon'&&bloody())splash(x,y,'#f08a2e',8,ux)};
  foeStep=function(f){const x0=f.x;foe1(f);if(f.slow&&!f.dead&&!f.K.dig&&!(f.limp>0))f.x=x0+(f.x-x0)*f.slow;if(f.K.dig&&f.hp<f.K.hp&&f.tr.length){const n=Math.max(10,Math.round((f.K.s>2?60:34)*(.35+.65*f.hp/f.K.hp)));if(f.tr.length>n){const [x,y]=f.tr[n];f.tr.length=n;if(bloody()&&!SOLID(at_(x,y)))splash(x,y,f.K.col,3)}}};
  things=function(){things1();if((gridT&31)===0&&objs.some(o=>o.type==='limb'&&o.until<time))objs=objs.filter(o=>!(o.type==='limb'&&o.until<time))};
  drawWorlds=async function(msg){await about0(msg);const box=screen_.firstChild;if(!box)return;el('h2','Blood',box);const r=el('div',null,box);r.className='acts';for(const [k,n] of[['full','Full'],['some','Some'],['off','None']]){const b=el('button',n,r);b.style.marginRight='8px';b.setAttribute('aria-pressed',GORE===k);if(GORE===k)b.className='go';b.onclick=()=>{GORE=k;try{localStorage.setItem('soul-gore',k)}catch{}for(const q of r.children){q.className='';q.setAttribute('aria-pressed','false')}b.className='go';b.setAttribute('aria-pressed','true')}}el('p','Bodies break the same way whatever you choose. This only sets how much of it you see.',box)}}

/* ---- the little body on the screen ---- */
const partCol=v=>v>=.95?'#8fcf9a':v>=FLESH.hurt?'#c9d987':v>=FLESH.crippled?'#f0b94a':'#e2604a';
{const s=document.createElement('style');s.textContent='.bodybox{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin:2px 0 6px}.bodybox canvas{position:static;inset:auto;width:66px;height:84px;cursor:default;touch-action:auto}.bodybox .parts{flex:1;min-width:0;font-size:12.5px;line-height:1.35}.bodybox .parts div{margin:1px 0}.bodybox .parts .bad{color:#ff9d8a;font-weight:600}.bodybox.light .parts .bad{color:#a83222}.bodybox button{flex-basis:100%;background:#8e3b30;pointer-events:auto}.bodybox button[hidden]{display:none}';document.head.append(s)}
function bodyPanel(c,q,list,ink){const sig=PARTK.map(k=>gone(c,k)?'x'+fitOf(c,k):Math.round(cond(c,k)*12)).join()+Math.round(c.hp*40)+(c.bleed>0?Math.round(time*3)%2:'')+c.dead+c.bitten+(c.sick>0)+(c.venom>0)+(c.cleanT>time)+(c.painT>time?Math.ceil((c.painT-time)/60):'')+(c.splints?Object.keys(c.splints).join():'');if(q.sig===sig)return;q.sig=sig;const x=q.getContext('2d');x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,66,84);
  const R_=(k,a,b,w,h,r)=>{const off=gone(c,k),it=fitOf(c,k);x.beginPath();x.roundRect(a,b,w,h,r);if(off&&!it){x.setLineDash([2.5,2.5]);x.strokeStyle='rgba(226,96,74,.8)';x.lineWidth=1.3;x.stroke();x.setLineDash([]);return}x.fillStyle=it?FITS[it].col:partCol(cond(c,k));x.fill();if(c.sick>0&&c.bitten===k){x.strokeStyle='#7fae3a';x.lineWidth=2.4;x.stroke()}};
  R_('head',15,2,16,16,8);R_('torso',13,20,20,28,5);R_('armA',4,21,7,20,3.5);R_('armB',35,21,7,20,3.5);R_('handA',3.5,42,8,8,4);R_('handB',34.5,42,8,8,4);R_('legA',13,50,9,22,4);R_('legB',24,50,9,22,4);R_('footA',9,74,13,7,3);R_('footB',24,74,13,7,3);
  /* the blood that is left */const v=cl(c.hp);x.save();x.beginPath();x.moveTo(56,20);x.bezierCurveTo(60,29,65,34,65,41);x.arc(56,41,9,0,Math.PI);x.bezierCurveTo(47,34,52,29,56,20);x.closePath();x.fillStyle='rgba(130,130,130,.35)';x.fill();x.clip();x.fillStyle=c.species==='android'?'#f2b950':c.species==='alien'?'#5fd18a':'#d1392e';x.fillRect(46,50-30*v,20,31*v);x.restore();if(c.bleed>0&&Math.round(time*3)%2){x.fillStyle='#d1392e';x.beginPath();x.arc(56,58,3,0,7);x.fill()}
  list.replaceChildren();const add=(t,bad)=>{const d=el('div',t,list);if(bad)d.className='bad'};add((c.species==='android'?'Power ':'Blood ')+Math.round(v*100)+'%',v<.35);if(c.dead){add('Dead',1)}else if(c.bleed>0)add(c.species==='android'?'Leaking power':c.bleed>.03?'Bleeding badly':'Bleeding',1);if(c.sick>0)add('Infected',1);if(c.venom>0)add('Poisoned',1);if(c.cleanT>time)add('Wounds clean');if(c.splints)add('Splinted: '+Object.keys(c.splints).map(k=>PARTN[k]).join(', '));if(c.painT>time)add('Painkiller, '+Math.ceil((c.painT-time)/60)+' min');
  const seen=[];for(const k of PARTK){if(LIMBOF[k]&&own(c,LIMBOF[k]))continue;const n=capital(PARTN[k]);if(gone(c,k))seen.push([n+(fitOf(c,k)?': '+fitOf(c,k):' lost'),!fitOf(c,k)]);else{const w=cond(c,k);if(w<FLESH.hurt)seen.push([n+(w<FLESH.crippled?' crippled':' hurt'),w<FLESH.crippled])}}for(const [t,b] of seen.slice(0,5))add(t,b);if(!seen.length&&!(c.bleed>0)&&!c.dead)add('Unhurt')}
