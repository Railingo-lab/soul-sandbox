/* ================= cows, horses, leather, wool, ground plants and cooking =================
   Cows and horses drop leather, sheep drop wool, all of them meat.
   Grass, herbs and spices grow on the ground where they belong. E picks them, a scythe takes a whole row, and they grow back.
   A campfire, stove or fireplace cooks what is in COOK. */
const FARM={
  regrow:[240,420],               /* seconds until a picked plant is back */
  reach:44,row:120,               /* how far a hand and a scythe reach */
  heal:.35};                      /* health from a poultice */
/* what an animal leaves besides its meat */
const HIDES={cow:{leather:3},horse:{leather:2},sheep:{wool:3}};

/* ---- the animals ---- */
Object.assign(BEAST,{cow:{r:30,v:.8,tame:.6},horse:{r:34,v:2.9,tame:.5,shy:75}});
Object.assign(PREY,{cow:{hp:1.5,meat:4},horse:{hp:1.4,meat:3}});
for(const k of['cow','horse']){THINGS[k]={r:BEAST[k].r,bounce:.1,beast:1};TABS.Animals.push(k);OUTER.set(BEAST[k],['BEAST',k])}
Object.assign(STYLE.beasts,{
  cow:{coats:['#f1ede4','#8a5434','#c99a66'],patch:['#2f2b2a','#e9dcc6','#f0e4d0'],muzzle:'#e3b3a6',horn:'#e8dcc0',len:26,deep:13,leg:5.6,head:1.15},
  horse:{coats:['#8b5230','#37302e','#d3ae74'],mane:['#2a201b','#16130f','#f2e6cc'],sock:'#efe8da',len:25,deep:11,leg:4.9,head:1.1}});
/* which villages keep them: region, animals */
const HERDS={0:['cow','cow','cow','horse','horse'],2:['horse','horse'],3:['cow','horse'],5:['cow','cow','sheep'],6:['cow','cow','horse','horse']};
let flora=[];
KEEPS.flora=[()=>flora,v=>{flora=v||[]},()=>null];
function herds(){for(const v of villages){const near_=v.k===0?[900,5200]:[250,1800];for(const k of HERDS[v.k]||[]){if(beasts().filter(q=>q.x<OW).length>=125)return;for(let n=0;n<12;n++){const x=cl(v.x+(R()<.5?-1:1)*rnd(...near_),LX0,LX1),y=surfaceY(x);if(inZone(x,40)||underHome(x)||BODY[at_(x,y-15)])continue;addThing(k,x,y-45);break}}}}

function bigLook(o){const t=o.type,young=(o.size||1)<1,q=o.id%3,key=t+q+(young?'y':'')+(o.owner?'o':'');let K=chrBeastLooks.get(key);if(K)return K;
  const D=STYLE.beasts[t],c=D.coats[q],dk=chrSh(c,.8);K={young,D,c,dk,far:chrSh(c,.68),body:[],head:[],tail:[],q,legC:c};const Bd=K.body,Hd=K.head,Tl=K.tail,l=D.len,d=D.deep;
  if(t==='cow'){const p=D.patch[q];
    chrS(Tl,chrQ([0,0,-6,6,-4,20]),chrOut(c),3.6,1);chrS(Tl,chrQ([0,0,-6,6,-4,20]),dk,2.2,0);chrBFill(Tl,chrEll(-4,22,2.4,4.2,.1),q?dk:'#2f2b2a');
    if(!young)chrBFill(Bd,chrEll(-l*.38,d-.5,6.5,4.2),D.muzzle);
    chrBFill(Bd,chrBlob([-l-1,-4,-l+2,-d,-6,-d+1,l-8,-d-1,l+1,-d+4,l+1,4,l-6,d,0,d-1,-l+6,d-1,-l,6]),c);
    chrBFill(Bd,chrBlob([-l+5,-d+3,-9,-d+2,-5,-4,-9,3,-17,2,-l+3,-3]),p,0,false);chrBFill(Bd,chrBlob([4,-d+3,14,-d+2,16,-3,10,2,4,-2]),p,0,false);
    chrS(Hd,chrQ([-3,-7,-6,-13,-1,-15]),chrSh(D.horn,.7),3.2,0);chrS(Hd,chrQ([-3,-7,-6,-13,-1,-15]),D.horn,2.2,0);
    chrBFill(Hd,chrEll(-7,-4,5,2.3,.35),dk);chrBFill(Hd,chrBlob([-6,-5,0,-8,6,-5,12,0,12,5,5,7,-3,5]),c);chrBFill(Hd,chrBlob([-4,-6,3,-7,5,-1,0,3,-4,0]),p,1,false);
    chrBFill(Hd,chrBlob([7,-2,14,-1,15,4,11,7,6,6]),D.muzzle);chrBFill(Hd,chrEll(12.4,1.6,1,.9),'#7a4c46',1,false);K.eye=[3.2,-2,1.6]}
  else{const m=D.mane[q];K.mane=m;
    chrBFill(Tl,chrBlob([2,-2,-5,-1,-10,8,-9,24,-5,27,-3,14,2,5]),m);
    chrBFill(Bd,chrBlob([-l-1,-3,-l+4,-d-1,-7,-d+1,2,-d+2,l-6,-d-1,l+2,-4,l-3,d-2,2,d-3,-9,d-2,-l+5,d-1]),c);chrBFill(Bd,chrBlob([-10,d-6,4,d-7,l-6,d-5,2,d-3,-8,d-3]),dk,1,false);
    chrBFill(Hd,chrPoly([-4,-5,-3.5,-13,1,-6]),c);chrBFill(Hd,chrBlob([-6,-4,-1,-8,5,-5,17,3,17,8,12,9,3,5,-5,5]),c);
    chrBFill(Hd,chrBlob([12,2,18,4,17,9,12,9]),chrSh(c,.72),0,false);if(q!==1)chrBFill(Hd,chrBlob([3,-5.5,8,-3,13,1.5,8,.5]),D.sock,1,false);chrBFill(Hd,chrEll(15.6,5,.9,.8),'#1d1815',1,false);
    chrBFill(Hd,chrBlob([-7,-6,-2,-11,3,-6,0,-3,-4,1,-8,2]),m);K.eye=[3.4,-1.6,1.5]}
  K.legE=chrSh(c,.55);chrBeastLooks.set(key,K);return K}
