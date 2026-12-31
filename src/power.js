/* ================= electricity =================
   Generators burn oil, gas or coal and give power. Wires carry it from thing to thing; poles make the way longer, a switch breaks it.
   Every group of things that hang together is one grid: what is made, what is asked for, and what the batteries take or give.
   When there is too little, the things furthest down the list go without. The host works it all out; guests ask with NET.elec. */
const VOLT={every:15,span:460,gen:10,can:480,coal:120,most:2400,idle:.3,      /* steps between looks; longest wire; power of a generator; seconds from a can, from 5 coal; the most it holds; how much it burns with nothing to do */
  cell:3600,flow:12,light:36,warm:320,fan:300,coil:260,zap:.3,pump:7,           /* what a battery holds (power times seconds) and gives; how far things reach; harm per spark; seconds a can with a powered oil pump */
  rig:{every:1,deep:560,holds:1600}};
/* need: power it takes. at: where a wire is tied, above its middle */
const ELEC={generator:{give:1,at:-20,n:'Generator',cost:{iron:16,copper:8},r:26,hw:34,d:'Burns oil, gas or coal and gives '+VOLT.gen+' power. Open it with E to fill it'},
  'power pole':{at:-62,n:'Power pole',cost:{wood:4,copper:1},r:66,hw:8,d:'Carries wires further, and over your head'},
  battery_:{at:-18,store:1,n:'Power bank',cost:{iron:8,copper:6,silver:2},r:22,hw:20,d:'Fills up when there is power to spare, and gives it back when there is not'},
  switch_:{at:0,n:'Switch',cost:{iron:2,copper:1},r:9,wall:1,d:'Turns everything behind it on or off. Press E at it. Goes on a wall or a power pole'},
  'electric lamp':{at:-9,need:1,n:'Electric lamp',cost:{copper:1,sand:4},r:10,wall:1,d:'Bright and white, and never sets gas alight. Hangs from a wall, a ceiling or a power pole. Takes 1 power'},
  'electric heater':{at:-14,need:2,cook:1,n:'Electric heater',cost:{iron:6,copper:4},r:18,hw:18,d:'Warms the room and cooks, without a flame. Takes 2 power'},
  'air fan':{at:-20,need:2,n:'Air fan',cost:{iron:6,copper:3},r:24,hw:22,d:'Clears bad gas and brings fresh air, about '+Math.round(VOLT.fan/45)+' meters around. Takes 2 power'},
  'shock coil':{at:-40,need:4,n:'Shock coil',cost:{iron:10,copper:10,silver:4},r:42,hw:18,d:'Strikes zombies and monsters that come near. Leaves people alone. Takes 4 power'},
  'mining rig':{at:-44,need:5,n:'Mining rig',cost:{iron:28,copper:10,silver:4},r:46,hw:44,d:'Drills straight down by itself and keeps what it digs up. Takes 5 power'}};
