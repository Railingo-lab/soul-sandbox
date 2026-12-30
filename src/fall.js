/* ================= falling =================
   1 A limp body meets rock properly: a point that would enter solid ground stops at its face. Before this, each point
     inside rock was pushed upward again and again and kept the speed, so a fall in a narrow tunnel shot people into the sky.
   2 A long fall hurts the soul you play. Heights are in game units: a grown-up is about 100 tall, a jump about 105. */
const FALL={safe:320,per:1100,limb:.85,hp:.3,floor:.12,down:520,fastest:20,wind:9};
/* move a point along its path and stop at the first solid block */
function slidePoint(q){const vx=q.x-q.px,vy=q.y-q.py,l=Math.hypot(vx,vy);if(l>FALL.fastest){const k=FALL.fastest/l;q.x=q.px+vx*k;q.y=q.py+vy*k}if(l>8&&!SOLID(at_(q.px,q.py))){const X=q.px,Y=q.py,dx=q.x-X,dy=q.y-Y,n=Math.ceil(Math.hypot(dx,dy)/5);for(let i=1;i<=n;i++)if(SOLID(at_(X+dx*i/n,Y+dy*i/n))){const u=(i-1)/n;q.x=X+dx*u;q.y=Y+dy*u;q.py=q.y;q.px=q.x-(q.x-X)*.3;return}}}
/* a point inside rock goes back the way it came, or to the nearest gap, and never gains speed from it */
function restPoint(q){if(!(q.y>0)||!SOLID(at_(q.x,q.y)))return;if(!SOLID(at_(q.x,q.py))){q.y=q.py;q.px+=(q.x-q.px)*.25;return}if(!SOLID(at_(q.px,q.y))){q.x=q.px;return}if(!SOLID(at_(q.px,q.py))){q.x=q.px;q.y=q.py;return}
  for(let r=1;r<=5;r++)for(const [a,b] of[[0,-1],[-1,0],[1,0],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]){const x=q.x+a*r*CS,y=q.y+b*r*CS;if(y>0&&!SOLID(at_(x,y))){q.x=x;q.y=y;q.px=x;q.py=y;return}}
  q.px=q.x;q.py=q.y}
{const step1=step;let who=null,top=0,last=0;
  const supported=c=>c.limp>0?[8,20,34].some(d=>SOLID(at_(c.p.hip.x,c.p.hip.y+d))):!c.hvy;
  step=function(){step1();const c=hero&&!hero.ghost&&!hero.dead&&hero.p?hero:null;if(!c){who=null;return}const y=c.limp>0?c.p.hip.y+58:c.fl;
    if(who!==c||Math.abs(y-last)>70||BODY[at_(c.x,y-25)]==='water'||c.wet>8||has(c,'flight')){who=c;top=last=y;return}last=y;
    if(!supported(c)){top=Math.min(top,y);return}const h=y-top;top=y;if(h>FALL.safe)landHard(c,h)};
  const landHard=(c,h)=>{const d=(h-FALL.safe)/FALL.per,limp=c.limp>0;c.hp=Math.max(Math.min(c.hp,FALL.floor),c.hp-d*FALL.hp);for(const k of['legA','legB','footA','footB'].concat(limp?['armA','armB']:[]))if(!gone(c,k))harm(c,k,Math.min(.9,d*FALL.limb*rnd(.5,1.1)*(k[0]==='l'?1:.8)),'blunt',null,0);c.bledBy=null;
    splash(c.x,c.fl-3,'#b9a789',10);say(c,d>.4?'My legs! I felt that one.':'Ow. My legs.');remember(c,'Fell a long way');if(h>FALL.down&&!limp)knock(c,0,-1,.8);FALL.last=[Math.round(h),+d.toFixed(2)]}}
