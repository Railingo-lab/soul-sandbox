const HALO={air:.45,home:.24,lamp:.2};/* how strong the glow around flames, lit homes and lamps is. How far light reaches is not touched by this */
/* ================= darkness and light =================
   Under the ground you only see what is lit: by the day that falls in, by fire, lava and lamps, or by a light you bring.
   Light spreads through air, loses strength with distance, and soaks into rock. Every number is in squares of 10 (a person is 11 tall).
   Flames eat gas: a torch or a candle sets fire to gas that burns. The safety lamp and the lamp helmet do not, and turn blue near it. */
const LIGHT={see:900,            /* how far the eye reaches underground, in pixels, when the place is lit */
  bright:9,                      /* this much strength is needed to see clearly */
  day:34,moon:11,                /* daylight and moonlight that fall into a hole */
  rock:4.5,water:1.7,air:1,      /* what each square takes away */
  eyes:{human:7,elf:10,dwarf:13,orc:9,android:13,alien:11}, /* what eyes make out close by with no light at all */
  night:105,                     /* how dark the open land gets at night, 0 to 255 */
  warn:7,                        /* a flame flickers when burning gas is this close */
  coal:600,                      /* seconds a lamp burns on one piece of coal */
  torch:300};                    /* seconds a torch lasts in the hand. On a wall it keeps burning */
/* strength of each light. open: a bare flame, coal: needs coal, hat: worn on the head */
const LAMPS={torch:{s:27,open:1,col:[255,176,84]},'safety lamp':{s:36,coal:1,col:[255,222,150]},'candle helmet':{s:20,open:1,hat:1,col:[255,190,100]},'lamp helmet':{s:28,coal:1,hat:1,col:[255,232,176]}};
const GLIM={lamp:26,fireplace:26,stove:15,crystal:7};   /* furniture and things that shine */
const HARDHAT=new Set(['helmet','candle helmet','lamp helmet']);
Object.assign(THINGS,{torch:{r:9,bounce:.1},'safety lamp':{r:11,bounce:.1},'candle helmet':{r:11,bounce:.2,slot:'head'},'lamp helmet':{r:11,bounce:.2,slot:'head'}});
Object.assign(RECIPE,{torch:{wood:2},'safety lamp':{iron:4,sand:4,coal:2},'candle helmet':{iron:3,food:1},'lamp helmet':{iron:5,copper:3,sand:4,coal:2}});YIELD.torch=3;
KEEP.push('torch','safety lamp','candle helmet','lamp helmet');TABS.Equipment.push('torch','safety lamp','candle helmet','lamp helmet');BYHAND.splice(1,0,'torch');SOME.push('torch');PLAIN.torch='torches';
SUIT['candle helmet']={cut:.45,stab:.55,pierce:.65,blunt:.6,bite:.45,blast:.6};SUIT['lamp helmet']={cut:.35,stab:.45,pierce:.5,blunt:.6,bite:.35,blast:.5};
TOMETIP.torch=': click to put it on a wall or the ground. A bare flame, so gas can catch fire';TOMETIP['safety lamp']=': click to set it down. Burns coal, does not light gas, and turns blue near it';
SEE.human.torch='That is better than the dark.';SEE.human['safety lamp']='A good light. And it warns me.';
/* ---- how strong is this light right now? Water puts it out, and so does air that nobody can breathe ---- */
const burnsGas=t=>GAS(t)&&t!==4&&t!==M.oxygen&&FUEL[t]>.5;
function flameAt(x,y,q){if(FLUID(at_(x,y))&&!HOT_(at_(x,y)))return 0;const i=airAt(x,y);if(i<0||i>=PW*PHT)return 0;return q.s*cl((O2[i]-.12)/.3)}
const lampOut=c=>c.net>0&&c!==hero?c.lampOut:c===hero&&c.lampOut;
function lightOf(c){if(!c.p||c.dead||c.ghost)return null;const h=LAMPS[c.gear&&c.gear.head],o=c.hold&&LAMPS[c.hold.type],hs=h&&!(h.coal&&lampOut(c))?flameAt(c.p.head.x,c.p.head.y,h):0,ox=c.hold?c.hold.x:0,oy=c.hold?c.hold.y-6:0,os=o&&!(o.coal&&lampOut(c))?flameAt(ox,oy,o):0;
  if(!hs&&!os){/* people of the villages carry a small safety lamp on the belt when they go down */if(c!==hero&&!c.net&&alive(c)&&c.species!=='android'&&!young(c)&&c.fl>surfaceY(c.x)+130)return{x:c.p.hip.x+c.face*7,y:c.p.hip.y+2,s:18,col:LAMPS['safety lamp'].col,belt:1};return null}
  return os>=hs?{x:ox,y:oy,s:os,col:o.col,q:o}:{x:c.p.head.x+c.face*8,y:c.p.head.y-10,s:hs,col:h.col,q:h}}
