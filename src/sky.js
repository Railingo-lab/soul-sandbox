/* ================= weather =================
   Thunderstorms, fog, strong wind, sandstorms, blizzards and heat waves, on top of the rain and snow of the seasons.
   What the sky does comes from the clock alone, like the seasons, so everyone in a shared world has the same weather. Only the
   lightning that really strikes is decided by the host (strikes). laws.wx holds one kind of weather, laws.wild=false turns it off. */
const SKY={slot:150,ramp:14,warn:20,                      /* seconds one kind of weather lasts, how long it takes to come and go, how early the signs show */
  odds:[{storm:.17,fog:.12,wind:.12},{storm:.17,fog:.04,wind:.07,heat:.2},{storm:.1,fog:.18,wind:.18},{fog:.08,wind:.1,blizzard:.24}],
  warm:{storm:-.08,fog:-.04,wind:-.07,blizzard:-.3,heat:.3,sand:.05},
  gust:{storm:.6,wind:1,blizzard:.95,sand:1,fog:.04},     /* how hard it blows */
  against:.2,behind:.07,                                  /* walking into a full wind, and with it at your back */
  heatCrops:.6,
  strike:[7,15],aim:1.5,near:800,hurt:.6,                 /* seconds between strikes, how long the warning sparks show, how far from a player, how hard */
  veil:{fog:[214,221,224,.86,90,560],sand:[206,170,112,.72,120,640],blizzard:[233,239,245,.7,130,700]}, /* color, how thick, clear up to, thickest from */
  calm:2.5,bolt:.13,                                      /* seconds between two flashes at the least, and how bright one is: never a strobe */
  shelter:.5};                                            /* how readily villagers go inside */
const WXN={storm:'thunderstorm',fog:'fog',wind:'strong wind',blizzard:'blizzard',heat:'heat wave',sand:'sandstorm'},
  WXWARN={storm:'Dark clouds are gathering. A thunderstorm is coming.',fog:'The air is getting thick. Fog is coming.',wind:'The wind is picking up.',blizzard:'The sky is turning white. A blizzard is coming.',heat:'The air is getting very hot. A heat wave is coming.',sand:'The horizon is turning brown. A sandstorm is coming.'},
  WXSAY={storm:['Did you hear that?','Stay away from the tall trees!','One, two, three... close.'],fog:['I cannot see my own feet.','Who is there?','Keep to the path.'],wind:['Hold on to your hat!','What a wind!'],blizzard:['Inside! Quickly!','I cannot feel my nose.','It is all white.'],heat:['Too hot to work.','I would trade my boots for shade.','Water. Please.'],sand:['Cover your eyes!','Sand in everything. Again.']};
const slotYear=n=>{const v=yearAt()-(laws.hold!=null?0:(time-n*SKY.slot)/(DAY*SEASON.days));return((Math.floor(v+1e-6)%4)+4)%4};/* the tiny bit more: a stretch that starts exactly on a new season must not fall on either side of it from frame to frame */
function frontOf(n){if(n<1)return'';let r=dice(n,41);const o=SKY.odds[slotYear(n)];for(const k in o){if(r<o[k])return k;r-=o[k]}return''}
let FRONT={k:'',v:0},frontT=-1;
/* what the sky does now, and how much of it, 0 to 1 */
function frontNow(){if(frontT===time&&FRONT.w===laws.wx)return FRONT;frontT=time;if(laws.wx!=null)return FRONT={k:laws.wx,v:laws.wx?1:0,w:laws.wx};if(laws.wild===false)return FRONT={k:'',v:0};
  const S=SKY.slot,n=Math.floor(time/S),k=frontOf(n),u=time-n*S;let v=k?1:0;if(k&&u<SKY.ramp&&frontOf(n-1)!==k)v=u/SKY.ramp;if(k&&S-u<SKY.ramp&&frontOf(n+1)!==k)v=Math.min(v,(S-u)/SKY.ramp);return FRONT={k,v:v*v*(3-2*v),w:laws.wx}}
