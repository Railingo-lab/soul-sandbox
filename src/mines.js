/* ================= holes, ways out, timbers and sound houses ================= */
/* ---- a hole holds you up until it is two squares wide ---- */
const HOLE={need:4,small:3,deep:70};   /* pixels squares a hole has to be wide for a grown body, for a small one, and how far down it is checked */
/* the floor under somebody at x with feet at fl, when the first solid thing is at f. pass: planks do not count as an edge */
function holdAt(c,x,fl,f,pass){if(!mats||f<=fl+1)return f;const need=(c.sz||1)<.8?HOLE.small:HOLE.need,a=Math.floor(x/CS),shut=(X,b)=>{if(X<0||X>=CW)return true;const t=T[b*CW+X];return SOLID(t)||!pass&&t===M.platform};
  for(let b=Math.max(0,Math.ceil(fl/CS-.01)),n=0;b*CS<f&&n<HOLE.deep&&b<CH;b++,n++){if(PH[T[b*CW+a]]===2)return f;let w=1;for(let k=1;k<need&&!shut(a-k,b);k++)w++;if(w<need)for(let k=1;w<need&&!shut(a+k,b);k++)w++;if(w<need)return b*CS}return f}

/* ---- getting out of a pit without digging: up a ladder, up a wall, or by shouting for help ---- */
const WAYOUT={far:640,top:2600,call:9,give:40,most:90,near:1100};
/* the best place to climb from here: {x, y, u} = where to climb, how high, and to which side to step off (0: stand on top of the ladder) */
function wayUp(c){let best=null;const free=(x,y)=>!SOLID(at_(x,y)),body_=(x,y)=>free(x,y-6)&&free(x,y-45)&&free(x,y-95);
  const see=(x,f,d)=>{const lad=rungAt(x,f-5)||rungAt(x,f-25);for(const u of[-1,1]){let gap=0;for(let y=f-10;y>f-WAYOUT.top;y-=CS){if(!free(x,y-95)||!free(x-8,y-95)||!free(x+8,y-95))break;const L=lad&&(rungAt(x,y-5)||rungAt(x,y+5)),wall=!free(x+u*22,y-5);
        if(f-y>=50&&!wall&&!free(x+u*22,y+5)&&body_(x+u*22,y)&&body_(x+u*32,y)){const s=y+d*.4;if(!best||s<best.s)best={x,y,u,s,f};break}
        if(lad&&!L&&f-y>=50){const s=y+10+d*.4;if(!best||s<best.s)best={x,y:Math.floor((y+10)/20)*20,u:0,s,f};break}
        if(wall||L)gap=0;else if(++gap>4)break}}};
  for(const v of[-1,1]){let f=c.fl;for(let d=0;d<WAYOUT.far;d+=CS){const x=c.x+v*d,g_=floorAt(x,f-38);if(Math.abs(g_-f)>60||SOLID(at_(x,g_-45))||SOLID(at_(x,g_-90)))break;f=g_;if(d||v>0)see(Math.floor(x/CS)*CS+5,f,d)}}
  return best}
function climbOut(c,a,dt){if(c.fl<surfaceY(c.x)+14){c.lostT=c.downT=0;return done(c,.2)}c.pose='stand';
  /* climbing a step and sliding back again must not go on for ever: the whole time down here counts too, and hunger or bad air cut it short */
  c.downT=(c.downT||0)+dt;if(c.downT>WAYOUT.most||c.downT>5&&((c.air??9)<2||c.need&&EATS(c)&&c.need.food<.04))if(foundWay(c))return;
  const w=a.way;if(w){if(w.on){if(c.climb)return;a.way=null;if(Math.abs(c.fl-w.y)<14){c.fl=w.y;if(w.u)c.jump={x0:c.x,y0:c.fl,x1:c.x+w.u*28,y1:w.y,t:0,T:.35,h:14};c.lostT=0;c.face=w.u||c.face}return}
    if(Math.abs(c.x-w.x)>4&&(w.t=(w.t||0)+dt)<8){if(go(c,w.x,3,1.3)||Math.abs(c.x-w.x)<=4);else return}if(Math.abs(c.x-w.x)>12){a.way=null;a.look=time+1;return}w.on=1;c.walk=0;c.face=w.u||c.face;c.climb={x:w.x,y:w.y};return}
  if(!(a.look>time)){a.look=time+1.5;a.way=wayUp(c);if(a.way)return}
  /* no way up: call for help. A ladder or a rope from a player does it. With nobody near, they find a way in the end */
  c.walk=0;c.lostT=(c.lostT||0)+dt;if(c.sayT<=0&&!(a.call>time)){a.call=time+WAYOUT.call;say(c,c.species==='android'?'Exit not found. A ladder is required.':pick(['Is anyone up there? I need a ladder!','Hello? I cannot get out!','Help! It is too steep!']),3)}
  if(c.lostT>WAYOUT.give)foundWay(c)}
