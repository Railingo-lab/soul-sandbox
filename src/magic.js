/* ================= magic =================
   Elemental magic (fire, cold, lightning, force) is learned by study: near the element itself, from tomes, or from a friend.
   Life magic (heal, revive) comes from spellbooks and friends. Forbidden magic is only in the five tomes sealed deep underground.
   Each forbidden tome does something when it is opened, takes a price for as long as that body lives, and some of its spells also cost blood.
   Every number is here, so it is easy to change. Mana for fire and frost sits in MANA (fight.js) with the rest. */
Object.assign(MANA,{bolt:.35,force:.15,mend:.35,revive:.9,drain:.2,raise:.45,soulfire:.4,between:.25,wither:.25});
const CASTING={rest:.45,far:560,point:80,rank:.2,practice:.012,/* seconds between spells, reach, how near the pointer must be, extra power for each rank, study gained by each cast */
  force:{far:260,cone:.5,push:11,d:.09},drain:{far:320,d:.24,give:.2},wither:{far:420,secs:8,d:.055,leap:150},soulfire:{r:95,d:.75,v:8},between:{far:440,follow:.14},raise:{far:340,most:3,secs:75}};
const BLOODCOST={raise:.1,soulfire:.08,between:.03,wither:.05},NOBLOOD=.15;
const STUDYING={secs:[45,70,100],near:16,reach:150};/* seconds of study for rank 1, 2 and 3, and how close the element must be: in blocks, and in pixels for things */
const TEACH={bond:.35,wait:90};/* how much a friend must like you to teach you, and seconds between lessons */
const ELEMENT={fire:{n:'Fire',at:'beside fire, lava, a stove or a fireplace',c:['fire','lava','ember','plasma'],o:['fireplace','stove']},frost:{n:'Cold',at:'in snow or beside ice',c:['snow','ice','packed snow'],o:[]},bolt:{n:'Lightning',at:'beside a battery',c:['plasma'],o:['battery']},force:{n:'Force',at:'beside crystal, in the rock or in your hand',c:['crystal ore'],o:['crystal']}};
Object.assign(SPELLS,{
  force:{n:'Force',cost:.2,atk:1,w:'Away!',d:'Click to throw everything near the pointer away from it.'},
  drain:{n:'Drain life',cost:.3,atk:1,dark:1,w:'Give it to me.',d:'Click someone to pull the blood out of them.'},
  raise:{n:'Raise the dead',cost:.6,dark:1,w:'Get up.',d:'Click a body to make it stand up and fight monsters.'},
  soulfire:{n:'Black fire',cost:.45,atk:1,dark:1,w:'Burn, all of it.',d:'Click anywhere to burst black fire. It spares nobody.'},
  between:{n:'Step between',cost:.4,dark:1,w:'Somewhere else.',d:'Click someone to throw them somewhere near.'},
  wither:{n:'Wither',cost:.35,atk:1,dark:1,w:'Rot.',d:'Click someone to make them rot for a while.'}});
/* the oldest spells and gifts of the game, from before there was a magic menu. The gifts last for a while when they are cast */
Object.assign(SPELLS,{swap:{n:'Soul swap',cost:.8,d:SWAP.d},ward:{n:'Force field',cost:.3,d:''},swift:{n:'Speed',cost:.3,d:''},strong:{n:'Strength',cost:.35,d:''},flight:{n:'Flight',cost:.5,d:''},mind:{n:'Telekinesis',cost:.15,d:''}});
Object.assign(MANA,{swap:.8,ward:.3,swift:.3,strong:.35,flight:.5,mind:.15});
const CHARMS={ward:30,swift:40,strong:40,flight:25},CHARMCOL='#c9b6ff';/* how many seconds each gift lasts */
CASTING.swap={far:240};CASTING.mind={far:460,pull:11};
const SPELLSAY={swap:'Trade bodies with whoever you point at. Your bag and your magic come with you.',ward:'Blocks a blow, then gathers itself again. Lasts '+CHARMS.ward+' seconds.',swift:'Run much faster for '+CHARMS.swift+' seconds.',strong:'Hit, dig and jump harder for '+CHARMS.strong+' seconds.',flight:'Hold jump to rise into the air. Lasts '+CHARMS.flight+' seconds.',mind:'Pulls what you point at to you, or throws an enemy back.',fire:'A ball of fire that bursts and burns.',frost:'Cold that freezes whoever it hits.',bolt:'Lightning strikes whoever you point at.',force:'Pushes everyone away, throws arrows back and blows gas and flames out.',mend:'Heals whoever you point at, or you.',revive:'Calls back the soul of a body.',
  drain:'Pulls blood out of someone and into you.',raise:'A body stands up and fights for you for a while.',soulfire:'A great burst that hits friends too.',between:'You vanish and appear at the pointer, even through rock.',wither:'Someone rots slowly. When they die it leaps to the next.'};
/* the prices that last. They belong to the body that read the tome */
const PRICE={drain:'You will get hungry twice as fast.',raise:'People will find it harder to love you.',soulfire:'Your mana will come back more slowly.',between:'A fifth of your stamina will stay behind.',wither:'Your blood will come back at half the speed.'};
const TOLL={food:2,love:.5,sour:.3,mana:.6,breath:.8,heal:.5};
const FORBID={'tome of thirst':'drain','tome of bones':'raise','tome of black fire':'soulfire','tome of the between':'between','tome of rot':'wither'},STUDYBOOK={'fire tome':'fire','cold tome':'frost','storm tome':'bolt','force tome':'force'};
const TOMETIP={book:': click to read'},POW={k:1},HEXCOL={force:'#cdd8ff',drain:'#c23a4a',raise:'#7fd8b0',soulfire:'#8d5cf0',between:'#b39cff',wither:'#93a83c'};
for(const k in FORBID){THINGS[k]={r:11,bounce:.05};KEEP.push(k);TABS.Items.push(k);TOMETIP[k]=': click to open it. It is forbidden'}
for(const k in STUDYBOOK){THINGS[k]={r:11,bounce:.05};KEEP.push(k);TABS.Items.push(k);TOMETIP[k]=': click to study '+ELEMENT[STUDYBOOK[k]].n.toLowerCase()}

const noise_=(n,x,y,o)=>{if(typeof SND==='object'&&SND.play)SND.play(n,x,y,o)};