const PUMPS={'oil pump':{at:-14,need:3,n:'Oil pump',opt:1}},elecOf=o=>ELEC[o.type]||PUMPS[o.type],wired_=o=>!!o&&!!elecOf(o);
GROUPS_.push('Power');const elecParts=group=>{for(const k in ELEC){if(BPARTS[k])continue;const q=ELEC[k];THINGS[k]={r:q.r,...(q.hw?{hw:q.hw}:{}),bounce:.02,fixed:true,...(q.wall?{wall:1}:{}),...(k==='power pole'||k==='electric lamp'?{}:{box:1})};KEEP.push(k);TABS.Things.push(k);partOf_(k,{n:q.n,group,kind:'thing',cost:q.cost,d:q.d,turn:q.turn})}};elecParts('Power');
partOf_('wire',{n:'Wire',group:'Power',kind:'wire',cost:{copper:1},d:'Click one thing, then the next. Right click a wire to cut it. Needs 1 copper for each'});
HEARTH.push('electric heater');GLIM['electric heater']=9;GLIM['electric lamp']=VOLT.light;
/* names people see */
{const c0=called;called=k=>k==='battery_'?'power bank':k==='switch_'?'switch':c0(k)}
/* ---- wires: pairs of thing numbers ---- */
/* signal wires go one way: from what sends to what obeys */
let SWIRES=[];KEEPS.swires=[()=>SWIRES,v=>{SWIRES=Array.isArray(v)?v:[]},()=>[]];let WIRES=[];KEEPS.wires=[()=>WIRES,v=>{WIRES=Array.isArray(v)?v:[]},()=>[]];FRESH.push(()=>{WIRES=[];SWIRES=[]});
const elecMap=()=>{const m=new Map();for(const o of objs)if(!o.holder&&elecOf(o))m.set(o.id,o);return m};
const tieAt=o=>[o.x,o.y+elecOf(o).at];
const wiredTo=(a,b)=>WIRES.some(w=>w[0]===a.id&&w[1]===b.id||w[0]===b.id&&w[1]===a.id);
function wireAt(x,y,list=WIRES){const m=elecMap();let b=null,bd=13;for(const w of list){const p=m.get(w[0]),q=m.get(w[1]);if(!p||!q)continue;const [ax,ay]=tieAt(p),[bx,by]=tieAt(q),s=sagOf(ax,ay,bx,by)*(list===SWIRES?1.6:1);for(let i=0;i<=20;i++){const k=i/20,X=ax+(bx-ax)*k,Y=ay+(by-ay)*k+s*4*k*(1-k),d=Math.hypot(X-x,Y-y);if(d<bd){bd=d;b=w}}}return b}
const sagOf=(ax,ay,bx,by)=>Math.min(34,Math.hypot(bx-ax,by-ay)*.09);
/* what may be tied to what */
const thingAt=(x,y)=>{let b=null,bd=1e9;for(const o of objs){if(o.holder||!elecOf(o))continue;const w=Math.max(o.hw||o.r,16)+8,h=Math.max(o.r,14)+8;if(Math.abs(o.x-x)>w||Math.abs(o.y-y)>h)continue;const d=Math.hypot(o.x-x,o.y-y);if(d<bd){bd=d;b=o}}return b};
const tooFar=(a,b)=>{const [p,q]=tieAt(a),[r,s]=tieAt(b);return Math.hypot(p-r,q-s)>VOLT.span};
/* ---- what people ask of it; runs on the host ---- */
function elecAsk(c,o,what,x){if(!o||!objs.includes(o)||!elecOf(o))return;const near_=!c||Math.abs(o.x-c.x)<900;if(!near_)return;
  if(what==='wire'){const q=objs.find(q=>q.id===x&&elecOf(q)&&!q.holder);if(!q||q===o||wiredTo(o,q)||tooFar(o,q)||WIRES.length>=600)return;WIRES.push([o.id,q.id]);gridNow=1}
  else if(what==='cut'){WIRES=WIRES.filter(w=>!(w[0]===o.id&&w[1]===x||w[1]===o.id&&w[0]===x));gridNow=1}
  else if(what==='swire'){const q=objs.find(q=>q.id===x&&elecOf(q)&&!q.holder);if(!q||q===o||SWIRES.some(w=>w[0]===o.id&&w[1]===x)||tooFar(o,q)||SWIRES.length>=900)return;SWIRES.push([o.id,q.id])}
  else if(what==='scut')SWIRES=SWIRES.filter(w=>!(w[0]===o.id&&w[1]===x));
  else if(what==='tap')tapIt(o);else if(what==='set')setIt(o,x);
  else if(what==='fuel'){o.fuel=Math.min(VOLT.most,(o.fuel||0)+(x==='coal'?VOLT.coal:VOLT.can));gridNow=1}
  else if(what==='turn'){o.cut=o.cut?0:1;gridNow=1;ding('switch',o.x,o.y)}
  else if(what==='smash')smashAsk(c,o,x);
  else if(what==='take'&&(o.type==='mining rig'||o.type==='particle accelerator')){const all=o.got||{},got={},rest={};for(const k in all){const v=Math.max(0,Math.min(all[k],x&&typeof x==='object'?Math.floor(+x[k]||0):0));if(v)got[k]=v;if(all[k]>v)rest[k]=all[k]-v}o.got=rest;if(Object.keys(got).length)o.full=0;if(c&&c!==hero&&c.net&&typeof NET!=='undefined'&&NET.haul)NET.haul(c,got);else haulIn(c||hero,got)}}
