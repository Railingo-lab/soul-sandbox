/* ================= research =================
   One tree for the whole world. A step costs materials once, then takes time by itself while people play; one step at a time.
   What a step opens can be made and built. What people already carry or find works without it. Creative has everything open.
   It stands on the kingdoms' own discoveries (TECH): a step with `tech` costs half when your kingdom already knows that, and finishing it teaches your kingdom.
   Carrying one of the things a step opens also halves it, because you can take it apart and look. */
const BRANCH=['Metal','Weapons','Guns','Armor','Body','Light and oil','Power','Machines'];
/* b: branch; at: column; row: 0 or 1 within the branch; t: seconds */
const STEPS={
  copper:{n:'Copper working',b:'Metal',at:0,t:25,cost:{wood:10,rock:12},opens:['copper pickaxe','copper axe','copper shovel','copper sword']},
  iron:{n:'Iron working',b:'Metal',at:1,t:50,req:['copper'],tech:'metal',cost:{copper:12,coal:4},opens:['iron pickaxe','iron axe','iron shovel','sword','dagger','spear','anvil','iron vault']},
  fine:{n:'Silver and gold',b:'Metal',at:2,t:75,req:['iron'],cost:{iron:16,coal:8},opens:['silver pickaxe','silver axe','silver shovel','silver sword','gold pickaxe','gold axe','gold shovel','golden sword']},
  titan:{n:'Titanium',b:'Metal',at:3,t:110,req:['fine'],cost:{silver:12,gold:8,coal:12},opens:['titanium pickaxe','titanium axe','titanium shovel','titanium sword']},
  star:{n:'Starmetal',b:'Metal',at:4,t:160,req:['titan'],cost:{titanium:16,gold:10,coal:16},opens:['starmetal pickaxe','starmetal axe','starmetal shovel','starmetal sword']},
  bows:{n:'Better bows',b:'Weapons',at:1,t:40,cost:{wood:24,copper:4},req:['copper'],opens:['longbow','crossbow']},
  smith:{n:'Weaponsmithing',b:'Weapons',at:2,t:70,req:['iron'],cost:{iron:16,wood:10,coal:6},opens:['battle axe','war hammer','mace','war pick','halberd','pike','scythe','javelin','throwing axe','throwing knife']},
  master:{n:'Master blades',b:'Weapons',at:3,t:110,req:['smith','fine'],cost:{iron:20,silver:8,coal:12},opens:['rapier','katana','greatsword','flail','flame sword']},
  powder:{n:'Gunpowder',b:'Guns',at:2,t:80,req:['iron'],cost:{coal:10,sulfur:8,saltpeter:16},opens:['gunpowder','bullets','bomb']},
  pistol:{n:'Pistols',b:'Guns',at:3,t:130,req:['powder','smith'],cost:{iron:24,copper:10,saltpeter:10},opens:['gun']},
  longgun:{n:'Big guns',b:'Guns',at:4,t:160,req:['pistol'],cost:{iron:30,silver:8,wood:16,saltpeter:16},opens:['blunderbuss']},
  mail:{n:'Mail',b:'Armor',at:2,t:55,req:['iron'],cost:{iron:14,coal:4},opens:['chainmail','chain hood','chain leggings','studded leather','iron gauntlets']},
  plate:{n:'Plate armor',b:'Armor',at:3,t:95,req:['mail'],cost:{iron:26,coal:10},opens:['armour','helmet','scale armor','plate greaves']},
  jewel:{n:'Jewelry',b:'Armor',at:4,t:80,req:['fine'],cost:{silver:8,gold:4},opens:['copper ring','iron ring','silver ring','gold ring','starmetal ring','silver necklace','crystal pendant','warding pendant']},
  medicine:{n:'Medicine',b:'Body',at:1,t:45,tech:'medicine',cost:{wood:14,copper:6,sand:8},req:['copper'],opens:['medicine','mask']},
  limbs:{n:'Metal limbs',b:'Body',at:2,t:90,req:['medicine','iron'],cost:{iron:18,copper:8},opens:['hook','metal hand','metal arm','metal foot','metal leg']},
  lamps:{n:'Mining lamps',b:'Light and oil',at:2,t:45,req:['iron'],tech:'glass',cost:{iron:6,sand:12,coal:6},opens:['safety lamp','candle helmet','lamp helmet']},
  oil:{n:'Oil and gas',b:'Light and oil',at:3,t:85,req:['lamps'],cost:{iron:20,copper:6,coal:8},opens:['empty can','oil pump','gas heater']},
  burn:{n:'Oil tools',b:'Light and oil',at:4,t:85,req:['oil','powder'],cost:{iron:20,copper:8,coal:12},opens:['motor drill','fire bomb']},
  power:{n:'Electricity',b:'Power',at:3,t:95,req:['iron'],tech:'engineering',cost:{copper:20,iron:16,coal:8},opens:['generator','power pole','wire','switch_','electric lamp','battery']},
  motor:{n:'Electric machines',b:'Power',at:4,t:130,req:['power','fine'],cost:{copper:24,iron:24,silver:8},opens:['battery_','electric heater','air fan','shock coil','mining rig']},
  signal:{n:'Signals',b:'Machines',at:2,t:55,req:['iron'],cost:{copper:12,iron:6},opens:['signal wire','lever','button','pressure plate','trapdoor']},
  pistons:{n:'Moving machines',b:'Machines',at:3,t:85,req:['signal'],cost:{iron:22,copper:8,wood:10},opens:['piston','sliding gate','actuator','dart trap']},
  logic:{n:'Logic',b:'Machines',at:4,t:85,req:['signal'],cost:{copper:20,silver:4},opens:['logic box','timer','sensor']}};