/* with no player near they turn up at home */
function foundWay(c){if(chars.some(o=>isPl(o)&&Math.hypot(o.x-c.x,o.fl-c.fl)<WAYOUT.near)||hero&&hero.ghost&&Math.abs(hero.x-c.x)<WAYOUT.near)return false;const t=townOf(c),x=t?cl(t.x+rnd(-90,90),LX0,LX1):c.x;c.climb=c.jump=null;shiftBody(c,x-c.x,surfaceY(x)-c.fl);c.lostT=c.downT=0;c.shaft=null;remember(c,'Found a long way out of the caves');done(c,.5);return true}

/* ---- mine timbers: posts and beams, a square at a time like ladders. They stand behind you and hold the roof of a mine ---- */
const TIMBER_=3;
function timberArt(x,y,l,r,u,d,ink){const g=ink||worldInk(),post=u||d||!(l||r),beam=l||r;
  if(post){g.fillStyle='#4f331d';g.fillRect(x+5,y,10,20);g.fillStyle='#8a5c33';g.fillRect(x+6,y,7,20);g.fillStyle='#b98a55';g.fillRect(x+6,y,2,20);g.fillStyle='#6b4528';g.fillRect(x+10,y+4,1,7);g.fillRect(x+11,y+13,1,5)}
  if(beam){const a=l?0:3,b=r?20:17;g.fillStyle='#4f331d';g.fillRect(x+a,y+2,b-a,12);g.fillStyle='#8a5c33';g.fillRect(x+a,y+3,b-a,9);g.fillStyle='#b98a55';g.fillRect(x+a,y+3,b-a,2);g.fillStyle='#6b4528';g.fillRect(x+a+3,y+8,6,1);if(post){g.fillStyle='#4c5459';g.fillRect(x+7,y+6,2,2);g.fillRect(x+11,y+6,2,2)}}}
/* the braces the miners put up, from the floor y to the roof */
function braceArt(x,y){for(let k=0;k<7;k++)timberArt(x-10,y-140+k*20,0,0,1,1);for(let k=-1;k<=1;k++)timberArt(x-10+k*20,y-156,k>-1,k<1,0,k===0)}
/* a ladder in a mine shaft looks like every other ladder */
function shaftLadder(x,y0,y1){if(cam.z<.12)return;const a=Math.max(0,Math.floor((vis[2]*CS-y0)/20)-1),b=Math.min((y1-y0)/20,(vis[3]*CS-y0)/20+1);for(let k=a;k<b;k++)wideRung(x,y0+k*20)}
/* the ladder in a house, with the opening in the floor it goes through */
function houseLadder(h){const x=h.x0+STAIR.at;g.fillStyle='#2c211b';g.fillRect(x-20,h.y,40,20);for(let y=h.y;y<h.base.y;y+=20)wideRung(x,y);g.fillStyle='#4f331d';g.fillRect(x-20,h.y-7,4,8);g.fillRect(x+16,h.y-7,4,8);g.fillRect(x-20,h.y+17,40,3)}
/* a player's timbers count as braces for the miners' tunnels */
{const s0=supports;supports=function(m,s){const L=s0(m,s);if(!rungKeys.size)return L;const l=m.lv.find(l=>l.g.includes(s)),e=L[L.length-1];if(!l)return L;let n=0;for(let d=30;d<e;d+=20){const x=m.x+s.dir*d;for(let y=l.y-150;y<l.y-90;y+=20)if(RUNGS[rungIx(Math.floor(x/CS),Math.floor(y/CS))]===TIMBER_){L.push(d);n++;break}}return n?L.sort((a,b)=>a-b):L}}