/* ---- the books ---- */
const box1_=(c,x,y,w,h,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
function tomeArt(cover,edge,mark){box1_(cover,-12,-9,24,19,2);box1_('#e8dfc6',-10,7,21,2.4,.5);box1_(edge,-12,-9,4.5,19,1.5);for(const y of[-9,6.5])box1_(edge,8,y,4,3.5,1);g.save();g.translate(3,0);mark();g.restore()}
const line_=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i%2||(i?g.lineTo(q,p[i+1]):g.moveTo(q,p[1])));g.stroke()},spot_1=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
Object.assign(ITEMART,{
  'fire tome'(){tomeArt('#a8391f','#e0a92e',()=>{g.fillStyle='#ffc95a';g.beginPath();g.moveTo(0,-6);g.quadraticCurveTo(6,1,0,5);g.quadraticCurveTo(-6,1,0,-6);g.fill()})},
  'cold tome'(){tomeArt('#2f6f94','#cfe6ee',()=>{for(let i=0;i<3;i++){const a=i*Math.PI/3;line_('#eafaff',1.5,-Math.cos(a)*5,-Math.sin(a)*5,Math.cos(a)*5,Math.sin(a)*5)}})},
  'storm tome'(){tomeArt('#3a4a63','#e8d15a',()=>line_('#ffe978',2,2,-6,-2,0,2,0,-2,6))},
  'force tome'(){tomeArt('#5a62a8','#d5dcff',()=>{for(const r of[2,4,6]){g.strokeStyle='#e4e9ff';g.lineWidth=1.3;g.beginPath();g.arc(-3,0,r,-.8,.8);g.stroke()}})},
  'tome of thirst'(){tomeArt('#3a1218','#6d1f28',()=>{g.fillStyle='#d8384a';g.beginPath();g.moveTo(0,-6);g.quadraticCurveTo(5.5,1,0,5);g.quadraticCurveTo(-5.5,1,0,-6);g.fill()})},
  'tome of bones'(){tomeArt('#26302c','#b9b49c',()=>{spot_1('#e6e1cc',0,-1,4.6);box1_('#e6e1cc',-2.4,2,4.8,3.6,1);spot_1('#26302c',-1.8,-1,1.3);spot_1('#26302c',1.8,-1,1.3)})},
  'tome of black fire'(){tomeArt('#17131f','#4d3a7a',()=>{g.fillStyle='#8d5cf0';g.beginPath();g.moveTo(0,-7);g.quadraticCurveTo(7,1,0,6);g.quadraticCurveTo(-7,1,0,-7);g.fill();g.fillStyle='#17131f';g.beginPath();g.ellipse(0,2,2,3,0,0,7);g.fill()})},
  'tome of the between'(){tomeArt('#1c1838','#7d6fd0',()=>{spot_1('#b39cff',0,0,5.5);spot_1('#1c1838',1.6,-1,4.6)})},
  'tome of rot'(){tomeArt('#2d3216','#6b7030',()=>{line_('#a9bd4a',1.6,-4,4,4,-4);line_('#a9bd4a',1.6,-4,-4,4,4);spot_1('#d2e07a',0,0,1.8)})}});

/* ---- knowing things ---- */
const rankOf=(c,k)=>knowsIt(c,k)?cl(Math.floor((c.lore||{})[k]||1),1,3):0;
function gainLore(c,k,n){const L=c.lore||(c.lore={}),was=Math.max(L[k]||0,c.spells.includes(k)?1:0);if(was>=3)return false;const v=L[k]=Math.min(3,was+n);
  if(!c.spells.includes(k)&&v>=1){c.spells.push(k);c.spell=k;say(c,'I can cast '+SPELLS[k].n+'!');remember(c,'Learned '+SPELLS[k].n+' by study');feel(c,.12);glow(c,FXC[k]||HEXCOL[k]||'#fff8c9');hudSig='';return true}
  if(c.spells.includes(k)&&Math.floor(v)>Math.floor(was)){say(c,'My '+SPELLS[k].n.toLowerCase()+' is stronger.');glow(c,FXC[k]||HEXCOL[k]||'#fff8c9');return true}return false}
/* in Creative every spell is yours from the start and asks no price. In Survival you have to learn them */
const spellsOf=c=>survival()?c.spells:Object.keys(SPELLS),knowsIt=(c,k)=>spellsOf(c).includes(k);
const spellNow=c=>{const L=spellsOf(c);return L.includes(c.spell)?c.spell:(c.spell=L.find(k=>k==='fire')||L.find(k=>k==='frost')||L[0]||null)};
function teachMe(c,w){if(c!==hero||!alive(w)||young(w))return;const k=w.spells.find(k=>!SPELLS[k].dark&&!c.spells.includes(k));if(!k||(w.taught_||0)>time)return;const like=w.bond[c.id]||0;
  w.taught_=time+(like>=TEACH.bond?TEACH.wait:20);setTimeout(()=>{if(hero!==c||c.dead||w.dead||!chars.includes(w))return;if(like<TEACH.bond){say(w,'I know '+SPELLS[k].n.toLowerCase()+'. I only teach friends.',3.5);return}
    say(w,'Watch my hands. This is '+SPELLS[k].n.toLowerCase()+'.',3.5);c.spells.push(k);c.spell=k;remember(c,w.name+' taught me '+SPELLS[k].n);remember(w,'Taught '+c.name+' '+SPELLS[k].n);feel(c,.12);glow(c,FXC[k]||HEXCOL[k]||'#fff8c9');hudSig='';note('You learned '+SPELLS[k].n+' from '+w.name+'.')},3600)}

/* what can be studied from here */
const ELCELL={};for(const k in ELEMENT)for(const n of ELEMENT[k].c)if(M[n]!=null)(ELCELL[M[n]]=ELCELL[M[n]]||[]).push(k);
function elementsNear(c){const n={},X=Math.floor(c.x/CS),Y=Math.floor((c.fl-45)/CS),r=STUDYING.near;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const x=X+a,y=Y+b;if(x<0||y<0||x>=CW||y>=CH)continue;const q=ELCELL[T[y*CW+x]];if(q)for(const k of q)n[k]=(n[k]||0)+1}
  for(const k in ELEMENT)for(const o of objs)if(ELEMENT[k].o.includes(o.type)&&(o.holder===c||!o.holder&&Math.hypot(o.x-c.x,o.y-c.fl+40)<STUDYING.reach))n[k]=(n[k]||0)+20;
  return Object.keys(n).filter(k=>n[k]>=3&&((c.lore||{})[k]||0)<3).sort((a,b)=>((c.lore||{})[a]||0)-((c.lore||{})[b]||0)||n[b]-n[a])}
let studying={on:0,k:null,want:null,at:0};
function studyStep(c,dt){const on=(keys.g||studying.on)&&!(c.limp>0)&&!opened&&!builderOn();if(!on){studying.k=null;return}
  if(c.walk>0||c.hvy||c.hurtBy_>time){studying.on=0;studying.k=null;return}
  if(!(studying.at>time)){studying.at=time+.4;const L=elementsNear(c);studying.k=L.includes(studying.want)?studying.want:L[0]||null;if(!studying.k&&!(studying.said>time)){studying.said=time+6;studying.on=0;note('Nothing to study here. Look for fire, snow or ice, a battery, or crystal.')}}
  const k=studying.k;if(!k)return;c.pose='think';const v=Math.max((c.lore||{})[k]||0,c.spells.includes(k)?1:0);gainLore(c,k,dt/STUDYING.secs[Math.min(2,Math.floor(v))]);
  c.reach={x:c.p.neck.x+c.face*26,y:c.p.neck.y-6+Math.sin(time*3)*4};if(R()<.3){const a=R()*7,d=rnd(40,90);fx.push({x:c.x+Math.cos(a)*d,y:c.p.neck.y+15+Math.sin(a)*d,vx:-Math.cos(a)*1.6,vy:-Math.sin(a)*1.6,t:.7,col:FXC[k]||HEXCOL[k]||'#ffe978',float:1})}}

