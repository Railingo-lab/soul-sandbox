/* Spiders: they walk on floors, walls and ceilings, let themselves down on a thread, and spin webs.
   Webs are not pixels but strands tied to the rock. They slow whoever walks in, tear, are cut by any blade, burn, and fade by themselves. */
const SPIN={max:36,near:170,life:270,fade:25,reach:150,every:[18,45],make:3,tear:2.6,cut:{fists:.34},sense:750,spit:7,deep:300,rush:1.15};
let WEBS=[];KEEPS.webs=[()=>WEBS,v=>{WEBS=Array.isArray(v)?v:[]},()=>[]];FRESH.push(()=>{WEBS=[]});
SHOT.silk={v:6.5,g:.05,d:.02,col:'#e6e8ee',web:3,r:5};
if(FOES.spider){FOES.spider.why='Walks on walls and ceilings, drops on you from above and spins webs. Its venom slows you down.'}
const RAYS=[];for(let i=0;i<16;i++)RAYS.push([Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);
/* which way is away from the rock here? The side it already holds on to counts, so that a narrow tunnel does not confuse it. */
function gripAt(x,y,g){let a=0,b=0;for(const [u,v] of RAYS){if(g&&u*g[0]+v*g[1]>.35)continue;for(const r of[10,18,27])if(SOLID(at_(x+u*r,y+v*r))){const w=30-r;a-=u*w;b-=v*w;break}}const l=Math.hypot(a,b);return l<1?null:[a/l,b/l]}
function offWall(f,thread){f.vy=thread?1:.1;f.vx=0;f.grip=null;f.off=.5;if(thread){f.sx=f.x;f.sy=f.y-26}}
function crawl(f,c,dx,dy,d){const K=f.K,dt=1/60;f.off=(f.off||0)-dt;f.go=(f.go||0)-dt;f.spit=(f.spit==null?rnd(1,SPIN.spit):f.spit)-dt;f.mv=0;
  const lie=a=>{let q=a-(f.tilt||0);q=Math.atan2(Math.sin(q),Math.cos(q));f.tilt=(f.tilt||0)+cl(q,-.16,.16);if(Math.abs(f.tilt)<.01)f.tilt=0};
  if(f.off>0||f.vy){lie(0);fall_(f);if(f.vy===0){f.sx=null;f.off=0}return}
  let x=f.x,y=f.y-14;const n=gripAt(x,y,f.grip)||gripAt(x,y);if(!n){offWall(f);return}f.grip=n;f.sx=null;
  if(f.hitT>.09&&n[1]>-.6){offWall(f);return}                                                   /* a good hit knocks it off the wall */
  if(!f.s)f.s=R()<.5?-1:1;let s=f.s,v=0;const tx=()=>-n[1]*s,ty=()=>n[0]*s;
  if(c){f.spun=0;const flat=n[1]<-.75&&Math.abs(dy)<70;
    if(n[1]>.5&&Math.abs(dx)<36&&dy>45&&dy<520&&clear_(x,y+16,c.x,c.p.neck.y)){offWall(f,1);return}
    if(flat&&Math.abs(dx)>14){s=Math.sign(dx)}else if(f.go<=0){f.go=rnd(1.4,2.8);if((tx()*dx+ty()*dy)/(d||1)<-.15)s=-s}
    v=d<K.reach*.75?0:K.v*SPIN.rush;
    if(f.spit<=0&&d>130&&d<330&&!(c.web>0)&&clear_(x+n[0]*8,y+n[1]*8,c.x,c.p.neck.y+15)){f.spit=SPIN.spit*rnd(.8,1.4);f.atk=.35;const t=d/SHOT.silk.v;darts.push({k:'silk',by:f,x:x+n[0]*8,y:y+n[1]*8,vx:dx/t,vy:dy/t-SHOT.silk.g*t*.5,g:SHOT.silk.g,d:SHOT.silk.d,t:2})}}
  else{if(f.go<=0){f.go=rnd(1.5,5);f.rest=R()<.4;if(R()<.3)s=-s}v=f.rest?0:K.v*.4;if(v&&deepOf(x,y)<230&&ty()<0)s=-s;v=spinning(f,x,y,n)?0:v}
  f.s=s;let h=0;while(h<30&&!SOLID(at_(x-n[0]*h,y-n[1]*h)))h+=2;const k=cl((13-h)*.25,-2.2,2.2);
  if(v&&HOT_(at_(x+tx()*22,y+ty()*22)))v=0,f.s=-s,f.go=2;
  let X=x+tx()*v+n[0]*k,Y=y+ty()*v+n[1]*k;if(SOLID(at_(X,Y))){X=x+n[0]*Math.max(k,.8);Y=y+n[1]*Math.max(k,.8);f.jam=(f.jam||0)+1;if(f.jam>30){f.jam=0;f.s=-s;if(SOLID(at_(X,Y))||R()<.3){offWall(f);return}}if(SOLID(at_(X,Y))){X=x;Y=y}}else if(v)f.jam=0;
  f.x=X;f.y=Y+14;f.vx=0;lie(Math.atan2(n[0],-n[1]));f.mv=v;f.ph+=v*.05;
  const S_=Math.sin(f.tilt||0),C_=Math.cos(f.tilt||0);f.face=v?f.s:c?Math.sign(dx*C_+dy*S_)||f.face:f.face}
/* ---------- webs ---------- */
function webEnds(w){return w.r.map(([a,b])=>[w.x+a,w.y+b])}
function inWeb(w,x,y){if(Math.abs(x-w.x)>150||Math.abs(y-w.y)>150)return false;const L=webEnds(w);let q=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const [a,b]=L[i],[e,f]=L[j];if((b>y)!==(f>y)&&x<(e-a)*(y-b)/(f-b)+a)q=!q}return q}
function planWeb(x,y){if(deepOf(x,y)<SPIN.deep||SOLID(at_(x,y))||WEBS.some(w=>Math.hypot(w.x-x,w.y-y)<SPIN.near))return null;const r=[],o=R()*.4;for(let i=0;i<11;i++){const a=o+i/11*Math.PI*2,u=Math.cos(a),v=Math.sin(a);let l=8;while(l<=SPIN.reach){const t=at_(x+u*l,y+v*l);if(SOLID(t))break;if(t&&PH[t]!==3)return null;l+=4}if(l<=SPIN.reach&&l>14)r.push([Math.round(u*(l+3)),Math.round(v*(l+3))])}
  if(r.length<5)return null;let w=0,gap=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];w=Math.max(w,Math.abs(p[0]*q[1]-p[1]*q[0])/2);let e=Math.atan2(q[1],q[0])-Math.atan2(p[1],p[0]);while(e<=0)e+=Math.PI*2;gap=Math.max(gap,e)}/* a web spans a corner or a tunnel, never open floor */return w>500&&gap<2.85?{x:Math.round(x),y:Math.round(y),r,t:Math.round(time),hp:1,id:Math.floor(R()*1e9)}:null}
