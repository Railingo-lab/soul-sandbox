/* ================= sharks, jellyfish and the Kraken =================
   All of them are monsters (foes) with K.swim, stepped here. They live only in deep sea water, near players, and never touch the shallows.
   The Kraken: a body and eight arms. Each arm is a monster of its own, tied to the body by f.of and numbered by f.n, so an arm can be cut off.
   The machine that hosts the world decides everything; a player who is held follows the arm on their own machine (f.grab = their id). */
const SEAFOE={deep:150,near:2600,far:3800,sharks:2,jellies:4,every:4,smell:1000,rest:1.7,sting:3.5};
const KRAKEN={wake:760,dive:480,after:7,warn:2300,leash:1700,arms:8,reach:740,under:390,close:190,busy:2,aim:.8,lash:21,hold:4.5,pull:2.1,letgo:.2,tip:6,need:3,ink:7,flee:3.2,gone:10,armor:.1,least:.22};
Object.assign(FOES,{shark:{n:'Shark',a:'a shark',r:30,h:34,hp:1.3,v:3.3,dmg:.2,rate:1.1,reach:58,see:540,fly:1,swim:1,th:1.6,m:1.6,top:26,col:'#a3343a',d:[1e9,1e9],why:'Smells blood from far away. It leaves boats alone.'},
  jelly:{n:'Jellyfish',a:'a jellyfish',r:17,h:26,hp:.3,v:.6,dmg:.05,rate:1.6,reach:36,see:10,fly:1,swim:1,th:.2,m:.5,top:34,col:'#e6a8dc',d:[1e9,1e9],why:'It only drifts. Its sting makes you slow.'},
  kraken:{n:'Kraken',a:'the Kraken',r:84,h:150,hp:9,v:2.6,dmg:.2,rate:2.4,reach:105,see:1,fly:1,swim:1,th:5,m:40,top:150,col:'#2a3f9a',d:[1e9,1e9],why:'It sleeps in the deepest part of the sea. Cut its arms off first: they shield its body.'},
  krakenarm:{n:"Kraken's arm",a:'an arm of the Kraken',r:19,h:16,hp:1.7,v:6,dmg:.1,rate:3,reach:46,see:1,fly:1,swim:1,arm:1,s:1.15,th:1.9,m:30,col:'#2a3f9a',d:[1e9,1e9],why:'Hurt it and it lets go.'}});
Object.assign(CLAWS,{shark:'bite',jelly:'burn',kraken:'bite',krakenarm:'blunt'});
Object.assign(WEAK,{shark:{stab:1.25,pierce:1.2,blunt:.8,burn:.5,shock:1.6},jelly:{shock:.1,cut:1.3,burn:.6},kraken:{stab:1.25,pierce:1.15,blunt:.8,burn:.5,shock:1.4,cold:.8},krakenarm:{cut:1.45,stab:.9,pierce:.75,blunt:.65,burn:.7,shock:1.2}});
Object.assign(SPOILS,{shark:[['meat',1],['meat',.6],['leather',.5]]});
Object.assign(SPOT,{shark:['Shark!','A fin! Get out of the water!'],kraken:['What IS that?','The sea is moving!'],krakenarm:['An arm! A huge arm!']});
let krakenT=0,PRIZE=null;KEEPS.krakenT=[()=>krakenT,v=>{krakenT=v||0},()=>0];AFTERLOAD.push(()=>{if(!NET.client)foes=foes.filter(f=>!(f.K&&f.K.swim))});
const seaDepth=x=>surfaceY(x)-SEA*CS,swimmer=c=>prey(c)&&c.wet>8&&!c.boat&&!c.ghost&&seaDepth(c.x)>SEAFOE.deep*.8&&!lakeAt(c.x);
let lairKey='',lairX=null;
/* the deepest place between the second and the last island */
function lairAt(){if(!sea||!sea.isles||sea.isles.length<4)return null;const k=worldSeed+'|'+sea.isles[2].x;if(k!==lairKey){lairKey=k;const m=(sea.isles[2].x+sea.isles[3].x)/2;let b=m,d=0;for(let x=m-3000;x<=m+3000;x+=50){const q=surfaceY(x);if(q>d){d=q;b=x}}lairX=b}return lairX}
const armsOf=k=>foes.filter(f=>f.of===k.id&&!f.dead),bodyOf=f=>foes.find(k=>k.id===f.of&&k.kind==='kraken'&&!k.dead)||null,armRoot=(k,n)=>[k.x+(n-3.5)*25,k.y-34+Math.abs(n-3.5)*7];
/* the line of an arm, from the body to its tip */
function armPts(f,m=11){const k=bodyOf(f);if(!k)return[];const [x0,y0]=armRoot(k,f.n),s=f.n<3.5?-1:1,L=[],w=Math.sin(time*1.3+f.n*1.7),l=Math.min(1,Math.hypot(f.x-x0,f.y-y0)/420),x1=x0+s*(95+w*30)*l,y1=y0-150*l,x2=f.x-s*(f.st===5?-60:70+w*36)*l,y2=f.y+(f.st===5?150:110)*l;for(let i=0;i<=m;i++){const t=i/m,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;L.push({x:a*x0+b*x1+c*x2+d*f.x,y:a*y0+b*y1+c*y2+d*f.y})}return L}

