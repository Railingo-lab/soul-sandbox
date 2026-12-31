/* ================= Creative and Survival =================
   Creative is the game as it was. In Survival you live as one soul, see only what
   it sees, and when it dies you drift as a ghost until you find a new host.
   Every number that sets how hard this is sits in GHOST and HOST below. */
const GHOST={sight:270,      /* how far a ghost sees, in pixels (a person is about 110 tall) */
  time:120,                  /* seconds before a ghost fades away */
  speed:3.4,hurry:1.7,       /* pixels per tick, and how much faster (and faster fading) with Shift */
  wall:5,                    /* walls up to this many blocks thick can be passed; deeper rock cannot */
  nightFade:.5,              /* fading at night, compared with day */
  refill:7,refillNear:150,   /* seconds won back per second near graves and haunted ruins, and how near */
  above:750,                 /* how high over the ground a ghost can float */
  reach:75};                 /* how close a host must be */
const HOST={base:.22,brave:.5,ruler:.55,   /* what makes a soul strong willed */
  weak:.45,asleep:.35,grief:.25,young:.15, /* what makes it easy to enter */
  easy:.35,hard:.8,                        /* below easy: gives way. above hard: very strong */
  seconds:1.3,struggle:4.5,                /* time to enter the easiest soul, and how much longer a strong one takes */
  cost:5,thrown:.3,thrownCost:10,          /* extra fading while it fights back, chance per second to be thrown out, and its cost */
  never:['android','zombie'],              /* bodies a ghost cannot enter */
  suspicious:200,bondLoss:.035,            /* for this many seconds loved ones may notice something is off */
  settle:300,slip:2.6};                    /* a host resists half as much after this long, and seizes control for this long */
let me=null;/* the player's own story: {name,own,host,since,strain,slip,bodies,deaths,lastX,lastY} */
const survival=()=>MODE==='survival',spirit=()=>hero&&hero.ghost?hero:null;
KEEPS.play=[()=>({hero:hero&&!hero.ghost?hero.id:0,ghost:spirit(),me}),v=>{KEEPS.play.got=v||{}}];
EXTRA.push({get:()=>seenT&&(survival()||hero)?{seen:seenT}:{}});
AFTERLOAD.push(s=>{const v=KEEPS.play.got||{};KEEPS.play.got=null;if(NET.client){me=null;sight=null;seenT=null;return}sight=null;if(seenT)seenT.fill(0);if(s.raw.seen&&s.raw.seen.length===N_){seenT=seenT||new Uint8Array(N_);seenT.set(s.raw.seen)}
  me=survival()?{name:'',own:true,host:0,since:time,strain:0,slip:0,bodies:[],deaths:0,...v.me}:null;const up_=v.hero&&away.find(a=>a.c&&a.c.id===v.hero);if(up_){away=away.filter(a=>a!==up_);giveBack(up_,cl(up_.x,LX0+100,LX1-100),surfaceY(up_.x)-160,1)}const c=v.hero&&chars.find(q=>q.id===v.hero);
  if(survival()&&!seenT)seenT=new Uint8Array(N_);if(c&&!c.dead&&alive(c))wearSoul(c,true);else if(survival())v.ghost&&v.ghost.ghost?wearGhost(v.ghost):becomeGhost(c||{name:me.name||'Lost soul',species:'human',x:cam.x,fl:cam.y})});
/* step into a body without the usual fuss */
function wearSoul(c,quiet){const mem=[...c.memory],s=c.say,t=c.sayT,a=c.act;hero=null;if(seenT)seenT.who=c.id;c.arr=0;takeOver(c);cam.z=1;if(quiet){c.memory=mem;c.say=s;c.sayT=t}}
FRESH.push(()=>{me=null;sight=null;if(seenT)seenT.fill(0);if(!survival()){let t=null;try{t=localStorage.getItem('soul-tour')}catch{}if(!t)setTimeout(()=>{if(!onScreen)tour()},300);return}
  if(!seenT)seenT=new Uint8Array(N_);const l=chars.filter(c=>c.species==='human'&&!c.dead&&Math.abs(c.x-villages[0].x)<3000).sort((a,b)=>Math.abs(a.age-20)-Math.abs(b.age-20)),c=l.find(q=>!q.royal)||l[0]||chars[0];
  me={name:firstName||c.name,own:true,host:c.id,since:time,strain:0,slip:0,bodies:[],deaths:0};if(firstName)c.name=firstName;firstName='';c.arr=0;wearSoul(c,true);say(c,'So this is my life.',3);const was=paused;
  showCard('You are '+c.name,'This is the only body you have, and you see only what these eyes see. Places you have been stay on your map. Press M for the whole of it. If you die, your ghost can go looking for a new host.',[['Begin',null,1]])});
