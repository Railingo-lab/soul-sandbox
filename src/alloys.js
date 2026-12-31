/* ================= uses for the elements =================
   Alloys and what is made of them, fireworks, magnets, colored lights, a lantern and a battery that never run out, and thermite.
   Costs may name any element: it is paid from the bag like other pixels. */
const ALLOYSET={magnet:4,most:5,pull:460,hold:46,cheer:950,gap:40,burst:46,scorch:115,melt:[3,11],atom:4};
/* bars are things in the bag, made at a workbench */
const ALLOYS={'bronze bars':{cost:{copper:6,tin:2},n:4,c:'#b9783a',l:'#e8b878',tip:'copper and tin'},'steel bars':{cost:{iron:8,coal:4,manganese:1},n:4,c:'#6f8794',l:'#dbe9ef',tip:'iron, coal and a pinch of manganese'},
  'light bars':{cost:{aluminum:8,magnesium:2},n:4,c:'#c3ced4',l:'#ffffff',tip:'aluminum and magnesium, for light armor'},'carbide bars':{cost:{tungsten:6,carbon:3,cobalt:1},n:3,c:'#4b4f57',l:'#a9b6c0',tip:'tungsten, carbon and cobalt. Hardly anything is harder'}};
const newThing=(k,th,cost,tab,tip)=>{THINGS[k]=th;if(cost)RECIPE[k]=cost;KEEP.push(k);TABS[tab].push(k);if(tip)TOMETIP[k]=': '+tip};
for(const k in ALLOYS){const q=ALLOYS[k];newThing(k,{r:9,bounce:.1},q.cost,'Items',q.tip);YIELD[k]=q.n;SOME.push(k);ITEMART[k]=()=>{for(const [x,y] of[[-6,4],[6,4],[0,-4]]){g.fillStyle=q.c;g.beginPath();g.moveTo(x-7,y+4);g.lineTo(x-4.6,y-3);g.lineTo(x+4.6,y-3);g.lineTo(x+7,y+4);g.fill();rect_(q.l,x-4,y-2.4,8,1.6,.6)}}}
/* tools and swords of an alloy. p: how hard, as with the metals */
Object.assign(METAL,{bronze:{n:'Bronze',p:3,c:'#b9783a',l:'#f0c890'},steel:{n:'Steel',p:5,c:'#6f8794',l:'#e6f1f5'},carbide:{n:'Carbide',p:7,c:'#4b4f57',l:'#b9c6d0'}});
for(const [m,bar,tools,d,t] of[['bronze','bronze bars',['pickaxe','axe','shovel'],.27,.39],['steel','steel bars',['pickaxe','axe','shovel'],.36,.38],['carbide','carbide bars',['pickaxe','axe'],.47,.36]]){const M_=METAL[m],q=M_.p-1;
  for(const b of tools){const k=m+' '+b,W_=WEP[b];TIER[k]={base:b,p:M_.p,m};WEP[k]={...W_,n:M_.n+' '+b,d:W_.d+q*({pickaxe:.025,axe:.035,shovel:.02}[b]),crit:(W_.crit||0)+q*.01};if(b==='pickaxe')WEP[k].tip=M_.p>6?'digs all the way down':'digs rock down to '+deepest(M_.p)+' m';newThing(k,{...THINGS[b]},{[bar]:{pickaxe:5,axe:4,shovel:3}[b],wood:4},'Equipment')}
  const k=m+' sword';TIER[k]={base:'metal sword',p:M_.p,m};WEP[k]={n:M_.n+' sword',how:'swing',d,t,R:92,kb:5.5,crit:.05+M_.p*.01};newThing(k,{...THINGS.sword},{[bar]:5,wood:4},'Equipment')}
for(const k in TIER)if(WEP[k]&&!BLADE[k]){const e=EDGE[TIER[k].base]||{dt:'blunt'};for(const f in e)if(f!=='tip'||TIER[k].base!=='metal sword')if(WEP[k][f]===undefined)WEP[k][f]=e[f];BLADE[k]=WEP[k].dt}
/* light plate: nearly as good as steel plate, and you can run in it */
SUIT['light plate']={...SUIT.armour,cut:.34,stab:.5,pierce:.6,blunt:.8,pace:1};SUITCOL['light plate']=['#c3ced4','#7f929c'];newThing('light plate',{r:14,bounce:.1,slot:'body'},{'light bars':7,leather:2},'Equipment');SOME.push('light plate');ITEMART['light plate']=()=>suitArt('light plate');