/* ---- houses: enough room before anyone starts, repairs for what got clogged, and what cannot be finished falls apart ---- */
const HOUSE={stuck:300,idle:560,wide:150,high:100,clog:6,tries:3};
const NATURAL=new Set(DEF.map((d,i)=>i&&d&&SOLID(i)&&/soil|dirt|grass|sand|gravel|clay|mud|snow|^stone$|rubble|ash|silt|loam/i.test(d.name)&&!/brick|glass/i.test(d.name)?i:0).filter(Boolean)),TREEISH=new Set(DEF.map((d,i)=>i&&d&&/log|leaves|leaf|bark|trunk|needle|cactus|palm|branch/i.test(d.name)?i:0).filter(Boolean));
function plotFits(a,w,lo,hi){const f=2*Math.round((lo+hi)/4/CS),b=a+w;/* nothing solid where the rooms and the roof will be */
  for(let x=a-2;x<=b+2;x++){const s=Math.floor(surfaceY(x*CS)/CS);for(let y=f-26;y<Math.min(f-3,s);y++){const t=T[y*CW+x];if(SOLID(t)&&!TREEISH.has(t))return false}}
  /* no steep bank right against the walls, and no pit */
  for(const x of[a-5,a-3,b+3,b+5]){const s=surfaceY(x*CS)/CS;if(s<f-5||s>f+9)return false}
  /* not over the village's heap of supplies */
  return !towns.some(t=>{const p=t.pole??t.x;return a*CS<p+200&&b*CS>p-20})}
const heapLeft=t=>{const p=t.pole??t.x;return homes.some(h=>!h.ruin&&h.x1>p+14&&h.x0<p+130)};
const heapSpot=t=>(t.pole??t.x)+(heapLeft(t)?-34:18);
function unhouse(h,quiet){const up=above(h);if(up)unhouse(up,quiet);if(!quiet){for(const o of objs.filter(o=>o.furn&&o.type!=='grave'&&inRoom(o,h)))objs=objs.filter(q=>q!==o);splash(h.x,h.y-40,'#8c8172',14);const o=byId(h.owner);if(o&&!o.dead&&!isPl(o)){say(o,'It was never going to stand. I will build somewhere better.',3);remember(o,'My house could not be finished and fell apart');if(o.born<time+20)o.born=time+20}}homes=homes.filter(q=>q!==h)}
function soundHouses(){let n=0;for(const h of [...homes]){if(h.ruin||!homes.includes(h))continue;const o=h.owner?byId(h.owner):null;if(o&&isPl(o))continue;
    if(h.fades){/* fall apart from the roof down */const P=h.plan_||h.plan,l=P.filter(q=>q[1]>0&&T[q[0]]===q[1]&&Math.floor(q[0]/CW)*CS<h.y).sort((p,q)=>p[0]-q[0]);if(!l.length||above(h)&&(above(h).fades=1)){if(!above(h)){for(const q of P)if(q[1]>0&&T[q[0]]===q[1])put(q[0],M.soil);unhouse(h)}continue}for(const q of l.slice(0,Math.max(20,Math.ceil((h.fn=h.fn||l.length)/24)))){put(q[0],0);if(q[2]>0&&R()<.12)splash(q[0]%CW*CS,Math.floor(q[0]/CW)*CS,'#8c8172',2)}continue}
    if((gridT/60+n++|0)%8)continue;const sig=h.i+(h.done?1e7:0);if(h.sig!==sig){h.sig=sig;h.movT=time}if(h.movT==null)h.movT=time;const field=h.st==='field'||h.st==='spire'||!!h.base||h.pub==='farm'||h.pub==='monument';
    if(!h.done){if(time-h.movT>(h.i?HOUSE.stuck:HOUSE.idle)&&!h.lived){if(!h.i&&!h.plan.some(q=>q[2]>=1&&T[q[0]]===q[1]))unhouse(h,1);else h.fades=1}continue}
    if(field||h.pub==='gate'||h.plan_||!(h.x1-h.x0>60))continue;
    const bad=h.plan.filter(q=>(q[1]===0||q[2]<0)&&q[1]!==-1&&q[1]!==M.window&&Math.floor(q[0]/CW)*CS<h.y&&q[3]*CS>h.x0+15&&q[3]*CS<h.x1-10&&NATURAL.has(T[q[0]]));
    if(bad.length>=HOUSE.clog){h.tries=(h.tries||0)+1;if(h.tries<=HOUSE.tries){const m=h.plan.filter(q=>q[1]>0&&q[2]>=1&&T[q[0]]!==q[1]);h.plan_=h.plan;h.plan=bad.concat(m).sort((p,q)=>q[2]-p[2]);h.i=0;h.done=false;h.sig=null;if(o&&!o.dead&&alive(o))remember(o,'My house was full of dirt');continue}}else if(!bad.length)h.tries=0;
    /* too small to live in */let k=0,m=0;for(let x=h.x0+25;x<h.x1-15;x+=20){m++;let y=5;while(y<HOUSE.high&&!SOLID(at_(x,h.y-y)))y+=10;if(y>=HOUSE.high)k++}
    if(h.x1-h.x0<HOUSE.wide||k*20<HOUSE.wide-60){if((h.cramp=(h.cramp||0)+1)>4)h.fades=1}else h.cramp=0}}
{const f0=foesTick;let n=0;foesTick=function(){f0();if(!NET.client&&mats&&++n%60===0)soundHouses()}}