const askElec=(o,what,x)=>onGuest()?NET.elec(o,what,x):elecAsk(hero,o,what,x);
/* what does not fit in the bag stays in the rig: the one who asks says how much there is room for */
const fitsBag=(c,got)=>{const r={};for(const k in got||{})r[k]=Math.min(got[k],c.inv?roomFor(c,k):got[k]);return r};
function haulIn(c,got){if(!c||!c.bag)return;let n=0;for(const k in got){const v=Math.min(got[k],c.inv?roomFor(c,k):got[k]);if(v>0){c.bag[k]=(c.bag[k]||0)+v;n+=v}}hudSig='';if(c===hero&&c.sayT<=0)say(c,n?'That beats digging it myself.':'My slots are full.',1.8)}
/* ---- the grids ---- */
let gridNow=0;
function gridWork(){const m=elecMap(),dt=VOLT.every/60;WIRES=WIRES.filter(w=>m.has(w[0])&&m.has(w[1]));const to=new Map();for(const id of m.keys())to.set(id,[]);for(const [a,b] of WIRES){to.get(a).push(b);to.get(b).push(a)}
  const seen=new Set();for(const [id,o0] of m){if(seen.has(id)||!carries(o0))continue;const L=[],q=[id];seen.add(id);while(q.length){const o=m.get(q.shift());L.push(o);for(const j of to.get(o.id))if(!seen.has(j)&&carries(m.get(j))){seen.add(j);q.push(j)}}
    const atoms_=L.filter(o=>o.type==='atom battery'&&!held_(o)).length*ALLOYSET.atom,gens=L.filter(o=>o.type==='generator'&&o.fuel>0&&!o.cut&&!held_(o)),banks=L.filter(o=>o.type==='battery_'),use=L.filter(o=>wants(o));let made=gens.length*VOLT.gen+atoms_,left=made+banks.reduce((s,o)=>s+Math.min(VOLT.flow,(o.ch||0)/dt),0),need=0,used=0;
    for(const o of use){const n=elecOf(o).need;need+=n;const ok=left>=n;if(ok){left-=n;used+=n}lightUp(o,ok)}
    for(const o of L)if(!use.includes(o))lightUp(o,elecOf(o).need?false:made>0||banks.some(b=>b.ch>0));
    let over=made-used;if(over>0)for(const o of banks){const n=Math.min(over,VOLT.flow,(VOLT.cell-(o.ch||0))/dt);o.ch=(o.ch||0)+n*dt;over-=n}else for(const o of banks){const n=Math.min(-over,VOLT.flow,(o.ch||0)/dt);o.ch-=n*dt;over+=n}
    const load=made?Math.min(1,(made-Math.max(0,over))/made):0;for(const o of gens){o.fuel=Math.max(0,o.fuel-dt*(VOLT.idle+(1-VOLT.idle)*load));o.run=o.fuel>0?1:0}
    const s=[made,need,Math.round(banks.reduce((a,o)=>a+(o.ch||0),0)/Math.max(1,banks.length*VOLT.cell)*100),banks.length];for(const o of L)if(!o.net_||s.some((v,i)=>v!==o.net_[i]))o.net_=s}
  for(const o of m.values()){if(!carries(o)){if(o.pow)lightUp(o,false)}if(o.type==='generator'&&(!(o.fuel>0)||o.cut||held_(o))&&o.run)o.run=0}}