function bigBeast(o){
  const k=o.size||1,t=o.type,K=bigLook(o),D=K.D,lod=chrLod(cam.z*k),mv=Math.abs(o.vx)>.25,run=Math.abs(o.vx)>2,w=Math.sin(o.ph*(t==='cow'?2:1.4))*(mv?1:0),zz=o.st==='sleep',low=o.st==='eat',scared=o.scare>0||o.st==='run'||!!(drag&&drag.o===o),F=BEAST[t].r,l=D.len,d=D.deep,cow=t==='cow',by=cow?-3:-9;
  chrOW=lod?STYLE.beasts.outline:0;cg.scale(o.dir*k,k);cg.lineCap='round';cg.lineJoin='round';K.zz=zz;K.sc=scared;K.hs=D.head*(K.young?1.15:1);K.lod=lod;
  if(zz)cg.translate(0,F-by-d-1);else if(run)cg.translate(0,-Math.abs(w)*3);
  const x0=-l+6,x1=l-7,st=(cow?6:9)*(run?1.5:1),top=by+d-6,hoof=(x,s)=>{if(lod){cg.fillStyle='#2b2420';cg.fillRect(x+s-D.leg*.55,F-3.4,D.leg*1.2,3.4)}};
  if(!zz){chrBeastLeg(x0+5,top,F,-w*st,D.leg,K.far,K.legE);hoof(x0+5,-w*st);chrBeastLeg(x1+5,top,F,w*st,D.leg,K.far,K.legE);hoof(x1+5,w*st)}
  cg.save();cg.translate(-l+1,by-d+(cow?4:3));cg.rotate(scared?.5:Math.sin(time*2.2+o.id)*.13);chrDraw(K.tail,lod);cg.restore();
  if(!zz){chrBeastLeg(x0,top,F,w*st,D.leg,K.c,K.legE);hoof(x0,w*st);chrBeastLeg(x1,top,F,-w*st,D.leg,K.c,K.legE);hoof(x1,-w*st)}
  let hx,hy,hr;if(cow){hx=l+7;hy=low?19:zz?2:-13;hr=low?.7:.12}else{hx=low?l+10:l+9;hy=low?20:zz?-14:-37;hr=low?.95:.38}
  const nx=l-7,ny=by-(cow?4:3),nw=cow?15:12.5;if(lod)chrSeg(nx,ny,hx-4,hy+2,nw+chrOW*2,chrOut(K.c));chrSeg(nx,ny,hx-4,hy+2,nw,K.c);
  if(!cow){const a=Math.atan2(hy-ny,hx-4-nx),u=Math.sin(a)*5.5,v=-Math.cos(a)*5.5;chrSeg(nx+u-2,ny+v,hx-4+u,hy+v,5,K.mane)}
  chrDraw(K.body,lod);if(zz)chrSeg(x1-4,by+d-2,x1+9,by+d-1,D.leg,K.c);
  chrBHead(K,hx,hy,hr)}
{const beastA=chrBeast,look0=chrBeastLook;chrBeast=function(o){return HIDES[o.type]&&o.type!=='sheep'?bigBeast(o):beastA(o)};chrBeastLook=function(o){return o.type==='cow'||o.type==='horse'?bigLook(o):look0(o)}}