/* ---- casting ---- */
const midAt=o=>o.type&&!o.p?[o.x,o.y]:o.dead||o.limp>0&&!o.foe?[(o.p.neck.x+o.p.hip.x)/2,Math.min(o.p.neck.y,o.p.hip.y)-6]:[o.p.neck.x,o.p.neck.y+18];
const targetsOf=c=>[...everyone().filter(o=>o!==c&&!o.dead&&!o.taken&&!o.eaten),...beasts()];
function smite(o,by,d,type,ux){const [x,y]=midAt(o);SPELLT=type;try{o.beast?hurtBeast(o,by,d,ux,x,y,'magic'):wound(o,by,d,ux,x,y,'magic')}finally{SPELLT=null}}
function pointedAt(c,far,list){let b=null,bd=1e9;const sx=c.p.neck.x,sy=c.p.neck.y+10;for(const o of list){const [x,y]=midAt(o),r=CASTING.point+(o.foe?o.K.r:0);let d=Math.hypot(x-aimX,y-aimY);if(o.p&&!o.foe)d=Math.min(d,Math.hypot(o.p.head.x-aimX,o.p.head.y-aimY),Math.hypot(o.p.hip.x-aimX,o.p.hip.y-aimY));if(d<r&&d<bd&&Math.hypot(x-sx,y-sy)<far&&(o.K&&o.K.dig||clear_(sx,sy,x,y))){bd=d;b=o}}return b}
function wayTo(c){const n=c.p.neck,x=aimX-n.x,y=aimY-n.y-10,l=Math.hypot(x,y);return l>4?[x/l,y/l]:[c.face,0]}
const grouse=(c,s)=>{c.hcd=Math.max(c.hcd||0,.3);if(c.sayT<=0)say(c,s)};
function heroCast(c,staff){if(!c||c.ghost||c.dead||c.limp>0||c.hcd>0&&!staff)return false;const k=spellNow(c);if(!k){if(staff)return false;grouse(c,'I do not know any magic yet.');return false}
  if(!staff&&gone(c,'handA')&&gone(c,'handB')){grouse(c,'I have no hand to cast with.');return false}
  if(c.mana<MANA[k]){grouse(c,'Out of mana.');return false}const blood=survival()?BLOODCOST[k]||0:0;if(blood&&c.hp<blood+NOBLOOD){grouse(c,'I have no blood to spare for that.');return false}
  const staffed=!!(c.hold&&c.hold.type==='staff'),rank=rankOf(c,k),[ux,uy]=wayTo(c),n=c.p.neck;let w=null,x=aimX,y=aimY,o=null;
  if(k==='bolt'){o=pointedAt(c,CASTING.far,targetsOf(c));if(!o){grouse(c,'There is nobody there.');return false}if(o.beast){x=o.x;y=o.y}else w=o}
  else if(k==='mend'){w=pointedAt(c,200,chars.filter(o=>!o.dead&&o!==c))||c;if(w===c&&c.hp>.98&&!(c.sick>0)&&!(c.venom>0)&&!(c.bleed>0)){grouse(c,'I feel fine already.');return false}}
  else if(k==='revive'||k==='raise'){w=pointedAt(c,CASTING.raise.far,chars.filter(o=>o.dead));if(!w){grouse(c,'I need a body.');return false}}
  else if(k==='drain'||k==='wither'){w=pointedAt(c,CASTING[k].far,targetsOf(c));if(!w){grouse(c,'There is nobody there.');return false}}
  else if(k==='swap'){w=pointedAt(c,CASTING.swap.far,chars.filter(o=>o!==c&&!o.dead&&alive(o)&&!young(o)&&!o.taken&&!(o.arr>0)));if(!w){grouse(c,'I need somebody to trade with.');return false}}
  else if(k==='mind'){w=pointedAt(c,CASTING.mind.far,[...targetsOf(c),...objs.filter(o=>!o.beast&&!o.holder&&!o.fixed&&!o.furn&&!o.build).map(o=>o)].filter(o=>o.type||!spared(c,o)));if(!w){grouse(c,'There is nothing there to move.');return false}}
  else if(k==='between'&&!stepSpot(c)){grouse(c,'There is no room there.');return false}
  c.mana-=MANA[k];c.castT=time+MANA.rest;c.hcd=CASTING.rest+(staffed?0:.15);c.face=Math.sign(x-c.x)||c.face;c.reach={x:n.x+ux*34,y:n.y+10+uy*34};if(blood){c.hp-=blood;number(c.x,c.p.head.y-10,blood)}
  POW.k=1+CASTING.rank*(rank-1);
  if(k==='fire'||k==='frost')shots.push({kind:k,by:c,who:marked(c),pet:beasts().find(o=>aimedAt(c,o)),boost:(staffed?1.2:1)*POW.k,d:k==='frost'?WEP.staff.d*(staffed?1:.6):0,x:n.x+ux*40,y:n.y+10+uy*40,vx:ux*10,vy:uy*10,t:3});else cast(k,c,w,x,y);
  POW.k=1;if(c.lore||c.spells.includes(k)){const s=c.sayT;if(ELEMENT[k])gainLore(c,k,CASTING.practice);c.sayT=Math.max(s,c.sayT)}return true}
const cast8=cast;
cast=function(kind,by,w,x,y){if(!HEXES[kind])return cast8(kind,by,w,x,y);const boost=(by&&by.hold&&by.hold.type==='staff'?1.5:1)*POW.k;if(!by&&!w)w=foes.find(f=>Math.hypot(f.p.hip.x-x,f.p.hip.y-(y||0))<Math.max(50,f.K.r))||null;
  HEXES[kind](by,w,w?midAt(w)[0]:x,w?midAt(w)[1]:y,boost);if(by&&SPELLS[kind].dark)frighten(by)};