/* ---- swimming ---- */
function glide(f,x,y,v,a){const dx=x-f.x,dy=y-f.y,l=Math.hypot(dx,dy)||1,s=Math.min(v,l*.06);f.vx+=(dx/l*s-f.vx)*a;f.vy+=(dy/l*s-f.vy)*a}
function swimOn(f,r){const s=Math.sign(f.vx),q=Math.sign(f.vy),top=SEA*CS+f.K.top;if(wetAt(f.x+f.vx+s*r,f.y))f.x+=f.vx;else{f.vx*=-.3;f.dir=-s||1;if(f.t)f.over=time+.9}const y=f.y+f.vy;if(y<top){f.vy=Math.max(0,f.vy);if(f.y<top)f.y+=1.2}else if(q<0||wetAt(f.x,y+r*.6))f.y=y;else f.vy=-.6}
function swimStep(f){const K=f.K,dt=1/60;f.cd-=dt;f.hitT-=dt;f.hurt-=dt;f.atk-=dt;f.tm-=dt;f.ph+=.05;f.burn=0;if(drag&&drag.f===f){f.x=mouse.x;f.y=mouse.y;f.vx=f.vy=0;pin(f);return}
  if(f.frozen>0){f.frozen-=dt;pin(f);return}if(f.limp>0&&!f.K.arm&&f.kind!=='kraken'){f.limp-=dt;f.vx*=.95;f.vy*=.9;swimOn(f,K.r*.5);pin(f);return}f.limp=0;
  (f.kind==='shark'?sharkStep:f.kind==='jelly'?jellyStep:f.kind==='kraken'?krakenStep:armStep)(f,dt);if(!f.dead)pin(f)}
function sharkStep(f,dt){if((f.look-=dt)<=0){f.look=.3;let b=null,bd=1e9;for(const c of chars){if(!swimmer(c))continue;const d=Math.hypot(c.x-f.x,c.fl-50-f.y),see=(c.bleed>0||c.hp<.6?SEAFOE.smell:f.K.see)*(f.hurt>0?1.5:1);if(d<see&&d<bd){b=c;bd=d}}if(b&&!f.t&&isPl(b)&&!(b.warn>time)){b.warn=time+20;say(b,pick(SPOT.shark))}f.t=b}
  const c=f.t&&swimmer(f.t)?f.t:null;if(!c)f.t=null;
  if(c&&!(f.away>time)){const X=c.x,Y=f.over>time?f.y-260:c.fl-50,d=Math.hypot(X-f.x,Y-f.y);glide(f,X,Y,f.K.v*(d<240?1.35:1),.06);if(d<f.K.reach&&f.cd<=0){strike(f,c);f.away=time+SEAFOE.rest*rnd(.8,1.4);f.gy=f.y+rnd(-160,160);f.dir=Math.sign(f.vx)||1;if(!c.dead&&c.sayT<=0&&R()<.5)say(c,pick(['It bit me!','Get off! Get off!','My leg!']),2)}}
  else{if(f.gy==null||f.tm<=0){f.tm=rnd(3,7);f.gy=SEA*CS+rnd(70,Math.max(120,seaDepth(f.x)-90));if(R()<.25)f.dir=-f.dir}if(seaDepth(f.x+f.dir*240)<SEAFOE.deep)f.dir=-f.dir;glide(f,f.x+f.dir*200,f.gy,f.K.v*(f.away>time?1.1:.5),.03)}
  if(Math.abs(f.vx)>.25)f.face=Math.sign(f.vx);f.mv=1;swimOn(f,24)}
function jellyStep(f){const p=Math.sin(f.ph*1.1);f.vy+=((p>.55?-1.3:.38)-f.vy)*.05;f.vx+=(Math.sin(f.ph*.13+f.id)*.35-f.vx)*.02;if(f.y>surfaceY(f.x)-90)f.vy=-.8;swimOn(f,12);if(f.cd>0)return;for(const c of chars)if(swimmer(c)&&Math.hypot(c.x-f.x,cl(f.y+20,c.fl-95,c.fl)-f.y-20)<f.K.reach){f.cd=f.K.rate;f.atk=.35;wound(c,f,f.K.dmg,Math.sign(c.x-f.x)||1,c.x,f.y+20,'hit');if(!c.dead){c.web=Math.max(c.web||0,SEAFOE.sting);c.venom=Math.max(c.venom||0,2);if(c.sayT<=0)say(c,pick(['It stings!','My arm is numb.']),2)}break}}