const carries=o=>!o.cut&&!(ELEC[o.type]&&ELEC[o.type].send&&!o.so),held_=o=>!o.sg&&SWIRES.some(w=>w[1]===o.id);
const wants=o=>{const q=elecOf(o);return!!q.need&&!held_(o)&&!(o.type==='mining rig'&&(o.done||o.full))&&!(o.type==='particle accelerator'&&!o.make)&&!(q.opt&&!WIRES.some(w=>w[0]===o.id||w[1]===o.id))};
function lightUp(o,ok){const v=ok?1:0;if((o.pow||0)!==v)o.pow=v;if(ELEC[o.type]&&ELEC[o.type].need){const f=ok?0:1;if(o.off!==f)o.off=f}}
/* ---- the machines ---- */
const isZombie=c=>c.species==='zombie'&&!c.dead&&c!==hero&&!c.net;
const MACHINE={
  'air fan'(o){if((gridT+o.id)%20)return;const R_=Math.ceil(VOLT.fan/CS),X=Math.floor(o.x/CS),Y=Math.floor(o.y/CS);for(let n=0;n<420;n++){const a=Math.floor(rnd(-R_,R_)),b=Math.floor(rnd(-R_,R_));if(a*a+b*b>R_*R_||X+a<1||X+a>=CW-1||Y+b<1||Y+b>=CH-1)continue;const i=(Y+b)*CW+X+a;if(badGas(T[i])&&clear_(o.x,o.y-10,(X+a)*CS+5,(Y+b)*CS+5)){put(i,0);mats=1}if(n<90&&!SOLID(T[i])){const q=airOf(i);if(O2[q]<1)O2[q]+=(1-O2[q])*.12}}},
  'shock coil'(o){if((o.jolt=(o.jolt||0)-1/60)>0)return;const y=o.y-38,L=[...foes.filter(f=>!f.dead&&f.ally==null&&!f.nap&&!f.K.dig),...chars.filter(isZombie)];let b=null,bd=VOLT.coil;for(const e of L){const [ex,ey]=midAt(e),d=Math.hypot(ex-o.x,ey-y);if(d<bd&&clear_(o.x,y,ex,ey)){bd=d;b=[e,ex,ey]}}o.jolt=b?1.1:.2;if(!b)return;const [e,ex,ey]=b;fx.push({arc:[o.x,y,ex,ey],x:o.x,y,vx:0,vy:0,t:1,col:'#a8dcff',s:R()*99});ding('spark',o.x,y,{gap:.08});smite(e,null,VOLT.zap,'shock',Math.sign(ex-o.x)||1);if(e.foe?foes.includes(e):!e.dead){if(e.foe)e.limp=Math.max(e.limp||0,.35);else knock(e,Math.sign(ex-o.x)*4,-2,.5)}},
  'mining rig'(o){if((o.jolt=(o.jolt||0)-1/60)>0)return;o.jolt=VOLT.rig.every;const X=Math.floor(o.x/CS),y0=Math.floor((o.y+o.r+2)/CS);if(o.dy==null||o.x0!==X){o.x0=X;o.dy=0;o.done=0}if(o.dy>=VOLT.rig.deep||y0+o.dy>CH-14){o.done='It is as deep as it can go.';return}
    const y=y0+o.dy,row=[-2,-1,0,1].map(a=>y*CW+X+a);for(const i of row){const t=T[i];if(HOT_(t)||FLUID(t)){o.done='It hit '+DEF[t].name.toLowerCase()+' and stopped.';return}if(SOLID(t)&&(built(X*CS,y*CS)&&t!==M.platform||t===M.obsidian||t===M.brick&&o.dy>3)){o.done='Something built is in the way.';return}}
    const got=o.got||(o.got={});for(const i of row){const t=T[i],k=PIXOF[t];if(!t||PH[t]===3)continue;if(k){got[k]=(got[k]||0)+(FIND[t]?2:1)}put(i,o.dy===0?M.platform:0)}mats=1;o.dy++;if(Object.values(got).reduce((a,b)=>a+b,0)>=VOLT.rig.holds)o.full=1;if(R()<.5)splash(o.x+rnd(-14,14),o.y+o.r,'#8a7f74',3);if(o.dy%3===0)ding('grind',o.x,o.y+30,{gap:.4,v:.5})}};
function elecTick(){if(onGuest())return;if(gridT%VOLT.every===0||gridNow){gridNow=0;gridWork()}
  for(const o of objs){if(o.holder)continue;if(o.pow&&MACHINE[o.type])MACHINE[o.type](o);else if(o.type==='generator'){if(o.run){if((gridT+o.id)%26===0)fx.push({x:o.x-22,y:o.y-30,vx:rnd(-.2,.2),vy:-.9,t:.9,col:'#6b6660',float:1});if((gridT+o.id)%48===0)ding('motor',o.x,o.y,{gap:.5,v:.5,key:'gen'+o.id})}}else if(o.type==='oil pump'&&o.pow&&o.next>time+VOLT.pump)o.next=time+VOLT.pump}}
{const f0=foesTick;foesTick=function(){f0();elecTick()};
  const w0=weather;weather=function(c){const t=w0(c);return t<-.05&&objs.some(o=>o.type==='electric heater'&&o.pow&&!o.holder&&Math.abs(o.x-c.x)<VOLT.warm&&Math.abs(o.y-c.fl)<200)?t*.12:t}}
