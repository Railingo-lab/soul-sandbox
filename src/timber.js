/* Felling: a notch near the ground, a fall away from whoever cuts, a trunk that is chopped into logs, and a stump that grows back.
   The host works out where a tree will come to rest the moment it goes; everybody then plays the same fall from the clock.
   TIMBER.trunks: {id,x,y,X,Y,d,end,t0,T,w,n,a,b,px,rg,leaf,by}   rows a to b of the trunk are left, counted from the cut
   TIMBER.logs:   {id,x,y0,y,t,n}                                  n is how much wood is in it */
const FELL={size:.8,stump:3,small:9,seg:5,work:10,wood:4,wait:240,logs:300,hurt:1.1,heal:90,near:40,leaf:1.8,older:1.3,max:40};
let TIMBER={trunks:[],logs:[]};KEEPS.timber=[()=>TIMBER,v=>{TIMBER=v&&v.trunks&&v.logs?v:{trunks:[],logs:[]}},()=>({trunks:[],logs:[]})];FRESH.push(()=>{TIMBER={trunks:[],logs:[]}});
const onGuest=()=>typeof NET!=='undefined'&&!!NET.client,tid=()=>Math.floor(Math.random()*1e9),ding=(n,x,y,o)=>{if(typeof SND!=='undefined'&&SND.play)SND.play(n,x,y,o||{gap:.1})};
/* trees in worlds from before are a bit smaller: let them catch up where nothing is built */
AFTERLOAD.push(()=>{if(onGuest())return;for(const t of trees){if(t.z)continue;t.z=1;if(!(t.H>0)||homes.some(h=>t.x>h.x0-150&&t.x<h.x1+150)||towns.some(q=>t.x>q.a-60&&t.x<q.b+60&&t.s<STG))continue;t.H=Math.round(t.H*FELL.older);if(!t.wait&&t.s>=STG&&logs(t)>5)shapeTree(t)}});
const rowsOf=t=>{const s=new Map();if(t.W)for(const i of t.W)if(T[i]===M.log){const y=Math.floor(i/CW),r=s.get(y);if(r)r.push(i%CW);else s.set(y,[i%CW])}return s};
/* one bit of work on a standing tree. k is how hard; gives back the trunk if it goes */
function cutTree(t,k,d,by){const need=20+(t.h||10);if(t.cutD&&t.cutD!==d&&(t.cut||0)<.3)t.cut=0;t.cutD=t.cut>0&&t.cutD||d;t.cut=(t.cut||0)+k/need;t.cutT=time;d=t.cutD;
  if(t.h>=FELL.small){const x=Math.floor(t.x/CS),R_=rowsOf(t);for(const [y,deep] of[[t.r-FELL.stump-1,1],[t.r-FELL.stump-2,.6]]){const r=(R_.get(y)||[]).filter(X=>Math.abs(X-x)<=3).sort((p,q)=>(p-q)*d),n=Math.floor(r.length*Math.min(.99,t.cut)*deep);for(let i=0;i<n;i++)put(y*CW+r[i],0)}}
  if(R()<.5)splash(t.x-d*14,(t.r-FELL.stump-1)*CS,'#d9b27c',3,-d);
  if(t.cut>.75&&!t.crk){t.crk=1;ding('creak',t.x,t.r*CS-60)}
  return t.cut>=1?topple(t,d,by):null}