/* ---- the ladder between the floors of a house, for the player. Villagers always used it, through c.climb ---- */
const STAIR={at:40,reach:26,v:2.6};    /* where it stands from the left wall, how near you have to be, pixels a tick */
const stairOn=h=>h.base&&(h.done||h.lived)&&homes.includes(h.base),stairs_=c=>homes.filter(h=>Math.abs(c.x-h.x0-STAIR.at)<STAIR.reach&&stairOn(h)&&c.fl>h.y-4&&c.fl<h.base.y+6);
const stairTo=(c,dn)=>stairs_(c).find(h=>dn?c.fl<h.base.y-1:c.fl>h.y+1);
let stairTip=0;
function stairStep(c,up,dn,u){if(c.limp>0||c.held_||c.boat||c.mount)return false;const l=stairs_(c);if(!l.length){return false}
  if(!stairTip&&c===hero&&l.some(h=>c.fl<h.y+6)){stairTip=1;note('A ladder goes down here. Hold S to climb down, W to climb up.')}
  const was=c.onStair>time-.1,h=up||dn?stairTo(c,!up):null;
  if(h){c.onStair=time;c.hvy=0;c.walk=0;c.x+=(h.x0+STAIR.at-c.x)*.3;c.fl=cl(c.fl+(up?-STAIR.v:STAIR.v),h.y,h.base.y);c.ph+=.13;if(!(c.hcd>.02)&&!c.arc)c.reach={x:c.x+6*c.face,y:c.p.neck.y-14+Math.sin(c.fl*.12)*14};return true}
  if(!was)return false;const m=l.find(h=>c.fl>h.y+1&&c.fl<h.base.y-1);if(!m){c.onStair=0;return false}
  /* halfway: you hang on, and can step off once your whole body is under the ceiling */
  if(u&&c.fl>m.y+125){c.onStair=0;return false}c.onStair=time;c.hvy=0;c.walk=0;c.x=m.x0+STAIR.at;return true}
{const c0=climbStep,d0=duckStep;climbStep=function(c,up,dn,u){return stairStep(c,up,dn,u)||c0(c,up,dn,u)};
  duckStep=function(c,dn,climbing,wet){return d0(c,dn&&!stairTo(c,1),climbing||c.onStair>time-.1,wet)}}