let firstName='';

/* ---- dying, and the ghost ---- */
function becomeGhost(c){const p={};for(const k of P){const q=c.p&&c.p[k];p[k]={x:q?q.x:c.x,y:q?q.y:c.fl-50,px:0,py:0}}if(c.inv)leaveSack(c);
  const G={ghost:true,dead:true,id:0,name:me.name||c.name,species:c.species==='zombie'?c.was||'human':c.species,tg:{...(c.tg||{})},x:c.x,y:(p.neck.y||c.fl-60)-10,fl:c.fl,face:c.face||1,p,vx:0,vy:0,ph:0,left:GHOST.time,hold_:0,bag:{},gear:{},need:{},trait:{},bond:{},memory:[],powers:[],inv:null,hold:null,sz:1};
  me.deaths++;me.bodies.unshift({name:c.name,sp:c.species,year:Math.floor(time/YEAR)+1});me.bodies.length=Math.min(me.bodies.length,20);me.lastX=c.x;me.lastY=c.fl;me.host=0;me.strain=me.slip=0;note(c.name+' is gone. You are not.');wearGhost(G)}
function wearGhost(G){boxT=null;opened=false;picked=-1;hero=null;setTool(null);select(null);hero=G;heroGone=0;held=held2=0;follow=null;sight=null;for(const k in pad)pad[k]=0;for(const q of[bar,panel,zoomer,hint,undoB])if(q)q.classList.add('off');cam.z=cl(cam.z,.9,1.2);ghostHud();hud.hidden=false;resize()}
const thick=(x,y,dx,dy)=>{if(!SOLID(at_(x,y)))return 0;let n=1;for(const u of[-1,1])for(let k=1;k<=GHOST.wall+1;k++){if(!SOLID(at_(x+dx*u*k*CS,y+dy*u*k*CS)))break;n++}return n};
const nearHaunt=G=>objs.some(o=>o.type==='grave'&&Math.hypot(o.x-G.x,o.y-G.y)<GHOST.refillNear)||ruins.some(r=>G.x>r.a-60&&G.x<r.b+60&&Math.abs(G.y-surfaceY(G.x))<420);
/* how hard a soul is to enter: about 0 for someone at death's door, above 1 for a brave ruler */
function will(c){const ruler=c.royal||realms.some(r=>r.leader===c.id);return Math.max(.04,HOST.base+HOST.brave*(c.trait.brave??.5)+(ruler?HOST.ruler:0)-HOST.weak*(1-cl(c.hp))-(c.pose==='lie'||c.limp>0?HOST.asleep:0)-(c.mood<.35?HOST.grief:0)-(young(c)?HOST.young:0))}
const willWord=w=>w<HOST.easy?'gives way easily':w<HOST.hard?'will resist':'very strong willed';
const canHost=c=>!c.dead&&alive(c)&&!(c.arr>0)&&!HOST.never.includes(c.species)&&!c.taken;
function ghostStep(G,dt){const up=keys.w||keys.arrowup||keys[' ']||pad.w,dn=keys.s||keys.arrowdown||pad.s,u=(keys.d||keys.arrowright||pad.d?1:0)-(keys.a||keys.arrowleft||pad.a?1:0),v=(dn?1:0)-(up?1:0),fast=keys.shift||pad.r,q=GHOST.speed*(fast?GHOST.hurry:1)/(u&&v?1.414:1);
  G.vx+=(u*q-G.vx)*.12;G.vy+=(v*q-G.vy)*.12;if(u)G.face=u;G.ph+=.05;const stuck=thick(G.x,G.y,1,0)>GHOST.wall&&thick(G.x,G.y,0,1)>GHOST.wall;
  const X=cl(G.x+G.vx,40,W-40),Y=cl(G.y+G.vy,Math.max(60,surfaceY(cl(G.x,0,W-1))-GHOST.above),HELL*CS);
  if(stuck||thick(X,G.y,1,0)<=GHOST.wall)G.x=X;else G.vx*=-.2;if(stuck||thick(G.x,Y,0,1)<=GHOST.wall)G.y=Y;else G.vy*=-.2;
  G.fl=G.y+60;for(const k of P){G.p[k].x=G.x;G.p[k].y=G.y}
  G.haunt=(gridT&7)===0?nearHaunt(G):G.haunt;if(G.haunt)G.left=Math.min(GHOST.time,G.left+GHOST.refill*dt);else G.left-=dt*(fast&&(u||v)?GHOST.hurry:1)*(night()>.5?GHOST.nightFade:1);
  /* the nearest soul, and trying to enter it */
  let t=null,bd=GHOST.reach;for(const c of chars){if(c.dead||!alive(c)||c.arr>0)continue;const d=Math.hypot(c.x-G.x,c.p.neck.y+18-G.y);if(d<bd){bd=d;t=c}}
  if(G.t!==t){G.t=t;G.hold_=0;G.will=0}if(t){G.will=will(t);if((keys.e||pad.e)&&canHost(t)){const w=G.will;G.hold_+=dt/(HOST.seconds+HOST.struggle*w);G.left-=dt*HOST.cost*Math.max(0,w-HOST.easy);if(t.act)release(t);t.wait=Math.max(t.wait,.4);t.walk=0;if(R()<.12)fx.push({x:t.x+rnd(-20,20),y:t.p.neck.y+rnd(-20,50),vx:0,vy:-.7,t:.8,col:'#bfe6f2',float:1});
      if(w>=HOST.easy&&R()<HOST.thrown*w*dt&&G.hold_>.15){G.hold_=0;G.left-=HOST.thrownCost;G.vx=(Math.sign(G.x-t.x)||1)*9;G.vy=-3;G.x+=G.vx*3;ring(t.x,t.p.neck.y,'#bfe6f2',70);say(t,pick(['Get out of my head!','No! This is mine!','Who is there?!']),2.6);remember(t,'Something tried to climb inside me');feel(t,-.1);note(t.name+' threw you out.');return}
      if(R()<.02&&t.sayT<=0)say(t,pick(['So cold...','Who is there?','My hands...','Something is wrong.']),1.6);if(G.hold_>=1){enterHost(t);return}}else G.hold_=Math.max(0,G.hold_-dt*.8)}
  if(G.left<=0)fadeOut(G)}
