/* ================= oil and gas =================
   Oil lies in sealed fields in the rock, often with gas on top. Reach one with a can, or stand a pump over it.
   A pump sends a pipe straight down, says what it finds and fills cans until the field is dry.
   Oil runs the motor drill and lamps, and makes fire bombs. Gas runs the heater, which warms and cooks. */
const WELL={fields:64,from:900,to:4600,             /* how many oil fields a world has, and between which depths (45 is a meter) */
  can:40,least:12,                                  /* squares in a full can; the least that is worth filling one with */
  deep:460,every:20,holds:10,                       /* how many squares down a pump reaches, seconds for each can, how many it stores */
  drill:240,lamp:3,heat:600,warm:300,               /* seconds one can runs a drill; how much longer than coal it lights a lamp; seconds of heating; how far the heat reaches */
  fire:3.4};                                        /* how wide a fire bomb spills */
const GASES=[M['natural gas'],M.hydrogen],wellKind=t=>t===M.oil?'oil':GASES.includes(t)?'gas':null,CANOF={oil:'oil can',gas:'gas can'};
{const add=(k,th,cost,tab)=>{THINGS[k]=th;if(cost)RECIPE[k]=cost;KEEP.push(k);TABS[tab].push(k)};
  add('empty can',{r:8,bounce:.2},{iron:2},'Items');add('oil can',{r:8,bounce:.1},null,'Items');add('gas can',{r:8,bounce:.1},null,'Items');YIELD['empty can']=3;
  add('fire bomb',{r:8,bounce:.1},{'oil can':1,grass:1,sand:2},'Items');YIELD['fire bomb']=3;
  add('oil pump',{r:30,hw:34,bounce:.02,fixed:true,box:1},{iron:16,wood:8},'Things');add('gas heater',{r:18,bounce:.02,fixed:true,box:1},{iron:8,copper:2},'Things');
  WEP['motor drill']={...WEP.pickaxe,n:'Motor drill',d:.24,t:.3,crit:.05,tip:'digs almost anything, twice as fast, while it has oil'};TIER['motor drill']={base:'pickaxe',p:6,m:'iron'};EDGE['motor drill']={dt:'stab',thru:.5,tip:WEP['motor drill'].tip};add('motor drill',{...THINGS.pickaxe},{iron:18,copper:6,silver:4},'Equipment')}
SOME.push();HEARTH.push('gas heater');GLIM['gas heater']=18;ELEMENT.fire.o.push('gas heater');
partOf_('oil pump',{n:'Oil pump',group:'Useful',kind:'thing',cost:RECIPE['oil pump']});partOf_('gas heater',{n:'Gas heater',group:'Useful',kind:'thing',cost:RECIPE['gas heater']});
Object.assign(TOMETIP,{'empty can':': click on oil or gas to fill it','oil can':': runs a generator, a motor drill or a lamp, or makes fire bombs','gas can':': runs a generator or a gas heater','fire bomb':': click to throw. It breaks and spills burning oil','oil pump':': click to set it down over a field. It says what it finds below','gas heater':': click to set it down. Warms, lights and cooks, for one gas can every '+WELL.heat/60+' minutes'});
Object.assign(SEE.human,{'oil can':'Heavy. And it stinks.','gas can':'No flames near this.','oil pump':'There is oil under all this somewhere.','fire bomb':'I should throw this far away from me.','motor drill':'Now we are getting somewhere.'});

/* ---- where the oil lies ---- */
let wells=false;KEEPS.wells=[()=>wells,v=>{wells=!!v},()=>false];
function hideOil(){wells=true;const r=seeded(worldSeed+' oil'),rr_=(a,b)=>a+r()*(b-a),hard=t=>PH[t]===4&&SOLT[t]||PH[t]===1,L=[];
  for(let n=0;n<9000&&L.length<WELL.fields;n++){const X=Math.floor(rr_(GA+520,GB-520)),top=surf[X],Y=Math.floor((top+rr_(WELL.from,WELL.to)*(reg[X]===2?.75:1))/CS),rx=Math.floor(rr_(16,32)),ry=Math.floor(rr_(5,10));if(Y>HELL-80||L.some(q=>Math.abs(q[0]-X)<rx+q[2]+8&&Math.abs(q[1]-Y)<40))continue;
    let ok=!mines.some(m=>Math.abs(m.x-X*CS)<(rx+12)*CS&&Y*CS<(m.depth||0)+700);for(let b=-ry-3;b<=ry+3&&ok;b+=2)for(let a=-rx-3;a<=rx+3;a+=2){const i=(Y+b)*CW+X+a,t=T[i];if(!hard(t)||L[i]||built(X+a,Y+b)||seenT&&seenT[i]){ok=false;break}}if(!ok)continue;
    const cap=r()<.55?Math.floor(ry*.7):0,p1=r()*9;for(let b=-ry;b<=ry;b++)for(let a=-rx;a<=rx;a++){const e=(a*a)/(rx*rx)+(b*b)/(ry*ry);if(e*(1+.35*(1+Math.sin(Math.atan2(b,a)*3+p1))*.5)>1)continue;const i=(Y+b)*CW+X+a;T[i]=b<-ry+cap?M['natural gas']:M.oil;const q=airOf(i);O2[q]=0;AP[q]=Math.max(AP[q],2)}
    L.push([X,Y,rx])}mats=1;return L.length}