const GUNSTEPS=['pistol','longgun'],LOCKOF={};for(const k in STEPS)for(const i of STEPS[k].opens)LOCKOF[i]=k;
/* the pistol could only be found before; now it can be made too */
RECIPE.gun={iron:10,wood:4,coal:4};WEP.gun.n='Pistol';
{const c0=called;called=k=>k==='gun'?'pistol':c0(k)}
/* ---- gunpowder and ammunition: saltpeter, sulfur and coal make powder, powder and iron make bullets ---- */
const NITER={salt:300,sulfur:150,per:{gun:1,blunderbuss:3}};   /* patches in the ground; bullets for one shot */
THINGS.gunpowder={r:9,bounce:.1};THINGS.bullets={r:8,bounce:.15};KEEP.push('gunpowder','bullets');TABS.Items.push('gunpowder','bullets');SOME.push('gunpowder','bullets');
RECIPE.gunpowder={saltpeter:6,sulfur:2,coal:2};YIELD.gunpowder=4;RECIPE.bullets={gunpowder:2,iron:3,copper:1};YIELD.bullets=10;RECIPE.bomb={gunpowder:4,iron:2};
Object.assign(TOMETIP,{gunpowder:': for bullets and bombs, made at a workbench',bullets:': loads pistols and blunderbusses when they are empty'});
FIND[M.sulfur]=FIND[M.saltpeter]=1;
Object.assign(ITEMART,{gunpowder(){g.fillStyle='#8a6a43';g.beginPath();g.moveTo(-8,8);g.quadraticCurveTo(-11,-2,-3,-5);g.lineTo(3,-5);g.quadraticCurveTo(11,-2,8,8);g.fill();rect_('#5a4226',-4,-7,8,3,1);spot_(0,2,4,'#3a383b');spot_(-1.4,1,1,'#77747a')},
  bullets(){for(const x of[-5.5,0,5.5]){rect_('#c98f3c',x-2,-1,4,8,.6);g.fillStyle='#8d8f99';g.beginPath();g.moveTo(x-2,-1);g.quadraticCurveTo(x-1.6,-7,x,-8);g.quadraticCurveTo(x+1.6,-7,x+2,-1);g.fill()}rect_('#8a5f22',-8,5,16,2,.6)}});