/* the host keeps their own skills, languages, friends and enemies. Your things stay in the sack where you fell */
function enterHost(c){const G=spirit();if(!c.inv){c.inv=Array(INV).fill(null);c.at=0;c.inv[0]={o:newItem('pickaxe'),n:1};if(c.blade)c.inv[1]={o:newItem('sword'),n:1};c.blade=0}
  const old=G?G.name:'';Object.assign(me,{own:false,host:c.id,since:time,strain:0,slip:0,sus:0});wearSoul(c,true);remember(c,'Lost myself, and something else looked out');say(c,'I... I am awake.',3);ring(c.x,c.p.neck.y,'#bfe6f2',80);note('You are '+c.name+' now. The body remembers its own friends.');saveWorld()}
/* faded away: wake as a newborn, somewhere far off */
function fadeOut(G){const far=c=>Math.abs(c.x-G.x)>4000,kids=chars.filter(c=>canHost(c)&&young(c)&&far(c)).sort((a,b)=>a.age-b.age);let c=kids[0]&&kids[0].age<4?kids[0]:null;
  if(!c){const l=chars.filter(a=>a.mate&&a.mate>a.id&&canHost(a)&&grown(a)&&far(a)&&byId(a.mate)&&canHost(byId(a.mate)));if(l.length){const a=pick(l);c=birth(a,byId(a.mate))}}
  if(!c)c=kids[0];if(!c){const v=villages.filter(v=>Math.abs(v.x-G.x)>4000),x=(v.length?pick(v).x:cl(W-G.x,LX0+500,LX1-500))+rnd(-200,200);c=addBeing(pick(['human','dwarf','elf','orc']),x);c.arr=0;c.age=2;c.sz=.48;c.grown=0;const t=towns.find(t=>Math.abs(t.x-x)<1500);if(t)c.town=t.id}
  Object.assign(me,{own:true,name:c.name,host:c.id,since:time,strain:0,slip:0});if(!c.inv){c.inv=Array(INV).fill(null);c.at=0}wearSoul(c,true);ring(c.x,c.p.neck.y,'#fffbe0',90);saveWorld();
  showCard('A new life','Your ghost faded away, and somewhere far off a child opened their eyes. You are '+c.name+' now. Nothing you carried came with you.',[['Begin again',null,1]])}