/* the same front is not the same everywhere: deserts get sand, high snow gets a blizzard, strange lands only fog */
function kindIn(r,k){if(!k)return'';if(r===2)return k==='heat'?k:k==='fog'?'':'sand';if(r===5)return k==='heat'?'':k==='storm'?'blizzard':k;if(r===7)return k==='fog'?k:'';if(k==='blizzard')return FOURS[r]?k:'storm';return k}
function wxAt(x){const f=frontNow();return{k:kindIn(regAt(x),f.k),v:f.v}}
const windDir=()=>dice(Math.floor(time/SKY.slot),43)<.5?-1:1;
function windAt(x){const q=wxAt(x),g_=SKY.gust[q.k]||0;return windDir()*q.v*g_*(.72+.28*Math.sin(time*.9+x*.002)*Math.sin(time*.37))}
/* standing under the open sky */
function exposed(c){if(c.fl>surfaceY(c.x)+50)return false;const y=c.p.head.y;for(let h=24;h<420;h+=CS)if(SOLID(at_(c.x,y-h)))return false;return true}
let DRIFT=0,DRIFTS=0,driftT=0;

{const wet0=wetNow,falls0=fallsAt,cold0=coldOf,crop0=cropPace,boon0=boon,fear0=fearNear,king0=kingTab,step0=step,act0=act,drop0=drawFalling,tone0=tone,draw0=draw;let ownX=0,ownD=0;
  wetNow=function(){const f=frontNow(),r=wet0();return f.k==='storm'||f.k==='blizzard'?Math.max(r,f.v):f.k==='fog'?r*(1-.8*f.v):f.k==='heat'?r*(1-f.v):r};
  fallsAt=function(x){const f=frontNow();if(f.k==='blizzard'&&f.v>.1&&FOURS[regAt(x)])return 2;return falls0(x)};
  coldOf=function(X){const f=frontNow(),k=kindIn(reg[X],f.k);return cold0(X)+(SKY.warm[k]||0)*f.v*(reg[X]===2&&k==='heat'?.4:1)};
  cropPace=function(x){const q=wxAt(x);return crop0(x)*(q.k==='heat'?1-(1-SKY.heatCrops)*q.v:1)};
  boon=function(c,k){const m=boon0(c,k);if(k!=='speed'||c!==hero||!ownD)return m;const w=windAt(c.x);if(Math.abs(w)<.15||!exposed(c))return m;return m*(Math.sign(w)===ownD?1+SKY.behind*Math.abs(w):1-SKY.against*Math.abs(w))};
  fearNear=function(c,k){if(k==='storm'){const q=wxAt(c.x);return q.k==='storm'&&q.v>.4&&exposed(c)}return fear0(c,k)};
  /* ---- villagers go inside ---- */
  act=function(c){const a=c.act;if(!a||a.type!=='shelter')return act0(c);a.t+=1/60;const q=wxAt(c.x),h=a.h;if(!homes.includes(h)||q.v<.25||!HIDE[q.k]||a.t>55||EATS(c)&&c.need.food<.3||night()>.5)return done(c);if(c.stuck>.9){c.stuck=0;if(a.in)a.in=2;else return done(c)}
    if(a.in||go(c,h.x+((c.id%5)-2)*22,10,1.4)){a.in=1;c.walk=0;c.pose=c.id%3?'sit':'stand';c.need.company=cl(c.need.company+.0002)}};
  step=function(){if(hero){if(hero.x!==ownX)ownD=Math.sign(hero.x-ownX);else ownD=0;ownX=hero.x}const r=step0.apply(this,arguments);if(mats){if(!NET.client){if(gridT%6===0)skyStrikes();if(gridT%4===0)rainOn();if(gridT%30===0)soakIn();if(gridT%20===0)skyFolk()}skySigns()}return r};
  kingTab=function(){king0.apply(this,arguments);const at=[...picks.querySelectorAll('button')].find(b=>/^Seasons change/.test(b.textContent));if(!at)return;const L=[null,'','storm','fog','wind','blizzard','heat'],b=el('button','Weather: '+(laws.wx==null?'by itself':WXN[laws.wx]||'calm'));b.className='being';b.title='Click for the next kind of weather. Deserts get sandstorms.';b.onclick=()=>{laws.wx=L[(L.indexOf(laws.wx??null)+1)%L.length];frontT=-1;kingTab()};at.parentNode.insertBefore(b,at.nextSibling)};
  /* ---- how it looks ---- */
  tone=function(f,x,k=1){const q=tone0(f,x,k),w=wxAt(x),d=w.v*({storm:.62,fog:.6,blizzard:.7,sand:.7,heat:.28,wind:.12}[w.k]||0);if(d){const c={storm:[74,86,104],fog:[206,214,218],blizzard:[222,230,238],sand:[212,180,124],heat:[246,206,130],wind:[190,202,210]}[w.k];for(let j=0;j<3;j++)q[j]+=(c[j]*k-q[j])*d*(f==='hill'?.6:1)}return q};
  drawFalling=function(){const now=time,dt=cl(now-driftT,0,.1);driftT=now;const w=windAt(cam.x);DRIFT+=(-120+w*620)*dt;DRIFTS+=(-18+w*330)*dt;drop0();drawSky()};
  draw=function(){draw0.apply(this,arguments);if(FLASH>0&&!onScreen){if(FLASH>=1){if(time-flashAt<SKY.calm&&time>=flashAt)FLASH=0;else flashAt=time}FLASH=Math.max(0,FLASH-.05)}}}