/* ---- the new things ---- */
const GOODS=['leather','wool','herbs','spices','grass'];
/* what can be cooked: what goes in, how filling it is, what else it does. The buffs of good food come with the cooking game */
const COOK={
  'cooked meat':{need:{meat:1}},
  'herb tea':{need:{herbs:2},food:.1,mana:.4,well:1,say:'Warm and calming.',tip:'settles a sick stomach and brings back some mana',drink:1},
  'baked apple':{need:{apple:1,spices:1},food:.75,hp:.05,say:'Sweet and hot.',tip:'better than a plain apple'},
  'spiced bread':{need:{bread:1,spices:1},food:.85,hp:.05,say:'That has a kick.',tip:'better than plain bread'},
  'spiced roast':{need:{meat:1,spices:1},food:1,hp:.12,say:'Now that is a roast.',tip:'fills you up and heals a little'},
  'herb stew':{need:{meat:1,herbs:2},food:1,hp:.25,well:1,say:'That warms me right through.',tip:'fills you up and heals'}};
for(const k of GOODS)THINGS[k]={r:9,bounce:.12};
for(const k in COOK)if(k!=='cooked meat'){THINGS[k]={r:10,bounce:.1};TOMETIP[k]=': click to '+(COOK[k].drink?'drink':'eat')+', '+COOK[k].tip}
THINGS.poultice={r:9,bounce:.1};THINGS.campfire={r:15,bounce:.02,fixed:true,box:1};
Object.assign(THINGS,{'studded leather':{r:14,bounce:.1,slot:'body'},'wool coat':{r:14,bounce:.1,slot:'body'},'leather cap':{r:11,bounce:.2,slot:'head'},'wool hat':{r:11,bounce:.2,slot:'head'},'straw hat':{r:11,bounce:.2,slot:'head'}});
Object.assign(RECIPE,{campfire:{wood:8,rock:4},poultice:{herbs:3,grass:1},'studded leather':{leather:5,iron:3},'wool coat':{wool:5},'leather cap':{leather:2},'wool hat':{wool:2},'straw hat':{grass:5}});YIELD.poultice=2;
KEEP.push(...GOODS,...Object.keys(COOK),'poultice','campfire','studded leather','wool coat','leather cap','wool hat','straw hat');
TABS.Items.push(...GOODS,'poultice',...Object.keys(COOK).slice(1));TABS.Things.push('campfire');TABS.Equipment.push('studded leather','wool coat','leather cap','wool hat','straw hat');
BYHAND.push('campfire','poultice','straw hat');SOME.push(...GOODS,'studded leather','herb tea','herb stew','spiced bread');
partOf_('campfire',{n:'Campfire',group:'Useful',kind:'thing',cost:RECIPE.campfire});GLIM.campfire=24;ELEMENT.fire.o.push('campfire');
Object.assign(TOMETIP,{leather:': for armor and caps, made at a workbench',wool:': for warm clothes, made at a workbench',herbs:': for medicine and cooking',spices:': for cooking',grass:': click beside a grazing animal to feed it, or weave a hat',
  poultice:': click to stop bleeding and heal a little, also on someone else',campfire:': click to set it down, then cook on it'});
Object.assign(SEE.human,{leather:'That will make good armor.',wool:'Soft. And warm.',herbs:'These smell like medicine.',spices:'Supper just got better.',grass:'Something will want to eat this.'});
/* what the new clothes stop, and how much cold (below 1 is warmer) */
Object.assign(SUIT,{'studded leather':{cut:.45,stab:.55,pierce:.65,blunt:.65,bite:.4,cold:.8,blast:.75,pace:.98},'wool coat':{blunt:.75,cut:.9,cold:.45,burn:1.3,force:.8,pace:1},'leather cap':{cut:.55,stab:.65,pierce:.75,blunt:.65,bite:.5},'wool hat':{blunt:.8,cold:.6},'straw hat':{blunt:.9,burn:1.2}});
Object.assign(SUITCOL,{'studded leather':['#6a4226','#d2b26a'],'wool coat':['#d9d0bd','#a89c84']});
const WARM={'wool coat':.5,'wool hat':.75},SHADE={'straw hat':.7};
const invHas=(c,k)=>c.inv?c.inv.reduce((n,s)=>n+(s&&s.o&&s.o.type===k?s.n:0),0):0;
function invTake(c,k,n){for(let i=0;n>0&&i<c.inv.length;i++){const s=c.inv[i];if(!s||!s.o||s.o.type!==k)continue;const m=Math.min(n,s.n);s.n-=m;n-=m;if(s.n<1){if(c.hold===s.o)c.hold=null;s.o.holder=null;objs=objs.filter(x=>x!==s.o);c.inv[i]=null}}handOn(c);hudSig=''}
const give_=(c,k,x,y)=>{const q=newItem(k);if(stash(c,q))return true;q.x=x;q.y=y;objs.push(q);return false};