const HEXES={
  swap(by,w){if(!by||!w||by===w)return;const a=by.pose;w.arr=0;swap(by,w);by.hvy=0;bond(w,by,-.4);if(by===hero){hudSig='';drawHud();note('You are in the body of '+w.name+' now.')}},
  mind(by,w){if(!by||!w)return;const [x,y]=midAt(w),n=by.p.neck,dx=n.x-x,dy=n.y+10-y,l=Math.hypot(dx,dy)||1,F=CASTING.mind.pull;noise_('force',x,y,{gap:.1,v:.5,r:1.5});ring(x,y,CHARMCOL,40);for(let i=0;i<10;i++)fx.push({x:x+dx*i/10,y:y+dy*i/10,vx:0,vy:-.3,t:.5,col:CHARMCOL,float:1});
    if(w.type&&!w.p&&!w.beast){w.still=0;pulled.push({o:w,by,t:1.4})}else if(w.beast){w.vx=dx/l*7;w.vy=-3}else{smite(w,by,.05,'force',-Math.sign(dx)||1);if(!w.dead)knock(w,-dx/l*F*(w.foe?2:1),-5,1.3)}},
  force(by,w,x,y,boost){const F=CASTING.force,own=by===hero&&by,sx=by?by.p.neck.x:x,sy=by?by.p.neck.y+15:y;let dx=x-sx,dy=y-sy,l=Math.hypot(dx,dy)||1;if(own){[dx,dy]=wayTo(by);l=1}dx/=l;dy/=l;const hit=(X,Y,r=0)=>{const a=X-sx,b=Y-sy,d=Math.hypot(a,b);if(d>F.far+r)return null;const c=d>1?(a*dx+b*dy)/d:1;if(by&&d>45+r&&c<F.cone)return null;const p=(1-d/(F.far+r)*.55)*boost;return by?[p,(a/(d||1)+dx)/2,(b/(d||1)+dy)/2]:[p,a/(d||1),b/(d||1)]};
    noise_('force',sx,sy,{gap:.1,range:1.4});ring(sx+dx*60,sy+dy*60,HEXCOL.force,by?90:F.far*.7);for(let i=0;i<34;i++){const a=(by?Math.atan2(dy,dx)+rnd(-.9,.9):rnd(0,6.3)),v=rnd(5,12);fx.push({x:sx+Math.cos(a)*24,y:sy+Math.sin(a)*24,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:rnd(.25,.55),col:HEXCOL.force,float:1})}
    for(const o of targetsOf(by)){if(isPl(by)&&o!==w&&!(own&&aimedAt(by,o))&&(o.beast?sparedPet(by,o):spared(by,o)))continue;const [X,Y]=midAt(o),h=hit(X,Y,o.foe?o.K.r:0);if(!h||!(o.K&&o.K.dig)&&!clear_(sx,sy,X,Y))continue;const [p,a,b]=h;smite(o,by,F.d*p,'force',Math.sign(a)||1);if(o.dead||o.beast&&!objs.includes(o))continue;if(o.beast){o.vx+=a*F.push*p;o.vy+=b*F.push*p*.5-3}else knock(o,a*F.push*p*(o.foe?2:1),b*F.push*p*.6-4,1.1)}
    for(const o of objs)if(!o.beast&&!o.holder&&!o.fixed&&!o.furn&&!o.build){const h=hit(o.x,o.y);if(h){o.vx+=h[1]*F.push*h[0];o.vy+=h[2]*F.push*h[0]-2}}
    for(const q of[...darts,...shots,...blackShots]){if(q.by===by)continue;const h=hit(q.x,q.y,30);if(!h)continue;const v=Math.hypot(q.vx,q.vy);q.vx=dx*v||h[1]*v;q.vy=by?dy*v:h[2]*v;q.by=by;q.home=null;q.foe=null;q.t=Math.max(q.t,1.2)}
    const r=Math.ceil(F.far/CS*.7);for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const X=Math.floor(sx/CS)+a,Y=Math.floor(sy/CS)+b;if(X<1||Y<1||X>=CW-1||Y>=CH-1)continue;const i=Y*CW+X,t=T[i];if(t&&GAS(t)&&t!==M.oxygen&&R()<.85&&hit(X*CS+5,Y*CS+5))put(i,0)}},
  drain(by,w,x,y,boost){if(!w)return;const D=CASTING.drain;smite(w,by,D.d*boost,'dark',0);noise_('dark',x,y,{gap:.1});const to=by&&by.p?by.p.neck:null;for(let i=0;i<22;i++){const t=rnd(.4,.8);fx.push({x:x+rnd(-12,12),y:y+rnd(-20,20),vx:to?(to.x-x)/(t*60)*1.1:rnd(-1,1),vy:to?(to.y+15-y)/(t*60)*1.1:-1,t,col:HEXCOL.drain,float:1})}
    if(by&&!by.dead){by.hp=cl(by.hp+D.give*boost);if(by.bleed>0)by.bleed*=.4}},
  wither(by,w,x,y,boost){if(!w)return;w.rot={t:CASTING.wither.secs,n:0,d:CASTING.wither.d*boost,by:by||null};noise_('dark',x,y,{gap:.1,r:.8});for(let i=0;i<14;i++)fx.push({x:x+rnd(-20,20),y:y+rnd(-40,40),vx:0,vy:.6,t:rnd(.5,1),col:HEXCOL.wither})},
  soulfire(by,w,x,y,boost){if(!by){blackBurst({x,y,by:null,boost});return}const n=by.p.neck,[ux,uy]=by===hero?wayTo(by):(()=>{const a=x-n.x,b=y-n.y-10,l=Math.hypot(a,b)||1;return[a/l,b/l]})(),v=CASTING.soulfire.v;blackShots.push({by,boost,x:n.x+ux*42,y:n.y+10+uy*42,vx:ux*v,vy:uy*v,t:3});noise_('fireball',n.x,n.y,{r:.6,gap:.05})},
  raise(by,w,x,y){if(!w||!w.dead||!w.p)return;const X=w.x,Y=floorAt(w.x,w.fl-20),was=w.name;if(!w.foe){for(const o of chars)if(o!==w&&o!==by&&alive(o)&&!o.dead&&(o.bond[w.id]||0)>.3&&Math.abs(o.x-X)<600){feel(o,-.3);if(by)bond(o,by,-.5);say(o,'That was '+was+'!',3);remember(o,'Saw the body of '+was+' walk')}removeBeing(w)}
    const f=addFoe('skeleton',X,Y,1);f.ally=by?by.id:-1;f.allyT=CASTING.raise.secs;f.again=1;f.name=was+"'s bones";noise_('dark',X,Y,{gap:.1,r:1.3});ring(X,Y-40,HEXCOL.raise,70);splash(X,Y,'#6b5a4a',14);const L=foes.filter(o=>o.ally===f.ally);if(L.length>CASTING.raise.most)dropBones(L[0])},
  between(by,w,x,y){const c=by||w;if(!c||c.foe||!c.p)return;let s=by===hero&&by?stepSpot(c):null;if(!s)s=nearSpot(c,140,520);if(!s)return;const puff=()=>{for(let i=0;i<20;i++)fx.push({x:c.x+rnd(-20,20),y:c.fl-rnd(0,100),vx:rnd(-1,1),vy:rnd(-1,1),t:rnd(.4,.8),col:HEXCOL.between,float:1})};
    puff();shiftBody(c,s[0],s[1]);puff();noise_('dark',c.x,c.fl-50,{gap:.1,r:1.7});if(by===hero&&by&&R()<CASTING.between.follow){const f=addFoe('wraith',c.x-c.face*220,c.fl-120,1);f.t=c;f.lost=6;f.allyT=0;say(c,'Something came back with me.',3)}}};
