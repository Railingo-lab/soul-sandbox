/* ================= signals and moving machines =================
   A signal is on or off. Senders (lever, button, plate, timer, sensor) make it, signal wires carry it one way, logic boxes work with it, machines obey it.
   Every box looks at what came in a moment ago (15 looks a second), so chains and loops behave the same each time.
   A machine with a signal wire obeys the signal. With only a power wire it runs while there is power. With neither, E moves it by hand.
   A sender or logic box on a power wire is a switch: it lets power through while it is on.
   Moving parts are real pixels of "machine steel", so people stand on them, sand rests on them and water stops at them. The host does all of it. */
const STEEL=M['machine steel'],SIGN={every:4,press:60,range:[120,240,400],push:28,speed:4,squeeze:1,dart:[520,.3,30]};
const DIRS=['up','right','down','left'],DIRV={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
Object.assign(ELEC,{
  lever:{at:0,send:1,tap:1,wall:1,r:10,n:'Lever',cost:{wood:1,iron:1},d:'On until you turn it off. Press E at it'},
  button:{at:0,send:1,tap:1,wall:1,r:8,n:'Button',cost:{iron:1},d:'On for a second when you press E at it'},
  'pressure plate':{at:-2,send:1,r:4,hw:22,n:'Pressure plate',cost:{iron:2},d:'On while someone stands on it. Press E to choose who counts'},
  timer:{at:0,send:1,wall:1,r:11,n:'Timer',cost:{iron:2,copper:2},d:'Goes on and off by itself. Press E to choose how fast'},
  sensor:{at:0,send:1,wall:1,r:10,n:'Sensor',cost:{iron:2,copper:2,silver:1},d:'On when it notices people, monsters, night, bad gas, water or fire. Press E to choose'},
  'logic box':{at:0,send:1,wall:1,r:11,n:'Logic box',cost:{iron:1,copper:2},d:'And, or, not, one of two, delay, or flip. Press E to choose'},
  piston:{at:0,need:1,move:1,wall:1,r:20,hw:20,turn:DIRS,n:'Piston',cost:{iron:10,wood:4},d:'Pushes pixels, things and people. Press E to choose how far, and whether it pulls back too'},
  trapdoor:{at:0,need:1,move:1,tap:1,wall:1,r:8,hw:30,turn:[6,4,8],n:'Trapdoor',cost:{iron:3,wood:3},d:'A floor that drops open. Without a wire, press E at it'},
  'sliding gate':{at:0,need:1,move:1,tap:1,wall:1,r:66,hw:10,turn:[14,10,6],n:'Sliding gate',cost:{iron:10},d:'Lets nobody through until it opens. Without a wire, press E at it'},
  actuator:{at:0,need:1,move:1,wall:1,r:12,hw:12,turn:[4,6,8],n:'Actuator',cost:{iron:3,copper:3},d:'Put it on something you built. While it is on, that patch lets everything pass'},
  'dart trap':{at:0,need:1,wall:1,r:10,hw:10,turn:['right','down','left','up'],n:'Dart trap',cost:{iron:4,wood:2},d:'Shoots a dart each time it turns on. It hits anyone in the way, you too'}});
elecParts('Signals');GROUPS_.push('Signals');delete THINGS['pressure plate'].wall;
partOf_('signal wire',{n:'Signal wire',group:'Signals',kind:'wire',cost:{copper:1},d:'Click what sends, then what obeys. Right click a wire to cut it. Needs 1 copper for each'});
const LOGIC_={and:['And','On when everything wired into it is on.'],or:['Or','On when anything wired into it is on.'],not:['Not','On when nothing wired into it is on.'],one:['One of two','On when an odd number of its wires are on, so two levers can work one lamp.'],delay:['Delay','Repeats what comes in, a moment later.'],flip:['Flip','Changes each time a signal starts, so a button can turn something on and off.']};
const SEES_={all:'Anyone',people:'People',foes:'Monsters',night:'Night',gas:'Bad gas',water:'Water',fire:'Fire'};
/* what can be chosen on a box: its first choice is what a new one does */
const PICKS={timer:{wait:[1,.5,2,5,10,30]},'logic box':{kind:Object.keys(LOGIC_),wait:[1,.5,2,5,10]},sensor:{see:Object.keys(SEES_),far:[1,0,2]},'pressure plate':{see:['all','people','foes']},piston:{size:[8,4,12,20],grab:[0,1]}};
const setOf=(o,k)=>o[k]!=null&&PICKS[o.type][k].includes(o[k])?o[k]:PICKS[o.type][k][0];
function setIt(o,x){if(!Array.isArray(x)||!PICKS[o.type]||!PICKS[o.type][x[0]]||!PICKS[o.type][x[0]].includes(x[1]))return;o[x[0]]=x[1];o.sq=null}
function tapIt(o){const q=ELEC[o.type];if(!q||!q.tap)return;if(o.type==='lever')o.on=o.on?0:1;else if(o.type==='button')o.bt=SIGN.press;else{if(isWired(o))return;o.man=o.man?0:1}ding('switch',o.x,o.y)}
const isWired=o=>SWIRES.some(w=>w[1]===o.id)||WIRES.some(w=>w.includes(o.id));
/* ---- what senders notice ---- */
const isFoe_=e=>!!e.foe&&e.ally==null||isZombie(e),kindOk=(see,e)=>see==='all'||(see==='foes')===isFoe_(e);
function stoodOn(o){const y=o.y+o.r,see=setOf(o,'see'),on=(e,fy)=>Math.abs(e.x-o.x)<26&&fy>y-16&&fy<y+8;for(const c of chars)if(!c.dead&&!c.ghost&&kindOk(see,c)&&on(c,c.fl))return true;for(const f of foes)if(!f.dead&&kindOk(see,f)&&on(f,f.y))return true;if(see==='all')for(const q of objs)if(!q.fixed&&!q.holder&&q!==o&&on(q,q.y+(q.r||0)))return true;return false}
function noticed(o){const see=setOf(o,'see'),far=SIGN.range[setOf(o,'far')];if(see==='night')return night()>.35;
  if(see==='gas'||see==='water'||see==='fire'){const R_=Math.ceil(far/CS*.4),X=Math.floor(o.x/CS),Y=Math.floor(o.y/CS);for(let b=-R_;b<=R_;b+=2)for(let a=-R_;a<=R_;a+=2){const x=X+a,y=Y+b;if(a*a+b*b>R_*R_||x<0||y<0||x>=CW||y>=CH)continue;const t=T[y*CW+x];if(see==='gas'?badGas(t):see==='water'?BODY[t]==='water':t===4||HOT_(t))return true}return false}
  for(const e of chars.concat(foes)){if(e.dead||e.ghost||!kindOk(see,e))continue;const [x,y]=midAt(e);if(Math.hypot(x-o.x,y-o.y)<far&&clear_(o.x,o.y,x,y))return true}return false}
/* ---- one look at everything ---- */
const later=(o,v)=>{const w=setOf(o,'wait'),q=o.sq||(o.sq=[]);if((q.length?q[q.length-1][1]:o.so||0)!==v)q.push([time+w,v]);let r=o.so||0;while(q.length&&q[0][0]<=time)r=q.shift()[1];if(q.length>200)q.length=0;return r};
function signalWork(){const m=elecMap();SWIRES=SWIRES.filter(w=>m.has(w[0])&&m.has(w[1]));const inn=new Map(),pw=new Set();for(const [a,b] of SWIRES){if(!inn.has(b))inn.set(b,[]);inn.get(b).push(m.get(a).so||0)}for(const w of WIRES){pw.add(w[0]);pw.add(w[1])}
  const next=[];for(const o of m.values()){const q=ELEC[o.type]||{},I=inn.get(o.id),n=I?I.reduce((a,b)=>a+b,0):0,any=n>0?1:0;let v;
    if(o.type==='logic box'){const k=setOf(o,'kind');v=k==='and'?I&&n===I.length:k==='or'?any:k==='not'?!any:k==='one'?n%2:k==='delay'?later(o,any):(any&&!o.was?!o.so:o.so);o.was=any}
    else if(o.type==='lever')v=o.on||any;else if(o.type==='button'){if(o.bt>0)o.bt-=SIGN.every;v=o.bt>0||any}
    else if(o.type==='pressure plate')v=stoodOn(o)||any;else if(o.type==='sensor')v=((gridT+o.id*4)%16<4?(o.was=noticed(o)):o.was)||any;
    else if(o.type==='timer'){const w=setOf(o,'wait');v=(!I||any)&&time%(w*2)<w}
    else v=I?any:q.need||!q.give&&!q.store&&o.type!=='power pole'&&o.type!=='switch_'?0:o.pow;
    if(o.type==='switch_'&&o.cut)v=0;next.push([o,v?1:0,any,I])}
  for(const [o,v,any,I] of next){if((o.so||0)!==v){o.so=v;if(ELEC[o.type]&&ELEC[o.type].send){gridNow=1;if(o.type==='pressure plate')ding('switch',o.x,o.y,{gap:.1,v:.6})}}if((o.sg||0)!==any){o.sg=any;gridNow=1}
    const q=ELEC[o.type];if(!q||!(q.move||o.type==='dart trap'))continue;const act=pw.has(o.id)?o.pow||0:I?any:o.man||0;if((o.act||0)!==act){o.act=act;if(act&&o.type==='dart trap')dartOff(o)}}}
/* ---- the shape of machines, in pixels ---- */
const topX=(o,w)=>Math.round((o.x-w*CS/2)/CS),topY=(o,h)=>Math.round((o.y-h*CS/2)/CS);
/* one pixel of a piston's arm: lane 0 to 3, how far out */
function laneCell(o,k,d){const X=topX(o,4),Y=topY(o,4),s=o.dir||'up',x=s==='left'?X-1-d:s==='right'?X+4+d:X+k,y=s==='up'?Y-1-d:s==='down'?Y+4+d:Y+k;return x<1||y<1||x>=CW-1||y>=CH-4?-1:y*CW+x}
const sizeOf=o=>o.size||(o.type==='piston'?setOf(o,'size'):ELEC[o.type].turn[0]);
const boxFor=(type,x,y,s)=>{const w=type==='piston'?4:type==='sliding gate'?2:s,h=type==='piston'?4:type==='trapdoor'?1:s;return[Math.round((x-w*CS/2)/CS),Math.round((y-h*CS/2)/CS),w,h]};
const cellsIn=([X,Y,w,h])=>{const L=[];for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(X+a>0&&Y+b>0&&X+a<CW-1&&Y+b<CH-4)L.push((Y+b)*CW+X+a);return L};
const footOf=o=>cellsIn(boxFor(o.type,o.x,o.y,o.type==='piston'?4:sizeOf(o)));
/* people, monsters and things whose body touches these pixels: x0,y0,x1,y1 in the world */
const boxE=e=>e.foe?[e.x-12,e.y-Math.max(20,e.K.h*.8*(e.size||1)),e.x+12,e.y-1]:[e.x-8,e.fl-90*(e.sz||1)*(e.duck?.6:1),e.x+8,e.fl-1];
const inBox=(x0,y0,x1,y1)=>chars.concat(foes).filter(e=>{if(e.dead||e.ghost)return false;const b=boxE(e);return b[0]<x1&&b[2]>x0&&b[1]<y1&&b[3]>y0});
function shiftBody(e,dx,dy){if(e.foe){e.x+=dx;e.y+=dy;return}for(const k of P){const p=e.p[k];p.x+=dx;p.px+=dx;p.y+=dy;p.py+=dy}e.x+=dx;e.fl+=dy}
/* is there room for this body one step further? */
function roomFor_(e,[u,v]){const b=boxE(e);if(v<0)return!SOLID(at_(e.x,b[1]-CS));if(v>0)return!SOLID(at_(e.x,b[3]+CS+1));const x=u>0?b[2]+CS:b[0]-CS;for(let y=b[1]+4;y<b[3]-18;y+=CS)if(SOLID(at_(x,y)))return false;return true}
const canShove=t=>(SOLT[t]||t===M.platform)&&!IND[t]&&t!==DOOR_&&t!==M.obsidian;
function armBox(o,from,to){const [u,v]=DIRV[o.dir||'up'],e=20;return u?[u>0?o.x+e+from*CS:o.x-e-to*CS,o.y-e,u>0?o.x+e+to*CS:o.x-e-from*CS,o.y+e]:[o.x-e,v>0?o.y+e+from*CS:o.y-e-to*CS,o.x+e,v>0?o.y+e+to*CS:o.y-e-from*CS]}
/* ---- pistons ---- */
function pushOut(o){const d=o.n||0,runs=[];let far=0;for(let k=0;k<4;k++){let j=0;for(;;j++){const i=laneCell(o,k,d+j);if(i<0||j>SIGN.push)return false;const t=T[i];if(!t||!SOLT[t]&&t!==M.platform)break;if(!canShove(t)||built(i%CW*CS+5,Math.floor(i/CW)*CS+5))return false}runs.push(j);far=Math.max(far,j)}
  const dir=DIRV[o.dir||'up'],B=armBox(o,d,d+far+1),E_=inBox(...B);if(E_.some(e=>!roomFor_(e,dir)))return false;
  for(let k=0;k<4;k++){const j=runs[k],e=laneCell(o,k,d+j),w=T[e];if(FLUID(w))for(let r=1;r<40;r++){const i=laneCell(o,k,d+j+r);if(i<0||T[i]&&!FLUID(T[i]))break;if(!T[i]){put(i,w,L[e]);break}}
    for(let q=j;q>0;q--){const a=laneCell(o,k,d+q-1);put(laneCell(o,k,d+q),T[a],L[a])}put(laneCell(o,k,d),STEEL)}
  for(const e of E_)if(!e.net||e===hero)shiftBody(e,dir[0]*CS,dir[1]*CS);for(const q of objs)if(!q.fixed&&!q.holder&&!q.stuck&&q.x>B[0]-4&&q.x<B[2]+4&&q.y>B[1]-4&&q.y<B[3]+4){q.x+=dir[0]*CS;q.y+=dir[1]*CS;q.vx=dir[0]*2;q.vy=dir[1]*2;q.still=0}
  o.n=d+1;o.ld=far;mats=1;return true}
function pullIn(o){const d=o.n-1;for(let k=0;k<4;k++){const i=laneCell(o,k,d);if(i<0)continue;if(T[i]===STEEL)put(i,0);if(o.grab)for(let q=1;q<=4;q++){const a=laneCell(o,k,d+q);if(a<0||!canShove(T[a])||built(a%CW*CS+5,Math.floor(a/CW)*CS+5)||T[laneCell(o,k,d+q-1)]===STEEL)break;put(laneCell(o,k,d+q-1),T[a],L[a]);put(a,0)}}o.n=d;o.ld=0;mats=1}
/* ---- everything that moves, each step on the host ---- */
let RIGS=new Map();const forgetRigs=()=>RIGS.clear();FRESH.push(forgetRigs);AFTERLOAD.push(forgetRigs);{const u0=unsnap;unsnap=function(s){forgetRigs();return u0(s)}}
const free_=o=>{const [X,Y,w,h]=boxFor(o.type,o.x,o.y,sizeOf(o)),x0=X*CS,y0=Y*CS,x1=x0+w*CS,y1=y0+h*CS;return!inBox(x0-2,y0,x1+2,y1).length&&!objs.some(q=>!q.fixed&&!q.holder&&!q.stuck&&q.x>x0-6&&q.x<x1+6&&q.y>y0-6&&q.y<y1+6)};
const MOVE={piston(o){const on=o.act?sizeOf(o):0;if((gridT+o.id)%SIGN.speed)return;const n=o.n||0;if(n<on){if(pushOut(o))ding('grind',o.x,o.y,{gap:.5,v:.35,key:'pis'+o.id})}else if(n>on)pullIn(o)},
  trapdoor(o){const n=o.act?1:0;if((o.n||0)===n||!n&&!free_(o))return;for(const i of footOf(o))if(n){if(T[i]===STEEL)put(i,0)}else if(!SOLID(T[i]))put(i,STEEL);o.n=n;mats=1;ding('creak',o.x,o.y,{gap:.2,v:.6})},
  'sliding gate'(o){MOVE.trapdoor(o)},
  actuator(o){const n=o.act?1:0;if((o.n||0)===n||!n&&!free_(o))return;if(n){const F=footOf(o),K=[];F.forEach((i,k)=>{const t=T[i];if((SOLT[t]||t===M.platform)&&!IND[t]&&t!==DOOR_&&!built(i%CW*CS+5,Math.floor(i/CW)*CS+5)){K.push(k,t);put(i,0)}});o.kept=K}else giveBackPatch(o);o.n=n;mats=1;ding('spark',o.x,o.y,{gap:.15,v:.35})}};
function giveBackPatch(o){const F=footOf(o),K=o.kept||[];for(let q=0;q<K.length;q+=2)if(!SOLID(T[F[K[q]]]))put(F[K[q]],K[q+1]);o.kept=null}
function clearRig(o){if(o.type==='actuator'){if(o.n)giveBackPatch(o);return}for(const i of footOf(o))if(T[i]===STEEL)put(i,0);if(o.type==='piston')for(let d=0;d<(o.n||0);d++)for(let k=0;k<4;k++){const i=laneCell(o,k,d);if(i>=0&&T[i]===STEEL)put(i,0)}mats=1}
function signalTick(){if(onGuest())return;const was=RIGS;RIGS=new Map();for(const o of objs){if(o.holder||!MOVE[o.type])continue;RIGS.set(o.id,o);was.delete(o.id)}for(const o of was.values())clearRig(o);
  if(gridT%SIGN.every===0)signalWork();
  for(const o of RIGS.values()){if(o.type==='piston'?(gridT+o.id)%30===0:o.type!=='actuator'&&!o.n&&(gridT+o.id)%30===0)for(const i of footOf(o))if(T[i]!==STEEL&&(o.type==='piston'||!SOLID(T[i])))put(i,STEEL);
    if(o.type==='piston'&&o.n&&(gridT+o.id)%30===0)for(let d=0;d<o.n;d++)for(let k=0;k<4;k++){const i=laneCell(o,k,d);if(i>=0&&T[i]!==STEEL)put(i,STEEL)}MOVE[o.type](o)}}
/* a dart flies straight until it meets a body or a wall */
function dartOff(o){if(o.shotT>time&&o.shotT<time+2)return;o.shotT=time+.4;const [u,v]=DIRV[o.dir||'right'];let x=o.x+u*14,y=o.y+v*14,hit=null;const all=chars.concat(foes).filter(e=>!e.dead&&!e.ghost);for(let d=0;d<SIGN.dart[0]&&!hit;d+=6){x+=u*6;y+=v*6;if(SOLID(at_(x,y)))break;hit=all.find(e=>{const b=boxE(e);return x>b[0]-4&&x<b[2]+4&&y>b[1]&&y<b[3]})}
  ding('spark',o.x,o.y,{gap:.05,v:.3});fx.push({arc:[o.x+u*14,o.y+v*14,x,y],x:o.x,y:o.y,vx:0,vy:0,t:.35,col:'#e9e3d2',s:0});splash(x,y,'#9a7148',5);if(hit)smite(hit,null,SIGN.dart[1],'pierce',u||1)}
/* someone in the way of a moving piston goes along with it; each PC does this for its own player */
const LASTN=new Map();function rideAlong(c){if(!c||c.dead||c.ghost)return;for(const o of objs){if(o.type!=='piston'||o.holder||Math.abs(o.x-c.x)>420||Math.abs(o.y-c.fl)>420)continue;const q=LASTN.get(o.id),n=o.n||0;if(!q||q[0]!==n){LASTN.set(o.id,[n,q&&q[0]<n?time+.6:0]);if(LASTN.size>500)LASTN.clear();if(!q)continue}const t=LASTN.get(o.id);if(!t||t[1]<time||!n)continue;
    const A=armBox(o,0,n+(o.ld||0)),b=boxE(c);if(b[0]>=A[2]||b[2]<=A[0]||b[1]>=A[3]||b[3]<=A[1])continue;const [u,v]=DIRV[o.dir||'up'],far=v<0?b[3]+1-A[1]:v>0?A[3]-b[1]:u>0?A[2]-b[0]:b[2]-A[0],s=Math.min(CS,far);if(roomFor_(c,[u,v]))shiftBody(c,u*s,v*s)}}
{const f0=foesTick;foesTick=function(){f0();signalTick()};const h0=heroStep;heroStep=function(c){const r=h0(c);if(c===hero)rideAlong(c);return r}}
/* ---- building them ---- */
{const s0=thingSpot,l0=layPart;
  thingSpot=function(k){const q=ELEC[k];if(!q||!q.turn)return s0(k);const c=hero,s=q.turn[(builder.turn||0)%q.turn.length];let x=mouse.x,y=mouse.y;if(k==='dart trap'){const r=s0(k);return r}
    const w=k==='piston'?4:k==='sliding gate'?2:s,h=k==='piston'?4:k==='trapdoor'?1:s;if(k==='sliding gate'){const f=floorAt(x,y-10,null,false);if(f-y<120)y=f-h*CS/2}const X=Math.round((x-w*CS/2)/CS),Y=Math.round((y-h*CS/2)/CS),L_=cellsIn([X,Y,w,h]);x=(X+w/2)*CS;y=(Y+h/2)*CS;
    let ok=inReach(x,Math.abs(y-mouse.y)<90?mouse.y:y)&&L_.length===w*h&&objs.length<1150&&!L_.some(i=>IND[T[i]]||T[i]===DOOR_||built(i%CW*CS+5,Math.floor(i/CW)*CS+5));
    if(ok)ok=!objs.some(o=>{if(o.holder||!ELEC[o.type]||!ELEC[o.type].move)return false;const [a,b,e,f]=boxFor(o.type,o.x,o.y,sizeOf(o));return a<X+w&&a+e>X&&b<Y+h&&b+f>Y});
    if(ok&&k==='actuator')ok=L_.some(i=>SOLT[T[i]]||T[i]===M.platform);
    if(ok&&k!=='actuator'){ok=!inBox(X*CS,Y*CS,(X+w)*CS,(Y+h)*CS).length;if(ok&&!freeBuild()&&c)ok=!L_.some(i=>SOLT[T[i]]&&tooHard(c,T[i],i%CW,Math.floor(i/CW)));
      if(ok)ok=cellsIn([X-1,Y-1,w+2,h+2]).some(i=>SOLT[T[i]]||T[i]===M.platform||T[i]===M.wallpaper)}
    return{x,y,ok}};
  layPart=function(){const n=objs.length,k=builder.part,q=ELEC[k],s=q&&q.turn?q.turn[(builder.turn||0)%q.turn.length]:null;l0();if(s==null||objs.length<=n)return;const o=objs[objs.length-1];if(o.type!==k)return;o.stuck=1;if(typeof s==='string')o.dir=s;else o.size=s;if(q.move&&k!=='actuator')for(const i of footOf(o))put(i,STEEL);mats=1}}
/* ---- choosing what a box does ---- */
const SAYS={wait:v=>v+' s',kind:v=>LOGIC_[v][0],see:v=>SEES_[v],far:v=>['Near','Middling','Far'][v],size:v=>v+' pixels',grab:v=>v?'Pushes and pulls':'Only pushes'},HEADS={wait:'Time',kind:'What it does',see:'What counts',far:'How far it notices',size:'How far it goes',grab:'On the way back'};
const setSig=b=>[b.so,b.sg,b.act,b.kind,b.see,b.far,b.wait,b.size,b.grab,SWIRES.length].join();
function drawSet(c,b,p){const q=ELEC[b.type];if(!q||!(q.send||q.move||b.type==='dart trap'))return false;
  for(const k in PICKS[b.type]||{}){if(k==='wait'&&b.type==='logic box'&&setOf(b,'kind')!=='delay')continue;if(k==='far'&&setOf(b,'see')==='night')continue;const h=el('p',HEADS[k],p),r=el('div',null,p);h.style.marginBottom='2px';r.className='acts';for(const v of [...PICKS[b.type][k]].sort((x,y)=>typeof x==='number'?x-y:0)){const t=el('button',SAYS[k](v),r);t.setAttribute('aria-pressed',setOf(b,k)===v);if(setOf(b,k)===v)t.style.background='#8a6420';t.onclick=()=>{askElec(b,'set',[k,v]);makeSig=''}}}
  if(b.type==='logic box')el('p',LOGIC_[setOf(b,'kind')][1],p);const n=SWIRES.filter(w=>w[1]===b.id).length,o=SWIRES.filter(w=>w[0]===b.id).length;
  el('p',q.send?(b.so?'It is on.':'It is off.')+(n?' '+n+(n===1?' wire comes':' wires come')+' in.':'')+(o?' '+o+(o===1?' wire goes':' wires go')+' out.':' Nothing listens to it yet. Pick Signal wire in the building menu.'):b.act?'It is working.':isWired(b)?'It waits for its wire.':'Not connected. Give it a signal wire, or a power wire to run it all the time.',p);return true}
/* ---- how it looks ---- */
function drawSignals(){if(!SWIRES.length)return;const m=elecMap();for(const w of SWIRES){const p=m.get(w[0]),q=m.get(w[1]);if(!p||!q)continue;const [ax,ay]=tieAt(p),[bx,by]=tieAt(q),x=(ax+bx)/2,y=(ay+by)/2;if(Math.abs(x-cam.x)>innerWidth/cam.z/2+500||Math.abs(y-cam.y)>viewH()/cam.z/2+500||hero&&!inSight(ax,ay)&&!inSight(bx,by)&&!inSight(x,y))continue;const s=sagOf(ax,ay,bx,by)*1.6,on=p.so,go=(col,wd)=>{g.strokeStyle=col;g.lineWidth=wd;g.lineCap='round';g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(x,y+s*2,bx,by);g.stroke()};go('#231d1a',3);go(on?'#ff6a55':'#8e2f2a',1.5);
    g.save();g.translate(x,y+s);g.rotate(Math.atan2(by-ay,bx-ax));g.fillStyle=on?'#ffb3a3':'#b8463c';g.beginPath();g.moveTo(6,0);g.lineTo(-4,-4.5);g.lineTo(-4,4.5);g.fill();g.restore();if(on){const k=time*1.4%1;g.globalAlpha=.9*Math.sin(k*Math.PI);spot_(ax+(bx-ax)*k,ay+(by-ay)*k+s*4*k*(1-k),2.4,'#ffe2da');g.globalAlpha=1}}}
const EASE=new WeakMap(),easeTo=(o,v,k=.25)=>{if(!o||!o.id)return v;const q=EASE.get(o)??v,n=q+(v-q)*k;EASE.set(o,n);return n},steelBox=(x,y,w,h)=>{rect_('#39444a',x,y,w,h,2);rect_('#7f8f98',x+1.5,y+1.5,w-3,h-3,1.5);rect_('#a7b5bc',x+2.5,y+2.5,w-5,2,1)},bolt_=(x,y)=>spot_(x,y,1.4,'#39444a');
const tagText=(t,y,z=9)=>{g.fillStyle='#f7f8f3';g.font='700 '+z+'px system-ui,"Segoe UI",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,y);g.textAlign='start';g.textBaseline='alphabetic'};
Object.assign(ITEMART,{lever(o){const on=o&&o.on;rect_('#4a3420',-7,-3,14,12,2);rect_('#7a5a3a',-5.5,-1.5,11,9,1.5);g.save();g.translate(0,3);g.rotate(on?.75:-.75);rect_('#c9d2d6',-1.5,-13,3,13,1.2);spot_(0,-13,3,on?'#ff6a55':'#8e2f2a');g.restore()},
  button(o){const on=o&&o.so;rect_('#39444a',-8,-8,16,16,3);rect_('#8b9aa3',-6.5,-6.5,13,13,2);spot_(0,0,on?3.6:4.6,on?'#ff6a55':'#b8362e')},
  'pressure plate'(o){const d=o&&o.so?2.4:0;rect_('#39444a',-22,2,44,3,1);rect_(d?'#d98b7c':'#9aa8af',-19,-2.5+d,38,4.5,1.5)},
  timer(o){const on=o&&o.so;rect_('#39444a',-10,-10,20,20,4);spot_(0,0,7.6,'#e9e3d2');g.save();g.rotate(o&&o.id?time%(setOf(o,'wait')*2)/(setOf(o,'wait')*2)*Math.PI*2:.8);rect_('#39444a',-.9,-6,1.8,6.5,.8);g.restore();spot_(0,0,1.4,'#39444a');spot_(7.5,-7.5,2,on?'#ff6a55':'#5a2a26')},
  sensor(o){const on=o&&o.so;rect_('#39444a',-9,-7,18,14,4);rect_('#8b9aa3',-7.5,-5.5,15,11,3);spot_(0,0,4.8,'#1c2326');spot_(0,0,3.3,on?'#ff6a55':'#5fb7d6');spot_(-1.2,-1.4,1,'#fff')},
  'logic box'(o){const on=o&&o.so,k=o&&o.id?setOf(o,'kind'):'and';rect_('#1f3b30',-11,-9,22,18,3);rect_('#2f5a48',-9.5,-7.5,19,15,2);for(const y of[-5,0,5]){rect_('#d2a03c',-13,y-1,3,2,0);rect_('#d2a03c',10,y-1,3,2,0)}tagText({and:'AND',or:'OR',not:'NOT',one:'1/2',delay:'...',flip:'FLIP'}[k],-1,k==='flip'?6.5:7);spot_(0,5.4,1.7,on?'#ff6a55':'#5a2a26')},
  piston(o){const s=o&&o.dir||'up',n=easeTo(o,o&&o.n||0)*CS;g.save();g.rotate({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2}[s]);if(n>1){rect_('#c9d2d6',-6,-22-n,12,n+8,0);rect_('#8b9aa3',2,-22-n,3,n+8,0);rect_('#4a3420',-20,-20-n,40,10,2);rect_(o.grab?'#6fae5a':'#a5753f',-19,-19-n,38,5,1.5)}else rect_(o&&o.grab?'#6fae5a':'#a5753f',-19,-19.4,38,5,1.5);steelBox(-20,n>1?-20:-14,40,n>1?40:34);for(const x of[-15,15])for(const y of[-9,15])bolt_(x,y);rect_('#39444a',-7,-6,14,18,3);rect_('#c4562e',-5,-4+(o&&o.act?0:7),10,7,1.5);g.restore()},
  trapdoor(o){const w=(o?sizeOf(o):6)*CS,k=easeTo(o,o&&o.n||0);for(const u of[-1,1]){g.save();g.translate(u*w/2,-3);g.rotate(-u*k*1.5);rect_('#4a3420',u>0?-w/2:0,-2,w/2,10,1.5);for(let i=0;i<w/2-4;i+=10)rect_('#a5753f',(u>0?-w/2:0)+i+1.5,-.6,8,7,1);rect_('#7f8f98',(u>0?-w/2:0)+2,2,w/2-4,2.2,1);g.restore();spot_(u*w/2,1,3,'#39444a')}},
  'sliding gate'(o){const h=(o?sizeOf(o):14)*CS,k=easeTo(o,o&&o.n||0,.14);g.save();g.beginPath();g.rect(-14,-h/2-2,28,h+4);g.clip();rect_('rgba(28,35,38,.35)',-9,-h/2,18,h,0);const y=-h/2-k*(h-9);steelBox(-9,y,18,h);for(let i=14;i<h-6;i+=22){rect_('#d2a03c',-7,y+i,14,4,0);rect_('#39444a',-2,y+i,4,4,0)}g.restore();rect_('#39444a',-13,-h/2-3,26,6,2)},
  actuator(o){const n=o&&o.n,s=o?sizeOf(o):4;if(n&&o.kept){const [X,Y,w]=boxFor('actuator',o.x,o.y,s);g.save();g.globalAlpha*=.28;for(let q=0;q<o.kept.length;q+=2){const k=o.kept[q],t=o.kept[q+1];g.fillStyle='rgb('+RGB[t].slice(0,3)+')';g.fillRect((X+k%w)*CS-o.x,(Y+Math.floor(k/w))*CS-o.y,CS,CS)}g.restore()}if(o&&o.id){g.save();g.globalAlpha*=.5;g.setLineDash([4,4]);g.lineWidth=1.2;g.strokeStyle='#ffd27a';g.strokeRect(-s*5+.6,-s*5+.6,s*CS-1.2,s*CS-1.2);g.restore()}g.save();g.rotate(n?time*2:0);for(let i=0;i<6;i++){g.rotate(Math.PI/3);rect_('#d2a03c',-2,-9.5,4,5,1)}spot_(0,0,6.4,'#d2a03c');g.restore();spot_(0,0,2.6,n?'#ff6a55':'#39444a')},
  'dart trap'(o){g.save();g.rotate({right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[o&&o.dir||'right']);steelBox(-10,-10,18,20);rect_('#1c2326',4,-4,7,8,1.5);rect_('#c9d2d6',6,-1,7,2,0);bolt_(-6,-6);bolt_(-6,6);g.restore()}});
