/* ================= walls are walls =================
   Whatever moves the player (own steps, a push, wind, getting up again, a ladder), the body never ends up inside a wall:
   the last good place is remembered, and a step into rock is taken back. Somebody who is in rock all the same is let out
   gently to the nearest free place instead of being thrown about. */
const FIRM={side:6,       /* half the width of the body that has to be free */
  low:41,high:52,         /* the part of the body, over the feet, that can never be in rock. Lower is a step, higher makes you crouch */
  head:86,                /* standing, the sides of the body are kept clear up to here */
  ease:1.6,out:3,         /* pixels a tick: away from an edge, and out of rock */
  far:7};                 /* how many pixels squares away a way out is looked for */
const inRock=(x,fl,k,a=FIRM.low,b=FIRM.high)=>{for(let h=a;h<b;h+=CS)if(SOLID(at_(x,fl-h*k)))return true;return SOLID(at_(x,fl-b*k))};
let GOOD=null;
function keepOut(c){const k=Math.min(1,c.sz||1);if(!mats||c.dead||c.ghost||c.limp>0||c.boat||c.mount||c.buried||c.held_||c.onStair>time-.1){GOOD=null;return}
  const G=GOOD&&GOOD.c===c&&Math.hypot(c.x-GOOD.x,c.fl-GOOD.fl)<60?GOOD:null;
  if(inRock(c.x,c.fl,k)){if(G){if(!inRock(G.x,c.fl,k)){c.x=G.x;c.walk=0}else if(!inRock(c.x,G.fl,k)){c.fl=G.fl;c.hvy=0}else if(!inRock(G.x,G.fl,k)){c.x=G.x;c.fl=G.fl;c.hvy=0;c.walk=0}else letOut(c,k)}else letOut(c,k)}
  if(!inRock(c.x,c.fl,k)){const top=c.duck?FIRM.high:FIRM.head,s=FIRM.side*k,l=inRock(c.x-s,c.fl,k,FIRM.low,top),r=inRock(c.x+s,c.fl,k,FIRM.low,top);if(l!==r){const n=c.x+(l?1:-1)*FIRM.ease;if(!inRock(n+(l?s:-s),c.fl,k,FIRM.low,top))c.x=n}}
  if(!GOOD||GOOD.c!==c)GOOD={c};if(!inRock(c.x,c.fl,k)){GOOD.x=c.x;GOOD.fl=c.fl}else GOOD=null}
/* the nearest free place, sideways first, then up */
function letOut(c,k){let b=null,bd=1e9;for(let v=0;v<=FIRM.far;v++)for(let u=-FIRM.far;u<=FIRM.far;u++){const d=Math.abs(u)+v*1.2;if(d<bd&&!inRock(c.x+u*CS,c.fl-v*CS,k)&&!inRock(c.x+u*CS+Math.sign(u)*FIRM.side,c.fl-v*CS,k)){bd=d;b=[u*CS,-v*CS]}}
  c.hvy=0;if(!b)return;const l=Math.hypot(b[0],b[1])||1,m=Math.min(l,FIRM.out);c.x+=b[0]/l*m;c.fl+=b[1]/l*m}
{const h0=heroStep;heroStep=function(c){const r=h0(c);if(c===hero)keepOut(c);return r}}