/* room for a body with its feet at y */
const roomAt=(x,y)=>{if(x<60||x>W-60||y<150||y>(CH-8)*CS)return false;for(let b=6;b<100;b+=9)for(const a of[-13,0,13])if(SOLID(at_(x+a,y-b)))return false;return true};
function stepSpot(c){const x0=c.x,y0=c.fl-50,dx=aimX-x0,dy=aimY-y0,l=Math.hypot(dx,dy);for(let d=Math.min(l,CASTING.between.far);d>=60;d-=10)for(const up of[0,-12,-26,-44]){const x=x0+dx/l*d,y=y0+dy/l*d+50+up;if(roomAt(x,y))return[x,y]}return null}
function nearSpot(c,a,b){for(let i=0;i<160;i++){const q=R()*6.3,d=rnd(a,b),x=c.x+Math.cos(q)*d,y=c.fl+Math.sin(q)*d;if(roomAt(x,y))return[x,y]}return null}
function shiftBody(c,x,y){const dx=x-c.x,dy=y-c.fl;c.x=x;c.fl=y;c.hvy=0;for(const k of P){const q=c.p[k];q.x+=dx;q.px+=dx;q.y+=dy;q.py+=dy}if(c.act)release(c)}
/* people who see forbidden magic trust you less */
function frighten(by){for(const o of chars)if(o!==by&&!o.dead&&alive(o)&&Math.abs(o.x-by.x)<480&&Math.abs(o.fl-by.fl)<220&&clear_(o.p.neck.x,o.p.neck.y,by.p.neck.x,by.p.neck.y)){bond(o,by,-.05);if(o.sayT<=0&&R()<.3)say(o,pick(['What was that?!','That is not right.','Stay away from me.','Where did you learn that?']),2.4)}}

/* ---- what goes on afterwards: black fire, rot, and the dead who serve ---- */
let blackShots=[];
function blackBurst(q){const S=CASTING.soulfire;noise_('firehit',q.x,q.y,{r:.55,gap:.05,range:1.8});ring(q.x,q.y,HEXCOL.soulfire,S.r);ring(q.x,q.y,'#17131f',S.r*.6);splash(q.x,q.y,HEXCOL.soulfire,26);splash(q.x,q.y,'#17131f',18);paint(4,q.x,q.y,2,.3);
  for(const o of targetsOf(q.by)){const [x,y]=midAt(o),d=Math.hypot(x-q.x,y-q.y)-(o.foe?o.K.r*.6:0);if(d>S.r)continue;const p=(1-Math.max(0,d)/S.r*.5)*q.boost;if(!o.beast&&has(o,'ward')&&o.ward<=0){pop(o);continue}smite(o,q.by,S.d*p,'dark',Math.sign(x-q.x)||1);if(o.dead)continue;if(o.beast)o.lit=2;else{o.burn=Math.max(o.burn||0,2);o.burnBy=q.by}}}
const charm=(c,k)=>{if(!c.powers.includes(k)){c.powers.push(k);(c.charm||(c.charm={}))[k]=0}if(c.charm&&k in c.charm)c.charm[k]=time+CHARMS[k];if(k==='ward')c.ward=0;glow(c,CHARMCOL)};
for(const k in CHARMS)HEXES[k]=(by,w)=>{const c=by||w;if(c&&c.powers)charm(c,k)};
let pulled=[];
function pullStep(dt){for(const q of pulled){const o=q.o,n=q.by.p.neck,dx=n.x+q.by.face*24-o.x,dy=n.y+30-o.y,l=Math.hypot(dx,dy)||1;q.t-=dt;if(o.holder||!objs.includes(o)||l<34){if(l<34){o.vx*=.2;o.vy=-1}q.t=0;continue}const v=Math.min(13,5+l*.03);o.still=0;o.vx=dx/l*v;o.vy=dy/l*v-.4}pulled=pulled.filter(q=>q.t>0)}
function dropBones(f){foes=foes.filter(o=>o!==f);splash(f.x,f.y-40,'#e4dfcb',18);noise_('hit',f.x,f.y,{gap:.1,v:.4})}
const seek8=seek,strike8=strike,hurtFoe8=hurtFoe,bond8=bond;
seek=function(f){if(f.ally==null)return seek8(f);const o=f.ally>0?chars.find(c=>c.id===f.ally&&!c.dead):null;let b=null,bd=560;for(const e of everyone()){if(e===f||e.dead||e.ally!=null||!e.foe&&alive(e)||e.arr>0)continue;const d=Math.hypot(e.x-f.x,(e.fl-f.y)*1.3);if(d<bd&&(e.K&&e.K.dig||clear_(f.x,f.y-60,e.p.neck.x,e.p.neck.y))){bd=d;b=e}}f.t=b;if(b)f.lost=4;else if(o&&Math.abs(o.x-f.x)>110){f.dir=Math.sign(o.x-f.x);f.tm=1}else if(o){f.dir=0;f.tm=.5}};
strike=function(f,c){if(f.ally!=null&&!c.foe&&alive(c)){f.t=null;return}return strike8(f,c)};
hurtFoe=function(f,by,...a){if(f.ally!=null&&by&&by.id===f.ally&&!aimedAt(by,f))return;const t=f.t,r=hurtFoe8(f,by,...a);if(f.ally!=null)f.t=t===by?null:t;return r};
bond=function(c,o,d){return bond8(c,o,d>0&&o&&o.spells&&o.spells.includes('raise')?d*TOLL.love:d)};
function charmStep(c){for(const k in c.charm)if(c.dead||c.charm[k]<time){delete c.charm[k];c.powers=c.powers.filter(p=>p!==k);if(c===hero&&!c.dead)note(SPELLS[k].n+' has worn off.')}}
function hexStep(dt){if(NET.client){const c=hero;if(c&&c.charm)charmStep(c);return}for(const q of blackShots){q.t-=dt;q.x+=q.vx;q.y+=q.vy;for(let i=0;i<2;i++)fx.push({x:q.x+rnd(-6,6),y:q.y+rnd(-6,6),vx:rnd(-.5,.5),vy:rnd(-.8,.2),t:.6,col:R()<.5?HEXCOL.soulfire:'#17131f',float:1});
    if(q.t<=0||SOLID(at_(q.x,q.y))||FLUID(at_(q.x,q.y))||targetsOf(q.by).some(o=>{const [x,y]=midAt(o);return Math.hypot(x-q.x,y-q.y)<(o.foe?Math.max(26,o.K.r):26)||!o.beast&&Math.hypot(o.p.head.x-q.x,o.p.head.y-q.y)<20})){q.t=0;blackBurst(q)}}blackShots=blackShots.filter(q=>q.t>0);
  for(const o of[...everyone(),...beasts()]){const r=o.rot;if(!r)continue;if(o.dead){o.rot=null;continue}r.t-=dt;r.n+=dt;if(R()<.25){const [x,y]=midAt(o);fx.push({x:x+rnd(-16,16),y:y+rnd(-30,30),vx:0,vy:.5,t:.8,col:HEXCOL.wither})}
    if(r.n>=.8){r.n=0;const [x,y]=midAt(o);smite(o,r.by,r.d,'dark',0);if(o.dead||o.beast&&!objs.includes(o)||o.foe&&!foes.includes(o)){o.rot=null;const n=targetsOf(r.by).filter(q=>!q.rot&&q!==o&&!(r.by&&(q.beast?sparedPet(r.by,q):spared(r.by,q)))&&Math.hypot(midAt(q)[0]-x,midAt(q)[1]-y)<CASTING.wither.leap)[0];if(n)n.rot={t:CASTING.wither.secs,n:0,d:r.d,by:r.by};continue}}if(r.t<=0)o.rot=null}
  for(const c of chars)if(c.charm&&!c.net)charmStep(c);
  for(const f of [...foes])if(f.ally!=null&&(f.allyT-=dt)<=0)dropBones(f)}