function loadGun(c,o,t){const per=NITER.per[t]||1,n=Math.min(THINGS[t].ammo,Math.floor(invHas(c,'bullets')/per));if(n<1){c.hcd=.6;if(c.sayT<=0)say(c,openTo('bullets')?'Empty. I need '+(per>1?per+' bullets':'bullets')+'.':'Empty. I need bullets, and I don\'t know how to make them.');return}invTake(c,'bullets',n*per);o.ammo=n;hudSig='';c.hcd=1.1;say(c,'Reloading.',1)}
/* saltpeter grows on the walls of caves, sulfur lies deep and beside lava. Added once to older worlds, where nobody has been or built */
let niter=false;KEEPS.niter=[()=>niter,v=>{niter=!!v},()=>false];
function hideNiter(){niter=true;const r=seeded(worldSeed+' niter'),old=seenT,ok=i=>{const t=T[i];return(PH[t]===4&&SOLT[t]&&!IND[t]&&PIXOF[t]==='rock'&&t!==M['stone bricks']&&t!==M.obsidian||PIXOF[t]==='soil')&&!(old&&old[i])&&!built(i%CW*CS,Math.floor(i/CW)*CS)};
  const patch=(X,Y,rx,ry,t)=>{let n=0;for(let b=-ry;b<=ry;b++)for(let a=-rx;a<=rx;a++){if(a*a/(rx*rx)+b*b/(ry*ry)>.6+r()*.5)continue;const i=(Y+b)*CW+X+a;if(i>CW*3&&i<N_-CW*6&&ok(i)&&!(t===M.sulfur&&[2,-2,CW*2,-CW*2,1,-1,CW,-CW].some(d=>HOT_(T[i+d])))){T[i]=t;n++}}return n};
  let salt=0,sul=0;for(let n=0;n<90000&&salt<NITER.salt;n++){const X=GA+20+Math.floor(r()*(GB-GA-40)),y0=surf[X]/CS+14,Y=Math.floor(y0+r()*r()*(HELL-60-y0));if(Y>=HELL-60||T[Y*CW+X])continue;let d=[[1,0],[-1,0],[0,-1],[0,1]][Math.floor(r()*4)],k=1;while(k<14&&!T[(Y+d[1]*k)*CW+X+d[0]*k])k++;const x=X+d[0]*k,y=Y+d[1]*k;if(!ok(y*CW+x))continue;if(patch(x,y,3+Math.floor(r()*4),2+Math.floor(r()*3),M.saltpeter)>4)salt++}
  for(let n=0;n<160000&&sul<NITER.sulfur;n++){const X=GA+20+Math.floor(r()*(GB-GA-40)),Y=Math.floor(surf[X]/CS+60+r()*(CH-90-surf[X]/CS)),near_=[0,6,-6].some(a=>[4,8].some(b=>T[(Y+b)*CW+X+a]===M.lava));if(!near_&&r()>.02||!ok(Y*CW+X))continue;if(patch(X,Y,3+Math.floor(r()*4),2+Math.floor(r()*3),M.sulfur)>5)sul++}
  mats=1;return[salt,sul]}
FRESH.push(()=>hideNiter());AFTERLOAD.push(()=>{if(!niter&&!NET.client)hideNiter()});
/* know: finished steps; now: the one being worked on; left: seconds */
let RES={know:[],now:null,left:0};
const allBut=L=>({know:Object.keys(STEPS).filter(k=>!L.includes(k)),now:null,left:0});
/* a world from before the tree keeps all it could make, except guns */
KEEPS.research=[()=>RES,v=>{RES=v&&Array.isArray(v.know)?v:{know:[],now:null,left:0}},()=>allBut([...GUNSTEPS,'firstaid','clean','surgery','blood','staffs','atoms',...Object.keys(STEPS2)])];FRESH.push(()=>{RES={know:[],now:null,left:0}});
const knownStep=k=>RES.know.includes(k),openTo=i=>!survival()||!LOCKOF[i]||knownStep(LOCKOF[i]),stepReady=k=>!knownStep(k)&&(STEPS[k].req||[]).every(knownStep);
const needsStep=i=>'Needs research: '+STEPS[LOCKOF[i]].n;
/* half price: your kingdom knows it, or you have one with you */
function helpFor(c,k){const q=STEPS[k];if(!c)return null;const r=realmOf(townOf(c));if(q.tech&&r&&r.know.includes(q.tech))return'The people of '+r.name+' already know about this, so it costs half.';const i=q.opens.find(i=>c.hold&&c.hold.type===i||c.inv&&c.inv.some(s=>s&&s.o&&s.o.type===i));return i?'You carry a '+called(i)+' to take a close look at, so it costs half.':null}
const stepCost=(c,k)=>{const q=STEPS[k].cost;if(!helpFor(c,k))return q;const r={};for(const s in q)r[s]=Math.ceil(q[s]/2);return r};
/* the host starts a step; what was paid comes back when it can't */
function studyAsk(c,k,paid){if(!STEPS[k]||RES.now||!stepReady(k)){if(c&&paid){const back={};for(const s in STEPS[k]?STEPS[k].cost:{})if(paid[s]>0)back[s]=Math.min(STEPS[k].cost[s],Math.floor(+paid[s])||0);if(c!==hero&&c.net&&NET.repay)NET.repay(c,back);else giveBack_(c,back)}return}
  RES={...RES,now:k,left:STEPS[k].t};if(c)log(c.name+' started to research '+STEPS[k].n+'.','#f2d9a0',true)}
