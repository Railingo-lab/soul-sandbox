/* ================= the dead =================
   A body lies there for a while, turns to bones, then fades. A village walks out to bury its own when it can.
   All times are in seconds of play. A sack with somebody's things never goes away with the body. */
const BODIES={fresh:150,bones:110,/* people */zombie:45,zombieBones:40,fade:5,max:14,/* bodies at once */limbs:24,limb:80,/* loose parts */
  wake:15,/* a village lets them lie this long before it buries them */reach:1000,drop:150,dig:5};
const boneSpan=c=>c.species==='zombie'?[BODIES.zombie,BODIES.zombieBones]:[BODIES.fresh,BODIES.bones],boneAge=c=>c.dead&&c.deadAt!=null?time-c.deadAt:0;
const BONEHUE={zombie:'#c9cba4',android:'#9aa8af',alien:'#d6dcea'};
/* bones along the same joints the body had, without the parts that are gone */
function drawRemains(c){const z=c.sz||1,p=c.p,col=BONEHUE[c.species]||'#e9e3cf',edge='#8f8870';g.save();const left=boneSpan(c)[0]+boneSpan(c)[1]-boneAge(c);g.globalAlpha=cl(left/BODIES.fade);g.lineCap='round';
  const bar_=(a,b,w)=>{for(const [C,q] of[[edge,w+2],[col,w]]){g.strokeStyle=C;g.lineWidth=q*z;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}for(const e of[a,b]){g.fillStyle=col;g.beginPath();g.arc(e.x,e.y,w*.75*z,0,7);g.fill()}};
  for(const [a,b,k] of[['neck','elA','armA'],['elA','haA','armA'],['neck','elB','armB'],['elB','haB','armB'],['hip','knA','legA'],['knA','ftA','legA'],['hip','knB','legB'],['knB','ftB','legB']])if(!gone(c,k))bar_(p[a],p[b],3);
  bar_(p.neck,p.hip,3.5);{const X=p.hip.x-p.neck.x,Y=p.hip.y-p.neck.y,l=Math.hypot(X,Y)||1,nx=-Y/l,ny=X/l;for(const [u,w] of[[.16,9],[.32,10],[.48,8]]){const x=p.neck.x+X*u,y=p.neck.y+Y*u;bar_({x:x-nx*w*z,y:y-ny*w*z},{x:x+nx*w*z,y:y+ny*w*z},1.8)}}
  if(!gone(c,'head')){g.translate(p.head.x,p.head.y);g.rotate(Math.atan2(p.head.y-p.neck.y,p.head.x-p.neck.x)+Math.PI/2);g.scale(z*(c.face<0?-1:1),z);g.fillStyle=col;g.strokeStyle=edge;g.lineWidth=1.5;g.beginPath();g.arc(0,-3,11,0,7);g.fill();g.stroke();g.beginPath();g.roundRect(-5,5,11,7,2);g.fill();g.stroke();g.fillStyle='#3b382c';for(const x of[-2,6]){g.beginPath();g.arc(x,-2,2.8,0,7);g.fill()}}g.restore()}
/* one villager walks over, digs, and lays them to rest */
const BUSY=['flee','brawl','battle','duel','bow','bandage','escape','surface','rescue','bury','sleep','heal','shoot','fight','cast','eat','raid'];
function mourner(w){const t=townOf(w);if(!t)return null;if(foes.some(f=>!f.dead&&Math.abs(f.x-w.x)<260&&Math.abs(f.y-w.fl)<200)||chars.some(z=>!z.dead&&!alive(z)&&Math.abs(z.x-w.x)<320))return null;
  return chars.filter(c=>!isPl(c)&&c.town===w.town&&!c.dead&&alive(c)&&!young(c)&&!(c.limp>0)&&!(c.arr>0)&&!c.trek&&!c.buried&&handsOf(c)&&!(c.act&&BUSY.includes(c.act.type))&&Math.abs(c.x-w.x)<BODIES.reach&&Math.abs(c.fl-w.fl)<BODIES.drop).sort((a,b)=>Math.abs(a.x-w.x)-400*(a.bond[w.id]||0)-Math.abs(b.x-w.x)+400*(b.bond[w.id]||0))[0]||null}