/* ---- the Kraken ---- */
const seaPlayers=()=>playersUp().filter(c=>!lakeAt(c.x)&&seaDepth(c.x)>60&&c.fl>SEA*CS-90&&(c.wet>8||c.boat));
function growArms(k){for(let n=0;n<KRAKEN.arms;n++){const [x,y]=armRoot(k,n),a=addFoe('krakenarm',x,y-60,1);a.of=k.id;a.n=n;a.st=0;a.cd=rnd(2,5);a.tm=0;a.sore=0}}
function wakeKraken(k){if(!k.nap)return;k.nap=0;k.act_=0;k.mx=k.K.hp*(1+.5*Math.max(0,seaPlayers().length-1));k.hp=k.mx;k.cut=0;k.steps=3;k.cd=4;growArms(k);ding('dark',k.x,SEA*CS+100,{r:.5,v:1.8});log('The Kraken is awake.','#5f7ae0',true)}
function inkAway(k){k.fuse=KRAKEN.ink;k.ix=Math.round(k.x);k.iy=Math.round(k.y-60);k.away=time+KRAKEN.flee;const p=k.t;k.gx=cl(k.x+(p?Math.sign(k.x-p.x)||1:pick([-1,1]))*620,lairAt()-KRAKEN.leash,lairAt()+KRAKEN.leash);for(const a of armsOf(k))armFree(a,3);ding('splash',k.x,k.y,{r:.4,v:1.6})}
function krakenStep(k,dt){const lx=lairAt();if(lx==null)return;if(k.fuse>0)k.fuse-=dt;const L=seaPlayers();
  if(k.nap){k.x+=(lx-k.x)*.02;k.y+=(surfaceY(lx)-95-k.y)*.02;k.vx=k.vy=0;k.stir=(k.stir||0);const near_=L.find(c=>Math.abs(c.x-k.x)<KRAKEN.wake);if(near_)k.stir+=dt*(near_.fl>SEA*CS+KRAKEN.dive?4:1);else k.stir=Math.max(0,k.stir-dt*.5);if(k.stir>KRAKEN.after){k.t=near_;wakeKraken(k)}return}
  let t=null,bd=KRAKEN.leash+900;for(const c of L){const d=Math.abs(c.x-lx);if(d<KRAKEN.leash+500&&Math.abs(c.x-k.x)<bd){bd=Math.abs(c.x-k.x);t=c}}k.t=t;
  if(!t){if((k.lost=(k.lost||0)+dt)>14){for(const a of armsOf(k))dropArm(a);k.nap=1;k.stir=0;k.hp=k.K.hp;k.fuse=0;return}glide(k,lx,surfaceY(lx)-150,1.6,.03)}
  else{k.lost=0;const n=armsOf(k).length,y=Math.max(SEA*CS+(n>2?KRAKEN.under:KRAKEN.close),t.boat?0:t.fl+(n>2?210:20));if(k.away>time)glide(k,k.gx,Math.min(surfaceY(k.x)-150,SEA*CS+650),5.4,.05);else glide(k,t.x+Math.sin(time*.35)*120,Math.min(y,surfaceY(k.x)-120),k.K.v,.03);
    if(k.cd<=0&&!(k.away>time)){for(const c of L){if(c.boat)continue;if(Math.hypot(c.x-k.x,c.fl-50-(k.y-60))<k.K.reach){k.cd=k.K.rate;k.atk=.45;wound(c,k,k.K.dmg,Math.sign(c.x-k.x)||1,c.x,c.fl-60,'hit');if(!c.dead){shovePl(c,Math.sign(c.x-k.x)*5,-3);if(c.sayT<=0)say(c,'It has a beak!',2)}break}}
      /* with hardly any arms left it comes up and rams the boat */
      if(n<=2&&t.boat&&k.cd<=0&&Math.abs(t.x-k.x)<170){k.cd=6;k.ram=time+1}}if(k.ram&&time>k.ram){k.ram=0;const o=t.boat&&boatById(t.boat);if(o&&Math.abs(o.x-k.x)<230){k.vy=-5;tipOver(o)}}}
  if(Math.abs(k.vx)>.4)k.face=Math.sign(k.vx);k.x=cl(k.x+k.vx,lx-KRAKEN.leash,lx+KRAKEN.leash);k.y=cl(k.y+k.vy,SEA*CS+KRAKEN.close-30,surfaceY(k.x)-90);
  /* arms on a boat: enough of them for long enough and it goes over */
  if(gridT%6===0){const m=new Map();for(const a of armsOf(k))if(a.st===5&&a.bo)m.set(a.bo,(m.get(a.bo)||0)+1);for(const o of objs){if(!BOAT[o.type]||o.holder)continue;const n=m.get(o.id)||0;if((o.arms||0)!==n)o.arms=n;if(n>=KRAKEN.need){o.heel=(o.heel||0)+.1;if(o.heel>KRAKEN.tip){o.heel=0;tipOver(o)}}else if(o.heel>0)o.heel=Math.max(0,o.heel-.05)}}}