function drawHexes(){for(const q of blackShots){g.globalAlpha=.4;g.fillStyle=HEXCOL.soulfire;g.beginPath();g.arc(q.x,q.y,24,0,7);g.fill();g.globalAlpha=1;g.fillStyle='#17131f';g.beginPath();g.arc(q.x,q.y,12,0,7);g.fill();g.strokeStyle='#c9b0ff';g.lineWidth=2;g.stroke()}
  for(const f of foes)if(f.ally!=null){g.globalAlpha=.25+.1*Math.sin(time*4);g.fillStyle=HEXCOL.raise;g.beginPath();g.ellipse(f.x,f.y-2,26,6,0,0,7);g.fill();g.globalAlpha=1}}

/* ---- opening a forbidden tome ---- */
const WAKING={
  drain(c){c.hp=Math.max(.3,c.hp-.3);splash(c.x,c.p.neck.y,BLOODNOW(c),26);for(const u of[-1,1])guardAt('ghoul',c,u);return'It drinks first.'},
  raise(c){for(let i=0;i<3;i++){const s=nearSpot(c,60,260)||[c.x,c.fl];bones.push({x:s[0],y:floorAt(s[0],s[1]-20),t:1+i*1.2,free:false,k:i===2?'archer':'skeleton'})}return'The floor is full of hands.'},
  soulfire(c){for(const u of[-1,1])paint(4,c.x+u*70,c.fl-20,3,.8);const k=['handB','handA'].find(k=>!gone(c,k));if(k)harm(c,k,.62,'burn',null,0);c.burn=Math.max(c.burn||0,.8);return'The page burns your hand black.'},
  between(c){const s=nearSpot(c,350,1300);if(s)shiftBody(c,s[0],s[1]);guardAt('wraith',c,-c.face);return'You are somewhere else. You are not alone.'},
  wither(c){for(const u of[-1,0,1])paint(M['poison gas'],c.x+u*60,c.fl-50,3,.9);c.venom=Math.max(c.venom||0,7);return'The pages breathe out. Do not breathe in.'}};
function guardAt(kind,c,u){for(const d of[130,90,60,30]){const x=c.x+u*d,y=FOES[kind].fly?c.fl-60:floorAt(x,c.fl-40);if(!SOLID(at_(x,y-20))){const f=addFoe(kind,x,y,false);f.t=c;f.lost=6;f.cd=1.5;return f}}}
function openTome(c,s,k){const i=c.inv.indexOf(s);if(hero!==c||c.dead||i<0||c.spells.includes(k))return;c.at=i;handOn(c);spend(c);c.spells.push(k);c.spell=k;remember(c,'Read a forbidden tome and learned '+SPELLS[k].n);feel(c,-.1);if(k==='raise')for(const o of chars)if(o!==c&&o.bond[c.id]>0)o.bond[c.id]=Math.max(0,o.bond[c.id]-TOLL.sour);
  ring(c.x,c.p.neck.y,HEXCOL[k],160);noise_('dark',c.x,c.fl-50,{r:.6,v:1.4});const t=WAKING[k](c);hudSig='';note('You learned '+SPELLS[k].n+'. '+PRICE[k]);say(c,pick(['What have I done?','It is in my head now.','I should not have read that.']),3);log(c.name+' opened a forbidden tome. '+t,'#7d4fb0')}
/* a page in an ordinary book may say where one lies */
function readBook(c,o){const L=tomesLeft();c.hcd=.5;if(!L.length||o.id%3===0){say(c,pick(['A story about a very patient goat.','Forty pages on soup.','Someone drew faces in the margins.','It ends in the middle of a']),3);return}
  const q=L[o.id%L.length],t=towns.slice().sort((a,b)=>Math.abs(a.x-q.x)-Math.abs(b.x-q.x))[0],m=v=>Math.round(v/45/5)*5,d=t?q.x-t.x:0;say(c,'There is a page missing from the end.',3);
  showCard('A note between the pages','“We walled it in '+m(q.y-surfaceY(q.x))+' m under the ground'+(t?', '+(Math.abs(d)<250?'right below '+t.name:m(Math.abs(d))+' m '+(d<0?'left':'right')+' of '+t.name):'')+'. Nobody should read it. Listen for the whispering, and turn back.”',[['Close the book',null,1]])}

/* ---- where the tomes lie ---- */
let tomesAt=null;const VAULT={w:15,h:13,near:14,from:2600,to:9500,hear:1500,close:420};
KEEPS.tomes=[()=>tomesAt,v=>{tomesAt=v},()=>null];
const tomesLeft=()=>(tomesAt||[]).filter(q=>objs.some(o=>!o.holder&&FORBID[o.type]===q.k&&Math.hypot(o.x-q.x,o.y-q.y)<120));
function hideTomes(){const r=seeded(worldSeed+' tomes'),rr_=(a,b)=>a+r()*(b-a);tomesAt=[];const xs=villages.map(v=>v.x).filter(Number.isFinite),A=Math.max(LX0*1+600,Math.min(...xs,W/2)-1500),B=Math.min(LX1-600,Math.max(...xs,W/2)+1500),L=Object.keys(FORBID);for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
  const hard=t=>PH[t]===4||PH[t]===1&&SOLID(t),{w,h}=VAULT,free=(X,Y)=>{for(let b=-3;b<h+4;b++)for(let a=-4;a<w+4;a++){const t=T[(Y+b)*CW+X+a];if(!hard(t)||built(X+a,Y+b))return false}return !mines.some(m=>Math.abs(m.x-X*CS)<350)&&!tomesAt.some(q=>Math.hypot(q.x-X*CS,q.y-Y*CS)<1500)};
  L.forEach((name,i)=>{const a=A+(B-A)*i/L.length,b=A+(B-A)*(i+1)/L.length;for(let n=0;n<5000;n++){const X=Math.floor(rr_(a,b)/CS),top=surf[X],Y=Math.floor(rr_(top+VAULT.from,Math.min(top+VAULT.to,(HELL-60)*CS))/CS);if(Y*CS<top+VAULT.from||!free(X,Y))continue;
      if(n<4000){/* close to a cave, so it can be reached */let ok=false;for(let d=4;d<=VAULT.near&&!ok;d+=2)ok=!T[(Y+h-4)*CW+X-d]||!T[(Y+h-4)*CW+X+w+d];if(!ok)continue}
      const mid=X+(w>>1);for(let b=0;b<h;b++)for(let a=0;a<w;a++){const cut=(b===0&&(a<2||a>w-3))||(b===1&&(a<1||a>w-2));if(!cut)put((Y+b)*CW+X+a,0)}for(let b=0;b<3;b++)for(let a=-1-(b===2?1:0);a<=1+(b===2?1:0);a++)put((Y+h-3+b)*CW+mid+a,M.obsidian);
      for(const [a,b] of[[-1,3],[w,3],[-1,4],[w,4],[3,-1],[w-4,-1]])put((Y+b)*CW+X+a,M['crystal ore']);const x=mid*CS+5,y=(Y+h-3)*CS-11;addThing(name,x,y).pop=0;tomesAt.push({k:FORBID[name],x,y});break}});
  /* and the ordinary ones: one of each near a village, two of each in the caves */
  const D=dens.slice();for(const k in STUDYBOOK){const x=pickBy(r,xs);if(x!=null){const X=x+rr_(-260,260);addThing(k,X,surfaceY(X)-30)}for(let i=0;i<2&&D.length;i++){const q=D.splice(Math.floor(r()*D.length),1)[0];addThing(k,q.x+rr_(-.4,.4)*q.w,q.y-40)}}mats=1}