/* every light near the window */
let lampsNow=[];
function lampsNear(x0,y0,x1,y1){const l=[],put_=(x,y,s,col,q)=>{if(s>1&&x>x0&&x<x1&&y>y0&&y<y1)l.push({x,y,s,col,q})};
  for(const c of chars){if(c.x<x0||c.x>x1||c.fl<y0||c.fl>y1+100)continue;const q=lightOf(c);if(q)put_(q.x,q.y,q.s,q.col,q.q);if(c.burn>0&&!c.dead)put_(c.x,c.fl-50,18,[255,140,60])}
  for(const o of objs){if(o.holder||o.x<x0||o.x>x1)continue;const q=LAMPS[o.type];if(q){if(!q.hat)put_(o.x,o.y-6,flameAt(o.x,o.y-6,q),q.col,q)}else if(GLIM[o.type]&&!o.off)put_(o.x,o.y-(o.type==='lamp'?30:0),GLIM[o.type],o.type==='crystal'?[140,170,255]:o.type==='electric lamp'?[232,240,255]:/ light$/.test(o.type)?TUBE[o.type.slice(0,-6)][1]:[255,200,120]);else if(o.lit>0||o.fuse>0)put_(o.x,o.y,12,[255,150,70])}
  for(const f of foes)if(f.on!==false&&(f.K.hot||f.burn>0))put_(f.x,f.y-f.K.h*.5,f.K.hot?14:12,[255,120,50]);
  for(const q of shots)put_(q.x,q.y,q.kind==='fire'?22:12,q.kind==='fire'?[255,170,80]:[160,220,255]);for(const q of blackShots)put_(q.x,q.y,12,[150,90,220]);return l}

/* ---- the light field ---- */
const LMAR=24;let litG=new Float32Array(1),litP=new Float32Array(1),litW=0,litH=0,litX=0,litY=0,eyeG=new Uint8Array(1),lightT=0;
const COSTL=new Float32Array(256);for(let t=0;t<256;t++)COSTL[t]=!t?LIGHT.air:t===DOOR_?9:SOLT[t]&&!CLEAR[t]&&t!==M.leaves&&t!==M.platform?LIGHT.rock:PH[t]===2?LIGHT.water:LIGHT.air;
const SHINE=new Float32Array(256);for(let t=1;t<256;t++)if(PH[t]&&DEF[t])SHINE[t]=t===4?15:HOT_(t)?17:GLOWS[t]?9:0;
function lightField(c){const hh=viewH()/2/cam.z,hw=innerWidth/2/cam.z,w=Math.ceil(hw*2/CS)+5+LMAR*2,h=Math.ceil(hh*2/CS)+5+LMAR*2;const pX=litX,pY=litY,pW=litW,pH=litH;[litP,litG]=[litG,litP];litX=Math.floor((cam.x-hw)/CS)-2-LMAR;litY=Math.floor((cam.y-hh)/CS)-2-LMAR;if(litG.length!==w*h)litG=new Float32Array(w*h);const F=litG;litW=w;litH=h;F.fill(0);
  const nt=night(),sky=LIGHT.day*(1-nt)+LIGHT.moon*nt;
  for(let a=0;a<w;a++){const gx=a+litX;if(gx<0||gx>=CW)continue;const top=surf[gx]/CS;for(let b=0;b<h;b++){const gy=b+litY;if(gy<0||gy>=CH)continue;const t=T[gy*CW+gx];F[b*w+a]=gy<top?sky:SHINE[t]}}
  lampsNow=lampsNear(litX*CS,litY*CS,(litX+w)*CS,(litY+h)*CS);/* measured from the flame itself, not from its square, so that light glides along instead of jumping a square at a time */
  const seed=(x,y,s)=>{const X=x/CS-litX,Y=y/CS-litY,A=Math.floor(X),B=Math.floor(Y);for(let b=B-1;b<=B+1;b++)for(let a=A-1;a<=A+1;a++){if(a<0||b<0||a>=w||b>=h)continue;const own=a===A&&b===B;if(!own&&SOLID(T[(b+litY)*CW+a+litX]))continue;const v=s-Math.hypot(a+.5-X,b+.5-Y);if(v>F[b*w+a])F[b*w+a]=v}};for(const q of lampsNow)seed(q.x,q.y,q.s);
  const cost=(a,b)=>{const gx=a+litX,gy=b+litY;return gx<0||gy<0||gx>=CW||gy>=CH?50:COSTL[T[gy*CW+gx]]};
  /* twice there and back is enough for light to go round corners */
  for(let n=0;n<2;n++){for(let b=1;b<h;b++)for(let a=1;a<w-1;a++){const i=b*w+a,m=Math.max(F[i-1]-1,F[i-w]-1,F[i-w-1]-1.41,F[i-w+1]-1.41);if(m>F[i]){const v=m+1-cost(a,b);if(v>F[i])F[i]=v}}
    for(let b=h-2;b>=0;b--)for(let a=w-2;a>0;a--){const i=b*w+a,m=Math.max(F[i+1]-1,F[i+w]-1,F[i+w+1]-1.41,F[i+w-1]-1.41);if(m>F[i]){const v=m+1-cost(a,b);if(v>F[i])F[i]=v}}}
  /* eyes that are used to the dark */
  const s=LIGHT.eyes[c.species]||7,ex=c.p.head.x/CS-litX,ey=c.p.neck.y/CS-litY;for(let b=Math.max(0,Math.floor(ey-s));b<Math.min(h,ey+s);b++)for(let a=Math.max(0,Math.floor(ex-s));a<Math.min(w,ex+s);a++){const v=(s-Math.hypot(a-ex,b-ey))*1.3;if(v>F[b*w+a])F[b*w+a]=v}
  /* eyes take a moment: blend with what was there just before */
  if(pW>0&&Math.abs(pX-litX)<w&&Math.abs(pY-litY)<h&&litP.length===pW*pH)for(let b=0;b<h;b++){const q=b+litY-pY;if(q<0||q>=pH)continue;for(let a=0;a<w;a++){const k=a+litX-pX;if(k<0||k>=pW)continue;const i=b*w+a,o=litP[q*pW+k],d=F[i]-o;if(d<9&&d>-9)F[i]=o+d*.35}}}