/* ---- fireworks: one color for each element ---- */
const FIREW={red:['strontium','#ff3a4e'],orange:['calcium','#ff9a3c'],yellow:['sodium','#ffd83c'],green:['barium','#58e070'],blue:['copper','#4aa8ff'],purple:['potassium','#c98bff'],white:['magnesium','#ffffff']};
for(const c in FIREW){const k=c+' firework',[e,col]=FIREW[c];newThing(k,{r:8,bounce:.1},{gunpowder:1,wood:1,[e]:2},'Items','click to shoot it up. Colored by '+e+'. Monsters don\'t like it');YIELD[k]=3;
  ITEMART[k]=()=>{rect_('#8a6238',-1,-2,2,17,.8);rect_(col,-4,-9,8,12,1.5);rect_('rgba(255,255,255,.55)',-4,-5,8,2.2,0);poly_('#4a3a34',-5,-9,5,-9,0,-16)}}
SHOT.firework={};SHOT.thermite={};
const shine_=(x,y,col,big)=>fx.push({x,y,vx:0,vy:0,t:.6,col,big});
function skyBurst(q){const x=q.x,y=q.y,col=q.col||'#ffffff';shine_(x,y,col,34);for(let i=0;i<ALLOYSET.burst;i++){const a=i/ALLOYSET.burst*Math.PI*2+rnd(-.08,.08),v=i%3?rnd(3.2,4.4):rnd(1.2,2.6);fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.6,t:rnd(.95,1.45),col:i%7?col:'#fff6dc'})}ring(x,y,col,90);if(typeof SND!=='undefined'&&SND.play)SND.play('boom',x,y,{gap:.05,v:.55,range:3});
  for(const f of [...foes])if(!f.dead&&f.ally==null){const [a,b]=midAt(f);if(Math.hypot(a-x,b-y)<ALLOYSET.scorch){if(!f.K.hot)f.burn=Math.max(f.burn||0,1.5);wound(f,q.by&&q.by.p?q.by:null,.3,Math.sign(a-x)||1,a,b,'blast')}}
  for(const c of chars)if(isZombie(c)&&Math.hypot(c.x-x,c.fl-50-y)<ALLOYSET.scorch)c.burn=Math.max(c.burn||0,2);
  if(y<surfaceY(x)+60)for(const c of chars){if(!alive(c)||c.dead||c===hero||c.net||c.pose==='lie'||Math.abs(c.x-x)>ALLOYSET.cheer||c.fl>surfaceY(c.x)+90||c.oohT>time)continue;c.oohT=time+ALLOYSET.gap;feel(c,.07);if(!c.sawFire){c.sawFire=1;remember(c,'Saw fireworks')}if(c.sayT<=0&&R()<.4)say(c,pick(['Ooooh!','Look up!','So pretty!','Again! Again!','That one was the best.','What a color!']),2)}}
/* thermite goes through rock, brick and steel alike, and leaves a little iron behind */
function meltHole(x,y,by){const [w,h]=ALLOYSET.melt,X=Math.floor(x/CS),Y=Math.floor(y/CS);let last=-1;for(let b=-2;b<h;b++)for(let a=-w;a<=w;a++){if(Math.abs(a)>w-(b>h*.6?1.5:0)+(R()<.3?-1:0))continue;const i=(Y+b)*CW+X+a;if(X+a<2||X+a>=CW-2||Y+b<1||Y+b>=CH-5||IND[T[i]])continue;if(T[i]&&PH[T[i]]!==3)last=i;put(i,R()<.4?4:0,16+R()*24)}if(last>=0)put(last,M['molten metal']);mats=1;
  for(let i=0;i<26;i++)fx.push({x,y,vx:rnd(-3,3),vy:rnd(-5,-1),t:rnd(.6,1.1),col:i%2?'#fff4cf':'#ffb04a'});shine_(x,y,'#fff2c0',80);if(typeof SND!=='undefined'&&SND.play)SND.play('crack',x,y,{gap:.05});
  for(const c of everyone())if(!c.dead&&Math.hypot(c.x-x,(c.foe?c.y:c.fl)-y)<70&&!(c.K&&c.K.hot)){c.burn=Math.max(c.burn||0,2.5);if(by&&by.p)c.burnBy=by}}