/* ---- signs, thunder far away, and what people say ---- */
const HIDE={storm:1,blizzard:1,sand:1};
let flashAt=-9,FLASH=0,flashN=-1,signN=-1,signW=null,THUNDER=[];
function skySigns(){const at=hero?hero.x:cam.x;if(gridT%30===0&&laws.wx==null&&laws.wild!==false){const n=Math.floor((time+SKY.warn)/SKY.slot);if(signW!==worldSeed){signW=worldSeed;signN=n}else if(n!==signN){signN=n;const k=kindIn(regAt(at),frontOf(n));if(k&&frontOf(n-1)!==frontOf(n)&&!(hero&&hero.fl>surfaceY(hero.x)+400))note(WXWARN[k])}}
  const q=wxAt(at);if(q.k==='storm'&&q.v>.5){const n=Math.floor(time/5);if(n!==flashN){flashN=n;if(dice(n,47)<.55){FLASH=1;THUNDER.push({t:time+.6+dice(n,48)*2.6,v:.35+.5*dice(n,49)})}}}
  if(NET.client&&fx.some(f=>f.zap&&f.t>.85))FLASH=1;/* sparks and bolts reach guests as effects */
  for(const h of THUNDER)if(time>=h.t){h.x=1;if(typeof SND==='object'&&SND.raw)SND.raw('thunder',at+(dice(Math.round(h.t),50)-.5)*500,Math.min(cam.y,surfaceY(at)),{v:h.v*(hero&&hero.fl>surfaceY(hero.x)+200?.35:1),range:3})}if(THUNDER.length)THUNDER=THUNDER.filter(h=>!h.x&&h.t-time<9);
  for(const s of strikes)if(time<s.t&&R()<.35)fx.push({x:s.x+rnd(-12,12),y:s.y-rnd(0,16),vx:rnd(-.4,.4),vy:rnd(-1.6,-.5),t:.5,col:'#fff3a8',float:1})}
function skyFolk(){for(const c of chars){if((c.id+(gridT/20|0))%6||c===hero||c.net||!c.need||c.dead||!alive(c)||c.limp>0||c.trek||c.arr>0)continue;const q=wxAt(c.x);if(!q.k||q.v<.5||c.fl>surfaceY(c.x)+80)continue;const n=Math.floor(time/SKY.slot);
    if(c.sayT<=0&&R()<.02)say(c,pick(WXSAY[q.k]),2.8);
    if(HIDE[q.k]&&!(c.act&&(BUSY.includes(c.act.type)||c.act.type==='shelter'||c.act.type==='rescue'))&&night()<.5&&(!EATS(c)||c.need.food>.45)&&R()<SKY.shelter*(young(c)||c.trait.brave<.4?.6:.25)){const h=homeOf(c);if(h&&h.done&&!h.broken&&Math.abs(h.x-c.x)<900&&Math.abs(h.y-c.fl)<200){start(c,'shelter',null,{h});if(R()<.25&&c.sayT<=0)say(c,'Inside!',1.8)}}
    if(c.wxN!==n&&R()<.02){c.wxN=n;if(q.k==='storm'&&c.trait.playful>.55&&!(c.fears&&c.fears.storm)){remember(c,'Watched the lightning');feel(c,.05)}else if(q.k==='heat'){remember(c,'Sweated through a heat wave');feel(c,-.03)}else if(q.k==='blizzard'){remember(c,'Sat out a blizzard');feel(c,c.act&&c.act.type==='shelter'?.04:-.04)}}}}