const shovePl=(c,x,y)=>{if(c.net||c===hero)knock(c,x,y,.25)};
function tipOver(o){o.tip=1;o.tipT=time+1.5;ding('splash',o.x,o.y,{r:.6,v:1.6});for(let i=0;i<4;i++)splash(o.x+rnd(-60,60),o.y,'#dff0f8',14);for(const k of foes)if(k.kind==='krakenarm'&&k.bo===o.id)armFree(k,rnd(3,7))}
function armFree(a,cd=2.5){a.grab=0;a.bo=0;a.st=0;a.tg=0;a.sore=0;a.cd=Math.max(a.cd,cd)}
function dropArm(a){a.dead=true;foes=foes.filter(o=>o!==a)}
const charById=id=>chars.find(c=>c.id===id&&!c.dead)||null,heldBy=c=>foes.find(f=>f.grab===c.id&&!f.dead)||null;
function armTo(f,x,y,v){const dx=x-f.x,dy=y-f.y,l=Math.hypot(dx,dy)||1,s=Math.min(v,l*.16);f.x+=dx/l*s;f.y+=dy/l*s;return l}
function armStep(f,dt){const k=bodyOf(f);if(!k){dropArm(f);return}const [bx,by]=armRoot(k,f.n),shy=k.away>time,c=f.tg?charById(f.tg):null;f.vx=f.vy=0;f.sore=Math.max(0,(f.sore||0)-dt*.03);
  if(shy&&f.st)armFree(f,3);
  if(f.st===0){const x=bx+(f.n-3.5)*62+Math.sin(time*1.05+f.n*2)*44,y=Math.max(SEA*CS+30,by-215-(f.n%2)*75+Math.cos(time*.9+f.n)*46);armTo(f,x,y,shy?11:7);
    if(f.cd<=0&&!shy){f.cd=rnd(.5,1.2);const A=armsOf(k),L=seaPlayers().filter(c=>Math.hypot(c.x-bx,c.fl-60-by)<KRAKEN.reach),busy=A.filter(a=>a.st&&a.st!==5).length;if(L.length&&busy<KRAKEN.busy-1+L.length){const c=pick(L),o=c.boat&&boatById(c.boat);f.tg=c.id;if(o&&A.filter(a=>a.bo===o.id).length<4&&R()<.7){f.st=3;f.bo=o.id;f.tm=5}else{f.st=1;f.tm=KRAKEN.aim}}}return}
  if(f.st===1){if(!c){armFree(f);return}const u=Math.sign(f.x-c.x)||1;armTo(f,c.x+u*190,c.fl-60+(f.n%2?-60:90),8);if(f.tm<=0){f.st=2;f.tm=.6;f.lx_=c.x+(c.boat?0:(c.mv||0)*8);f.ly_=c.fl-55}return}
  if(f.st===2){const l=armTo(f,f.lx_,f.ly_,KRAKEN.lash);if(c&&Math.hypot(c.x-f.x,cl(f.y,c.fl-95,c.fl-8)-f.y)<f.K.reach){f.atk=.35;if(!c.boat&&!heldBy(c)&&c.wet>8&&R()<.55){f.st=4;f.grab=c.id;f.tm=KRAKEN.hold;f.sore=0;f.bite=time+.9;if(isPl(c))say(c,'It has me! I have to hurt that arm!',2.5)}else{wound(c,f,f.K.dmg*rnd(.8,1.2),Math.sign(f.lx_-bx)||1,c.x,c.fl-60,'hit');armFree(f,rnd(2.5,5))}return}if(f.tm<=0||l<6)armFree(f,rnd(2,4));return}
  if(f.st===4){if(!c||c.boat||f.tm<=0||f.sore>=KRAKEN.letgo||Math.hypot(c.x-f.x,c.fl-50-f.y)>240){if(c&&f.sore>=KRAKEN.letgo&&c.sayT<=0)say(c,'It let go!',1.5);armFree(f,rnd(4,7));return}const gx=k.x+(f.n-3.5)*34,gy=Math.min(k.y-105,surfaceY(f.x)-70),dx=gx-f.x,dy=gy-f.y,l=Math.hypot(dx,dy)||1,s=Math.min(KRAKEN.pull,l*.1);f.x+=dx/l*s;f.y+=dy/l*s;if(time>f.bite){f.bite=time+.9;wound(c,f,.02,1,c.x,c.fl-60,'hit')}return}
  const o=f.bo&&boatById(f.bo),B=o&&BOAT[o.type];if(!o||!crewOf(o).length||f.sore>=KRAKEN.letgo||f.tm<=0||Math.hypot(o.x-bx,o.y-by)>KRAKEN.reach+120){armFree(f,rnd(4,8));return}
  const i=armsOf(k).filter(a=>a.bo===o.id).indexOf(f),x=o.x+[-.78,.78,-.3,.42][i&3]*B.hw,y=o.y-B.dk-20;if(f.st===3){if(armTo(f,x,y,11)<16){f.st=5;f.tm=16;f.sore=0;ding('thump',x,y,{gap:.2});splash(x,o.y,'#dff0f8',8)}}else{f.x+=(x-f.x)*.35;f.y+=(y-f.y)*.35}}