const pickBy=(r,L)=>L[Math.floor(r()*L.length)];
FRESH.push(()=>{blackShots=[];pulled=[];hideTomes()});AFTERLOAD.push(()=>{blackShots=[];pulled=[];studying.on=0;if(!tomesAt)hideTomes()});
let hearT=0;
function listenFor(c){if(hearT>time&&hearT<time+40)return;hearT=time+4;const q=tomesLeft().map(q=>[q,Math.hypot(q.x-c.x,q.y-c.fl+40)]).sort((a,b)=>a[1]-b[1])[0];if(!q||q[1]>VAULT.hear)return;const dx=q[0].x-c.x,dy=q[0].y-c.fl+40,w=[Math.abs(dy)>90?dy>0?'below':'above':'',Math.abs(dx)>90?dx<0?'to the left':'to the right':''].filter(Boolean).join(' and ');
  hearT=time+(q[1]<VAULT.close?12:26);noise_('whisper',c.x+cl(dx/VAULT.hear,-1,1)*200,c.fl-50,{v:.5+.7*(1-q[1]/VAULT.hear),gap:2});note(q[1]<VAULT.close?'The whispering is very close'+(w?', '+w:'')+'.':'You hear whispering, '+(w||'somewhere near')+'.')}

/* ---- the magic menu ---- */
document.head.appendChild(document.createElement('style')).textContent='#magic{position:fixed;right:12px;top:12px;width:300px;max-height:calc(100vh - 130px);overflow:auto;z-index:3;background:rgba(26,24,40,.95);color:#f7f8f3;border-radius:12px;padding:12px 14px;box-sizing:border-box}#magic[hidden]{display:none}#magic h2{margin:0;font-size:18px}#magic h3{margin:12px 0 4px;font-size:14px}#magic p{margin:4px 0;font-size:12.5px;line-height:1.35;opacity:.85}#magic .h{display:flex;justify-content:space-between;align-items:center}#magic button{font:inherit;font-size:13px;color:#f7f8f3;background:#3c3862;border:0;border-radius:7px;padding:7px 9px;cursor:pointer}#magic button[aria-pressed=true]{background:#8a6420}#magic .sp{display:block;width:100%;text-align:left;margin:5px 0}#magic .sp small{display:block;opacity:.8;font-size:11.5px;margin-top:2px;line-height:1.3}#magic .sp.d{border-left:4px solid #8d5cf0}#magic .st{margin:7px 0;font-size:12.5px}#magic .st i{display:block;height:6px;border-radius:3px;background:rgba(255,255,255,.16);margin-top:3px;overflow:hidden}#magic .st b{display:block;height:100%;background:#b39cff}#hud .spell{display:flex;gap:6px;margin:8px 0 4px}#hud .spell button{flex:1}@media(max-width:640px){#magic{width:min(300px,calc(100vw - 24px));max-height:46vh}#build{max-height:40vh}}body.low #magic{max-height:calc(100vh - 330px)}';
const magicBox=document.createElement('div');magicBox.id='magic';magicBox.hidden=true;magicBox.setAttribute('role','region');magicBox.setAttribute('aria-label','Magic');document.body.append(magicBox);
let magicSig='';const RANKN=['','','stronger','strongest'];
const SCHOOLS={'Elements':['fire','frost','bolt','force'],'Life and soul':['mend','revive','swap'],'Gifts':['ward','swift','strong','flight','mind'],'Forbidden':['drain','raise','soulfire','between','wither']};
/* watching from above in Creative: pick a spell or a gift here, then click in the world */
function drawGodMagic(){const top=magicBox.scrollTop;magicSig=tool&&tool.id||'';magicBox.replaceChildren();const h=el('div',null,magicBox);h.className='h';el('h2','Magic',h);el('button','Close',h).onclick=closeMagic;el('p','Pick a spell, then click in the world.',magicBox);
  const row=(kind,k,n,d,dark)=>{const b=el('button',null,magicBox);b.className='sp'+(dark?' d':'');b.setAttribute('aria-pressed',!!tool&&tool.kind===kind&&tool.id===k);el('span',n,b);el('small',d,b);b.onclick=()=>{setTool(tool&&tool.kind===kind&&tool.id===k?null:{kind,id:k});drawGodMagic();b.blur()}};
  for(const s in SCHOOLS)if(s!=='Gifts'){el('h3',s,magicBox);for(const k of SCHOOLS[s])row('Spells',k,SPELLS[k].n,SPELLS[k].d,SPELLS[k].dark)}
  el('h3','Gifts that stay',magicBox);el('p','Click someone to give them one. Click again to take it back.',magicBox);for(const k in POWERS)row('Powers',k,POWERS[k].n,POWERS[k].d);magicBox.scrollTop=top}
function drawMagic(){const c=hero;if(magicBox.hidden)return;if(!c){drawGodMagic();return}const top=magicBox.scrollTop;magicSig=magicKey(c);magicBox.replaceChildren();const h=el('div',null,magicBox);h.className='h';el('h2','Magic',h);el('button','Close',h).onclick=closeMagic;
  if(!spellsOf(c).length)el('p','You know no spells yet. Study an element below, find a tome or a spellbook, or befriend someone who knows magic.',magicBox);else spellNow(c);
  for(const s in SCHOOLS){const K=SCHOOLS[s].filter(k=>knowsIt(c,k));if(K.length)el('h3',s,magicBox);for(const k of K){const b=el('button',null,magicBox);b.className='sp'+(SPELLS[k].dark?' d':'');b.setAttribute('aria-pressed',c.spell===k);const r=rankOf(c,k);el('span',SPELLS[k].n+(r>1?' ('+RANKN[r]+')':''),b);el('small',(SPELLSAY[k]||'')+' '+Math.round(MANA[k]*100)+'% mana'+(survival()&&BLOODCOST[k]?', '+Math.round(BLOODCOST[k]*100)+'% blood':'')+'.',b);b.onclick=()=>{c.spell=k;drawMagic();b.blur()}}}
  if(spellsOf(c).length&&!touchy)el('p','F casts at the pointer. V changes spell. With a staff in hand, click casts it too, stronger.',magicBox);
  el('h3','Study the elements',magicBox);magicBox.bars={};for(const k in ELEMENT){const v=Math.max((c.lore||{})[k]||0,c.spells.includes(k)?1:0),d=el('div',null,magicBox);d.className='st';magicBox.bars[k]=[el('span','',d),el('b',null,el('i',null,d))]}
  const b=el('button',studying.on?'Stop studying':'Study here'+(touchy?'':' (hold G)'),magicBox);b.style.marginTop='6px';b.onclick=()=>{studying.on=studying.on?0:1;studying.at=0;drawMagic();b.blur()};studyBars();
  const D=c.spells.filter(k=>PRICE[k]);el('h3','Forbidden magic',magicBox);el('p',D.length?'What it took from you: '+D.map(k=>PRICE[k].replace('You will','you').replace('People will','people').replace('Your mana will come','your mana comes').replace('A fifth of your stamina will stay','a fifth of your stamina stays').replace('Your blood will come','your blood comes').replace(/\.$/,'')).join('; ')+'.':'Some books were walled in, deep down, for a reason.',magicBox);magicBox.scrollTop=top}