/* ---- living in someone else's body ---- */
const settled=()=>me?1/(1+(time-me.since)/HOST.settle):1;
function strainBy(d){if(!me||me.own)return;me.strain=cl(me.strain+d*settled(),0,1.2)}
function hostStep(c,dt){if(me.host!==c.id)me.host=c.id;if(me.own)return;const kind=c.trait.kind??.5,brave=c.trait.brave??.5;
  if(me.slip>0){me.slip-=dt;return}me.strain=Math.max(0,me.strain-dt/70);
  if(brave<.35&&(gridT&3)===0){const f=foes.find(f=>f.kind!=='ghost'&&Math.hypot(f.x-c.x,f.y-c.fl)<240)||chars.find(z=>!alive(z)&&!z.dead&&Math.hypot(z.x-c.x,z.fl-c.fl)<240);if(f){strainBy(dt*4*.07*(1-brave));me.fear=f.x;if(me.strain>.5&&c.sayT<=0&&R()<.05)say(c,'Please. Let us go.',2)}}
  if(me.strain>=1){me.strain=.35;me.slip=HOST.slip;me.dir=me.fear!=null&&Math.abs(me.fear-c.x)<500?Math.sign(c.x-me.fear)||1:0;me.fear=null;held=held2=0;say(c,pick(['No! My hands. Mine!','Stop. Stop it!','I will not!']),2.6);note(c.name+' has taken back control for a moment.')}
  /* the ones who love this body may notice */
  if((time-me.since)<HOST.suspicious&&R()<dt/9){const l=chars.filter(o=>o!==c&&grown(o)&&o.limp<=0&&(o.bond[c.id]||0)>.3&&Math.abs(o.x-c.x)<230&&Math.abs(o.fl-c.fl)<80&&o.sayT<=0);if(l.length){const o=pick(l);o.face=Math.sign(c.x-o.x)||1;o.wait=Math.max(o.wait,1.5);say(o,pick(['You are not yourself today.','Why do you look at me like that?','You walk differently.','Is that really you, '+c.name+'?','Your eyes are strange.']),3);bond(o,c,-HOST.bondLoss);remember(o,c.name+' has been acting strangely')}}}
{const step2=step,hero2=heroStep,wound2=wound,cam2=heroCam,look2=look,leave2=leaveSoul,use2=useNear,hud2=drawHud,tick2=hudTick,inv2=toggleInv,fog2=drawFog,draw2=draw,log2=log;
  step=function(){step2();if(!survival()||!hero||!me)return;if(spirit()){ghostStep(hero,1/60);return}const c=hero;
    if(c.taken){for(const a of away)if((a.c||a.cap)===c)a.t=Math.min(a.t,time+8);return}
    if(!chars.includes(c)||c.dead||!alive(c)){becomeGhost(c);return}hostStep(c,1/60)};
  heroStep=function(c){if(!(me&&me.slip>0&&survival()))return hero2(c);/* the host moves by itself for a moment */const old={...keys};for(const k in keys)keys[k]=false;held=held2=0;if(me.dir>0)keys.d=true;else if(me.dir<0)keys.a=true;hero2(c);for(const k in keys)keys[k]=false;Object.assign(keys,old)};
  /* a kind host will not always strike a friend */
  wound=function(c,by,...a){if(survival()&&by&&by===hero&&me&&!me.own&&c&&!c.foe&&alive(c)&&!c.dead){const kind=by.trait.kind??.5,love=by.bond[c.id]||0;if(love>.3&&kind>.5&&R()<.55*settled()){strainBy(.22);if(by.sayT<=0)say(by,pick(['No. Not '+c.name+'.','I will not hurt them.','Not them!']),2);return}strainBy(.1+.25*kind*Math.max(0,.3+love))}return wound2(c,by,...a)};
  heroCam=function(){const G=spirit();if(!G){if(survival()&&hero&&(hero.taken||!chars.includes(hero)||hero.dead||!alive(hero)))return;return cam2()}cam.z=cl(cam.z,.7,2.5);cam.x+=(G.x-cam.x)*.12;cam.y+=(G.y-cam.y)*.12;if(Math.hypot(G.x-cam.x,G.y-cam.y)>900){cam.x=G.x;cam.y=G.y}clampCam();if((sightT++&1)===0||!sight)look()};
  look=function(){const G=spirit();if(!G)return look2();const hh=viewH()/2/cam.z,hw=innerWidth/2/cam.z;sx0=Math.floor((cam.x-hw)/CS)-2;sy0=Math.floor((cam.y-hh)/CS)-2;const w=Math.ceil(hw*2/CS)+5,h=Math.ceil(hh*2/CS)+5;if(w!==sw||h!==sh_||!sight){sw=w;sh_=h;sight=new Uint8Array(w*h);fogC.width=w;fogC.height=h;fogI=fogX.createImageData(w,h)}
    const D=fogI.data,r=GHOST.sight*(.55+.45*cl(G.left/GHOST.time*2)),X=G.x-sx0*CS,Y=G.y-sy0*CS;for(let b=0;b<sh_;b++)for(let a=0;a<sw;a++){const d=Math.hypot(a*CS+5-X,b*CS+5-Y)/r,j=b*sw+a,gx=a+sx0,gy=b+sy0,ok=gx>=0&&gy>=0&&gx<CW&&gy<CH;let v=d<.45?0:d>1?255:Math.round((d-.45)/.55*255);if(ok&&v<150)seenT[gy*CW+gx]=1;sight[j]=v;if(v>226&&ok&&seenT[gy*CW+gx])v=226;const k=j*4;D[k]=20;D[k+1]=30;D[k+2]=38;D[k+3]=v}fogX.putImageData(fogI,0,0)};
  drawFog=function(){const G=spirit();if(!G)return fog2();const [a,b]=VX(),y0=cam.y-viewH()/cam.z,H=viewH()*2/cam.z;/* the world of the living, washed out */g.save();g.globalCompositeOperation='saturation';g.globalAlpha=.78;g.fillStyle='#808080';g.fillRect(a,y0,b-a,H);g.globalCompositeOperation='source-over';g.globalAlpha=.16;g.fillStyle='#9fc4d6';g.fillRect(a,y0,b-a,H);g.restore();fog2();
    g.save();g.globalAlpha=1;g.translate(G.x,G.y+45);g.scale(G.face,1);const k=cl(.35+G.left/GHOST.time);const ph=G.ph;g.filter='opacity('+Math.round(k*100)+'%) drop-shadow(0 0 5px #123a50)';for(let n=0;n<3;n++){g.save();drawGhost({ph,t:0,was:G.species});g.restore()}g.restore();
    const t=G.t;if(t){const y=t.p.head.y-46,ok=canHost(t);g.save();g.textAlign='center';g.font='700 15px "Segoe UI",sans-serif';const s=!ok?t.name+(t.species==='android'?': there is no soul to push aside':': cannot be entered'):t.name+': '+willWord(G.will);const w=g.measureText(s).width+20;g.fillStyle='rgba(14,22,28,.86)';g.beginPath();g.roundRect(t.x-w/2,y-17,w,25,7);g.fill();g.fillStyle=!ok?'#a9b3b6':G.will<HOST.easy?'#a9e6b0':G.will<HOST.hard?'#f2cf7a':'#f09a86';g.fillText(s,t.x,y+1);if(G.hold_>0){g.lineWidth=6;g.strokeStyle='rgba(14,22,28,.7)';g.beginPath();g.arc(t.x,t.p.neck.y+18,52,0,7);g.stroke();g.strokeStyle='#bfe6f2';g.beginPath();g.arc(t.x,t.p.neck.y+18,52,-1.57,-1.57+6.283*Math.min(1,G.hold_));g.stroke()}g.restore()}};
  leaveSoul=function(){if(!survival())return leave2();if(!card.hidden&&card.className==='pause'){card.hidden=true;setPause(false);return}pauseMenu()};
  useNear=function(){if(!spirit())use2()};toggleInv=function(){if(!spirit())inv2()};
  drawHud=function(){if(spirit())return ghostHud();hud.classList.remove('touch');hud2();if(!survival())return;const a=hud.querySelector('.me'),b=[...a.querySelectorAll('button')].find(b=>b.textContent==='Leave body');if(b){b.textContent='Menu';b.onclick=pauseMenu}if(hb.tip)hb.tip.textContent=hb.tip.textContent.replace('Esc leave','M map · P elements · Esc menu').replace('S down (C on planks)','S down').replace('pick up, talk','use').replace('place pixels','place').replace('1 to 0 or wheel','1 to 0').replace('Click: use what you hold','Click: use').replace('E use, pick up, open a store','E use or pick up');
    hb.grip=null;if(me&&!me.own){const r=el('div',null,a);r.className='row';el('span','Grip',r);r.title='How firmly you hold this body. Acting against its nature loosens it.';const t=el('div',null,r);t.className='track';hb.grip=el('i',null,t);hb.grip.style.background='#bfe6f2';a.insertBefore(r,b)}};
  hudTick=function(){const G=spirit();if(G){if(hb.fade){hb.fade.style.width=Math.round(cl(G.left/GHOST.time)*100)+'%';hb.say.textContent=G.haunt?'This place remembers the dead. You feel stronger.':G.left<25?'You are almost gone.':G.t?canHost(G.t)?'Hold E to enter '+G.t.name+'.':'You cannot enter this one.':sense_(G)}return}tick2();if(hb.grip&&me)hb.grip.style.width=Math.round(cl(1-me.strain)*100)+'%'};
  /* only news of your own people reaches you */
  log=function(s,col,loud){if(survival()&&loud){const c=hero&&!hero.ghost?hero:null,t=c&&townOf(c),r=t&&realmOf(t);loud=!!(c&&(s.includes(c.name)||t&&s.includes(t.name)||r&&s.includes(r.name)))}return log2(s,col,loud)};
  draw=function(){draw2();if(survival()&&hero&&!onScreen)drawKnown()}}