const litAt=(gx,gy)=>{const a=gx-litX,b=gy-litY;return a<0||b<0||a>=litW||b>=litH?0:litG[b*litW+a]};
/* what the eye does not get: 0 is clear, 255 is black */
function dimAt(gx,gy,into){const v=litAt(gx,gy)/LIGHT.bright;const a=gx-sx0,b=gy-sy0;if(!(into>2.7)&&a>=0&&b>=0&&a<sw&&b<sh_)eyeG[b*sw+a]=1;return v>=1?0:Math.round((1-v)*(1-v*.35)*255)}
/* what is right at your eyes is always in view, as far as there is light */
function eyesHere(X,Y,up){const c=hero;if(!c||c.ghost)return;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const gx=(X|0)+a,gy=(Y|0)+b,x=gx-sx0,y=gy-sy0;if(x<0||y<0||x>=sw||y>=sh_||SOLID(T[gy*CW+gx]))continue;const v=up&&gy*CS<surf[gx]?0:dimAt(gx,gy);if(v<sight[y*sw+x])sight[y*sw+x]=v}}
/* hands find what is in front of them, also in the dark */
function feels(x,y){if(inSight(x,y))return true;const a=Math.floor(x/CS)-sx0,b=Math.floor(y/CS)-sy0;return a>=0&&b>=0&&a<sw&&b<sh_&&!!eyeG[b*sw+a]}
const nightDim=(gx,gy)=>{const nt=night();if(nt<=0)return 0;const v=cl((litAt(gx,gy)-LIGHT.moon+3)/15);return Math.round(LIGHT.night*nt*(1-v))};
{const look9=look,fog9=drawFog;
  look=function(){const c=hero;if(!c||c.ghost||!c.p)return look9();if((lightT++&1)===0||!litW)lightField(c);const n=(Math.ceil(innerWidth/cam.z/CS)+5)*(Math.ceil(viewH()/cam.z/CS)+5);if(eyeG.length!==n)eyeG=new Uint8Array(n);else eyeG.fill(0);look9()};
  drawFog=function(){const c=hero;if(!c||c.ghost)return fog9();
    /* warm light around every flame that can be seen */
    const nt=night();g.save();g.globalCompositeOperation='lighter';for(const q of lampsNow){let by=0;for(const o of lampsNow)if(Math.abs(o.x-q.x)<220&&Math.abs(o.y-q.y)<160)by++;const deep=HALO.air/Math.sqrt(by)*(q.y>surfaceY(q.x)+40?1:nt);if(deep<.03||!inSight(q.x,q.y))continue;const f=q.q&&!q.q.open?1:.94+.06*Math.sin(time*11+q.x),r=q.s*7.5*f,blue=q.q&&!q.q.open&&gasNear(q.x,q.y),k=blue?[90,140,255]:q.col,G=g.createRadialGradient(q.x,q.y,2,q.x,q.y,r);G.addColorStop(0,'rgba('+k+','+.3*deep+')');G.addColorStop(.35,'rgba('+k+','+.11*deep+')');G.addColorStop(1,'rgba('+k+',0)');g.fillStyle=G;g.fillRect(q.x-r,q.y-r,r*2,r*2)}g.restore();
    fog9();
    /* eyes in the dark: something is there, but you cannot see what */
    if(c.fl>surfaceY(c.x)+60)for(const f of foes){if(f.dead||f.K.blind||f.K.dig||f.K.ghost||Math.abs(f.x-c.x)>620||Math.abs(f.y-c.fl)>420)continue;const x=f.p.head.x,y=f.p.head.y,a=Math.floor(x/CS)-sx0,b=Math.floor(y/CS)-sy0;if(a<0||b<0||a>=sw||b>=sh_||!eyeG[b*sw+a]||sight[b*sw+a]<150||Math.sin(time*.7+f.id*3)>.93)continue;g.globalAlpha=.8;g.fillStyle=f.K.th>=2?'#ff6a4a':'#ffd98a';for(const u of[-3,3]){g.beginPath();g.arc(x+u+f.face*2,y,1.7,0,7);g.fill()}g.globalAlpha=1}}}