const magicKey=c=>c.id+c.spells.join()+c.spell+(studying.on?1:0)+touchy+c.spells.map(k=>rankOf(c,k)).join('');
function studyBars(){const c=hero,B=magicBox.bars;if(!B||!c)return;for(const k in B){const v=Math.max((c.lore||{})[k]||0,c.spells.includes(k)?1:0),t=ELEMENT[k].n+(v>=3?': nothing left to learn':studying.k===k?': studying, '+Math.floor(v%1*100)+'%':': study '+ELEMENT[k].at);if(B[k][0].textContent!==t)B[k][0].textContent=t;B[k][1].style.width=(v>=3?100:v%1*100)+'%'}}
function openMagic(){if(hero?hero.ghost:survival())return;document.body.classList.toggle('low',!hero);closeBuilder();if(opened)toggleInv();if(shopT)closeStore();magicBox.hidden=false;drawMagic()}
function closeMagic(){magicBox.hidden=true;studying.on=0}
const nextSpell=(c,d)=>{const L=spellsOf(c);if(!L.length){grouse(c,'I do not know any magic yet.');return}spellNow(c);c.spell=L[(L.indexOf(c.spell)+d+L.length)%L.length];spellChip(c);note(SPELLS[c.spell].n);if(!magicBox.hidden)drawMagic()};
function spellChip(c){if(!hb.spell)return;const k=spellNow(c),t=k?SPELLS[k].n+(touchy?'':' (F)'):'Magic';if(hb.spell.textContent!==t)hb.spell.textContent=t}
{const step9=step,tick9=hudTick,hud9=drawHud,use9=useItem,leave9=leaveSoul,inv9=toggleInv,open9=openBuilder;let tapF=0,f0,m0,h0;
  addEventListener('keydown',e=>{if((hero?hero.ghost:survival())||onScreen||!card.hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='z')magicBox.hidden?openMagic():closeMagic();else if(hero&&k==='f')tapF=time+.5;else if(hero&&k==='v')nextSpell(hero,e.shiftKey?-1:1);else if(k==='escape'&&!magicBox.hidden){e.stopImmediatePropagation();closeMagic()}},true);
  step=function(){const c=hero&&!hero.ghost&&!hero.dead&&hero.need?hero:null;if(c){f0=c.need.food;m0=c.mana;h0=c.hp}const r=step9.apply(this,arguments);hexStep(1/60);if(pulled.length)pullStep(1/60);
    if(c&&c===hero&&!c.dead){const S=c.spells;/* the prices that last */
      if(S.includes('drain')){const d=c.need.food-f0;if(d<0&&d>-.01)c.need.food=cl(c.need.food+d*(TOLL.food-1))}if(S.includes('soulfire')){const d=c.mana-m0;if(d>0&&d<.01)c.mana=m0+d*TOLL.mana}if(S.includes('wither')){const d=c.hp-h0;if(d>0&&d<.01)c.hp=h0+d*TOLL.heal}if(S.includes('between'))c.need.energy=Math.min(TOLL.breath,c.need.energy);
      if(c.hp<h0-.01)c.hurtBy_=time+1;studyStep(c,1/60);if((keys.f||tapF>time)&&card.hidden&&!onScreen&&!opened&&!builderOn()&&!(c.hcd>0)){tapF=0;heroCast(c)}listenFor(c)}return r};
  hudTick=function(){tick9();const c=hero;if(!c&&!survival()){if(!magicBox.hidden&&magicSig!==(tool&&tool.id||''))drawGodMagic();return}if(!c||c.ghost){if(!magicBox.hidden)closeMagic();return}spellChip(c);if(!magicBox.hidden){if(magicKey(c)!==magicSig)drawMagic();else studyBars()}};
  drawHud=function(){hud9();const c=hero;delete hb.spell;if(!c||c.ghost)return;const o=hb.bag;if(!o||!o.isConnected)return;const d=el('div');d.className='spell';hb.spell=el('button','Magic',d);hb.spell.title='Spells and study (Z)';hb.spell.onclick=()=>{magicBox.hidden?openMagic():closeMagic();hb.spell.blur()};if(touchy){const b=el('button','Cast',d);b.onclick=()=>{const e=targetsOf(c).filter(o=>!(o.beast||spared(c,o)||o.ally!=null)&&Math.hypot(midAt(o)[0]-c.x,midAt(o)[1]-c.fl+50)<420).sort((a,b)=>Math.abs(a.x-c.x)-Math.abs(b.x-c.x))[0];if(e)[aimX,aimY]=midAt(e);heroCast(c)}}o.after(d);spellChip(c)};
  useItem=function(c,s){const t=s.o.type;if(c===hero&&t==='book'){readBook(c,s.o);return}
    if(STUDYBOOK[t]){const k=STUDYBOOK[t];c.hcd=.4;hudSig='';if(((c.lore||{})[k]||0)>=3){grouse(c,'I know all of this already.');return}const had=c.spells.includes(k);spend(c);gainLore(c,k,had?1:Math.max(1-((c.lore||{})[k]||0),.01)+1e-6);return}
    if(FORBID[t]){const k=FORBID[t];c.hcd=.6;if(c.spells.includes(k)){grouse(c,'I have read enough of this one.');return}showCard(capital(t),'It teaches '+SPELLS[k].n+'. '+SPELLSAY[k]+(BLOODCOST[k]?' Each time costs some of your blood.':'')+' The price: '+PRICE[k][0].toLowerCase()+PRICE[k].slice(1).replace(/\.$/,'')+', for as long as this body lives. Something in it is awake, so be ready before you open it.',[['Open it',()=>openTome(c,s,k)],['Leave it shut',null,1]]);return}
    return use9(c,s)};
  leaveSoul=function(){closeMagic();return leave9.apply(this,arguments)};toggleInv=function(){if(!opened)closeMagic();return inv9.apply(this,arguments)};openBuilder=function(){closeMagic();return open9.apply(this,arguments)};
  /* one Magic button in the bottom bar, where the Spells and Powers tabs used to be */
  const take9=takeOver,b=el('button','Magic',tabs);b.className='quiet';b.title='Every spell and gift (Z)';b.onclick=()=>{magicBox.hidden?openMagic():closeMagic();b.blur()};worldB.before(b);takeOver=function(){closeMagic();return take9.apply(this,arguments)}}