function topple(t,d,by){const x=Math.floor(t.x/CS),S=t.h<FELL.small?0:FELL.stump,y0=t.r-S-1,all=[];let w=0,n=0;const by_=trees.filter(q=>q!==t&&Math.abs(q.x-t.x)<500),mine=i=>!by_.some(q=>q.L&&q.L.has(i)||q.W&&q.W.has(i));
  /* what goes with it */
  if(t.L)for(const i of t.L)if(T[i]===M.leaves&&mine(i)){const X=i%CW,Y=Math.floor(i/CW);if(typeof bareAt!=='function'||!bareAt(X,Y))all.push([X-x,y0-Y,1]);put(i,0)}
  const keep=new Set();if(t.W)for(const i of t.W)if(T[i]===M.log){const X=i%CW,Y=Math.floor(i/CW);if(Y>y0){keep.add(i);continue}if(mine(i)){all.push([X-x,y0-Y,0]);put(i,0)}if(Math.abs(X-x)<=2)n=Math.max(n,y0-Y+1);if(Y===y0-3)w=Math.max(w,Math.abs(X-x))}
  t.L=null;t.W=keep.size?keep:null;t.h=S;t.stump=S?1:0;t.stC=0;t.wait=80;t.cut=0;t.crk=0;t.cutD=0;if(!all.length||n<1)return null;
  const rad=w*CS+5,L_=n*CS,px=t.x,X0=x*CS+5,q={id:tid(),x:X0,y:(y0+1)*CS,d,t0:time,w,n,a:S?2:0,b:n,rg:reg[x],leaf:all.some(o=>o[2])?1:0,by:by&&by.id||0,s:t.h};
  /* where the butt slides to, and how far over it can go */
  q.X=X0+d*(S?rad+22:0);q.Y=floorAt(q.X,q.y-40)-rad;if(q.Y>q.y+90)q.Y=q.y+40;if(q.Y<q.y-30)q.Y=q.y-10;q.end=1.95;
  for(let a=.22;a<1.95;a+=.02){const [bx,by2]=butt(q,a),s=Math.sin(a)*d,c=Math.cos(a);let hit=false;for(let r=Math.max(2,Math.floor(n*.12));r<=n&&!hit;r++){const u=bx+s*r*CS+c*d*rad,v=by2-c*r*CS+Math.sin(a)*rad,m=at_(u,v);if(SOLID(m)||FLUID(m))hit=true}if(hit){q.end=a;break}}
  /* on open ground it settles where its weight lies lowest, touching on both sides of the middle */
  if(q.end>1){let best=1e9,E=q.end,Yb=q.Y;const mid=n*.55;for(let a=1;a<=2.05;a+=.02){const s=Math.sin(a)*d,c=Math.cos(a);let top=1e9;for(let r=0;r<=n;r+=2){const u=q.X+s*r*CS,f=floorAt(u,q.Y-Math.max(60,c*r*CS+50));top=Math.min(top,f-rad/Math.max(.5,Math.sin(a))+c*r*CS)}const g_=-(top-c*mid*CS);if(g_<best-.5){best=g_;E=a;Yb=top}}if(Yb>q.Y-70&&Yb<q.Y+160){q.end=E;q.Y=Yb}}
  q.T=1.1+q.end*.75*(1+L_/700);q.px=packTree(all);TIMBER.trunks.push(q);if(TIMBER.trunks.length>FELL.max)TIMBER.trunks.shift();ding('creak',px,q.y-60,{gap:.1,key:'fall'+q.id});mats=1;scatter(q,by);return q}