/* ---- building: wire, and lamps on ceilings ---- */
let wireFrom=null;
function layWire(){const c=hero,sig=BPARTS[builder.part]===BPARTS['signal wire'];builder.down=0;const o=thingAt(mouse.x,mouse.y);if(!o||!inReach(o.x,Math.abs(o.y-mouse.y)<90?mouse.y:o.y)){wireFrom=null;return nay(c,'A wire goes from one electric thing to another.')}
  const a=wireFrom!=null&&objs.find(q=>q.id===wireFrom&&!q.holder);if(!a||a===o){wireFrom=a===o?null:o.id;ding('place',o.x,o.y,{gap:.06});return}
  if(sig?SWIRES.some(w=>w[0]===a.id&&w[1]===o.id):wiredTo(a,o)){wireFrom=o.id;return}if(tooFar(a,o))return nay(c,'That is too far for one wire. A pole in between would do it.');if(!have_(c,{copper:1}))return nay(c,'I need 1 copper.');payFor(c,{copper:1});askElec(a,sig?'swire':'wire',o.id);wireFrom=o.id;ding('place',o.x,o.y,{gap:.06})}
/* a lamp or a switch needs something to hold on to */
const holdsOn=(x,y)=>{const b=at_(x,y);if(b===M.wallpaper||b===M.window||homes.some(h=>x>h.x0&&x<h.x1&&y<h.y&&y>h.y-300)||objs.some(o=>o.type==='power pole'&&!o.holder&&Math.abs(o.x-x)<24&&Math.abs(o.y-y)<62))return true;for(let r=10;r<=26;r+=8)for(const [a,c] of[[0,-1],[1,0],[-1,0],[0,1]])if(SOLID(at_(x+a*r,y+c*r))||at_(x+a*r,y+c*r)===M.log)return true;return false};
{const l0=layPart,t0=takePart,s0=thingSpot,p0=drawPlan,i0=partPic,k0=pickPart,o0=openBox;
  layPart=function(){if(BPARTS[builder.part].kind==='wire')return layWire();const n=objs.length;l0();if(objs.length>n){const o=objs[objs.length-1];if(ELEC[o.type]){if(ELEC[o.type].wall)o.stuck=1;if(ELEC[o.type].need)o.off=1;gridNow=1}}};
  takePart=function(){const S=builder.part==='signal wire'?wireAt(mouse.x,mouse.y,SWIRES):null,w=S||wireAt(mouse.x,mouse.y)||wireAt(mouse.x,mouse.y,SWIRES),sig=w&&SWIRES.includes(w);if(w&&inReach(mouse.x,mouse.y)&&!(thingAt(mouse.x,mouse.y)&&BPARTS[builder.part].kind!=='wire')){const o=objs.find(q=>q.id===w[0]);builder.down=0;wireFrom=null;if(o){askElec(o,sig?'scut':'cut',w[1]);if(onGuest()){WIRES=WIRES.filter(q=>q!==w);SWIRES=SWIRES.filter(q=>q!==w)}giveBack_(hero,{copper:1})}return}
    const o=thingAt(mouse.x,mouse.y);if(o&&ELEC[o.type]&&inReach(mouse.x,mouse.y)){const n=WIRES.concat(SWIRES).filter(w=>w.includes(o.id)).length;const got=o.got,fit=fitsBag(hero,got);if(got&&Object.keys(got).some(k=>fit[k]<got[k])){builder.down=0;return nay(hero,'It is full of rock. I have no room for that.')}t0();if(!objs.includes(o)){if(n)giveBack_(hero,{copper:n});if(got)haulIn(hero,got);gridNow=1}return}return t0()};
  thingSpot=function(k){const r=s0(k);if(ELEC[k]&&ELEC[k].wall&&r.ok&&!holdsOn(r.x,r.y))r.ok=false;return r};
  pickPart=function(k){wireFrom=null;return k0(k)};
  partPic=function(id){if(id!=='wire'&&id!=='signal wire'||partPics[id])return i0(id);const c=document.createElement('canvas');c.width=c.height=72;const q=c.getContext('2d');q.lineCap='round';for(const [col,w] of[['#3a2a20',7],[id==='wire'?'#c97a3e':'#e0463c',3.6]]){q.strokeStyle=col;q.lineWidth=w;q.beginPath();q.moveTo(10,22);q.quadraticCurveTo(36,66,62,22);q.stroke()}for(const x of[10,62]){q.fillStyle='#e9e3d2';q.beginPath();q.arc(x,20,7,0,7);q.fill()}return partPics[id]=c};
  drawPlan=function(){const p=builder&&BPARTS[builder.part];if(!p||p.kind!=='wire'){p0();if(p&&p.group==='Power'||p.group==='Signals')tieMarks();return}if(!builderOn())return;const c=hero;if(c&&c.ax!=null){mouse.x=(c.ax-innerWidth/2)/cam.z+cam.x;mouse.y=(c.ay-viewH()/2)/cam.z+cam.y}tieMarks();const a=wireFrom!=null&&objs.find(q=>q.id===wireFrom&&!q.holder),o=thingAt(mouse.x,mouse.y);if(a){const [x,y]=tieAt(a),[u,v]=o&&o!==a?tieAt(o):[mouse.x,mouse.y],ok=Math.hypot(u-x,v-y)<=VOLT.span;g.save();g.setLineDash([7,6]);strand(x,y,u,v,ok?'#96eb8c':'#f06e5a',2.4);g.restore()}};
  /* with several machines close together, the one under the mouse is meant */
  const b0=nearBox;nearBox=c=>{const o=c===hero?thingAt(mouse.x,mouse.y):null;return o&&o.box&&Math.abs(o.x-c.x)<110&&Math.abs(o.y-c.fl+30)<120?o:b0(c)};
  /* E at a switch works it at once */
  openBox=function(o){if(o&&o.type==='switch_'){askElec(o,'turn');return}if(o&&ELEC[o.type]&&ELEC[o.type].tap){askElec(o,'tap');return}return o0(o)}}