/* ---- plants on the ground: [grass, herbs, spices, usual gap] in each region ---- */
const GROWS={0:[5,2,0,115],1:[2,0,1,260],2:[1,0,3,230],3:[3,4,0,105],4:[2,1,4,95],5:[0,2,0,300],6:[4,1,2,120],7:[2,2,2,160],8:[2,0,1,260]};
const PLANTS=['grass','herbs','spices'];
function sow(){const S=seeded(worldSeed+' plants'),L=[];for(let x=80;x<OW-80;){const k=reg[Math.floor(x/CS)],q=GROWS[k]||GROWS[0],n=q[0]+q[1]+q[2];let r=S()*n,i=0;while(i<2&&(r-=q[i])>=0)i++;if(!q[i])i=q.findIndex(v=>v>0);
    /* a few of a kind grow together */
    for(let m=1+Math.floor(S()*3);m>0&&x<OW-80;m--){L.push({x:Math.round(x),k:PLANTS[i],g:k,s:Math.round((.8+S()*.45)*100)/100,t:0});x+=16+S()*16}x+=q[3]*(.35+S()*1.3)}flora=L}
/* where a plant stands now, or null when its ground is gone, covered or under water */
const GREEN=new Set(['grass','soil','dirt','mud','sand','snow','packed snow','gravel'].map(n=>M[n]).filter(v=>v!=null));
function rootOf(q){const X=Math.floor(q.x/CS),s=Math.floor(surf[X]/CS);for(let d=0;d<9;d++)for(const b of d?[s-d,s+d]:[s]){if(b<1||b>=CH)continue;const t=T[b*CW+X],u=T[(b-1)*CW+X];if(SOLID(t)&&!SOLID(u))return GREEN.has(t)&&(!u||PH[u]===3)?b*CS:null}return null}
const ripe_=q=>!(q.t>time)&&growsNow(q);
function floraNear(x,r){let a=0,b=flora.length;while(a<b){const m=a+b>>1;if(flora[m].x<x-r)a=m+1;else b=m}const L=[];while(a<flora.length&&flora[a].x<=x+r)L.push(a++);return L}
/* one plant is picked: the others are told in net.js */
function plantGone(i,s){const q=flora[i];if(q)q.t=time+s}
function plantAt(c,r=FARM.reach){let b=-1,bd=1e9;for(const i of floraNear(c.x,r)){const q=flora[i],d=Math.abs(q.x-c.x);if(d>=bd||!ripe_(q)||underHome(q.x))continue;const y=rootOf(q);if(y!==null&&Math.abs(y-c.fl)<46){b=i;bd=d}}return b<0?null:{i:b,d:bd,q:flora[b]}}
function pickPlant(c,i){const q=flora[i],y=rootOf(q)??c.fl,n=q.k==='grass'?2:1+(R()<.45?1:0);let got=0;for(let k=0;k<n;k++){const o=newItem(q.k);if(!stash(c,o))break;got++}
  if(!got)return 0;plantGone(i,rnd(...FARM.regrow));splash(q.x,y-8,q.k==='spices'?'#c8553d':'#7fae58',4);tipT=2;hudSig='';return got}
function gather(c,early){if(!c.inv)return false;const p=plantAt(c);if(!p)return false;
  if(early){if(nearStore(c)&&p.d>16)return false;const w=near(c,chars.filter(w=>w!==c&&alive(w)&&!w.dead&&w.limp<=0&&Math.abs(w.x-c.x)<85&&Math.abs(w.fl-c.fl)<60));if(w&&Math.abs(w.x-c.x)<=p.d+8)return false}
  c.reach={x:p.q.x,y:c.fl-6};c.face=Math.sign(p.q.x-c.x)||c.face;if(!pickPlant(c,p.i)){say(c,'My slots are full.');return true}if(c.sayT<=0)say(c,(SEE[c.species]||SEE.human)[p.q.k]||'Mine now.');return true}