/* being held: the player's own body follows the arm, on the player's own machine. An overturned boat throws everybody out */
{const h0=heroStep;heroStep=function(c){if(c.boat&&!c.dead){const o=boatById(c.boat);if(o&&o.tip){const u=(c.seat||0)%2?1:-1;c.boat=null;c.seat=0;c.mv=0;c.x=cl(c.x+u*46,30,W-30);c.hvy=-3.5;c.hop=0;note('The Kraken turned the boat over!')}}
    const r=h0(c);if(c.line&&heldBy(c))endLine(c);const a=c.dead||c.ghost||c.boat?null:heldBy(c);if(a){const dx=(a.x-c.x)*.16,dy=(a.y+48-c.fl)*.16;c.hvy=0;c.x+=dx;c.fl+=dy;for(const k in c.p){const q=c.p[k];q.x+=dx;q.px+=dx;q.y+=dy;q.py+=dy}}return r};
  const b0=boatStep;boatStep=function(c,o){const r=b0(c,o);if(o&&o.arms&&c.mv)c.mv*=Math.max(.4,1-.045*o.arms-(o.arms>=KRAKEN.need?.1:0));return r}}
{const f0=foeStep,h0=hurtFoe,s0=slay,t0=foesTick;foeStep=function(f){return f.K.swim?swimStep(f):f0(f)};
  hurtFoe=function(f,by,d,...a){if(!f||!f.K||!f.K.swim||f.dead||onGuest())return h0(f,by,d,...a);const h=f.hp;if(f.kind==='kraken'){if(f.nap){f.t=by&&by.p&&!by.foe?by:null;wakeKraken(f)}d*=Math.max(KRAKEN.least,1-KRAKEN.armor*armsOf(f).length)}
    const g=f.t;h0(f,by,d,...a);if(f.dead)return;if(f.K.arm)f.sore=(f.sore||0)+Math.max(0,h-f.hp);if(f.kind==='kraken'){f.t=g;const s=Math.ceil(f.hp/f.mx*4)-1;if(s<f.steps){f.steps=s;inkAway(f)}}};
  slay=function(f,by){const was=!f.dead,k=f.of?bodyOf(f):null;s0(f,by);if(!was||!f.K.swim)return;
    if(k){k.cut=(k.cut||0)|1<<f.n;const n=armsOf(k).length;for(let i=0;i<16;i++)fx.push({x:f.x+rnd(-14,14),y:f.y+rnd(-10,10),vx:rnd(-1.5,1.5),vy:rnd(-1,2),t:rnd(.5,1.3),col:'#8a3a52'});if(n===5||n===2)inkAway(k);if(!n)log('The Kraken has no arms left.','#5f7ae0',true)}
    if(f.kind==='kraken'){for(const a of armsOf(f))dropArm(a);for(const o of objs)if(o.arms)o.arms=0;krakenT=time+KRAKEN.gone*DAY;log('The Kraken is dead'+(by&&by.name&&!by.foe?', slain by '+by.name:'')+'!','#5f7ae0',true);ring(f.x,f.y-60,'#5f7ae0',300);ding('dark',f.x,f.y,{r:.4,v:1.8});
      /* handed out on the next step: right now the game may be acting as the guest who struck the blow */
      PRIZE={x:f.x,by:by&&by.p&&!by.foe&&isPl(by)?by:null}}};
  const prizes=()=>{const q=PRIZE;PRIZE=null;const L=playersUp().filter(c=>Math.abs(c.x-q.x)<2200),w=q.by&&!q.by.dead?q.by:L[0];if(w){handTo(w,'heart of the sea');handTo(w,'trident',2)}for(const c of new Set([...L,...(w?[w]:[])])){for(let i=0;i<4;i++)handTo(c,'pearl');handTo(c,'gold ring');remember(c,'Helped to kill the Kraken')}};
  foesTick=function(){if(PRIZE)prizes();t0();for(const f of [...foes])if((f.kind==='kraken'||f.kind==='krakenarm')&&!f.on&&!f.dead)foeStep(f);if(!onGuest()&&gridT%30===0)seaTick()}}