/* gas that burns, close to this flame and not behind rock */
function gasNear(x,y,r=LIGHT.warn){for(let k=0;k<12;k++){const a=k/12*6.283,ux=Math.cos(a),uy=Math.sin(a);for(let d=0;d<=r;d++){const t=at_(x+ux*d*CS,y+uy*d*CS);if(burnsGas(t))return true;if(SOLID(t))break}}return false}

/* ---- flames and gas ---- */
function touchOff(x,y){const X=Math.floor(x/CS),Y=Math.floor(y/CS);for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const i=(Y+b)*CW+X+a;if(i>=0&&i<N_&&burnsGas(T[i])){mats=1;put(i,4,14);return true}}return false}
/* below the ground there is always rock behind you to put a torch on */
const stands=o=>{if(o.y>surfaceY(o.x)+25)return true;const X=Math.floor(o.x/CS),Y=Math.floor(o.y/CS);for(let b=-1;b<=2;b++)for(let a=-2;a<=2;a++){const t=T[(Y+b)*CW+X+a];if(SOLID(t)||t===M.wallpaper||t===M.platform)return true}return false};
function flameStep(dt){const every=gridT%6===0,h=hero&&!hero.ghost&&!hero.dead&&hero.gear?hero:null;
  /* lights that lie or hang somewhere belong to the world */
  if(every&&!NET.client)for(const o of objs){if(o.type!=='torch'||o.holder)continue;if(gridT%60===0&&o.stuck&&!stands(o))o.stuck=0;if(flameAt(o.x,o.y-6,LAMPS.torch)>1)touchOff(o.x,o.y-6)}
  if(!h)return;if(gridT%60===0)torchKit(h);const o=h.hold,hold=o&&LAMPS[o.type],hat=LAMPS[h.gear.head],q=lightOf(h),free=!survival();
  /* what you carry burns up */
  if(!free&&hold&&o.type==='torch'&&q){o.left=(o.left??LIGHT.torch)-dt;if(o.left<=0){const s=cur(h);if(s&&s.o===o){spend(h);o.left=LIGHT.torch;handOn(h);hudSig='';say(h,s.n>0&&h.inv[h.at]?'That one is burnt out. Next.':'My torch is burnt out.',2.4)}}}
  if(hold&&hold.coal||hat&&hat.coal){if(free)h.lampOut=0;else if(!h.lampOut){h.lampT=(h.lampT??LIGHT.coal)-dt;if(h.lampT<=0)fillLamp(h)}else if(every&&((h.bag.coal||0)>=1||invHas(h,'oil can')>0))fillLamp(h)}
  if(!every||!q||!q.q)return;
  if(q.q.open){if(touchOff(q.x,q.y)){h.sayT=0;say(h,'Gas!',1.5)}else if(gasNear(q.x,q.y)){fx.push({x:q.x,y:q.y-6,vx:rnd(-.4,.4),vy:-1.8,t:.6,col:'#ffd27a',float:1});if(!(h.gasSaid>time)){h.gasSaid=time+9;say(h,'The flame is jumping. There is gas here!',3)}}}
  else if(gasNear(q.x,q.y)&&!(h.gasSaid>time)){h.gasSaid=time+14;say(h,'My lamp burns blue. There is gas here.',3)}
  if(q.s<q.q.s*.5&&!(h.dimSaid>time)){h.dimSaid=time+12;say(h,'My light is going down. The air is bad here.',3)}}