/* a ghost feels the living, but not how far */
function sense_(G){const c=near({x:G.x,fl:G.y},chars.filter(canHost),9000);return!c?'You feel nobody near.':Math.abs(c.x-G.x)<200?c.fl>G.y?'You feel a living soul below you.':'You feel a living soul close by.':'You feel a living soul to the '+(c.x>G.x?'right':'left')+'.'}
function ghostHud(){const G=hero;hud.replaceChildren();for(const k in hb)delete hb[k];hudSig='';hud.classList.toggle('touch',touchy);hud.classList.remove('boxed');const a=el('div',null,hud);a.className='me';el('h2',G.name,a);el('p','A ghost, looking for a host',a);const r=el('div',null,a);r.className='row';el('span','Strength',r);const t=el('div',null,r);t.className='track';hb.fade=el('i',null,t);hb.fade.style.background='#bfe6f2';hb.say=el('p','',a);hb.say.style.marginTop='8px';el('p','',a);const b=el('button','Menu',a);b.onclick=pauseMenu;
  if(!touchy){hb.tip=el('p','W A S D drift · Shift hurry, but fade faster · Hold E beside a living soul to enter · Graves and ruins give strength · Thin walls are no wall to you · M map · P elements · Esc menu',hud);hb.tip.className='tip'}
  else{const p=el('div',null,hud);p.className='pad';for(const [k,t] of[['a','◀'],['d','▶'],['w','▲'],['s','▼'],['r','Hurry'],['e','Enter']]){const q=el('button',t,p);q.onpointerdown=e=>{e.preventDefault();pad[k]=1};q.onpointerup=q.onpointerleave=q.onpointercancel=()=>pad[k]=0}}}