/* ---- lightning that strikes ----
   It takes the tallest thing around: a tree, a hill, or whoever stands on one. Never a house. Sparks show where, a moment before */
let strikes=[],strikeT=0,DOUSE=[],BLAME='';KEEPS.strikes=[()=>strikes,v=>strikes=v||[],()=>[]];FRESH.push(()=>{strikes=[];strikeT=0;DOUSE=[]});
const roofNear=(x,m=50)=>homes.some(h=>x>h.x0-m&&x<h.x1+m);
function topAt(x){const X=cl(Math.floor(x/CS),1,CW-2);let b=Math.max(1,Math.floor(surf[X]/CS)-110);const e=Math.min(CH-1,Math.floor(surf[X]/CS)+60);for(;b<e;b++){const t=T[b*CW+X];if(t&&PH[t]!==3&&!(t===M.leaves&&bareAt(X,b)))break}return b*CS}
function skyStrikes(){if(strikes.length){const now=strikes.filter(s=>time>=s.t);if(now.length){strikes=strikes.filter(s=>!now.includes(s)&&s.t-time<30);for(const s of now)strikeAt(s.x,s.y)}}
  /* the rain puts the fire out again before it takes the wood */
  for(const d of DOUSE)if(time>d.t){d.n--;d.t=time+1.2;const X=Math.floor(d.x/CS),Y=Math.floor(d.y/CS);for(let b=-26;b<=40;b++)for(let a=-24;a<=24;a++){const i=(Y+b)*CW+X+a;if(X+a>0&&X+a<CW&&i>0&&i<N_&&T[i]===4&&R()<.75)put(i,0)}}DOUSE=DOUSE.filter(d=>d.n>0);
  if(laws.bolts===false||time<strikeT&&strikeT-time<60)return;const f=frontNow();strikeT=time+rnd(...SKY.strike);if(f.k!=='storm'||f.v<.6)return;
  const P_=chars.filter(c=>(c===hero||c.net)&&!c.dead&&c.fl<surfaceY(c.x)+300),o=P_.length?pick(P_).x:hero?null:cam.x;if(o==null)return;strikeT=time+rnd(...SKY.strike)/Math.max(1,Math.min(3,P_.length));const at=o+rnd(-SKY.near,SKY.near);let x=null,y=1e9;
  for(let i=0;i<18;i++){const u=cl(at+rnd(-240,240),LX0,LX1);if(wxAt(u).k!=='storm'||roofNear(u))continue;let v=topAt(u);const c=chars.find(c=>!c.dead&&Math.abs(c.x-u)<20&&Math.abs(c.fl-v)<60);if(c)v-=80*(c.sz||1);if(v<y){y=v;x=u}}
  if(x!=null)strikes.push({x:Math.round(x),y:Math.round(y),t:time+SKY.aim})}
function strikeAt(x,y){const top=topAt(x),who=chars.filter(c=>!c.dead&&!c.foe&&Math.abs(c.x-x)<30&&c.fl>top-20&&c.fl<top+70);FLASH=1;fx.push({zap:[x,Math.min(top,y)],t:1,vx:0,vy:0,x,y:top,col:'#fff8c9',s:R()*99});clap_(x,top);
  if(!roofNear(x,20)){zapCells(x,top-10);DOUSE.push({x,y:top,t:time+3.5,n:5})}ring(x,top,'#fff8c9',70);splash(x,top,'#ffe9a0',14);
  BLAME='Lightning';const k=POW.k;POW.k=SKY.hurt;try{for(const c of who.slice(0,2)){cast('bolt',null,c,c.x,c.fl);if(!c.dead&&c.species!=='android')remember(c,'Was struck by lightning')}}finally{BLAME='';POW.k=k}
  for(const c of chars)if(alive(c)&&!c.dead&&!who.includes(c)&&Math.abs(c.x-x)<260&&c.fl<surfaceY(c.x)+100){if(c!==hero&&c.sayT<=0)say(c,pick(['That was close!','Did you see that?!','Too close!']),2.4);if(Math.abs(c.x-x)<120&&c.trait&&R()<.25&&!c.net)scare(c,'storm')}}