const SPOTTED=()=>{const L=[];for(const c of playersUp())if(c.x<W&&!lakeAt(c.x)&&(c.wet>8||c.boat)&&c.fl<surfaceY(c.x)+20&&c.fl>SEA*CS-120)L.push(c);return L};
/* who is in the sea, and what should be near them */
function seaTick(){for(const o of objs)if(o.tip&&(time>o.tipT||!(o.tipT>0)))o.tip=0;const L=laws.foes?SPOTTED():[],S=foes.filter(f=>f.K.swim);
  for(const f of S){if(f.K.arm)continue;const d=Math.min(1e9,...playersUp().map(c=>Math.abs(c.x-f.x)));if(!laws.foes||d>SEAFOE.far||f.kind!=='kraken'&&!L.length&&d>1500){if(f.kind==='kraken')for(const a of armsOf(f))dropArm(a);foes=foes.filter(o=>o!==f)}}
  if(!L.length)return;const lx=lairAt();
  if(lx!=null&&time>krakenT&&!foes.some(f=>f.kind==='kraken')&&L.some(c=>Math.abs(c.x-lx)<SEAFOE.near)){const k=addFoe('kraken',lx,surfaceY(lx)-95,1);k.nap=1;k.stir=0;k.cut=0;k.mx=k.K.hp}
  if(gridT%(60*SEAFOE.every)>=30)return;for(const c of L){const near_=k=>foes.filter(f=>f.kind===k&&Math.abs(f.x-c.x)<1900).length,wild=lx!=null&&Math.abs(c.x-lx)<1800;
    for(const [k,most] of[['shark',wild?0:SEAFOE.sharks+Math.round(night())],['jelly',SEAFOE.jellies]]){if(near_(k)>=most||R()<.35)continue;for(let i=0;i<6;i++){const x=c.x+(R()<.5?-1:1)*rnd(1000,1700);if(x<60||x>W-60||lakeAt(x)||seaDepth(x)<(k==='shark'?300:SEAFOE.deep+40)||playersUp().some(p=>Math.abs(p.x-x)<900))continue;const y=SEA*CS+rnd(90,Math.min(700,seaDepth(x)-90));if(!wetAt(x,y))continue;const f=addFoe(k,Math.round(x),Math.round(y),1);if(k==='jelly')f.size=rnd(.8,1.35);else f.size=rnd(.9,1.15);break}}}}
/* on every screen: a warning before the Kraken's water, and a word when it comes up */
let krakenSaid=0,krakenUp=0;
{const s0=step;step=function(){const r=s0.apply(this,arguments);const c=hero;if(gridT%30===0&&c&&!c.dead&&!c.ghost&&(c.boat||c.wet>8)){const k=foes.find(f=>f.kind==='kraken');if(k&&k.nap&&time>krakenSaid&&Math.abs(c.x-k.x)<KRAKEN.warn&&Math.abs(c.x-k.x)>KRAKEN.wake*.8){krakenSaid=time+240;note('The water turns black here. Something huge sleeps below. Do not stay long.')}if(k&&!k.nap&&time>krakenUp){krakenUp=time+90;note('The Kraken! Cut its arms off, they shield its body.')}}return r}}

/* ---- how they look ---- */
const OE=(c,x,y,a,b,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
function drawShark(f){const t=Math.sin(f.ph*2.6)*(f.t?1.5:1),o=f.atk>0?1:f.t?.35:0;g.rotate(cl(Math.atan2(f.vy||0,Math.abs(f.vx||0)+.6),-.6,.6)*f.face*(f.face<0?-1:1)*1);const p=(c,...a)=>{g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=4)g.quadraticCurveTo(a[i],a[i+1],a[i+2],a[i+3]);g.fill()};
  p('#4a5c68',-44,0,-58,-8+t*3,-70,-26+t*4,-60,-4+t*3,-68,16+t*4,-54,8+t*2,-42,4);p('#4a5c68',-6,-14,0,-30,-10,-38,8,-26,16,-13);p('#5b7080',-46,0,-20,-20,14,-17,40,-14,56,-2,40,10+o*4,20,12,-14,18,-46,2);p('#dbe4e6',-36,4,-10,17,20,12,34,10+o*3,50,3,20,2,-36,4);p('#445560',4,8,-4,26,-16,28,-2,16,-8,8);
  if(o){g.fillStyle='#5b1c22';g.beginPath();g.moveTo(52,1);g.quadraticCurveTo(38,5,30,3);g.quadraticCurveTo(38,8+o*9,47,7+o*5);g.fill();g.fillStyle='#fff';for(let i=0;i<4;i++){g.beginPath();g.moveTo(34+i*4,4);g.lineTo(36+i*4,8);g.lineTo(38+i*4,4);g.fill()}}else{g.strokeStyle='#38464f';g.lineWidth=1.6;g.beginPath();g.moveTo(50,3);g.quadraticCurveTo(40,7,32,3);g.stroke()}
  g.strokeStyle='#445560';g.lineWidth=1.6;for(const x of[14,19,24]){g.beginPath();g.moveTo(x,-7);g.quadraticCurveTo(x-3,-1,x,4);g.stroke()}OE('#11181c',39,-5,2.6,2.8);OE('#fff',40,-6,.8,.8)}