function buryAct(c,a,dt){const w=a.who;a.t+=dt;if(!w||!w.dead||!chars.includes(w)||w.rise>0||a.t>45||drag&&drag.c===w){if(w)w.tried=time;return done(c,.4)}
  if(Math.abs(w.x-c.x)<38||go(c,w.x,34,1.1)){c.walk=0;c.face=Math.sign(w.x-c.x)||c.face;c.pose='sit';a.s=(a.s||0)+dt;c.reach={x:c.x+c.face*30,y:c.fl-16+Math.sin(time*7)*10};if(R()<.07)splash(w.x,w.fl||c.fl-6,'#70503a',2);if(a.s>BODIES.dig){const b=c.bond[w.id]||0,n=w.name;bury(w);if(b>.15)feel(c,.06);remember(c,'Buried '+n);say(c,b>.15?'Rest now, '+n+'.':'Rest well, '+n+'.',3);done(c,1.5)}}}
/* gone for good. The village still remembers its own */
function crumble(c){const t=townOf(c);if(t&&alive(c))(t.lost=t.lost||[]).push({name:c.name,sp:c.species});removeBeing(c)}
function tidyDead(){const dead=chars.filter(c=>c.dead);let n=dead.length;
  for(const c of chars)if(!c.dead&&c.deadAt!=null){delete c.deadAt;delete c.tried}
  for(const c of dead){if(c.deadAt==null)c.deadAt=time;const [f,b]=boneSpan(c),age=boneAge(c),mine=drag&&drag.c===c;
    if(age>f+b&&!mine){crumble(c);n--;continue}if(c.rise>0||mine)continue;
    if(c.town&&alive(c)&&age>BODIES.wake&&age<f+b-20&&!(time-(c.tried??-99)<12)&&!chars.some(o=>o.act&&o.act.type==='bury'&&o.act.who===c)){const m=mourner(c);if(m)start(m,'bury',null,{who:c});else c.tried=time}}
  /* too many: the oldest fade first, zombies before people */
  if(n>BODIES.max){const L=chars.filter(c=>c.dead&&!(c.rise>0)&&!(drag&&drag.c===c)&&boneSpan(c)[0]+boneSpan(c)[1]-boneAge(c)>BODIES.fade).sort((a,b)=>(alive(a)?1:0)-(alive(b)?1:0)||a.deadAt-b.deadAt);for(const c of L.slice(0,n-BODIES.max))c.deadAt=time-boneSpan(c)[0]-boneSpan(c)[1]+BODIES.fade}
  const L=objs.filter(o=>o.type==='limb');let over=L.length-BODIES.limbs;for(const o of L){if(!(o.until<time+BODIES.limb))o.until=time+BODIES.limb;if(over-->0&&o.until>time+4)o.until=time+4}}
{const step1=step,act1=act,draw1=drawBeing,die1=die;let n=0;
  step=function(){step1();if(!NET.client&&++n%30===0)tidyDead()};
  act=function(c){return c.act.type==='bury'?buryAct(c,c.act,1/60):act1(c)};
  die=function(c,by){const was=c.dead;const r=die1(c,by);if(!was&&c.dead)c.deadAt=time;return r};
  drawBeing=function(c){if(c.dead&&boneAge(c)>boneSpan(c)[0])return drawRemains(c);draw1(c)};
  /* worlds saved before this: whoever was already dead is put away at once */
  AFTERLOAD.push(()=>{if(NET.client)return;for(const c of chars.filter(c=>c.dead&&c.deadAt==null&&!(c.rise>0))){if(c.town&&alive(c)&&Math.abs(c.fl-surfaceY(c.x))<200)bury(c);else crumble(c)}for(const o of objs)if(o.type==='limb')o.until=Math.min(o.until||0,time+5)})}