newThing('thermite charge',{r:9,bounce:.1},{aluminum:4,iron:6,magnesium:1},'Items','click to throw. Burns a deep hole through anything but bedrock');YIELD['thermite charge']=2;
ITEMART['thermite charge']=()=>{rect_('#5a4038',-7,-6,14,14,3);rect_('#c8553d',-7,-1,14,4,0);rect_('#d9dde0',-1,-12,2,7,.6);spot_(0,-13,2.2,'#fff2c0')};
{const use0=useItem,foes0=foesTick,fly0=drawFlying;
  const cast=(c,k,v,o)=>{const a=reachTo(c,40),n=c.p.neck;spend(c);c.hcd=.6;c.kick=1;c.face=Math.sign(a.ux)||c.face;c.reach={x:a.x,y:a.y};darts.push({k,by:c,x:n.x+a.ux*26,y:n.y+8+a.uy*26,vx:a.ux*v,vy:a.uy*v-1,...o});handOn(c);hudSig=''};
  useItem=function(c,s){const t=s.o.type,m=/^(\w+) firework$/.exec(t);if(m&&FIREW[m[1]]){if(typeof SND!=='undefined'&&SND.play)SND.play('fuse',c.x,c.fl-50,{gap:.05});return cast(c,'firework',9.5,{col:FIREW[m[1]][1],g:-.02,d:.1,t:1.05})}
    if(t==='thermite charge')return cast(c,'thermite',9,{g:.18,d:.05,t:4});
    if(t==='radium lantern'){setLight(c,s);held=held?2:0;return}
    if(ALLOYS[t]||t==='magnet'){if(c.sayT<=0)say(c,t==='magnet'?'It works while I carry it. Iron comes along when I dig near it.':'Good metal. A workbench can make something of it.');c.hcd=.35;return}return use0(c,s)};
  foesTick=function(){const B=darts.filter(q=>q.k==='firework'||q.k==='thermite');foes0();for(const q of B){if(q.t<=0||!darts.includes(q)||q.k==='thermite'&&FLUID(at_(q.x,q.y))){q.t=0;if(q.k==='firework')skyBurst(q);else meltHole(q.x,q.y,q.by)}else if(R()<.7)fx.push({x:q.x,y:q.y,vx:rnd(-.3,.3),vy:rnd(0,.8),t:.5,col:q.k==='firework'?'#ffcf7a':'#fff2c0'})}if(B.length)darts=darts.filter(q=>q.t>0);if(!onGuest())pullTick()};
  drawFlying=function(q){if(q.k!=='firework'&&q.k!=='thermite')return fly0(q);g.save();g.translate(q.x,q.y);if(q.k==='firework'){g.rotate(Math.atan2(q.vy,q.vx)+Math.PI/2);ITEMART[Object.keys(FIREW).find(c=>FIREW[c][1]===q.col)+' firework']()}else{g.rotate(q.t*11);ITEMART['thermite charge']()}g.restore()}}

