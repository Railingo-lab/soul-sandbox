/* ================= bad air clears out of open shafts =================
   Gas that can reach the sky through a mine, or through a hole you dug, thins out over a minute or so.
   A pocket that is still sealed in rock, or a shaft that is blocked, keeps its gas.
   Miners climb out when they open a pocket and go back down once the air is safe. */
const VENT={every:180,      /* steps between looks at each shaft */
  clear:.1,                 /* share of the gas that leaves at each look; a windmill mine clears twice as fast */
  safe:5,                   /* blocks of gas that miners put up with */
  patience:240,             /* seconds before they go back down even if some gas is left */
  wide:62};                 /* blocks to each side of the shaft that count as part of it */
const passes=t=>!SOLT[t]||t===M.platform,badGas=t=>PH[t]===3&&t!==4&&t!==M.fog&&t!==M.spirit&&t!==M.oxygen;
/* the gas is only seen when nothing solid is in the way */
function seesGas(c,x,y){const x0=c.x,u=Math.sign(x-x0);for(let d=0;d<Math.abs(x-x0);d+=CS/2)if(SOLID(at_(x0+u*d,y)))return false;return true}
/* everything joined to a starting block: how many blocks of gas are in it, and whether it is open to the sky */
function airOut(cx,y0,y1,sx,sy,share){const x0=Math.max(1,cx-VENT.wide),x1=Math.min(CW-2,cx+VENT.wide),w=x1-x0+1;y0=Math.max(1,y0);y1=Math.min(CH-6,y1);const h=y1-y0+1;if(h<2||sy<y0||sy>y1||sx<x0||sx>x1)return null;
  const seen=new Uint8Array(w*h),q=[(sy-y0)*w+sx-x0],gas=[],air=new Set();let sky=false;seen[q[0]]=1;
  while(q.length){const k=q.pop(),a=k%w,b=(k-a)/w,i=(b+y0)*CW+a+x0;if(!passes(T[i]))continue;if((b+y0)*CS<surf[a+x0]){sky=true;continue}if(badGas(T[i]))gas.push(i);air.add(airOf(i));
    if(a>0&&!seen[k-1]){seen[k-1]=1;q.push(k-1)}if(a<w-1&&!seen[k+1]){seen[k+1]=1;q.push(k+1)}if(b>0&&!seen[k-w]){seen[k-w]=1;q.push(k-w)}if(b<h-1&&!seen[k+w]){seen[k+w]=1;q.push(k+w)}}
  if(sky){let left=gas.length;const most=Math.max(share,3/(left||1));for(const i of gas)if(R()<most){put(i,0);left--}for(const c of air){O2[c]+=(1-O2[c])*.2;if(AP[c]>.5)AP[c]*=.9}return{sky,gas:left}}return{sky,gas:gas.length}}
function ventMine(m){if(!(m.depth>m.y0+20))return;const X=Math.floor(m.x/CS);let r=null;for(const d of[0,-1,1]){r=airOut(X,m.y0/CS-3,m.depth/CS+45,X+d,Math.floor((m.y0+CS*3)/CS),VENT.clear*(m.deepAir?2:1));if(r&&(r.sky||r.gas))break}if(!r)return;
  if(r.gas>VENT.safe){if(!m.gasT)m.gasT=time;if(time-m.gasT<VENT.patience&&(m.bad>time||m.gasSeen)){m.gasSeen=1;m.bad=Math.max(m.bad||0,time+5)}}else{if(m.gasSeen&&r.sky){m.bad=Math.min(m.bad||0,time+1);const c=chars.find(c=>!c.dead&&alive(c)&&c!==hero&&c.sayT<=0&&Math.abs(c.x-m.x)<300&&Math.abs(c.fl-m.y0)<60);if(c)say(c,'The air is clear. Back down we go.',2.6)}m.gasT=0;m.gasSeen=0}}
/* someone who meets gas deep down climbs out instead of running at the wall */
function fleeGas(c,t){if(PH[t]!==3||t===4||c===hero||c.fl<=surfaceY(c.x)+60)return false;const m=c.shaft||mineOf(c);if(!m)return false;leave(c,m);m.gasSeen=1;if(!m.gasT)m.gasT=time;return true}
{const step2=step;step=function(){step2();if(!mines||!mats||NET.client)return;const n=gridT%VENT.every;for(let i=0;i<mines.length;i++)if(i%VENT.every===n)ventMine(mines[i]);
    /* a hole you dug yourself */if(hero&&!hero.ghost&&!hero.dead&&n===90&&hero.fl>surfaceY(hero.x)+60){const X=Math.floor(hero.x/CS),Y=Math.floor((hero.fl-50)/CS);if(Y<surf[X]/CS+320)airOut(X,surf[X]/CS-12,Y+35,X,Y,VENT.clear)}}}

/* how moving air pushes people. calm: slower winds than this do nothing, gale: a steady wind this strong knocks you over, blast: so does one hard gust,
   push: how fast the rest carries you, slow: how quickly a person takes up a wind (small is slower, so a restless one evens out), things: when loose things start to move */
const AIRPUSH={calm:.5,gale:1.6,blast:2.6,push:1.3,slow:.045,things:.5},GUSTS=new WeakMap();
function gustOf(c,x,y){let q=GUSTS.get(c);if(!q)GUSTS.set(c,q={x:0,y:0});q.x+=(x-q.x)*AIRPUSH.slow;q.y+=(y-q.y)*AIRPUSH.slow;return q}

/* ---- a bloater's gas ----
   It spreads along the ground first, then lifts, thins out and is gone. L is how much life a square of it has left */
const REEK={low:175,spread:.36,rise:.36,climb:.17};
ACT[M['bloater gas']]=(i,x,y)=>{const l=L[i],w=reekWind();if(l>REEK.low){if(R()<REEK.spread)L[i]--;const s=R()<.5+w*.2?1:-1;let c=i;for(let n=0;n<3;n++){const e=c+s;if((e%CW)===0||e%CW===CW-1||T[e])break;c=e;if(R()<.3&&c+CW<N_&&!T[c+CW])c+=CW}if(c!==i)swp(i,c);else if(i-CW>=0&&!T[i-CW]&&R()<.05)swp(i,i-CW);return true}
  if(R()<REEK.rise){if(l<=1){put(i,0);return true}L[i]--}
  if(R()<REEK.climb){const s=R()<.5+w*.35?1:-1,up=i-CW>=0&&!T[i-CW],a=x+s>0&&x+s<CW-1&&!T[i+s];if(up&&(R()<.6||!a))swp(i,i-CW);else if(a)swp(i,i+s)}return true};
let reekT=-1,reekW=0;function reekWind(){if(reekT!==gridT){reekT=gridT;reekW=windAt(cam.x)}return reekW}
FEAR['bloater gas']=FEAR['poison gas']||FEAR.acid;
/* harmful gas left lying about on the surface of a survival world, also in older worlds, thins out by itself. Pockets deep in the rock stay */
const THIN={per:.13};let fumeX=0;
{const step3=step;step=function(){step3.apply(this,arguments);if(!mats||NET.client||typeof MODE!=='string'||MODE!=='survival')return;for(let n=0;n<140;n++){fumeX=(fumeX+1)%CW;const s=Math.floor(surf[fumeX]/CS),e=Math.min(CH-2,s+16);for(let b=Math.max(1,s-60);b<e;b++){const i=b*CW+fumeX,t=T[i];if(t&&badGas(t)&&!LIFE[t]&&R()<THIN.per)put(i,0)}}}}