function drawJelly(f){const p=Math.sin(f.ph*1.1),w=17+p*2.6,h=15-p*2.4;g.lineCap='round';for(const [i,c] of[[-2,'#c884c4'],[-1,'#f0c4ea'],[0,'#c884c4'],[1,'#f0c4ea'],[2,'#c884c4']]){g.strokeStyle=c;g.lineWidth=i%2?1.7:2.6;g.beginPath();g.moveTo(i*5.5,-2);g.bezierCurveTo(i*5.5+Math.sin(f.ph+i)*7,14,i*5.5-Math.sin(f.ph+i)*7,26,i*5+Math.sin(f.ph*.8+i)*8,42);g.stroke()}g.fillStyle='rgba(230,168,220,.85)';g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(-w,-h*1.6,0,-h*1.6);g.quadraticCurveTo(w,-h*1.6,w,0);for(let i=0;i<5;i++)g.quadraticCurveTo(w-(i+.5)*w*.4,5,w-(i+1)*w*.4,0);g.fill();OE('rgba(255,238,252,.75)',-w*.3,-h*.95,w*.32,h*.28,-.4);OE('rgba(190,96,180,.6)',0,-h*.45,w*.5,h*.3)}
function drawKraken(k){const t=time*1.4,b=Math.sin(t)*4,A='#6d2a40',B='#8f3d55',C='#b8627a',nap=k.nap;g.save();g.translate(k.x,k.y);if(k.hitT>0)g.filter='brightness(1.7)';
  g.save();g.rotate(cl(-(k.vx||0)*.03,-.25,.25));for(const s of[-1,1]){g.fillStyle=A;g.beginPath();g.moveTo(s*52,110);g.quadraticCurveTo(s*(150+b*3),120,s*(118+b*2),196);g.quadraticCurveTo(s*70,200,s*28,190);g.fill()}
  g.fillStyle=A;g.beginPath();g.moveTo(-92,-18);g.bezierCurveTo(-120,70+b,-70,190,0,248+b);g.bezierCurveTo(70,190,120,70+b,92,-18);g.quadraticCurveTo(0,-74,-92,-18);g.fill();g.fillStyle=B;g.beginPath();g.moveTo(-76,-18);g.bezierCurveTo(-98,64+b,-56,170,0,222+b);g.bezierCurveTo(48,172,88,66+b,72,-18);g.quadraticCurveTo(0,-62,-76,-18);g.fill();
  for(const [x,y,r] of[[-44,70,13],[-20,120,10],[30,92,15],[6,160,8],[50,44,9],[-58,34,8],[14,52,7]])OE('rgba(184,98,122,.55)',x,y+b*.5,r,r*.8);
  OE(A,0,-40,86,34);OE('#4a1a2c',0,-48,34,19);if(k.atk>0||!nap){const o=k.atk>0?9:3;g.fillStyle='#e6d8b0';g.beginPath();g.moveTo(-17,-46);g.quadraticCurveTo(-8,-72,2,-60-o);g.quadraticCurveTo(-2,-50,-4,-44);g.fill();g.beginPath();g.moveTo(17,-46);g.quadraticCurveTo(8,-66,1,-56+o*.4);g.quadraticCurveTo(4,-48,6,-44);g.fill()}
  for(const s of[-1,1]){OE('#4a1a2c',s*50,2,27,21,s*.3);if(nap){g.strokeStyle='#2b0f1a';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(s*32,4);g.quadraticCurveTo(s*50,13,s*68,0);g.stroke()}else{OE('#f2c33a',s*50,3,21,16,s*.3);OE('#c9862a',s*50,3,12,14,s*.3);OE('#150a10',s*50+(k.face||1)*3,3,4.5,13);OE('#fff',s*50-5,-4,3.4,2.6)}g.strokeStyle=C;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(s*26,-14);g.quadraticCurveTo(s*52,-26+(nap?6:0),s*76,-8);g.stroke()}
  g.restore();
  /* sleeping arms lie curled up on the sand, and cut ones leave stumps */
  for(let n=0;n<8;n++){const x=(n-3.5)*25,y=-34+Math.abs(n-3.5)*7;if(nap){g.strokeStyle=n%2?A:B;g.lineCap='round';for(let i=0;i<5;i++){g.lineWidth=26-i*4;g.beginPath();const s=n<3.5?-1:1,a=i/5,e=(i+1)/5,X=u=>x+s*(u*(60+n%3*32)),Y=u=>y-Math.sin(u*3)*34+u*u*(96-n%2*20);g.moveTo(X(a),Y(a));g.lineTo(X(e),Y(e));g.stroke()}}else if((k.cut||0)>>n&1){g.strokeStyle=A;g.lineCap='butt';g.lineWidth=27;g.beginPath();g.moveTo(x,y+14);g.lineTo(x*1.12,y-16);g.stroke();OE('#d9707e',x*1.12,y-17,13.5,6);OE('#f0c0b8',x*1.12,y-17,5,2.6)}}g.restore();
  if(!nap)for(const s of[-1,1])lit(k.x+s*50,k.y+3,7,'#ffd34a')}