function butt(q,a){const k=cl(a/1.35,0,1)**2;return[q.x+(q.X-q.x)*k,q.y+(q.Y-q.y)*k]}
const swayAt=u=>(Math.cosh(4.2*u)-1)/(Math.cosh(4.2)-1),leanOf=(q,t=time)=>q.end*swayAt(cl((t-q.t0)/q.T,0,1)),lying=q=>time>=q.t0+q.T;
const onTrunk=(q,r,a=leanOf(q))=>{const [x,y]=butt(q,a);return[x+Math.sin(a)*q.d*r*CS,y-Math.cos(a)*r*CS]};
/* rows of cells as short text: so many of the same, one after another */
function packTree(L){let x0=0,x1=0,y0=0,y1=0;for(const [x,y] of L){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const w=x1-x0+1,h=y1-y0+1,C=new Array(w*h).fill('.');for(const [x,y,k] of L)C[(y-y0)*w+x-x0]=k?'l':'t';return[x0,y0,w,h,C.join('').replace(/(.)\1{2,}/g,(m,c)=>c+m.length)]}
const PICS=new Map();function trunkPic(q){let p=PICS.get(q.id);if(p)return p;const [x0,y0,w,h,s]=q.px,C=s.replace(/([.lt])(\d+)/g,(m,c,n)=>c.repeat(+n)),mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},A=mk(),B=mk(),a=A.getContext('2d'),b=B.getContext('2d'),P_=PAL[q.rg]||PAL[0];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=C[y*w+x];if(k==='.')continue;const leaf=k==='l',base=leaf?P_[M.leaves]:P_[M.log],n=((x*31+y*17+x*y*7)%23)-11+(leaf&&C[(y+1)*w+x]!=='l'?22:0)+(!leaf&&(x+x0)<0?-14:!leaf&&(x+x0)>0?10:0);(leaf?b:a).fillStyle='rgb('+base.slice(0,3).map(v=>cl(Math.round(v+n),0,255)).join()+')';(leaf?b:a).fillRect(x,h-1-y,1,1)}
  p={A,B,x0,y0,w,h};PICS.set(q.id,p);if(PICS.size>60)PICS.delete(PICS.keys().next().value);return p}
/* people get out from under it if they can */
function scatter(q,by){const len=(q.n+6)*CS;for(const c of chars){if(c===by||c===hero||c.net||c.dead||!alive(c)||c.limp>0||c.pose==='lie')continue;const u=(c.x-q.x)*q.d;if(u<-10||u>len+30||Math.abs(c.fl-q.Y)>140||c.act&&['fight','battle','brawl','duel','sleep'].includes(c.act.type))continue;start(c,'clear',null,{x:cl(u>len*.6?q.x+q.d*(len+80):q.x-q.d*50,40,W-40)});if(c.sayT<=0&&R()<.5)say(c,pick(['Look out!','It is coming down!','Timber!']),1.6)}}
LABEL.clear='Getting out of the way';
{const a0=act;act=function(c){const a=c.act;if(!a||a.type!=='clear')return a0(c);a.t+=1/60;if(a.t>3.4||c.stuck>.9||go(c,a.x,24,2.1)){c.stuck=0;return done(c,.2)}}}
function crush(q){const a=leanOf(q),v=(a-leanOf(q,time-1/60))*60;if(v<.35)return;const hit=q.hit||(q.hit=[]),by=byId(q.by),own=by&&(by===hero||by.net)?by:null,len=q.n,s=Math.sin(a)*q.d,c0=Math.cos(a),[bx,by_]=butt(q,a),rad=q.w*CS+22;
  const near_=(x,y)=>{const r=((x-bx)*s-(y-by_)*c0)/CS;if(r<2||r>len+3)return 0;const px=bx+s*r*CS,py=by_-c0*r*CS;return Math.hypot(x-px,y-py)<rad?r:0};
  const pow=r=>FELL.hurt*cl(v*r*CS/450,.5,1.5)*Math.min(1.3,.5+len/50);
  for(const c of [...chars])if(!c.dead&&!hit.includes(c.id)&&Math.abs(c.x-bx)<len*CS+80){if(c.bed&&c.act&&homes.some(h=>c.x>h.x0&&c.x<h.x1&&c.fl<=h.y+10&&h.done))continue;if(!own&&c.act&&c.act.type==='clear')continue;for(const k of['head','neck','hip']){const r=near_(c.p[k].x,c.p[k].y);if(!r)continue;hit.push(c.id);/* villagers know their own trees: most jump aside */const wary=!own&&alive(c)&&c!==hero&&!c.net&&!(c.limp>0);if(wary&&R()<.85)break;const meant=own||!(c===hero||c.net),d=meant?pow(r)*(wary?.5:1):Math.min(pow(r)*.3,.18,(c.hp??1)-.1);/* a villager's tree bruises a player, it never kills one */if(d<.05)break;wound(c,own===c?null:own,d,q.d,c.p[k].x,c.p[k].y,'rock');if(chars.includes(c)&&!c.dead){knock(c,q.d*2,1,1.1);if(c.sayT<=0||R()<.5)say(c,pick(['The tree!','Argh, get it off me!','Did nobody shout timber?']),2)}break}}
  for(const f of [...foes])if(!f.dead&&!hit.includes(f.id)&&!f.K.ghost){const r=near_(f.x,f.y-f.K.h*.5);if(r){hit.push(f.id);hurtFoe(f,own,pow(r)*1.6,q.d,f.x,f.y-f.K.h*.5,'rock')}}
  for(const o of beasts())if(!o.holder&&!hit.includes(o.id)){const r=near_(o.x,o.y-10);if(r){hit.push(o.id);hurtBeast(o,own,pow(r)*1.4,q.d,o.x,o.y-10,'rock')}}}