function mow(c,f){let n=0;for(const i of floraNear(c.x+f*FARM.row/2,FARM.row/2+10)){const q=flora[i];if(!ripe_(q)||underHome(q.x))continue;const y=rootOf(q);if(y===null||Math.abs(y-c.fl)>60)continue;if(!pickPlant(c,i))break;n++}return n}

/* ---- how they look ---- */
let pg=g;/* what the plants are painted on */
const stem_=(x,y,h,b,w,col)=>{pg.strokeStyle=col;pg.lineWidth=w;pg.beginPath();pg.moveTo(x,y);pg.quadraticCurveTo(x+b*.3,y-h*.6,x+b,y-h);pg.stroke()},leaf_=(x,y,r,a,col)=>{pg.fillStyle=col;pg.beginPath();pg.ellipse(x,y,r,r*.45,a,0,7);pg.fill()},spot_=(x,y,r,col)=>{pg.fillStyle=col;pg.beginPath();pg.arc(x,y,r,0,7);pg.fill()};
const GRASSCOL={0:['#5f9645','#86b45c'],1:['#8fae63','#b3c47e'],2:['#b49a55','#d0b876'],3:['#467a3a','#68994b'],4:['#3c8f3c','#66b34c'],6:['#a8883c','#cfae58'],7:['#8a56b0','#b487d6'],8:['#8fae63','#b3c47e']};
function plantArt(q,y,up,sw){const x=q.x,z=q.s;pg.lineCap='round';
  if(!up){const c=(GRASSCOL[q.g]||GRASSCOL[0])[0];for(const i of[-1,0,1])stem_(x+i*3,y+1,5,i*1.5,2,q.g===5?'#7f9a90':c);return}
  if(q.k==='grass'){const [a,b]=GRASSCOL[q.g]||GRASSCOL[0];for(let i=-4;i<=4;i++)stem_(x+i*2.4,y+1,(26-Math.abs(i)*2.6+(i*7&3)*2)*z,i*2.4+sw,2.3,i&1?a:b);if(q.g===6||q.g===2)for(const i of[-2,1,3])spot_(x+i*2.4+i*2.2+sw,y-24*z+Math.abs(i),1.9,b);return}
  if(q.k==='herbs'){const [st,lf,fl]=q.g===5?['#6f8f86','#a9cfc4','#ffffff']:q.g===7?['#4a3c74','#5fc4b8','#c8fff2']:q.g===3?['#3f6b36','#6fa04c','#b9a2e6']:q.g===4?['#2f7a3a','#55a84a','#f2e27a']:['#4c7d3c','#7db256','#fdf6df'];
    for(const [i,h] of[[-1,17],[0,24],[1,19]]){const X=x+i*5,b=i*3+sw*.7;stem_(X,y+1,h*z,b,1.8,st);for(const u of[.35,.6,.82])for(const s of[-1,1])leaf_(X+b*u+s*3.6,y-h*z*u,4.3,s*-.5,lf);spot_(X+b,y-h*z-1,2.6,fl);if(q.g===0||q.g===5)spot_(X+b,y-h*z-1,1.1,'#e8b83a')}return}
  if(q.g===4||q.g===7){/* ginger-like: broad leaves, a bright cone */const L=q.g===4?['#2e7d3c','#4fa04a','#d8452f']:['#5b3a86','#8b5fc0','#f09a3a'];for(const [i,h] of[[-2,20],[2,22],[-1,29],[1,27]]){stem_(x,y+1,h*z,i*6+sw,2,L[0]);leaf_(x+i*6+sw,y-h*z,8,i*.5-1.2*Math.sign(i)+(i<0?3.1:0),L[1])}for(let k=0;k<3;k++)spot_(x,y-5-k*4,4-k*.9,L[2]);return}
  if(q.g===6){/* saffron: violet cups with red threads */for(const [i,h] of[[-1,12],[0,17],[1,13]]){const X=x+i*7+sw*.5,Y=y-h*z;stem_(x+i*5,y+1,h*z,i*2+sw*.5,1.8,'#6f8a3f');pg.fillStyle=i?'#8d62c0':'#a57bd4';pg.beginPath();pg.moveTo(X-4.5,Y-7);pg.quadraticCurveTo(X-4,Y+3,X,Y+3);pg.quadraticCurveTo(X+4,Y+3,X+4.5,Y-7);pg.lineTo(X,Y-3);pg.closePath();pg.fill();stem_(X,Y-1,8,1,1.3,'#e0502c')}return}
  /* peppers */const st=q.g===2?'#7d8a48':'#4d8a44';for(const [i,h] of[[-1,18],[0,24],[1,17]]){const b=i*7+sw*.6;stem_(x,y+1,h*z,b,2,st);leaf_(x+b*.7+3,y-h*z*.75,4,-.4,st);leaf_(x+b*.7-3,y-h*z*.6,4,.4,st);pg.fillStyle=i?'#d23f2a':'#e8762e';pg.beginPath();pg.ellipse(x+b+2,y-h*z+5,2,4.6,-.25,0,7);pg.fill()}}