/* ---- magnets ---- */
newThing('magnet',{r:8,bounce:.1},{neodymium:4,iron:6,boron:1},'Items','carry it. Iron, nickel and cobalt close to where you dig come along by themselves');
const magnetArt=(s,on)=>{g.lineWidth=5*s;g.lineCap='butt';g.strokeStyle='#d23f36';g.beginPath();g.arc(0,-1*s,7*s,Math.PI,0);g.lineTo(7*s,5*s);g.moveTo(-7*s,-1*s);g.lineTo(-7*s,5*s);g.stroke();rect_('#dfe6e9',-9.5*s,5*s,5*s,4*s,0);rect_('#dfe6e9',4.5*s,5*s,5*s,4*s,0)};
ITEMART.magnet=()=>magnetArt(1);
const DRAWN=['iron','nickel','cobalt'];
{const d0=dig;dig=function(c,xa,xb,ya,yb){const r=d0.apply(this,arguments);if(c!==hero||!invHas(c,'magnet'))return r;const m=ALLOYSET.magnet,X=xa+xb>>1,Y=ya+yb>>1;let n=0;for(let k=1;k<=m&&n<ALLOYSET.most;k++)for(let b=-k;b<=k&&n<ALLOYSET.most;b++)for(let a=-k;a<=k&&n<ALLOYSET.most;a++){if(Math.max(Math.abs(a),Math.abs(b))!==k)continue;const x=X+a,y=Y+b;if(x<1||x>=CW-1||y<0||y>=CH-4)continue;const i=y*CW+x,t=T[i];if(!DRAWN.includes(PIXOF[t])||!SOLID(t)||IND[t]||built(x*CS,y*CS)||tooHard(c,t,x,y)||!stow(c,t,1))continue;put(i,0);n++;fx.push({line:[x*CS+5,y*CS+5,c.p.neck.x,c.p.neck.y+18],t:.6,vx:0,vy:0,x:0,y:0,col:'#e6edf0'})}return r}}
/* loose things with iron in them fly to an electromagnet and stay there while it has power */
const IRONIC=new Map(),ironIn=t=>{if(!IRONIC.has(t)){const q=RECIPE[t]||SCRAP[t]||{};IRONIC.set(t,!!(q.iron||q['steel bars'])&&!(THINGS[t]&&(THINGS[t].fixed||THINGS[t].box)))}return IRONIC.get(t)};
function pullTick(){if(gridT%2)return;const E_=objs.filter(o=>o.type==='electromagnet'&&o.pow&&!o.holder);if(gridT%20===0)for(const b of objs)if(b.mag&&(b.holder||!E_.some(m=>m.id===b.mag))){b.mag=0;b.stuck=0}if(!E_.length)return;
  for(const b of objs){if(b.holder||b.beast||b.furn||b.build||b.tied||b.mag||b.stuck||b.fuse!=null||!ironIn(b.type))continue;for(const m of E_){const dx=m.x-b.x,dy=m.y+30-b.y,d=Math.hypot(dx,dy);if(d>ALLOYSET.pull||!clear_(m.x,m.y+26,b.x,b.y-6))continue;b.still=0;if(d<ALLOYSET.hold){b.mag=m.id;b.stuck=1;b.vx=b.vy=0;ding('clang',b.x,b.y,{gap:.08,v:.5});break}const f=1.1+1.6*(1-d/ALLOYSET.pull);b.vx+=dx/d*f;b.vy+=dy/d*f-.35;const v=Math.hypot(b.vx,b.vy);if(v>13){b.vx*=13/v;b.vy*=13/v}break}}}

/* ---- lights, a lantern and a battery ---- */
const TUBE={helium:['#ffd0a8',[255,214,180]],neon:['#ff5a36',[255,110,70]],argon:['#a07bff',[170,135,255]],krypton:['#d8f5d0',[215,245,215]],xenon:['#7fb8ff',[140,190,255]]};
for(const k in TUBE){const id=k+' light';ELEC[id]={at:-7,need:1,n:capital(k)+' light',cost:{sand:3,copper:1,[k]:2},r:10,wall:1,d:'A glass tube full of '+k+' that glows in its own color. Hangs from a wall, a ceiling or a power pole. Takes 1 power'};
  ITEMART[id]=function(o){const on=!o||o.pow||o.off===undefined,c=TUBE[k][0];rect_('#2f3b3f',-13,-10,3,7,1);rect_('#2f3b3f',10,-10,3,7,1);const p=w=>{g.lineWidth=w;g.beginPath();g.moveTo(-11,-4);g.bezierCurveTo(-9,8,-3,-8,0,2);g.bezierCurveTo(3,10,9,-6,11,-4);g.stroke()};g.lineCap='round';if(on){g.save();g.globalAlpha*=.3;g.strokeStyle=c;p(11);g.restore()}g.strokeStyle=on?c:'#8d9aa0';p(4.5);g.strokeStyle=on?'#fffaf4':'#b5c0c5';p(1.6)}}
