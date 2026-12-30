/* ================= how being hurt looks on the screen =================
   Low on blood: the colour drains out of the world. Hurt: red closes in from the sides. Only for whoever is being played.
   The numbers here set when each starts and how strong it gets. */
const PAIN={grey:[.6,.12],greyMost:.85,   /* blood left at which the grey starts, and at which it is strongest */
  red:.34,crippled:.5,redMost:.62,        /* strength for a hurt body, for a crippled part, and the most there can be */
  hit:.4,fade:.7,bleed:.14};              /* the flash of a fresh blow, how long it lasts, and the slow pulse while bleeding */
const painEdge=document.createElement('div');painEdge.setAttribute('aria-hidden','true');painEdge.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:0;opacity:0;background:radial-gradient(ellipse 72% 78% at 50% 50%,rgba(150,14,10,0) 58%,rgba(150,14,10,.55) 88%,rgba(120,6,6,.85) 100%)';cv.after(painEdge);
let painWas=0,painHit=0,painWho=null,painGrey=-1,painRed=-1;
const greyOf=c=>!c||c.ghost||c.dead?0:cl((PAIN.grey[0]-c.hp)/(PAIN.grey[0]-PAIN.grey[1]))*PAIN.greyMost;
function redOf(c){if(!c||c.ghost||c.dead)return 0;let worst=1,bad=0;for(const k in c.limb||{}){if(gone(c,k))continue;const v=c.limb[k];if(v<worst)worst=v;if(v<FLESH.crippled)bad=1}
  const low=Math.max(cl((FLESH.hurt+.15-worst)/.6),cl((.75-c.hp)/.6));return Math.min(PAIN.redMost,Math.max(low*PAIN.red,bad?PAIN.crippled*.8:0)+(c.bleed>.004?PAIN.bleed*(.5+.5*Math.sin(time*4)):0)+painHit*PAIN.hit)}
{const draw3=draw;draw=function(){draw3();const c=hero;if(c!==painWho){painWho=c;painWas=c?c.hp:0;painHit=0}if(c&&!c.dead){const lost_=painWas-c.hp;if(lost_>.012)painHit=Math.min(1,painHit+.35+lost_*2.5);painWas=c.hp}if(!paused)painHit=Math.max(0,painHit-1/60/PAIN.fade);
  /* only touch the page when it would show */
  const s=Math.round(greyOf(c)*25)/25,r=Math.round(redOf(c)*50)/50;if(s!==painGrey){painGrey=s;cv.style.filter=s>0?'grayscale('+s+')':''}if(r!==painRed){painRed=r;painEdge.style.opacity=r}}}