FRESH.push(()=>hideOil());AFTERLOAD.push(()=>{if(!wells&&!NET.client)hideOil()});

/* ---- taking it out ---- */
/* everything of one kind that hangs together, nearest first */
function pool(i,most){const t=T[i],k=wellKind(t),seen=new Set([i]),q=[i];for(let p=0;p<q.length&&q.length<most;p++)for(const j of[q[p]-1,q[p]+1,q[p]-CW,q[p]+CW])if(j>0&&j<N_&&!seen.has(j)&&wellKind(T[j])===k){seen.add(j);q.push(j)}return q}
const drawOff=(L,n)=>{for(const i of L.slice(-n))put(i,0);mats=1};
function fillCan(c,s){const a=reachTo(c,120),n=c.p.neck;let hit=-1;for(let d=6;d<=Math.min(a.l+14,125);d+=4){const x=n.x+a.ux*d,y=n.y+12+a.uy*d,i=Math.floor(y/CS)*CW+Math.floor(x/CS);if(wellKind(T[i])){hit=i;break}if(SOLID(T[i]))break}
  c.hcd=.5;if(hit<0){if(c.sayT<=0)say(c,'I need oil or gas to fill this with.');return}const k=wellKind(T[hit]),L=pool(hit,900);if(L.length<WELL.least){if(c.sayT<=0)say(c,'There is not enough left.');return}
  drawOff(L,WELL.can);spend(c);c.reach={x:a.x,y:a.y};give_(c,CANOF[k],c.x+c.face*30,c.fl-30);handOn(c);if(c.sayT<=0)say(c,k==='oil'?'A can of oil.':'A can of gas.',1.6);hudSig=''}
/* the first oil or gas straight below a pump */
function below(x,y){const X=Math.floor(x/CS);for(let Y=Math.max(1,Math.floor(y/CS)),e=Math.min(CH-5,Y+WELL.deep);Y<e;Y++)for(const d of[0,-1,1]){const i=Y*CW+X+d;if(wellKind(T[i]))return i}return -1}
function pumpStep(o){const y=o.y+o.r,i=below(o.x,y);if(i<0){o.st='dry';return}const k=wellKind(T[i]);o.st=k;o.dm=Math.max(1,Math.round((Math.floor(i/CW)*CS-y)/45));if((o[k]||0)>=WELL.holds){o.st='full';return}const L=pool(i,2600);if(L.length<WELL.least){drawOff(L,L.length);return}drawOff(L,WELL.can);o[k]=(o[k]||0)+1}
const pumpSays=o=>({oil:'Pumping oil from '+o.dm+' m down.',gas:'Pumping gas from '+o.dm+' m down.',full:'It is full. Take some cans out and it goes on.',dry:'Nothing in the ground below it. Move it somewhere else.'})[o.st]||'The pipe is on its way down.';
/* asked for by whoever stands beside it; the host decides, so nobody gets the same can twice */
function wellAsk(c,o,what){if(!o||!objs.includes(o)||!c||Math.abs(o.x-c.x)>190)return;
  if(what==='take'){const n={oil:o.oil||0,gas:o.gas||0};o.oil=o.gas=0;if(o.st==='full')o.st='';for(const k in n)for(let i=0;i<n[k];i++){if(c===hero){give_(c,CANOF[k],c.x+c.face*30,c.fl-30)}else addThing(CANOF[k],c.x+rnd(-16,16),c.fl-40)}hudSig=''}
  else if(what==='fuel'){o.fuel=(o.fuel||0)+WELL.heat;o.off=0}}
const askWell=(o,what)=>NET.client?NET.well(o,what):wellAsk(hero,o,what);

/* ---- what the panels show ---- */
function drawPump(c,b,p){el('p',pumpSays(b)+(b.pow?' The electric motor makes it fast.':''),p);const n=(b.oil||0)+(b.gas||0);el('p','Ready: '+(b.oil||0)+' oil, '+(b.gas||0)+' gas. It fills a can every '+(b.pow&&typeof VOLT!=='undefined'?VOLT.pump:WELL.every)+' seconds.',p);const a=el('div',null,p);a.className='acts';const t=el('button','Take the cans',a);t.disabled=!n;t.onclick=()=>{askWell(b,'take');makeSig=''};
  const u=el('button','Pick up',a);u.title='Carry the pump somewhere else';u.onclick=()=>{if(n)askWell(b,'take');if(!stash(c,b)){say(c,'My slots are full.');return}b.st='';b.oil=b.gas=0;shutMake();opened=false;hudSig=''}}