function landed(q){q.down=1;delete q.hit;const n=q.n;ding('treefall',...onTrunk(q,n*.6),{gap:.05,key:'land'+q.id,r:1500});for(let r=2;r<n;r+=3){const [x,y]=onTrunk(q,r);splash(x,y+q.w*CS,'#a08a6a',3)}const P_=PAL[q.rg]||PAL[0],c='rgb('+P_[M.leaves].slice(0,3).map(Math.round).join()+')';if(q.leaf)for(let i=0;i<46;i++){const [x,y]=onTrunk(q,n*rnd(.45,1.1));fx.push({x:x+rnd(-70,70),y:y+rnd(-70,20),vx:rnd(-1.6,1.6),vy:rnd(-1.8,.2),t:rnd(.8,2),col:c})}
  if(R()<.85){const [x,y]=onTrunk(q,n*.8);for(let i=0;i<(R()<.4?2:1);i++)addThing('apple',x+rnd(-40,40),y-20)}}
function dropLog(x,y,n){const X=cl(x+rnd(-12,12),20,W-20);TIMBER.logs.push({id:tid(),x:Math.round(X),y0:Math.round(y),y:Math.round(floorAt(X,y-14)-8),t:time,n});if(TIMBER.logs.length>90)TIMBER.logs.shift()}
/* work on a trunk that is down; far says from which end. Gives back how many rows came off */
function buck(q,k,far){q.c=(q.c||0)+k/FELL.work;if(q.c<1)return 0;q.c=0;const m=Math.min(FELL.seg,q.b-q.a)*1;if(q.b-q.a-m<2){const all=q.b-q.a;q.a=q.b;endTrunk(q);return all}if(far)q.b-=m;else q.a+=m;return m}
function endTrunk(q){TIMBER.trunks=TIMBER.trunks.filter(o=>o!==q);PICS.delete(q.id)}
const trunkNear=(x,y,m)=>{let b=null,bd=1e9;for(const q of TIMBER.trunks){if(!lying(q))continue;for(let r=q.a+.5;r<q.b;r++){const [u,v]=onTrunk(q,r,q.end),d=Math.hypot(u-x,v-y)-q.w*CS;if(d<m&&d<bd){bd=d;b={q,r}}}}return b};
/* what a player's swing does. Runs on the host, for guests as well */
function hew(c,what,id,k,r){if(what==='trunk'){const q=TIMBER.trunks.find(o=>o.id===id);if(!q||!lying(q))return;const far=r>(q.a+q.b)/2,p=onTrunk(q,far?Math.max(q.a,q.b-2.5):Math.min(q.b,q.a+2.5),q.end),m=buck(q,k,far);if(m){dropLog(p[0],p[1],Math.round(m*FELL.wood));splash(p[0],p[1],'#d9b27c',8);ding('d_wood',p[0],p[1])}return}
  const t=id;if(!t||!trees.includes(t))return;if(what==='stump'){t.stC=(t.stC||0)+k/16;splash(t.x,t.r*CS-20,'#8a6a4d',2);if(t.stC>=1){fell(t);trees=trees.filter(o=>o!==t);dropLog(t.x,t.r*CS-20,8);say(c,'That is out by the roots.',1.6)}return}
  if(t.wait||!logs(t))return;const q=cutTree(t,k,Math.sign(t.x-c.x)||c.face,c);if(q){remember(c,'Cut down a tree');say(c,c.species==='android'?'Tree: resolved.':'Timber!',1.8);if(q.n<6){endTrunk(q);dropLog(t.x,t.r*CS-40,Math.max(8,q.n*FELL.wood))}}}