function startStudy(k){const c=hero;if(!c||c.dead||c.ghost||RES.now||!stepReady(k)||!nearDesk(c))return;const q=stepCost(c,k);if(!ownPay(c,q))return;ding('place',c.x,c.fl-40);if(onGuest())NET.study(k,q);else studyAsk(c,k,q);drawStudy()}
function studyTick(){if(onGuest()||!RES.now)return;if((RES.left-=1/60)>0)return;const k=RES.now,q=STEPS[k];RES={know:[...RES.know,k],now:null,left:0};log('Research finished: '+q.n+'. '+listOf(q.opens)+' can be made now.','#f2d9a0',true);
  const r=realmOf(townOf(hero));if(q.tech&&r&&ready(r,q.tech))teach(r,q.tech,'learned from '+(hero?hero.name:'a traveler')+' about')}
const partName=i=>BPARTS[i]?BPARTS[i].n:WEP[i]?WEP[i].n:capital(called(i)),listOf=L=>{const a=L.map((i,n)=>n?partName(i).replace(/^./,q=>q.toLowerCase()):partName(i));return a.length>5?a.slice(0,4).join(', ')+' and '+(a.length-4)+' more':a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]};
{const f0=foesTick;foesTick=function(){f0();studyTick()}}
/* ---- the table ---- */
THINGS['research table']={r:22,hw:32,bounce:.02,fixed:true,box:1};KEEP.push('research table');TABS.Things.push('research table');RECIPE['research table']={wood:14,rock:4};
partOf_('research table',{n:'Research table',group:'Useful',kind:'thing',cost:RECIPE['research table'],d:'Learn to make better things here. Press E at it'});BYHAND.splice(1,0,'research table');
const nearDesk=c=>!!near(c,objs.filter(o=>o.type==='research table'&&!o.holder&&Math.abs(o.x-c.x)<BENCHR+30&&Math.abs(o.y-c.fl+30)<120));
ITEMART['research table']=function(o){const on=o&&o.id&&RES.now;rect_('#4a3420',-28,2,5,20,1);rect_('#4a3420',23,2,5,20,1);rect_('#5a3f27',-24,10,48,4,1);rect_('#4a3420',-32,-5,64,8,2);rect_('#a5753f',-31,-5,62,4,1.5);
  rect_('#e9e3d2',-14,-8,24,3.4,.6);rect_('#7fa0b8',-11,-7.4,9,1.2,0);rect_('#7fa0b8',0,-7.4,7,1.2,0);rect_('#8a3a30',-29,-11,11,6,1);rect_('#3d6b80',-28,-16,9,5,1);
  g.fillStyle='#cfe3e6';g.beginPath();g.moveTo(17,-21);g.lineTo(21,-21);g.lineTo(21,-15);g.lineTo(27,-5);g.lineTo(11,-5);g.lineTo(17,-15);g.fill();g.fillStyle=on?'#7fd6a0':'#6f9fc0';g.beginPath();g.moveTo(15.4,-11.6);g.lineTo(22.8,-11.6);g.lineTo(26.4,-5.6);g.lineTo(11.8,-5.6);g.fill();if(on)for(let i=0;i<3;i++){const k=(time*.7+i/3)%1;g.globalAlpha=1-k;spot_(19+Math.sin(time*3+i*2)*2,-12-k*22,1.6+k,'#9be8b8');g.globalAlpha=1}};
/* ---- nothing locked can be made or built ---- */
{const m0=makeOwn,w0=workOn,l0=layPart,o0=openBox;
  const shut=k=>{if(openTo(k)||isHearth(makeAt)&&COOK[k])return false;if(hero&&hero.sayT<=0)say(hero,'I don\'t know how to make that yet.',2);return true};
  makeOwn=function(c,k,f){return shut(k)?false:m0(c,k,f)};workOn=function(c,k){if(!shut(k))w0(c,k)};
  layPart=function(){if(!openTo(builder.part)){builder.down=0;return nay(hero,needsStep(builder.part)+'.')}return l0()};
  openBox=function(o){if(o&&o.type==='research table'){openStudy();return}return o0(o)}}