ELEC['atom battery']={at:-22,give:1,n:'Atom battery',cost:{plutonium:6,lead:12,copper:6},r:22,hw:20,d:'Warm from the inside. Gives '+ALLOYSET.atom+' power day and night, and never needs filling'};
ITEMART['atom battery']=function(o){rect_('#39464b',-20,14,40,8,2);for(let i=0;i<5;i++)rect_('#8b9aa3',-19+i*8.4,-14,4.6,28,1.5);rect_('#5f6d73',-20,-18,40,6,2);spot_(0,0,8.5,'#f2c83c');g.fillStyle='#2b3639';for(let i=0;i<3;i++){const a=i*2.094-1.57;g.beginPath();g.moveTo(0,0);g.arc(0,0,7,a-.52,a+.52);g.fill()}spot_(0,0,1.8,'#f2c83c')};
ELEC.electromagnet={at:-16,need:2,n:'Electromagnet',cost:{iron:14,copper:10,nickel:2},r:18,wall:1,d:'Hang it up. Loose gear with iron in it flies to it and stays there until the power stops. Takes 2 power'};
ITEMART.electromagnet=function(o){const on=o&&o.pow||!o||!o.id;rect_('#2f3b3f',-4,-18,8,10,1);rect_('#46555a',-18,-9,36,8,2);for(let i=0;i<6;i++)rect_(i%2?'#c97a3e':'#a35d2b',-13+i*4.4,-1,4.2,9,1);rect_('#d23f36',-18,-1,6,16,1);rect_('#d23f36',12,-1,6,16,1);rect_('#dfe6e9',-18,12,6,5,0);rect_('#dfe6e9',12,12,6,5,0);if(on&&o&&o.id){g.save();g.globalAlpha*=.4;g.strokeStyle='#bfe4ff';g.lineWidth=1.5;for(let i=0;i<3;i++){const k=(time*.9+i/3)%1;g.beginPath();g.arc(0,16,10+(1-k)*22,.5,2.64);g.stroke()}g.restore()}};
elecParts('Power');for(const k in TUBE){GLIM[k+' light']=15;delete THINGS[k+' light'].box}
LAMPS['radium lantern']={s:25,col:[150,255,180]};newThing('radium lantern',{r:11,bounce:.1},{radium:2,sand:4,copper:2},'Equipment','click to set it down. Never goes out, not even under water');
ITEMART['radium lantern']=function(){g.save();g.globalAlpha*=.3;spot_(0,1,15,'#96ffb4');g.restore();rect_('#4a5a52',-7,8,14,4,1);rect_('#4a5a52',-6,-10,12,4,1);rect_('rgba(150,255,180,.85)',-5.5,-6,11,14,2.5);rect_('#eafff0',-2,-4,4,10,2);g.strokeStyle='#4a5a52';g.lineWidth=1.8;g.beginPath();g.arc(0,-10,5,Math.PI,0);g.stroke()};
{const f0=flameAt;flameAt=function(x,y,q){return q===LAMPS['radium lantern']?q.s:f0(x,y,q)}}

/* ---- research ---- */
const STEPS2={alloy:{n:'Alloys',b:'Alloys',at:2,t:70,req:['iron'],cost:{iron:14,copper:10,coal:10},opens:['bronze bars','bronze pickaxe','bronze axe','bronze shovel','bronze sword','steel bars','steel pickaxe','steel axe','steel shovel','steel sword']},
  light:{n:'Light metal',b:'Alloys',at:3,t:80,req:['alloy'],cost:{iron:16,coal:12,copper:8},opens:['light bars','light plate']},
  carbide:{n:'Tungsten carbide',b:'Alloys',at:4,t:150,req:['light','fine'],cost:{iron:26,silver:10,coal:20},opens:['carbide bars','carbide pickaxe','carbide axe','carbide sword']},
  show:{n:'Fireworks',b:'Elements',at:3,t:60,req:['powder'],cost:{coal:8,saltpeter:12,wood:12},opens:Object.keys(FIREW).map(c=>c+' firework').concat('thermite charge')},
  tubes:{n:'Glowing gases',b:'Elements',at:4,t:70,req:['power'],cost:{copper:14,sand:14},opens:Object.keys(TUBE).map(k=>k+' light').concat('radium lantern')},
  magnet:{n:'Magnets',b:'Elements',at:5,t:90,req:['tubes'],cost:{iron:24,copper:20},opens:['magnet','electromagnet']},
  nuclear:{n:'Atom battery',b:'Elements',at:6,t:170,req:['magnet','atoms'],cost:{copper:30,iron:30,gold:8},opens:['atom battery']}};
BRANCH.push('Alloys','Elements');for(const k in STEPS2){STEPS[k]=STEPS2[k];for(const i of STEPS2[k].opens)LOCKOF[i]=k}
Object.assign(SEE.human,{magnet:'It tugs at my belt buckle.','thermite charge':'This is for walls that say no.','radium lantern':'So pretty. I should not lick it.','steel bars':'Now that is metal.'});
/* the periodic table says what each element is good for */
function usesOf(k){const L=new Set(),n=q=>partName(q).toLowerCase();for(const q in RECIPE)if(RECIPE[q][k])L.add(FIREW[q.split(' ')[0]]&&/firework$/.test(q)?q+'s':n(q));for(const q in BPARTS)if(BPARTS[q].cost&&BPARTS[q].cost[k]&&!RECIPE[q])L.add(n(q));for(const z in SMASH)if((SMASH[z]||[]).includes&&SMASH[z].includes(k))L.add('the particle accelerator');return[...L]}