const swingAt=(c,what,id,k,r)=>onGuest()?NET.hew(what,id,k,r):hew(c,what,id,k,r);
chopAt=function(c,a,rows=1){if(a.l>150)return false;const k=rows<2?2:rows,X=Math.floor(aimX/CS),Y=Math.floor(aimY/CS),n=trunkNear(aimX,aimY,20);if(n){swingAt(c,'trunk',n.q.id,k,n.r);splash(aimX,aimY,'#8a6a4d',2,-c.face);return true}
  const t=trees.filter(t=>(t.wait?t.stump&&Math.abs(t.x-aimX)<40&&Y<t.r+1&&Y>t.r-6:logs(t)&&(Math.abs(t.x-aimX)<34&&Y<t.r&&Y>t.r-75||Math.abs(t.x-aimX)<110&&(T[Y*CW+X]===M.log||T[Y*CW+X]===M.leaves)))).sort((p,q)=>Math.abs(p.x-aimX)-Math.abs(q.x-aimX))[0];if(!t)return false;
  if(!t.wait&&Math.abs(t.x-c.x)>95)return false;swingAt(c,t.wait?'stump':'tree',t,k);splash(t.wait?t.x:t.x-Math.sign(t.x-c.x)*16,t.r*CS-(t.wait?16:45),'#8a6a4d',2,-c.face);return true};
{const s0=TOOL.shovel;TOOL.shovel=(c,a)=>{if(a.l<150){const t=trees.find(t=>t.wait&&t.stump&&Math.abs(t.x-aimX)<30&&aimY<t.r*CS+12&&aimY>t.r*CS-45);if(t){swingAt(c,'stump',t,3);return}}s0(c,a)}}
/* villagers: notch, step back, then work along the trunk and carry the wood off */
function safeSide(t){const len=((t.h||20)+4)*CS,bad=d=>{let n=0;for(const c of chars)if(!c.dead&&(c.x-t.x)*d>0&&(c.x-t.x)*d<len&&Math.abs(c.fl-t.r*CS)<150)n+=1;for(const h of homes){const e=((h.x0+h.x1)/2-t.x)*d;if(e>0&&e<len+80)n+=2}return n+R()*.5};return bad(1)<=bad(-1)?1:-1}
function hewing(c,a,dt){const strong=has(c,'strong');
  if(a.tr){const q=TIMBER.trunks.find(o=>o.id===a.tr);if(!q)return done(c,.2);if(full(c))return done(c,.1);if(!lying(q)){c.walk=0;c.pose=null;return}const [x]=onTrunk(q,Math.min(q.b,q.a+2),q.end);if(Math.abs(x-c.x)<34||go(c,x,26)){c.walk=0;c.face=Math.sign(onTrunk(q,(q.a+q.b)/2,q.end)[0]-c.x)||1;if(chopSwing(c,a,dt)){splash(x,c.fl-20,'#8a6a4d',4,-c.face);const m=buck(q,FELL.work,false);c.bag.wood=(c.bag.wood||0)+m*FELL.wood;if(strong&&TIMBER.trunks.includes(q))c.bag.wood+=buck(q,FELL.work,false)*FELL.wood;if(!TIMBER.trunks.includes(q)){if((c.trait.kind>.5||c.species==='elf')&&plantTree(a.sx+(R()<.5?-1:1)*rnd(50,110))){say(c,'And one planted for later.');remember(c,'Planted a tree')}done(c,.2)}}}return}
  if(!a.d&&!a.look){a.look=1;const o=TIMBER.trunks.find(q=>lying(q)&&!q.by&&Math.abs(q.X-c.x)<600&&Math.abs(q.Y-c.fl)<120&&!chars.some(w=>w!==c&&w.act&&w.act.tr===q.id));if(o){a.tr=o.id;a.sx=o.x;return}}
  const t=a.tree;t.by=c;if(t.wait||!logs(t)){if(!t.wait){fell(t);t.wait=80}return done(c,.2)}if(full(c))return done(c,.1);
  if(!a.d)a.d=t.cutD&&t.cut>.3?t.cutD:safeSide(t);const X=t.x-a.d*30;if(Math.abs(X-c.x)<14||go(c,X,10)||a.t>14&&Math.abs(t.x-c.x)<40){c.walk=0;c.face=Math.sign(t.x-c.x)||a.d;if(chopSwing(c,a,dt)){const q=cutTree(t,(20+(t.h||10))*(strong?.55:.27),a.d,null);ding('d_wood',t.x,c.fl-50,{gap:.12});if(q){a.sx=t.x;say(c,c.species==='android'?'Tree: resolved.':'Timber!');remember(c,'Cut down a tree');if(q.n<6){endTrunk(q);c.bag.wood=(c.bag.wood||0)+q.n*FELL.wood;return done(c,.2)}a.tr=q.id;a.t=Math.min(a.t,20)}}}}