/* ---- the tree on the screen ---- */
document.head.appendChild(document.createElement('style')).textContent='#study{position:fixed;inset:0;z-index:28;display:grid;place-items:center;background:rgba(10,15,17,.5)}#study .p{position:relative;box-sizing:border-box;width:min(1130px,calc(100vw - 24px));max-height:calc(100vh - 24px);display:flex;flex-direction:column;padding:14px 18px 14px;border-radius:12px;background:#162023;color:#f7f8f3}#study h2{margin:0 90px 2px 0;font-size:20px}#study p{margin:0 0 6px;font-size:13px;line-height:1.35}#study button{font:inherit;color:#f7f8f3;background:#2f4449;border:0;border-radius:8px;cursor:pointer}#study .x{position:absolute;right:14px;top:14px;padding:7px 12px}#study .w{overflow:auto;flex:1 1 auto;min-height:0}#study .g{position:relative;width:1280px}#study svg{position:absolute;left:0;top:0;pointer-events:none}#study .b{position:absolute;left:0;width:104px;font-size:13px;font-weight:600;opacity:.85}#study .s{position:absolute;width:170px;height:44px;display:flex;align-items:center;gap:8px;padding:4px 8px;box-sizing:border-box;text-align:left;font-size:13px;line-height:1.15;border:2px solid transparent;overflow:hidden}#study canvas{position:static}#study .s canvas{width:30px;height:30px;flex:none}#study .s.shut{background:#202d31;color:#a9b5b3}#study .s.shut canvas{opacity:.45;filter:grayscale(1)}#study .s.done{background:#2b5a40}#study .s.can{border-color:#d2a03c}#study .s.now{background:#6d5320;border-color:#f2d9a0}#study .s.pick{outline:2px solid #f7f8f3;outline-offset:1px}#study .s i{position:absolute;left:0;bottom:0;height:3px;background:#f2d9a0}#study .d{flex:none;border-top:1px solid rgba(255,255,255,.16);margin-top:8px;padding-top:8px;min-height:104px}#study .d h3{margin:0 0 3px;font-size:16px}#study .o{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;margin:2px 0 6px}#study .o span{display:flex;align-items:center;gap:4px}#study .o canvas{width:24px;height:24px}#study .go{padding:8px 14px;background:#8a6420}#study .go:disabled{background:#2a383c;color:#94a19f;cursor:default}';
let STUDY=null,studyPick=null,studySig='';
function shutStudy(){if(STUDY){STUDY.remove();STUDY=null;studySig=''}}
function openStudy(){if(opened)toggleInv();if(builder)closeBuilder();held=held2=0;if(!studyPick||knownStep(studyPick))studyPick=RES.now||Object.keys(STEPS).find(stepReady)||'copper';drawStudy()}
const picOf=i=>{const z=BPARTS[i]&&i!=='anvil'?partPic(i):icon(i),q=document.createElement('canvas');q.width=z.width;q.height=z.height;q.getContext('2d').drawImage(z,0,0);return q};
const sigStudy=()=>JSON.stringify([RES.know.length,RES.now,studyPick,hero&&hero.id,hero&&nearDesk(hero),hero&&hero.bag&&[...Object.keys(STUFF).map(k=>Math.floor(hero.bag[k]||0)),...Object.keys(STEPS[studyPick]?STEPS[studyPick].cost:{}).map(k=>STUFF[k]?0:invHas(hero,k))],hero&&STEPS[studyPick]?!!helpFor(hero,studyPick):0]);
function drawStudy(){const old=STUDY&&STUDY.querySelector('.w'),sx=old?old.scrollLeft:0,sy=old?old.scrollTop:0;if(STUDY)STUDY.remove();const w=STUDY=el('div',null,document.body);w.id='study';w.setAttribute('role','dialog');w.setAttribute('aria-label','Research');w.onclick=e=>{if(e.target===w)shutStudy()};for(const n of['wheel','pointerdown','mousedown'])w.addEventListener(n,e=>e.stopPropagation());studySig=sigStudy();
  const p=el('div',null,w);p.className='p';const x=el('button','Close',p);x.className='x';x.onclick=shutStudy;el('h2','Research',p);el('p',RES.now?'Working on '+STEPS[RES.now].n+'.':survival()?'Pick a step. It takes materials once, then some time. Everyone in this world shares what is learned.':'In Creative everything is open already.',p).className='t';
  const W_=el('div',null,p);W_.className='w';const G=el('div',null,W_);G.className='g';const H=54,X=k=>108+STEPS[k].at*194,Y=k=>4+BRANCH.indexOf(STEPS[k].b)*H;G.style.height=BRANCH.length*H+'px';
  const S=document.createElementNS('http://www.w3.org/2000/svg','svg');S.setAttribute('width',1490);S.setAttribute('height',BRANCH.length*H);G.append(S);
  for(const k in STEPS)for(const r of STEPS[k].req||[]){const a=X(r)+170,b=Y(r)+22,c=X(k),d=Y(k)+22,m=c-12,l=document.createElementNS('http://www.w3.org/2000/svg','path');l.setAttribute('d','M'+a+' '+b+(b===d&&c-a<40?'H'+c:c-a<40?'H'+(a+12)+'V'+d+'H'+c:'H'+(a+8)+'V'+(d-27)+'H'+(c-8)+'V'+d+'H'+c));l.setAttribute('fill','none');l.setAttribute('stroke',k===studyPick?'#f7f8f3':knownStep(r)?'#5f9a76':'#46575b');l.setAttribute('stroke-width',k===studyPick?2.6:2);S.append(l)}
  BRANCH.forEach((n,i)=>{const t=el('div',n,G);t.className='b';t.style.top=i*H+17+'px'});
  for(const k in STEPS){const q=STEPS[k],t=el('button',null,G);t.className='s '+(knownStep(k)||!survival()?'done':RES.now===k?'now':stepReady(k)?'can':'shut')+(k===studyPick?' pick':'');t.style.left=X(k)+'px';t.style.top=Y(k)+'px';t.append(picOf(q.opens[0]));el('span',q.n,t);t.setAttribute('aria-label',q.n+(knownStep(k)?', known':RES.now===k?', in progress':stepReady(k)?', can be started':', locked'));if(RES.now===k)el('i',null,t);t.onclick=()=>{studyPick=k;drawStudy()}}
  const D=el('div',null,p);D.className='d';const k=studyPick,q=STEPS[k];if(q){el('h3',q.n,D);const o=el('div',null,D);o.className='o';for(const i of q.opens){const s=el('span',null,o);s.append(picOf(i));s.append(partName(i))}
    if(knownStep(k)||!survival())el('p','Known. You can make all of this.',D);else if(RES.now===k)el('p','',D).className='l';else{const c=hero,miss=(q.req||[]).filter(r=>!knownStep(r)),h=helpFor(c,k),cost=stepCost(c,k);el('p',costText(cost)+', then '+(q.t<90?q.t+' seconds':Math.round(q.t/30)/2+' minutes')+'.'+(h?' '+h:''),D);const why=miss.length?'Needs '+miss.map(r=>STEPS[r].n).join(' and ')+' first':RES.now?'Something else is being researched':!c||c.ghost||c.dead?'You need a body for that':!nearDesk(c)?'Stand at a research table':!ownCan(c,cost)?'You don\'t carry enough':'';const t=el('button',why||'Start research',D);t.className='go';t.disabled=!!why;t.onclick=()=>startStudy(k)}}
  W_.scrollLeft=sx;W_.scrollTop=sy;studyTime()}
function studyTime(){if(!STUDY||!RES.now)return;const q=STEPS[RES.now],k=cl(1-RES.left/q.t,0,1),i=STUDY.querySelector('.s.now i'),l=STUDY.querySelector('.d .l'),t='About '+Math.max(1,Math.ceil(RES.left/5)*5)+' seconds left. It goes on while you do other things.';if(i)i.style.width=k*100+'%';if(l&&l.textContent!==t)l.textContent=t}
{const h0=hudTick;hudTick=function(){h0();if(!STUDY)return;if(!hero&&survival()||hero&&hero.dead)return shutStudy();if(sigStudy()!==studySig)drawStudy();else studyTime()}}
addEventListener('keydown',e=>{if(!STUDY)return;if(e.key==='Escape'||e.key.toLowerCase()==='e'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();shutStudy()}},true);