/* true when the heater is burning, so there is something to cook on */
function drawHeater(c,b,p){const on=b.fuel>0,a=el('div',null,p);a.className='acts';const f=el('button','Put in a gas can',a);f.disabled=invHas(c,'gas can')<1||b.fuel>WELL.heat*2;f.onclick=()=>{invTake(c,'gas can',1);askWell(b,'fuel');makeSig=''};
  const u=el('button','Pick up',a);u.onclick=()=>{if(!stash(c,b)){say(c,'My slots are full.');return}shutMake();opened=false;hudSig=''};el('p',on?'Burning, with about '+Math.max(1,Math.round(b.fuel/60))+' minutes left.':'It is cold. It needs a gas can.',p);return on}

/* ---- at work ---- */
function spillFire(x,y){const r=WELL.fire;for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){if(a*a+b*b>r*r+R()*5)continue;const X=Math.floor(x/CS)+a,Y=Math.floor(y/CS)+b,i=Y*CW+X;if(X<1||Y<1||X>=CW-1||Y>=CH-1)continue;if(!T[i]||PH[T[i]]===3)put(i,R()<.55?M.oil:4,R()<.5?20:34)}mats=1;fx.push({x,y,vx:0,vy:0,t:.7,col:'#ff9a3c',big:46});if(typeof SND!=='undefined'&&SND.play)SND.play('crack',x,y,{gap:.05})}
SHOT.firebomb={};
{const step0=step,use0=useItem,foes0=foesTick,act0=heroAct,boon0=boon,power0=power,open0=openBox,weather0=weather,fill0=fillLamp,about0=about,flying0=drawFlying;
  useItem=function(c,s){const t=s.o.type;if(t==='empty can')return fillCan(c,s);if(t==='oil can'||t==='gas can'){if(c.sayT<=0)say(c,t==='oil can'?'For a generator, a drill, a lamp or a fire bomb.':'For a generator or a gas heater.');c.hcd=.35;return}
    if(t==='fire bomb'){const a=reachTo(c,40),n=c.p.neck;spend(c);c.hcd=.7;c.kick=1;c.face=Math.sign(a.ux)||c.face;c.reach={x:a.x,y:a.y};darts.push({k:'firebomb',by:c,x:n.x+a.ux*26,y:n.y+8+a.uy*26,vx:a.ux*11,vy:a.uy*11-1.2,g:.16,d:.06,t:4});handOn(c);hudSig='';return}
    const o=s.o;use0(c,s);if(t==='oil pump'&&objs.includes(o)&&!o.holder){const i=below(o.x,o.y+o.r);say(c,i<0?'Nothing below here. I should try another place.':'There is '+wellKind(T[i])+' about '+Math.max(1,Math.round((Math.floor(i/CW)*CS-o.y)/45))+' meters down!',3.5)}};
  foesTick=function(){const B=darts.filter(q=>q.k==='firebomb');foes0();for(const q of B)if(q.t<=0||!darts.includes(q)||FLUID(at_(q.x,q.y))){q.t=0;spillFire(q.x-q.vx,q.y-q.vy)}if(B.length)darts=darts.filter(q=>q.t>0)};
  drawFlying=function(q){if(q.k!=='firebomb')return flying0(q);g.save();g.translate(q.x,q.y);g.rotate(q.t*11);ITEMART['fire bomb']();g.restore()};
  /* the drill */
  const drill=c=>c&&c.hold&&c.hold.type==='motor drill'?c.hold:null,runs=o=>o.fuel>0||!survival();
  power=c=>{const o=c===hero&&drill(c);return o&&!runs(o)?1:power0(c)};
  boon=function(c,k){const m=boon0(c,k);if(k!=='dig')return m;const o=drill(c);return o&&runs(o)?m*.45:m};
  heroAct=function(c){const o=drill(c);if(o&&survival()){if(!(o.fuel>0)){if(invHas(c,'oil can')>0){invTake(c,'oil can',1);o.fuel=WELL.drill;say(c,'Filled up.',1.4)}else if(!(c.oilSaid>time)){c.oilSaid=time+8;say(c,'The drill is empty. It needs a can of oil.',2.6)}}else{o.fuel=Math.max(0,o.fuel-1/60);if(tick%5===0)fx.push({x:c.p.haB.x-c.face*14,y:c.p.haB.y-10,vx:-c.face*.4,vy:-.8,t:.5,col:'#6b6660',float:1})}}return act0(c)};
  about=s=>{const t=about0(s);return s&&s.o&&s.o.type==='motor drill'&&survival()?t+(s.o.fuel>0?', oil for '+minutes_(s.o.fuel):', no oil in it'):t};
  fillLamp=function(c){if((c.bag.coal||0)<1&&invHas(c,'oil can')>0){invTake(c,'oil can',1);c.lampT=LIGHT.coal*WELL.lamp;if(c.lampOut)say(c,'Light again.',1.6);c.lampOut=0;return}return fill0(c)};
  weather=function(c){const t=weather0(c);return t<-.05&&objs.some(o=>o.type==='gas heater'&&o.fuel>0&&!o.holder&&Math.abs(o.x-c.x)<WELL.warm&&Math.abs(o.y-c.fl)<200)?t*.12:t};
  step=function(){const r=step0.apply(this,arguments);if(NET.client)return r;for(const o of objs){if(o.holder)continue;if(o.type==='oil pump'){o.next=o.next||time+3;if(time>=o.next||o.next>time+60){o.next=time+WELL.every;pumpStep(o)}}else if(o.type==='gas heater'){if(o.fuel>0)o.fuel=Math.max(0,o.fuel-1/60);if(!(o.fuel>0)&&!o.off)o.off=1}}return r}}