function chopSwing(c,a,dt){a.s=(a.s||0)+dt;const n=c.p.neck,k=a.s/.45;c.reach={x:n.x+c.face*(k<.6?14:34),y:n.y+(k<.6?-24:26)};if(k<1)return false;a.s=0;return true}
/* logs: walk over them to pick them up */
function takeLogs(c){if(!c||c.dead||c.ghost||!c.inv||!TIMBER.logs.length)return;for(const o of TIMBER.logs){if(time-o.t<.7||Math.abs(o.x-c.x)>FELL.near||Math.abs(o.y-c.fl+10)>70||o.gone>time)continue;if(roomFor(c,'wood')<o.n){if(c.sayT<=0&&!(c.logT>time)){c.logT=time+6;say(c,'I have no room for more wood.')}return}o.gone=time+3;if(onGuest())NET.takeLog(o.id);else{TIMBER.logs=TIMBER.logs.filter(q=>q!==o);gotWood(c,o.n)}return}}
function gotWood(c,n){c.bag.wood=(c.bag.wood||0)+n;hudSig='';ding('d_wood',c.x,c.fl-40,{gap:.05,v:.6});fx.push({x:c.x,y:c.p.head.y-26,vx:0,vy:-.7,t:1.1,text:'+'+n+' wood'})}
function timberTick(){if(onGuest())return;
  for(const q of [...TIMBER.trunks]){if(!q.down){if(lying(q))landed(q);else crush(q)}else if((gridT+q.id)%90===0){if(time-q.t0>(q.by?FELL.wait:FELL.wait*.6)){endTrunk(q);continue}let ok=false;for(let r=q.a;r<=q.b&&!ok;r+=2){const [x,y]=onTrunk(q,r,q.end);for(let v=0;v<q.w*CS+24&&!ok;v+=6){const t=at_(x,y+v);if(SOLID(t)||FLUID(t))ok=true}const e=q.w*CS+14,t=at_(x+Math.cos(q.end)*q.d*e,y+Math.sin(q.end)*e);if(SOLID(t)||FLUID(t))ok=true}if(!ok){while(q.by&&q.b-q.a>0){const m=Math.min(FELL.seg,q.b-q.a),[x,y]=onTrunk(q,q.a+m/2,q.end);dropLog(x,y,m*FELL.wood);q.a+=m}endTrunk(q)}}}
  if(gridT%120===0){TIMBER.logs=TIMBER.logs.filter(o=>time-o.t<FELL.logs);for(const o of TIMBER.logs)if(!SOLID(at_(o.x,o.y+14))){const y=Math.round(floorAt(o.x,o.y-4)-8);if(y>o.y+12){o.y0=o.y;o.y=y;o.t=Math.max(o.t,time-FELL.logs+60)}}
    for(const t of trees)if(t.cut>0&&!t.wait&&time-t.cutT>FELL.heal){t.cut=0;t.crk=0;t.cutD=0;shapeTree(t)}else if(!t.wait&&t.stump)t.stump=0}}
{const f0=foesTick;foesTick=function(){f0();timberTick()};let n=0;const h0=heroStep;heroStep=function(c){const r=h0(c);if(c===hero&&++n%8===0)takeLogs(c);return r}}
function drawTimber(seen){for(const q of TIMBER.trunks){const a=leanOf(q),m=onTrunk(q,q.n/2,a);if(!seen(...m)&&!seen(q.x,q.y))continue;const p=trunkPic(q),[x,y]=butt(q,a),after=time-q.t0-q.T;g.save();g.translate(x,y);g.rotate(a*q.d+(after>0&&after<.4?Math.sin(after*40)*.012*(1-after/.4):0));g.imageSmoothingEnabled=false;const X=p.x0*CS-5,w=p.w*CS;
    /* rows a to b of the trunk, with a clean cut at both ends; branches go with the leaves */
    const la=q.leaf||p.w>q.w*2+1?cl(1-after/FELL.leaf,0,1):0;const r0=Math.max(p.y0,q.a),r1=Math.min(p.y0+p.h,q.b);
    if(la>0){g.globalAlpha=la;g.drawImage(p.A,X,-(p.y0+p.h)*CS,w,p.h*CS);g.globalAlpha=1}
    const cx=-p.x0-q.w,cw=q.w*2+1;if(r1>r0)g.drawImage(p.A,cx,p.h-(r1-p.y0),cw,r1-r0,-q.w*CS-5,-r1*CS,cw*CS,(r1-r0)*CS);
    if(la>0){g.globalAlpha=la;g.drawImage(p.B,X,-(p.y0+p.h)*CS,w,p.h*CS);g.globalAlpha=1}
    if(after>0){const hw=q.w*CS+5;for(const r of[r0,r1]){g.fillStyle='#d9b27c';g.fillRect(-hw,-r*CS-(r===r0?4:0),hw*2,4);g.fillStyle='#b98d58';g.fillRect(-hw*.45,-r*CS-(r===r0?4:0),hw*.9,4)}}g.restore()}
  for(const o of TIMBER.logs){if(!seen(o.x,o.y))continue;const u=time-o.t,y=Math.min(o.y,o.y0+u*u*620),left=FELL.logs-u;if(left<15&&Math.sin(time*7)<-.2)continue;g.save();g.translate(o.x,y);g.rotate(y<o.y?u*3*(o.id&1?1:-1):(o.id%7-3)*.03);rect_('#5e4029',-23,-9,46,18,6);rect_('#7a5536',-22,-8,44,11,5);g.strokeStyle='#5e4029';g.lineWidth=1.2;g.beginPath();g.moveTo(-14,-3);g.lineTo(2,-3);g.moveTo(-6,3);g.lineTo(10,3);g.stroke();g.fillStyle='#d9b27c';g.beginPath();g.ellipse(20,0,5,8.5,0,0,7);g.fill();g.strokeStyle='#a97c4a';g.beginPath();g.ellipse(20,0,2.6,4.8,0,0,7);g.stroke();g.restore()}}