function drawArm(f){const L=armPts(f,16);if(!L.length)return;const n=L.length-1,s=f.n<3.5?1:-1,w=i=>30-23*Math.pow(i/n,.85);g.save();if(f.hitT>0)g.filter='brightness(1.9)';g.lineCap='round';for(const [c,d,k] of[['#6d2a40',0,1],['#8f3d55',-2,.74]]){g.strokeStyle=c;for(let i=0;i<n;i++){g.lineWidth=w(i)*k;g.beginPath();g.moveTo(L[i].x+d*s,L[i].y);g.lineTo(L[i+1].x+d*s,L[i+1].y);g.stroke()}}
  for(let i=1;i<n;i++)for(const u of[0,.5]){const a=L[i],b=L[i+1],l=Math.hypot(b.x-a.x,b.y-a.y)||1,r=w(i+u)*.3,x=a.x+(b.x-a.x)*u-(b.y-a.y)/l*r*s,y=a.y+(b.y-a.y)*u+(b.x-a.x)/l*r*s;OE('#e8b8b0',x,y,r*.62,r*.62);OE('#a85a68',x,y,r*.28,r*.28)}
  const P=L[n];OE('#8f3d55',P.x,P.y,11,11);if(f.st===4||f.st===5){g.strokeStyle='#8f3d55';g.lineWidth=11;g.beginPath();if(f.st===4)g.ellipse(P.x,P.y+6,24,10,0,0,7);else g.arc(P.x,P.y+13,14,3.4,6.6);g.stroke()}g.restore();
  if(f.st===1)lit(P.x,P.y,7+Math.sin(time*22)*2,'#ff6a4a');if(f.hurt>0&&f.hp<f.K.hp){g.fillStyle='rgba(29,42,44,.55)';g.fillRect(f.x-20,f.y-34,40,4);g.fillStyle='#c8453d';g.fillRect(f.x-20,f.y-34,40*cl(f.hp/f.K.hp),4)}}
{const d0=drawFoe;drawFoe=function(f){const K=f.K;if(!K.swim)return d0(f);if(f.kind==='krakenarm')return drawArm(f);if(f.kind==='kraken'){drawKraken(f);if(!f.nap&&!(f.fuse>KRAKEN.ink-KRAKEN.flee))BARS.push([f.x,f.y-150,cl(f.hp/(f.mx||K.hp)),K.n,'#5f7ae0']);return}
    g.save();g.translate(f.x,f.y);if(f.hitT>0)g.filter='brightness(1.9)';g.scale((f.face||1)*(f.size||1),f.size||1);if(f.kind==='shark')drawShark(f);else drawJelly(f);g.restore();if(f.kind==='jelly'&&night()>.4)lit(f.x,f.y-8,5,'#f0a8e6');
    if(f.frozen>0)OE('rgba(143,208,234,.5)',f.x,f.y,K.r+22,K.r+4);if(f.hurt>0&&f.hp<K.hp){const y=f.y-34;g.fillStyle='rgba(29,42,44,.55)';g.fillRect(f.x-20,y,40,4);g.fillStyle='#c8453d';g.fillRect(f.x-20,y,40*cl(f.hp/K.hp),4)}};
  /* ink: a dark cloud that spreads and thins out */
  const f0=drawFalling;drawFalling=function(){for(const k of foes)if(k.kind==='kraken'&&k.fuse>0&&k.ix){const q=1-k.fuse/KRAKEN.ink,a=cl(q*9)*cl((1-q)*2.2);if(a<=0)continue;const S=110+Math.sqrt(q)*330;g.save();for(let i=0;i<15;i++){const u=i*2.4,d=Math.sqrt((i+.4)/15)*S,x=k.ix+Math.cos(u+q*.7)*d*1.25,y=Math.max(SEA*CS+S*.34,k.iy+Math.sin(u+q*.7)*d*.8);const r=S*.62,G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,'rgba(12,10,24,'+(.62*a).toFixed(3)+')');G.addColorStop(.5,'rgba(12,10,24,'+(.4*a).toFixed(3)+')');G.addColorStop(1,'rgba(12,10,24,0)');g.fillStyle=G;g.fillRect(x-r,Math.max(SEA*CS,y-r),r*2,y+r-Math.max(SEA*CS,y-r))}g.restore()}return f0.apply(this,arguments)}}