function tieMarks(){for(const o of objs){if(o.holder||!elecOf(o)||Math.abs(o.x-cam.x)>1400||Math.abs(o.y-cam.y)>900)continue;const [x,y]=tieAt(o);g.globalAlpha=.9;g.lineWidth=2;g.strokeStyle=o.id===wireFrom?'#96eb8c':'#f2d9a0';g.beginPath();g.arc(x,y,6+Math.sin(time*4)*.8,0,7);g.stroke();g.globalAlpha=1}}
/* ---- what the panels say ---- */
function drawElec(c,b,p){if(drawSet(c,b,p))return;const q=ELEC[b.type],s=b.net_||[0,0,0,0],a=el('div',null,p);a.className='acts';
  if(b.type==='generator'){for(const [k,n,ok,f] of[['oil','Put in an oil can',invHas(c,'oil can')>0,()=>invTake(c,'oil can',1)],['gas','Put in a gas can',invHas(c,'gas can')>0,()=>invTake(c,'gas can',1)],['coal','Put in 5 coal',(c.bag.coal||0)>=5,()=>{c.bag.coal-=5;hudSig=''}]]){const t=el('button',n,a);t.disabled=!ok||b.fuel>VOLT.most-60;t.onclick=()=>{f();askElec(b,'fuel',k);makeSig=''}}
    const t=el('button',b.cut?'Turn on':'Turn off',a);t.onclick=()=>{askElec(b,'turn');makeSig=''};el('p',b.cut?'Turned off.':b.fuel>0?'Running. Enough for about '+Math.max(1,Math.round(b.fuel/60/(VOLT.idle+(1-VOLT.idle)*(s[0]?Math.min(1,s[1]/s[0]):0))))+' minutes at this pace.':'It is empty. It needs oil, gas or coal.',p)}
  else if(b.type==='mining rig'){const got=b.got||{},n=Object.values(got).reduce((x,y)=>x+y,0),t=el('button','Take what it dug up',a);t.disabled=!n;t.onclick=()=>{askElec(b,'take',fitsBag(hero,b.got));makeSig=''};el('p',b.done?b.done:b.full?'It is full. Empty it and it goes on.':b.pow?'Drilling, '+Math.round((b.dy||0)*CS/45)+' m down.':'It has no power.',p);if(n)el('p',Object.keys(got).filter(k=>got[k]>0).sort((x,y)=>got[y]-got[x]).map(k=>got[k]+' '+(STUFF[k]||k)).join(', '),p)}
  else if(b.type==='particle accelerator')smashPanel(c,b,a,p);
  else if(b.type==='atom battery')el('p','Warm to the touch. It will go on longer than you will.',p);
  else if(b.type==='battery_')el('p','Charged to '+Math.round((b.ch||0)/VOLT.cell*100)+'%.',p);
  else el('p',b.pow?(b.type==='air fan'?'Blowing. The air is getting better.':b.type==='shock coil'?'Humming. Keep monsters on the other side.':b.type==='electromagnet'?'Pulling. Everything loose with iron in it comes here.':'It is on.'):'It has no power.',p);
  el('p',s[0]||s[3]?'This grid makes '+s[0]+' power and uses '+s[1]+'.'+(s[3]?' Its power banks are at '+s[2]+'%.':'')+(s[1]>s[0]&&!(s[2]>0)?' That is too little, so some things are off.':''):WIRES.some(w=>w.includes(b.id))?'No power on this wire.':'Not connected. Pick Wire in the building menu, under Power.',p)}