/* ---- how they look ---- */
const can_=(c,m)=>{rect_(c,-9,-9,18,20,3);rect_('rgba(255,255,255,.22)',-7,-7,3.4,16,1.6);rect_('#2f3b3f',-5,-13,10,3,1.4);rect_('#2f3b3f',5,-12,4,5,1);if(m)m()};
Object.assign(ITEMART,{'empty can'(){can_('#8b9aa3')},'oil can'(){can_('#a8402e',()=>{g.fillStyle='#1d1a1c';g.beginPath();g.moveTo(0,-4);g.quadraticCurveTo(6,4,0,7);g.quadraticCurveTo(-6,4,0,-4);g.fill()})},'gas can'(){can_('#d2b23c',()=>{flameArt(0,6,1.1)})},
  'fire bomb'(){rect_('#4d6b4a',-6,-4,12,15,4);rect_('#4d6b4a',-2.6,-10,5.2,8,1.4);rect_('#2a1d14',-4.4,1,8.8,8,2.4);rect_('#d8cfb8',-1.8,-14,3.6,6,1);flameArt(0,-12,.9)},
  'motor drill'(){rect_('#7a5230',-2.5,-6,5,22,2);rect_('#c4562e',-9,-20,18,15,4);rect_('#2f3b3f',-9,-14,18,3,0);rect_('#8b9aa3',7,-18,4,8,1.4);g.fillStyle='#c9d3d8';g.beginPath();g.moveTo(-6,-20);g.lineTo(6,-20);g.lineTo(0,-42);g.closePath();g.fill();for(let i=0;i<4;i++)curve_('#6d7a82',1.6,-5+i*1.1,-23-i*4.4,0,-20-i*4.6,5-i*1.1,-25-i*4.4)},
  'gas heater'(o){const on=!o||o.fuel>0||!o.id;rect_('#46555a',-15,-16,30,31,4);rect_('#2b3639',-11,-11,22,15,2);for(let x=-8;x<=8;x+=4)rect_(on?'#ff9a3c':'#5c6a6f',x-1,-10,2.2,13,1);if(on){g.save();g.globalAlpha*=.5;rect_('#ffd27a',-11,-11,22,15,2);g.restore()}rect_('#d2b23c',-6,7,12,6,1.4);rect_('#2b3639',-13,15,5,3,1);rect_('#2b3639',8,15,5,3,1)},
  'oil pump'(o){const busy=o&&(o.st==='oil'||o.st==='gas'),A=busy?Math.sin(time*2.2+(o.id||0))*.2:.1;rect_('#4a3a2c',-34,24,68,6,2);g.strokeStyle='#5f6d73';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-13,25);g.lineTo(-2,-14);g.lineTo(9,25);g.stroke();rect_('#8a4030',12,8,20,16,3);spot_(22,16,5,'#2f3b3f');const hx=-2+Math.cos(Math.PI+A)*28,hy=-15+Math.sin(Math.PI+A)*28;g.strokeStyle='#9aa6ac';g.lineWidth=2;g.beginPath();g.moveTo(hx-2,hy);g.lineTo(-30,26);g.moveTo(-2+Math.cos(A)*24,-15+Math.sin(A)*24);g.lineTo(22,16);g.stroke();
    g.save();g.translate(-2,-15);g.rotate(A);rect_('#c4562e',-28,-3,52,6,2);g.fillStyle='#c4562e';g.beginPath();g.moveTo(-26,-7);g.quadraticCurveTo(-38,2,-29,13);g.lineTo(-24,8);g.lineTo(-23,-6);g.fill();g.restore();spot_(-2,-15,4,'#2f3b3f')}});