function clap_(x,y){if(typeof SND==='object'&&SND.play)SND.play('thunderclap',x,y,{range:4,gap:.2})}
FEARN.storm='storms';EEK.storm=['I want to go inside. Now.','Make it stop!'];SCARES.push([/^Was struck by lightning/,'storm']);LIFELONG.push([/^Was struck by lightning/,-.03]);LABEL.shelter='Waiting out the weather';

/* ---- drawn over the land ---- */
function drawSky(){const q=wxAt(cam.x);if(q.v<=0||!q.k||!mats)return;const [a,b]=VX(),hh=viewH()/2/cam.z,top=cam.y-hh-20,bot=cam.y+hh+20;if(top>SY+700)return;g.save();
  /* only over the open air: down to the ground and no further */
  g.beginPath();g.moveTo(a-20,top);const st=Math.max(CS,(b-a)/160);for(let x=a-20;x<=b+st+20;x+=st)g.lineTo(x,Math.max(top,surfaceY(cl(x,0,CW*CS-1))+6));g.lineTo(b+st+20,top);g.closePath();
  const V=SKY.veil[q.k];if(V){const [r,gg,bb,m,n0,n1]=V,c=q.v*m,s=(k)=>'rgba('+r+','+gg+','+bb+','+(c*k).toFixed(3)+')';if(hero&&!hero.ghost){const X=hero.x,Y=hero.p.neck.y,G_=g.createRadialGradient(X,Y,n0*.5,X,Y,n1);G_.addColorStop(0,s(.12));G_.addColorStop(.35,s(.4));G_.addColorStop(1,s(1));g.fillStyle=G_}else g.fillStyle=s(.5);g.fill()}
  else if(q.k==='storm'){g.fillStyle='rgba(30,38,58,'+(.3*q.v).toFixed(3)+')';g.fill();if(FLASH>0&&FLASH<1){/* only the sky lights up, not the ground or the dark below */g.fillStyle='rgba(232,238,255,'+(SKY.bolt*FLASH).toFixed(3)+')';g.fill()}}else if(q.k==='heat'){g.fillStyle='rgba(255,186,84,'+(.13*q.v).toFixed(3)+')';g.fill()}
  /* streaks in the wind */
  const w=windAt(cam.x);if(Math.abs(w)>.3&&cam.z>.22){const n=Math.round(46*Math.abs(w)),W_=b-a,H=hh*2,big=cl(1/cam.z,.8,2.2),wr=(v,n)=>((v%n)+n)%n;g.clip();g.lineWidth=1.6*big;g.strokeStyle=q.k==='sand'?'rgba(150,112,58,.45)':q.k==='storm'?'rgba(210,222,240,.18)':'rgba(255,255,255,.42)';g.beginPath();for(let i=0;i<n;i++){const l=(40+dice(i,61)*90)*big,x=a+wr(dice(i,62)*W_*3+DRIFTS*(2.6+dice(i,63)*1.6)-a,W_+200)-100,y=top+wr(dice(i,64)*H*3+Math.sin(time*.7+i)*14-top,H);g.moveTo(x,y);g.quadraticCurveTo(x-w*l*.5,y+Math.sin(i+time)*5,x-Math.sign(w)*l,y+3)}g.stroke()}
  g.restore()}

/* ---- rain on the ground ----
   Rain leaves real water, but never for long: soil and sand drink it, rock lets it dry, heat dries it faster, and lakes take in what reaches them
   without rising. What the ground drinks tops up pools deep below that have lost water. Lakes, seas and water somebody placed are a different
   kind of water and are never touched. */