const elecSig=b=>b&&ELEC[b.type]?[b.pow,b.cut,b.fuel>0?Math.ceil(b.fuel/20):0,Math.round((b.ch||0)/72),b.dy>>2,b.done,b.full,b.make,b.left,b.got?Object.keys(b.got).map(k=>k+b.got[k]):'',...(b.type==='particle accelerator'&&hero&&hero.bag?ATOMS.map(a=>Math.floor((hero.bag[a.k]||0)/4)):[]),(b.net_||[]).join(),setSig(b)].join():'';
/* ---- how it looks ---- */
function strand(ax,ay,bx,by,col,w){const s=sagOf(ax,ay,bx,by);g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo((ax+bx)/2,(ay+by)/2+s*2,bx,by);g.stroke()}
function drawWires(){drawSignals();if(!WIRES.length)return;const m=elecMap();for(const w of WIRES){const p=m.get(w[0]),q=m.get(w[1]);if(!p||!q)continue;const [ax,ay]=tieAt(p),[bx,by]=tieAt(q),x=(ax+bx)/2,y=(ay+by)/2;if(Math.abs(x-cam.x)>innerWidth/cam.z/2+500||Math.abs(y-cam.y)>viewH()/cam.z/2+500||hero&&!inSight(ax,ay)&&!inSight(bx,by)&&!inSight(x,y))continue;strand(ax,ay,bx,by,'#231d1a',3.2);strand(ax,ay,bx,by,'#8a5232',1.3);
    if(p.pow&&q.pow){const k=(time*.55+w[0]*.37)%1,s=sagOf(ax,ay,bx,by);g.globalAlpha=.8*Math.sin(k*Math.PI);g.fillStyle='#bfe6ff';g.beginPath();g.arc(ax+(bx-ax)*k,ay+(by-ay)*k+s*4*k*(1-k),2.1,0,7);g.fill();g.globalAlpha=1}}}