function fillLamp(c){if((c.bag.coal||0)>=1){c.bag.coal-=1;c.lampT=LIGHT.coal;if(c.lampOut)say(c,'Light again.',1.6);c.lampOut=0;hudSig=''}else{c.lampT=0;if(!c.lampOut)say(c,'My lamp is out. It needs coal.',3);c.lampOut=1}}
{const step9=step;step=function(){const r=step9.apply(this,arguments);flameStep(1/60);return r}}

/* ---- putting a light somewhere, and taking it back ---- */
function setLight(c,s){const o=s.o,a=reachTo(c,105),n=c.p.neck;let x=n.x,y=n.y+12;const most=Math.min(a.l,105);for(let d=10;d<=most;d+=5){const X=n.x+a.ux*d,Y=n.y+12+a.uy*d;if(SOLID(at_(X,Y)))break;x=X;y=Y}
  for(let k=0;k<4;k++)if(SOLID(at_(x,y+12+k*CS))){while(!SOLID(at_(x,y+12))&&k<9)y+=2;break}
  const q=spend(c);if(!q)return;q.x=x;q.y=y;q.vx=q.vy=0;q.a=0;q.left=undefined;delete q.left;q.stuck=o.type==='torch'&&stands(q)?1:0;q.thrower=c;if(!objs.includes(q))objs.push(q);handOn(c);c.face=Math.sign(a.ux)||c.face;c.reach={x:a.x,y:a.y};c.hcd=.3;hudSig=''}
const lightAt=c=>{let b=null,bd=26;for(const o of objs)if(!o.holder&&LAMPS[o.type]&&Math.hypot(o.x-c.p.neck.x,o.y-c.p.neck.y-20)<115){const d=Math.hypot(o.x-aimX,o.y-aimY);if(d<bd){bd=d;b=o}}return b};
{const use9=useItem,near9=useNear;
  useItem=function(c,s){const t=s.o.type;if(t==='torch'||t==='safety lamp'){setLight(c,s);held=held?2:0;return}return use9(c,s)};
  useNear=function(){const c=hero;if(c&&!c.ghost&&!c.dead&&!(c.limp>0)&&c.inv&&!boxT&&!opened){let o=lightAt(c);if(!o){o=near(c,objs.filter(o=>o.stuck&&!o.holder&&LAMPS[o.type]&&Math.hypot(o.x-c.x,o.y-c.fl+50)<62));if(o&&objs.some(q=>q!==o&&!q.holder&&!q.fixed&&!q.beast&&Math.hypot(q.x-c.x,q.y-(c.fl-20))<66))o=null}if(o){o.stuck=0;o.still=0;if(!stash(c,o))say(c,'My slots are full.');else{tipT=2;hudSig=''}return}}return near9()}}
/* a new life starts with a few torches, and so does one from a world saved before there was darkness */
{const kit9=openKit;openKit=function(c){kit9(c);torchKit(c)}}
function torchKit(c){if(!c||c.ghost||!c.inv||c.torchGift||!survival())return;c.torchGift=1;const i=c.inv.findIndex(s=>!s);if(i>=0)c.inv[i]={o:newItem('torch'),n:5};hudSig=''}