const PUD={near:1300,rate:.62,most:360,soak:.035,after:.12,rock:.012,heat:3,deep:14};
const DRINKS={soil:1,grass:1,dirt:1,sand:1.6,mud:.7,gravel:1.4,clay:.4,sandstone:.8,snow:.5},DRINKT=new Float32Array(256);for(const k in DRINKS)if(M[k])DRINKT[M[k]]=DRINKS[k];
let WETS=new Map(),PUDN=0,seepN=0;const wetKey=(x,y)=>(y>>5)*4096+(x>>5),markWet=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const k=wetKey(x+a*12,y+b*12);if(!WETS.has(k))WETS.set(k,4)}};
function findWet(){WETS=new Map();PUDN=0;const t=M.rainwater;for(let i=T.indexOf(t);i>=0;i=T.indexOf(t,i+1))markWet(i%CW,i/CW|0)}
FRESH.push(()=>{WETS=new Map();PUDN=0});AFTERLOAD.push(findWet);
function rainOn(){const w=wetNow();if(gridT%1200===0)findWet();if(w<.3||PUDN>PUD.most)return;const P_=chars.filter(c=>(c===hero||c.net)&&!c.dead&&c.fl<surfaceY(c.x)+600).map(c=>c.x);if(!hero)P_.push(cam.x);const near_=pick(P_);if(near_==null)return;
  for(let n=0;n<2;n++){if(R()>PUD.rate*w)continue;const x=near_+rnd(-PUD.near,PUD.near);if(x<CS*3||x>CW*CS-CS*3||fallsAt(x)!==1||roofNear(x,20))continue;const y=topAt(x);if(Math.abs(y-surfaceY(x))>70)continue;const X=Math.floor(x/CS),Y=Math.floor(y/CS)-1,i=Y*CW+X;if(T[i]||BODY[T[i+CW]]==='water'&&T[i+CW]!==M.rainwater)continue;put(i,M.rainwater);PUDN++;markWet(X,Y)}}
function soakIn(){if(!WETS.size)return;const t=M.rainwater,wet=wetNow();let n=0;for(const [k,v] of WETS){const x0=(k%4096)<<5,y0=(k/4096|0)<<5;let m=0;const q=wxAt((x0+16)*CS),dry=(q.k==='heat'?1+(PUD.heat-1)*q.v:1)*(regAt((x0+16)*CS)===2?2.5:1),raining=wet>.3&&fallsAt((x0+16)*CS)===1,p=(raining?PUD.soak:PUD.after)*dry;
    for(let y=y0+31;y>=y0;y--)for(let x=x0;x<x0+32;x++){if(x<1||x>=CW-1||y<1||y>=CH-1)continue;const i=y*CW+x;if(T[i]!==t)continue;m++;
      let lake=false;for(const j of[i+CW,i-1,i+1,i-CW])if(T[j]!==t&&BODY[T[j]]==='water'){lake=true;break}if(lake){if(R()<.5){put(i,0);wake(i);m--}continue}
      const d=T[i+CW],drink=DRINKT[d]||DRINKT[T[i-1]]*.5||DRINKT[T[i+1]]*.5;
      if(drink&&R()<p*drink){put(i,0);wake(i-CW);m--;if(++seepN>=6){seepN=0;seep(x)}}else if(!T[i-CW]&&R()<PUD.rock*dry*(raining?.5:2)){put(i,0);m--}}
    n+=m;if(m){WETS.set(k,4);if(m>2)markWet(x0+16,y0+16),neighbours(k)}else if(v<=1)WETS.delete(k);else WETS.set(k,v-1)}PUDN=n}
function neighbours(k){for(const d of[-1,1,4096])if(!WETS.has(k+d))WETS.set(k+d,2)}
/* a pool in the rock below that has some room left under its ceiling gets a little back */
function seep(x){const y0=Math.floor(surf[x]/CS)+PUD.deep,e=Math.min(CH-2,y0+420);for(let y=y0;y<e;y++){const i=y*CW+x;if(T[i]!==M.water)continue;if(T[i-CW])return;for(let d=1;d<4;d++)if(T[i+d*CW]!==M.water)return;let roof=0;for(let d=2;d<=6;d++)if(T[i-d*CW]&&SOLT[T[i-d*CW]]){roof=1;break}if(roof&&!chars.some(c=>Math.abs(c.x-x*CS)<160&&Math.abs(c.fl-y*CS)<160)){put(i-CW,M.water);wake(i-CW)}return}}