function putWeb(w){WEBS.push(w);if(WEBS.length>SPIN.max)WEBS.shift()}
function spinning(f,x,y,n){if(f.free&&!f.homely){f.homely=1;f.spin=6}
  if(f.spin==null){f.spin=rnd(...SPIN.every);if(!f.free&&!people().some(p=>Math.hypot(p.x-x,p.fl-y)<800))for(let j=0;j<14;j++){const k=rnd(30,130),w=planWeb(x+n[0]*k+rnd(-260,260),y+n[1]*k);if(w){putWeb(w);break}}}
  if(f.spun>0){f.spun-=1/60;f.ph+=.12;if(f.spun<=0&&f.plan){if(!WEBS.some(w=>Math.hypot(w.x-f.plan.x,w.y-f.plan.y)<SPIN.near)){f.plan.t=Math.round(time);putWeb(f.plan)}f.plan=null;f.rest=1;f.go=4}return true}
  if((f.spin-=1/60)<0){f.spin=rnd(...SPIN.every);if(n[1]<-.8&&R()<.6){f.spin=3;return false}let w=null;for(let j=0;j<4&&!w;j++)w=planWeb(x+n[0]*rnd(25,110),y+n[1]*rnd(25,110));if(w){f.plan=w;f.spun=SPIN.make;return true}f.spin=3}return false}
const people=()=>chars.filter(c=>!c.dead&&(c===hero||c.net));
function tearWeb(w,burn){const i=WEBS.findIndex(q=>q.id===w.id);if(i<0)return;WEBS.splice(i,1);for(const [a,b] of w.r)for(const k of[.3,.7])fx.push({x:w.x+a*k,y:w.y+b*k,vx:rnd(-.4,.4),vy:burn?-1:.5,t:burn?.8:.9,col:burn?'#f0a03a':'#dfe3ea',float:burn?1:0})}
function websTick(){if(!WEBS.length||typeof NET!=='undefined'&&NET.client||gridT%6)return;
  for(const w of [...WEBS]){if(time-w.t>SPIN.life){tearWeb(w);continue}
    if((gridT+w.id)%30<6){const hold=w.r.filter(([a,b])=>{const l=Math.hypot(a,b),u=a/l,v=b/l;return SOLID(at_(w.x+a+u*4,w.y+b+v*4))||SOLID(at_(w.x+a-u*2,w.y+b-v*2))}).length;if(hold<3||SOLID(at_(w.x,w.y))){tearWeb(w);continue}}
    let hot=HOT_(at_(w.x,w.y));for(const [a,b] of w.r)for(const k of[.45,.85])if(!hot&&HOT_(at_(w.x+a*k,w.y+b*k)))hot=true;
    if(!hot)hot=darts.some(q=>SHOT[q.k]&&SHOT[q.k].fire&&inWeb(w,q.x,q.y))||shots.some(q=>q.fire&&inWeb(w,q.x,q.y));
    for(const c of chars){if(Math.abs(c.x-w.x)>170||Math.abs(c.fl-w.y)>220||c.dead)continue;const p=[c.p.head,c.p.neck,c.p.hip].some(q=>inWeb(w,q.x,q.y));if(!p)continue;if(c.burn>0)hot=true;
      if(!(c.web>.3)){if(c.sayT<=0&&R()<.4)say(c,pick(['Webs. I hate webs.','It sticks to everything!','I am caught in it!']));if(c===hero&&!w.told){w.told=1;log('A web! Cut it, burn it, or push through.','#c9ced8')}}c.web=Math.max(c.web||0,.3);w.hp-=.1/SPIN.tear;
      for(const f of foes)if(f.kind==='spider'&&!f.dead&&prey(c)&&Math.hypot(f.x-w.x,f.y-w.y)<SPIN.sense&&!f.t&&f.ally==null){f.t=c;f.lost=6}}
    if(hot)tearWeb(w,true);else if(w.hp<=0)tearWeb(w)}}