/* each plant is painted once for every lean and size, then only copied: painting hundreds of stems every frame was a third of the work */
const PRESSED=new Map();
function plantPut(q,y,up){const lean=Math.round(Math.sin(time*1.3+q.x*.03)*4)/2,z=Math.round(q.s*12)/12,want=cam.z*(devicePixelRatio||1),k=want>2?4:want>1?2:want>.5?1:.5,key=q.k+(up?q.g+'|'+z+'|'+lean:'-'+q.g)+'|'+k;let s=PRESSED.get(key);
  if(!s){if(PRESSED.size>1500)PRESSED.clear();s=document.createElement('canvas');s.width=80*k;s.height=64*k;pg=s.getContext('2d');try{pg.scale(k,k);pg.translate(40,56);plantArt({...q,x:0,s:z},0,up,lean)}finally{pg=g}PRESSED.set(key,s)}
  g.drawImage(s,q.x-40,y-56,80,64)}
function drawFlora(s0,s1,seen){if(cam.z<.16)return;const a=(s0+s1)/2,c=hero&&!hero.ghost&&!hero.dead&&hero.inv&&!opened&&!boxT?hero:null,p=c?plantAt(c):null;for(const i of floraNear(a,(s1-s0)/2+30)){const q=flora[i];if(underHome(q.x))continue;const y=rootOf(q);if(y===null||!seen(q.x,y-8))continue;plantPut(q,y,ripe_(q));
    if(p&&p.i===i){g.font='600 12px "Segoe UI",system-ui,sans-serif';g.textAlign='center';g.lineWidth=3;g.lineJoin='round';g.strokeStyle='rgba(20,28,30,.75)';g.fillStyle='#fff';const s=(touchy?'':'E: ')+q.k;g.strokeText(s,q.x,y-38);g.fillText(s,q.x,y-38)}}}