function pauseMenu(){setPause(true);showCard('Paused',world?world.name+', year '+(Math.floor(time/YEAR)+1)+(me&&me.deaths?'. You have died '+me.deaths+(me.deaths===1?' time.':' times.'):'.'):'',[['Worlds',()=>{setPause(false);openWorlds()}],['Save',()=>{setPause(false);saveWorld(true)}],['Resume',()=>setPause(false),1]],'pause')}

/* ---- the map of what you have seen ---- */
let MAPBOX=null,bigMap=false,knownT=0,knownBig=false;const knownC=document.createElement('canvas');
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&survival()&&hero&&!e.repeat&&!onScreen){bigMap=!bigMap;knownT=0}});
function drawKnown(){const c=hero,x0=c.x/CS,y0=(c.ghost?c.y:c.fl-50)/CS,big=bigMap,mw=big?840:200,mh=big?120:120,st=big?20:3;let ax=big?0:Math.floor(x0-mw*st/2),ay=big?0:Math.floor(y0-mh*st/2);
  if(knownBig!==big||knownT--<=0){knownT=big?60:20;knownBig=big;knownC.ax=ax;knownC.ay=ay;if(knownC.width!==mw||knownC.height!==mh){knownC.width=mw;knownC.height=mh}const m=knownC.getContext('2d'),I=m.createImageData(mw,mh),D=I.data;
    for(let b=0;b<mh;b++)for(let a=0;a<mw;a++){const z=(b*mw+a)*4,X=ax+a*st,Y=ay+b*st;D[z]=20;D[z+1]=26;D[z+2]=30;D[z+3]=255;if(X<0||Y<0||X>=CW||Y>=CH)continue;let i=-1;if(big){for(let v=2;v<st&&i<0;v+=5)for(let u=2;u<st;u+=5)if(seenT[(Y+v)*CW+X+u]){i=(Y+v)*CW+X+u;break}}else if(seenT[Y*CW+X])i=Y*CW+X;else if(X+1<CW&&Y+1<CH&&seenT[(Y+1)*CW+X+1])i=(Y+1)*CW+X+1;if(i<0)continue;
      const t=T[i],gx=i%CW,q=t===M.wallpaper?[226,206,170]:t?PAL[reg[gx]][t]:(i-gx)/CW*CS>surf[gx]?[58,48,48]:REG[reg[gx]].sky;D[z]=q[0];D[z+1]=q[1];D[z+2]=q[2]}m.putImageData(I,0,0)}
  ax=knownC.ax;ay=knownC.ay;const d=devicePixelRatio||1,free_x=innerWidth>900?240:0,w=big?Math.min(innerWidth-40-free_x,1200):innerWidth<=640?120:220,h=w*mh/mw,x=big?(innerWidth>1700?(innerWidth-w)/2:free_x+(innerWidth-free_x-w)/2):innerWidth-w-14,y=big?Math.max(14,(innerHeight-h)/2-40):14,kx=w/mw/st,ky=h/mh/st;if(!big&&(shopT||boxT||makeAt||TRADE))return;MAPBOX={x,y,w,h};g.save();g.setTransform(d,0,0,d,0,0);g.globalAlpha=.95;g.fillStyle='rgba(22,30,32,.92)';g.beginPath();g.roundRect(x-5,y-5,w+10,h+10,7);g.fill();g.imageSmoothingEnabled=false;g.drawImage(knownC,x,y,w,h);g.beginPath();g.rect(x,y,w,h);g.clip();g.globalAlpha=1;
  const dot=(X,Y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x+(X/CS-ax)*kx,y+(Y/CS-ay)*ky,r,0,7);g.fill()};if(!big)for(const o of chars)if(o!==c&&!o.dead&&inSight(o.p.hip.x,o.p.hip.y))dot(o.x,o.fl-50,2.4,alive(o)?'#f2b950':'#8fbf5a');if(me&&me.lastX!=null)dot(me.lastX,me.lastY-20,3.4,'#e0604a');dot(c.x,y0*CS,4.6,'#fff');dot(c.x,y0*CS,3,c.ghost?'#7fc4e8':'#c8553d');g.restore()}