/* ---- how they look ---- */
function flameArt(x,y,k=1){const f=Math.sin(time*13+x)*.8;for(const [c,r] of[['#e8602a',5.4],['#ffb13d',3.8],['#fff0b0',2]]){g.fillStyle=c;g.beginPath();g.moveTo(x-r*.8*k,y);g.quadraticCurveTo(x-r*k,y-r*1.2*k,x+f*.4,y-r*2.2*k);g.quadraticCurveTo(x+r*k,y-r*1.1*k,x+r*.8*k,y);g.arc(x,y,r*.8*k,0,3.15);g.fill()}}
function lampArt(on,blue){g.fillStyle='#3b4347';g.fillRect(-6,7,12,4);g.fillRect(-5,-9,10,3);g.fillStyle=on?blue?'#7fa8ff':'#ffe6a0':'#6c7a80';g.fillRect(-4.5,-6,9,13);if(on){g.fillStyle=blue?'#dfe9ff':'#fff8dc';g.beginPath();g.ellipse(0,2,2,4,0,0,7);g.fill()}g.fillStyle='#59646a';for(const x of[-5.4,-.7,4])g.fillRect(x,-6,1.4,13);g.strokeStyle='#59646a';g.lineWidth=1.6;g.beginPath();g.arc(0,-9,5,Math.PI,0);g.stroke()}
{const thing9=drawThing,hat9=drawHat;
  drawThing=function(o){if(o.type!=='torch'&&o.type!=='safety lamp')return thing9(o);const icon_=!o.holder&&!objs.includes(o),c=o.holder,s=icon_?99:flameAt(o.x,o.y-6,LAMPS[o.type]),out=c&&LAMPS[o.type].coal&&lampOut(c);g.save();g.translate(o.x,o.y);if(o.pop>0){const k=-o.pop/.4,z=Math.max(.01,1+2.7*k*k*k+1.7*k*k);g.scale(z,z)}
    if(o.type==='torch'){if(o.stuck)g.rotate(.18);else if(!c&&!icon_&&o.ground)g.rotate(1.2);g.fillStyle='#5a3a1e';g.fillRect(-2.2,-6,4.4,18);g.fillStyle='#8a5c33';g.fillRect(-1.2,-6,1.6,18);g.fillStyle='#3b2a1c';g.fillRect(-3.2,-8,6.4,5);if(s>1)flameArt(0,-8,cl(s/27,.4,1))}
    else{if(c)g.translate(0,4);lampArt(s>1&&!out,!icon_&&gasNear(o.x,o.y))}g.restore()};
  drawHat=function(t){if(t!=='candle helmet'&&t!=='lamp helmet')return hat9(t);g.fillStyle=t==='lamp helmet'?'#c79a3c':'#7d8c95';g.beginPath();g.arc(0,0,15,Math.PI,0);g.fill();g.fillStyle=t==='lamp helmet'?'#a37a28':'#66747c';g.fillRect(-16,-2,34,4);
    if(t==='lamp helmet'){g.fillStyle='#3b4347';g.fillRect(8,-11,7,8);g.fillStyle='#ffe9ae';g.fillRect(13,-10,4,6)}else{g.fillStyle='#f1e8cf';g.fillRect(9,-15,4,9);flameArt(11,-15,.6)}}}
/* the small lamp on the belt of a villager who went down */
{const eyes9=drawEyes;drawEyes=function(){for(const q of chars){if(q.fl<surfaceY(q.x)+130||q.dead||Math.abs(q.x-cam.x)>1400/cam.z)continue;const l=lightOf(q);if(!l||!l.belt)continue;if(hero&&!inSight(l.x,l.y))continue;g.save();g.translate(l.x,l.y+3);g.scale(.62,.62);lampArt(true,false);g.restore()}eyes9()}}
/* a bar for what is left of the light */
{const hud9=drawHud,tick9=hudTick;drawHud=function(){hud9.apply(this,arguments);hb.light=null;const c=hero;if(!c||c.ghost)return;const tr=hb.air&&hb.air.closest('.row');if(!tr)return;const r=el('div');r.className='row';el('span','Light',r);const t=el('div',null,r);t.className='track';hb.light=el('i',null,t);hb.light.style.background='#ffd98a';hb.lightRow=r;tr.after(r);lightBar()};
  const lightBar=()=>{const c=hero;if(!hb.light||!c||!c.gear)return;const o=c.hold,q=o&&LAMPS[o.type],h=LAMPS[c.gear.head],coal=q&&q.coal||h&&h.coal,k=o&&o.type==='torch'?(o.left??LIGHT.torch)/LIGHT.torch:coal?c.lampOut?0:(c.lampT??LIGHT.coal)/LIGHT.coal:null;hb.lightRow.style.display=k===null||!survival()?'none':'';if(k!==null)hb.light.style.width=Math.round(cl(k)*100)+'%'};
  hudTick=function(){tick9.apply(this,arguments);if(hero&&!hero.ghost)lightBar()}}