const bowl_=(a,b)=>{g.fillStyle='#8a5c33';g.beginPath();g.moveTo(-11,-1);g.quadraticCurveTo(-9,9,0,9);g.quadraticCurveTo(9,9,11,-1);g.closePath();g.fill();g.fillStyle='#6b4526';g.fillRect(-12,-3,24,3.5);g.fillStyle=a;g.beginPath();g.ellipse(0,-3,10,3.4,0,0,7);g.fill();for(const [x,y] of[[-5,-3],[1,-4],[5,-2.5]])spot_(x,y,1.7,b)};
Object.assign(ITEMART,{
  leather(){g.fillStyle='#8a5630';g.beginPath();g.moveTo(-6,-9);g.lineTo(-11,-10);g.lineTo(-9,-4);g.quadraticCurveTo(-6,0,-10,6);g.lineTo(-6,10);g.quadraticCurveTo(0,6,6,10);g.lineTo(10,6);g.quadraticCurveTo(6,0,9,-4);g.lineTo(11,-10);g.lineTo(6,-9);g.quadraticCurveTo(0,-5,-6,-9);g.fill();g.strokeStyle='#5f3819';g.lineWidth=1.4;g.stroke();curve_('#b27a4a',1.4,-4,-3,0,0,5,-3)},
  wool(){for(const [x,y,r] of[[-5,2,6],[5,2,6],[0,-4,6.5],[0,4,6]])spot_(x,y,r+1,'#a59c8a');for(const [x,y,r] of[[-5,2,6],[5,2,6],[0,-4,6.5],[0,4,6]])spot_(x,y,r,'#f3eee2');curve_('#cdc3ae',1.2,-5,3,-2,0,1,3);curve_('#cdc3ae',1.2,1,-4,4,-6,5,-2)},
  herbs(){for(const [b,h] of[[-7,17],[0,20],[7,16]]){stem_(0,9,h,b,1.8,'#4c7d3c');for(const u of[.5,.75,1])for(const s of[-1,1])leaf_(b*u+s*3,9-h*u,3.8,s*-.5,'#7db256')}rect_('#c9a86a',-3,4,6,3,1)},
  spices(){for(const [x,y,a] of[[-5,1,.5],[0,-2,0],[5,1,-.5]]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#d23f2a';g.beginPath();g.ellipse(0,2,2.8,7.5,0,0,7);g.fill();g.fillStyle='#f0a06a';g.fillRect(-1,-3,1,6);rect_('#4d7a3a',-1,-8,2,4,1);g.restore()}},
  grass(){for(let i=-3;i<=3;i++)stem_(i*1.6,10,19-Math.abs(i),i*3.4,2,i&1?'#8fae4f':'#b9c56c');rect_('#8a6a3a',-6,2,12,3,1.5)},
  poultice(){rect_('#cbbf9f',-9,-6,18,13,4);rect_('#f5efdf',-8,-5,16,11,4);leaf_(-2,1,5,-.6,'#6f9f4c');leaf_(3,0,5,.6,'#86b75c')},
  'herb tea'(){rect_('#c9d2cf',-7,-5,13,13,3);g.strokeStyle='#c9d2cf';g.lineWidth=2;g.beginPath();g.arc(7,1,4,-1.4,1.4);g.stroke();g.fillStyle='#9fb35a';g.beginPath();g.ellipse(-.5,-4.5,5.6,1.9,0,0,7);g.fill();curve_('rgba(240,244,240,.8)',1.3,-2,-8,1,-11,-1,-14)},
  'baked apple'(){spot_(0,1,8,'#b5532a');spot_(-2,-1,4.5,'#d57a3a');rect_('#5a3a1e',-1,-10,2,5,1);for(const [x,y] of[[2,-3],[4,2],[-1,4]])spot_(x,y,1,'#6e2c14')},
  'spiced bread'(){rect_('#b87a3a',-11,-6,22,13,6);rect_('#d79a52',-10,-6,20,8,5);for(const [x,y] of[[-6,-3],[-1,-4],[4,-2],[7,1],[-3,1]])spot_(x,y,1.2,'#a83a20')},
  'spiced roast'(){spot_(-2,1,8.5,'#7a3a1c');spot_(-3,-1,6,'#a85a2c');rect_('#efe6d2',5,3,9,3.2,1.5);spot_(14,3.4,2.2,'#efe6d2');spot_(14,6,2.2,'#efe6d2');for(const [x,y] of[[-6,-2],[-2,-4],[1,0],[-3,3]])spot_(x,y,1.1,'#e8762e')},
  'herb stew'(){bowl_('#a5682f','#7db256');curve_('rgba(240,244,240,.7)',1.3,-3,-8,0,-11,-2,-14)},
  campfire(){for(const x of[-13,-7,7,13])spot_(x,12,4,'#7d8586');g.save();g.translate(0,9);for(const a of[-.35,.35]){g.save();g.rotate(a);rect_('#5d3a22',-13,-2.5,26,5,2);g.restore()}g.restore();flameArt(-3,6,1.5);flameArt(4,7,1.1);
    g.strokeStyle='#4a4f52';g.lineWidth=2;g.beginPath();g.moveTo(-15,13);g.lineTo(-9,-15);g.moveTo(15,13);g.lineTo(9,-15);g.moveTo(-11,-14);g.lineTo(11,-14);g.stroke();g.fillStyle='#33383a';g.beginPath();g.moveTo(-7,-11);g.quadraticCurveTo(-8,-1,0,-1);g.quadraticCurveTo(8,-1,7,-11);g.closePath();g.fill();g.fillStyle='#565d60';g.fillRect(-8,-12,16,2.4)},
  'studded leather'(){suitArt('studded leather');for(let y=-8;y<13;y+=7)for(let x=-9;x<12;x+=6)spot_(x,y,1.3,'#d9c07c')},'wool coat'(){suitArt('wool coat')},'leather cap'(){g.translate(0,8);drawHat('leather cap')},'wool hat'(){g.translate(0,8);drawHat('wool hat')},'straw hat'(){g.translate(0,5);drawHat('straw hat')}});
{const hatB=drawHat;drawHat=function(t){
  if(t==='leather cap'){g.fillStyle='#7a4a28';g.beginPath();g.arc(0,1,15,Math.PI,0);g.lineTo(15,8);g.lineTo(-15,8);g.closePath();g.fill();g.fillStyle='#54301a';g.fillRect(-15.5,3,31,4);g.strokeStyle='#a8713f';g.lineWidth=1.3;g.beginPath();g.moveTo(0,3);g.lineTo(0,-14);g.stroke();return}
  if(t==='wool hat'){g.fillStyle='#b5483a';g.beginPath();g.moveTo(-15,3);g.quadraticCurveTo(-14,-17,0,-18);g.quadraticCurveTo(14,-17,15,3);g.closePath();g.fill();g.fillStyle='#efe6d6';g.beginPath();g.roundRect(-16,0,32,7,3);g.fill();spot_(0,-19,4.5,'#efe6d6');return}
  if(t==='straw hat'){g.fillStyle='#d9b65e';g.beginPath();g.ellipse(0,0,25,5,0,0,7);g.fill();g.fillStyle='#e6c877';g.beginPath();g.moveTo(-12,0);g.quadraticCurveTo(-11,-14,0,-14);g.quadraticCurveTo(11,-14,12,0);g.closePath();g.fill();g.fillStyle='#8a4a34';g.fillRect(-12,-4,24,3.4);return}
  return hatB(t)}}

/* ---- using them ---- */
const GRAZE=['sheep','cow','horse','deer','rabbit'];
/* an animal eats from the hand: it heals, stops running and may follow you home */
function feedIt(c,o){if(!o||!objs.includes(o)||!c)return;if(o.life!=null)o.life=Math.min(PREY[o.type].hp,o.life+.4);o.scare=0;o.st='eat';o.tm=3;o.claim=null;befriend(c,o)}
const hearthNear=c=>near(c,objs.filter(o=>HEARTH.includes(o.type)&&!o.holder&&Math.abs(o.x-c.x)<BENCHR-20&&Math.abs(o.y-c.fl+20)<110));
{const useB=useItem,swingB=swing,perishB=perish,weatherB=weather,landB=landscape,settleB=settle;
  useItem=function(c,s){const t=s.o.type,no=m=>{if(c.sayT<=0)say(c,m);c.hcd=.35};
    if(t==='poultice'){const w=marked(c),o=w&&Math.abs(w.x-c.x)<95&&Math.abs(w.fl-c.fl)<70?w:c;if(o.species==='android')return no('That does nothing for a machine.');if(!(o.bleed>0)&&o.hp>.97&&!wounded(o))return no(o===c?'I am not hurt.':o.name+' is not hurt.');spend(c);o.bleed=0;o.bandaged=time;o.hp=cl(o.hp+FARM.heal);
      if(o.limb)for(const k in o.limb)if(!gone(o,k))o.limb[k]=Math.min(1,o.limb[k]+.2);c.hcd=.8;c.reach={x:o.p.hip.x,y:o.p.hip.y-10};if(o!==c){bond(o,c,.3);remember(o,c.name+' tended my wounds');say(o,'Thank you.')}else say(c,'That stings. Then it helps.');hudSig='';return}
    if(t==='grass'){const o=near(c,beasts().filter(o=>GRAZE.includes(o.type)&&Math.abs(o.x-c.x)<o.r+60&&Math.abs(o.y-c.fl)<90));if(!o)return no('I could feed this to an animal.');spend(c);c.hcd=.5;c.face=Math.sign(o.x-c.x)||c.face;c.reach={x:o.x,y:o.y-o.r*.5};hudSig='';if(NET.client)NET.feed(o);else feedIt(c,o);return}
    if(GOODS.includes(t))return no(t==='herbs'||t==='spices'?'I could cook with this.':'I could make something from this.');
    return useB(c,s)};
  /* a scythe takes the whole row in front of you */
  swing=function(c,W_,a){const r=swingB(c,W_,a);if(c===hero&&c.inv&&c.hold&&c.hold.type==='scythe')mow(c,Math.sign(a.ux)||c.face);return r};
  perish=function(o,how){const was=objs.includes(o),x=o.x,y=o.y;perishB(o,how);const h=HIDES[o.type];if(!was||objs.includes(o)||!h||o.size<.7||!['burned','hunted','roasted','an explosion'].includes(how))return;for(const k in h)for(let i=0;i<h[k]&&objs.length<1050;i++){const m=addThing(k,x+rnd(-18,18),y-10);m.vx=rnd(-1.8,1.8);m.vy=-2.4}};
  weather=function(c){let t=weatherB(c);if(t<0){t*=(WARM[c.gear.body]||1)*(WARM[c.gear.head]||1);if(t<-.1&&objs.some(o=>o.type==='campfire'&&!o.holder&&Math.abs(o.x-c.x)<150&&Math.abs(o.y-c.fl)<120))t*=.3}else t*=SHADE[c.gear.head]||1;return t};
  landscape=function(){landB.apply(this,arguments);sow()};
  settle=function(){settleB.apply(this,arguments);herds()};
  /* worlds from before all this get the plants and the animals once */
  AFTERLOAD.push(()=>{if(NET.client||flora.length)return;sow();if(!beasts().some(o=>o.type==='cow'||o.type==='horse'))herds()})}