/* any blade that passes through a web cuts it; bare hands need a few goes */
function snipWeb(w,how){const q=WEBS.find(o=>o.id===w);if(!q)return;q.hp-=how;if(q.hp<=0)tearWeb(q);else fx.push({x:q.x,y:q.y,vx:0,vy:.4,t:.6,col:'#dfe3ea'})}
{const a0=arcStep;arcStep=function(c,dt){a0(c,dt);const q=c.arc;if(!q||!WEBS.length||c.net||!c.reach)return;if(!q.sweeps&&!(q.r>.5))return;const n=c.p.neck,l=armLen+bladeLen(c,q.W),y0=n.y+12+(q.low||0);
  for(const w of WEBS){if(q.webs&&q.webs.includes(w.id)||Math.hypot(w.x-n.x,w.y-n.y)>l+140)continue;let hit=false;for(const k of[.3,.5,.75,1])if(inWeb(w,n.x+Math.cos(q.th)*l*k,y0+Math.sin(q.th)*l*k)){hit=true;break}
    if(hit){(q.webs=q.webs||[]).push(w.id);const cut=q.W.how==='punch'?SPIN.cut.fists:1;if(typeof NET!=='undefined'&&NET.client){if(c===hero)NET.snip(w.id,cut)}else{snipWeb(w.id,cut);break}}}}}
{const f0=foesTick;foesTick=function(){f0();websTick()}}
function drawWebs(seen){for(const w of WEBS){if(!seen(w.x,w.y))continue;const age=time-w.t,k=Math.min(1,(SPIN.life-age)/SPIN.fade,.35+age);if(k<=0)continue;const L=w.r,m=L.length,sway=Math.sin(time*1.3+w.id)*1.2;g.save();g.translate(w.x,w.y);g.lineCap='round';g.strokeStyle='#e4e8f0';
    g.globalAlpha=.5*k;g.lineWidth=1.3;g.beginPath();for(const [a,b] of L){g.moveTo(sway,0);g.lineTo(a,b)}g.stroke();g.globalAlpha=.36*k*(.4+.6*w.hp);g.lineWidth=1;g.beginPath();
    for(let r=1;r<=6;r++){if(w.hp<r/9)continue;const e=r/6.6;for(let i=0;i<m;i++){const [a,b]=L[i],[c,d]=L[(i+1)%m],an=Math.atan2(a*d-b*c,a*c+b*d);if(an<0||an>1.9)continue;const X=a*e,Y=b*e,U=c*e,V=d*e;g.moveTo(X+sway*(1-e),Y);g.quadraticCurveTo((X+U)/2*.86,(Y+V)/2*.86+1.5,U+sway*(1-e),V)}}g.stroke();g.restore()}}
{const d0=drawFoe;drawFoe=function(f){if(f.sx!=null&&f.kind==='spider'){g.save();g.globalAlpha=.7;g.strokeStyle='#e4e8f0';g.lineWidth=1.2;g.beginPath();g.moveTo(f.sx,f.sy);g.lineTo(f.x,f.y-24);g.stroke();g.restore()}if(f.spun>0&&f.plan){g.save();g.globalAlpha=.6;g.strokeStyle='#e4e8f0';g.lineWidth=1.1;g.beginPath();const n=Math.ceil((1-f.spun/SPIN.make)*f.plan.r.length);for(let i=0;i<n;i++){g.moveTo(f.plan.x,f.plan.y);g.lineTo(f.plan.x+f.plan.r[i][0],f.plan.y+f.plan.r[i][1])}g.stroke();g.restore()}d0(f)}}