const led_=(x,y,on)=>{spot_(x,y,2.6,'#1c2326');spot_(x,y,1.8,on?'#7dff9a':'#d0483c')};
Object.assign(ITEMART,{generator(o){const on=o&&o.run,j=on?Math.sin(time*60)*.7:0;rect_('#3a3f3d',-34,18,68,8,2);g.save();g.translate(0,j);rect_('#4d7a55',-32,-10,42,29,4);rect_('#3b6143',-32,6,42,13,3);for(let i=0;i<4;i++)rect_('#2f4d36',-27+i*8,-5,4,9,1.5);rect_('#a8402e',-30,-20,30,11,4);rect_('#2f3b3f',-19,-24,8,5,2);rect_('#2f3b3f',10,-12,22,31,4);g.save();g.translate(21,3);g.rotate(on?time*14:0);for(let i=0;i<4;i++){g.rotate(Math.PI/2);rect_('#9aa6ac',-1.6,1,3.2,8,1.4)}g.restore();g.restore();rect_('#5c5f60',-26,-34,5,15,1.5);rect_('#e9e3d2',12,-24,5,12,2);led_(27,-7,on)},
  'power pole'(o){rect_('#4a3420',-4,-56,8,122,2);rect_('#6b4a2c',-2.6,-56,3,122,1);rect_('#5a3f27',-20,-52,40,6,2);for(const x of[-15,0,15]){rect_('#e9e3d2',x-2.6,-60,5.2,8,2);rect_('#c7bda4',x-3.6,-57,7.2,2.2,1)}},
  battery_(o){const k=cl((o&&o.ch||0)/VOLT.cell,0,1);rect_('#2f3b3f',-20,-14,40,36,4);rect_('#46555a',-17,-11,34,30,3);for(const x of[-10,10]){rect_('#c97a3e',x-3.4,-20,6.8,7,1.4)}for(let i=0;i<5;i++)rect_(k>i/5+.02?'#7dff9a':'#263034',-12,11-i*5.4,24,3.6,1)},
  switch_(o){const off=o&&o.cut;rect_('#2f3b3f',-8,-9,16,18,3);rect_('#d8d2c2',-6,-7,12,14,2);g.save();g.translate(0,0);g.rotate(off?.6:-.6);rect_('#7a3b30',-1.8,-8,3.6,9,1.6);g.restore();spot_(0,4.5,1.8,off?'#d0483c':'#5fce7a')},
  'electric lamp'(o){const on=o&&o.pow||!o||!o.id;rect_('#2f3b3f',-5,-11,10,4,1.4);rect_('#5f6d73',-1.2,-8,2.4,4,0);g.fillStyle='#46555a';g.beginPath();g.moveTo(-5,-5);g.lineTo(5,-5);g.lineTo(11,3);g.lineTo(-11,3);g.fill();if(on){g.save();g.globalAlpha*=.35;spot_(0,4,13,'#e8f4ff');g.restore()}spot_(0,4,4.6,on?'#fbfdff':'#8d9aa0')},
  'electric heater'(o){const on=o&&o.pow||!o||!o.id;rect_('#cfd6d8',-17,-15,34,29,4);rect_('#2b3639',-13,-11,26,18,2);for(let i=0;i<4;i++)rect_(on?i%2?'#ff8a4a':'#ffb06a':'#5c6a6f',-11,-9.4+i*4.4,22,2,1);rect_('#2b3639',-13,14,5,4,1);rect_('#2b3639',8,14,5,4,1);led_(12,10.4,on)},
  'air fan'(o){const on=o&&o.pow||!o||!o.id;rect_('#2f3b3f',-14,18,28,6,2);rect_('#46555a',-3,8,6,12,1);g.strokeStyle='#5f6d73';g.lineWidth=3;g.beginPath();g.arc(0,-4,18,0,7);g.stroke();spot_(0,-4,16.6,'rgba(30,40,44,.55)');g.save();g.translate(0,-4);g.rotate(on?time*13:.4);for(let i=0;i<3;i++){g.rotate(Math.PI*2/3);g.fillStyle='#b9c6cb';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(10,-7,3,-15);g.quadraticCurveTo(-5,-10,0,0);g.fill()}spot_(0,0,3,'#2f3b3f');g.restore();led_(9,21,on)},
  'shock coil'(o){const on=o&&o.pow||!o||!o.id;rect_('#2f3b3f',-18,30,36,12,3);rect_('#6d7a82',-4,-24,8,54,2);for(let i=0;i<9;i++)rect_(i%2?'#c97a3e':'#a35d2b',-9+i*.35,24-i*5.4,18-i*.7,4,2);spot_(0,-32,11,'#8b9aa3');spot_(-3,-35,4,'#d3dde1');if(on){g.save();g.globalAlpha*=.55+.35*Math.sin(time*23);g.strokeStyle='#a8dcff';g.lineWidth=1.5;for(let i=0;i<3;i++){const a=time*3+i*2.1,x=Math.cos(a)*11,y=-32+Math.sin(a)*11;g.beginPath();g.moveTo(x,y);g.lineTo(x*1.5+Math.sin(time*31+i)*4,-32+(y+32)*1.5);g.lineTo(x*1.9,-32+(y+32)*1.9+Math.cos(time*27+i)*4);g.stroke()}g.restore()}led_(13,35,on)},
  'mining rig'(o){const on=o&&o.pow&&!o.done&&!o.full,j=on?Math.sin(time*50)*.8:0;rect_('#2f3b3f',-44,38,32,8,2);rect_('#2f3b3f',12,38,32,8,2);g.strokeStyle='#d2a03c';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-34,40);g.lineTo(-13,-40);g.lineTo(13,-40);g.lineTo(34,40);g.moveTo(-27,14);g.lineTo(27,14);g.moveTo(-20,-13);g.lineTo(20,-13);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(-27,14);g.lineTo(18,-13);g.moveTo(27,14);g.lineTo(-18,-13);g.stroke();rect_('#8b9aa3',-3,-34+j,6,80,1);for(let i=0;i<7;i++){const y=-6+((i*8+(on?time*40:0))%50);rect_('#5f6d73',-5,y,10,2.4,1)}rect_('#c4562e',-14,-30+j,28,16,3);rect_('#8a3a20',-14,-20+j,28,6,2);led_(9,-26+j,on)}});
