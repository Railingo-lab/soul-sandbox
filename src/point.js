/* ================= pointing =================
   A bow, crossbow, gun, blunderbuss, staff or throwing weapon follows the pointer all the time it is in hand,
   and what it shoots leaves from its visible tip. TIP: how far along the thing its tip is, and which way "along" is. */
const TIP={gun:[17,-4],bow:[10,0],crossbow:[18,0],blunderbuss:[23,-1],staff:[0,-46]},RANGED=['shoot','magic','throw','boom'];let MUZ=null;
const pointing=c=>!!c&&c===hero&&!c.dead&&!c.ghost&&c.ax!=null&&!c.arc&&!(c.limp>0)&&!(c.arr>0)&&!opened&&!shopT&&!c.slack&&!!c.hold&&RANGED.includes((WEP[weaponOf(c)]||{}).how);
/* the tip in the world, for the way the thing is really held */
function tipOf(o){const t=TIP[o.type];if(!t)return null;const z=o.z||1,x=t[0]*(o.type==='staff'?1:o.dir||1)*z,y=t[1]*z,s=Math.sin(o.a||0),k=Math.cos(o.a||0);return{x:o.x+x*k-y*s,y:o.y+x*s+y*k}}
/* nothing solid and nobody between the shoulder and the tip: up close a shot starts at the chest instead */
function tipFree(c,m,solidOnly){const x=c.p.neck.x,y=c.p.neck.y+12,l=Math.hypot(m.x-x,m.y-y),n=Math.ceil(l/5);for(let i=1;i<=n;i++)if(SOLID(at_(x+(m.x-x)*i/n,y+(m.y-y)*i/n)))return false;if(solidOnly)return true;
  const by=(X,Y,r)=>{const u=cl(((X-x)*(m.x-x)+(Y-y)*(m.y-y))/(l*l||1));return Math.hypot(X-x-(m.x-x)*u,Y-y-(m.y-y)*u)<r};
  return!everyone().some(o=>o!==c&&!o.dead&&[o.p.head,o.p.neck,o.p.hip].some(p=>by(p.x,p.y,o.foe?Math.max(20,o.K.r):20)))&&!beasts().some(o=>by(o.x,o.y,o.r+8))}
{const hands1=hands,held1=aimHeld,act1=heroAct,step1=heroStep;
  hands=function(c,dt){if(c===hero&&c.hold&&!(c.reach&&!(c.hcd>.02))&&pointing(c))pointArm(c);hands1(c,dt);if(c===hero&&pointing(c)&&c.hcd>.02)pointArm(c)};
  const pointArm=c=>{const dx=aimX-c.p.neck.x;if(Math.abs(dx)>7)c.face=Math.sign(dx);const far=['throw','boom'].includes(WEP[weaponOf(c)].how)&&!(c.hcd>.02)?26:40,a=reachTo(c,1e6);c.reach={x:c.p.neck.x+a.ux*far,y:c.p.neck.y+12+a.uy*far}};
  aimHeld=function(o,c){held1(o,c);if(!pointing(c)||!TIP[o.type])return;const n=c.p.neck,A=Math.atan2(aimY-n.y-12,aimX-n.x);o.a=o.type==='staff'?A+Math.PI/2:c.face>0?A:A-Math.PI};
  heroAct=function(c){const o=c.hold,W_=WEP[weaponOf(c)],shoots=o&&W_&&['shoot','magic'].includes(W_.how)&&TIP[o.type]&&c.ax!=null;if(!shoots)return act1(c);c.slack=false;
    pointArm(c);aimHeld(o,c);let m=tipOf(o);const free=m&&tipFree(c,m),d0=new Set(darts),s0=new Set(shots);const r0=reachTo(c,16);MUZ=free?m:{x:r0.x,y:r0.y};act1(c);MUZ=null;if(pointing(c)){pointArm(c);aimHeld(o,c)}if(!free)return;
    for(const [L,was] of[[darts,d0],[shots,s0]])for(const q of L)if(!was.has(q)&&q.by===c){const v=Math.hypot(q.vx,q.vy),old=Math.atan2(aimY-c.p.neck.y-12,aimX-c.p.neck.x),X=aimX-m.x,Y=aimY-m.y;/* aim from the tip itself, unless the pointer is right beside it */let turn=0;if(Math.hypot(X,Y)>60){turn=Math.atan2(Y,X)-old}const A=Math.atan2(q.vy,q.vx)+turn;q.x=m.x;q.y=m.y;q.vx=Math.cos(A)*v;q.vy=Math.sin(A)*v}};
  /* walking one way and aiming the other: the legs walk backwards. On touch the weapon rests once you walk on */
  heroStep=function(c){const x0=c.x;if(touchy&&c.walk>0&&time>(c.aimT||0)+1.2)c.slack=true;step1(c);const d=c.x-x0;if(c.walk>0&&pointing(c)&&Math.abs(d)>.05&&Math.sign(d)!==c.face)c.ph-=c.walk*.17};
  for(const n of['pointerdown','pointermove'])cv.addEventListener(n,()=>{if(hero){hero.aimT=time;hero.slack=false}},true)}
