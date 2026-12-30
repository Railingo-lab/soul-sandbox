/* ================= doing it by hand =================
   Anything you make can be made at once, or worked on yourself in a short game. Doing well gives a fine thing or a masterwork;
   doing badly, stopping or being attacked still gives the normal thing, so nothing is ever lost and nobody else has to wait.
   o.fine: 1 fine, 2 masterwork. What is worn remembers it in c.fineW[place]=[type,fine] */
const SKILL={fine:.55,master:.85,                 /* how well it must go */
  hit:[1,1.08,1.16],dig:[1,.9,.8],guard:[1,.93,.86],gift:[1,1.25,1.5],food:[1,1.5,2]}; /* what it does: harder hits, faster digging, less getting through armor, stronger gifts, longer meals */
const FINEWORD=['','Fine','Masterwork'],DISHWORD=['','Good','Perfect'];
const fineWord=o=>o&&o.fine?(FOODS[o.type]?DISHWORD:FINEWORD)[o.fine]:'';
const wornFine=(c,k)=>c.fineW&&c.fineW[k]&&c.fineW[k][0]===c.gear[k]?c.fineW[k][1]:0;
const wornItem=(c,k)=>newItem(c.gear[k],wornFine(c,k)?{fine:wornFine(c,k)}:undefined);
function fineSay(o){const f=o.fine,t=o.type;if(!f)return'';if(FOODS[t])return'lasts '+minutes_(Math.min(MEAL.most,FOODS[t].min*60*SKILL.food[f]))+' instead of '+minutes_(FOODS[t].min*60);
  if(WEP[t])return pc_(SKILL.hit[f])+' harder hits'+(WEP[t].how==='dig'?', '+Math.round((1/SKILL.dig[f]-1)*100)+'% faster digging':'');
  return andList([...(SUIT[t]?['lets '+pc_(SKILL.guard[f])+' less through']:[]),...(BOON[t]&&Object.keys(BOON[t]).length>1?['its gift is '+pc_(SKILL.gift[f])+' stronger']:[])])}
const canSkill=k=>!!(COOK[k]||WEP[k]&&k!=='staff'||SUIT[k]||BOON[k]);
{const boon0=boon,suit0=throughSuit,act0=heroAct,name0=nameOf,about0=about,fill0=fillSlot,wear0=wear;
  boon=function(c,k){let m=boon0(c,k);if(c.gear&&c.fineW)for(const s in c.fineW){const f=wornFine(c,s),b=f&&BOON[c.gear[s]];if(b&&b[k])m*=(1+(b[k]-1)*SKILL.gift[f])/b[k]}
    const f=c.keen??(c.hold&&c.hold.fine)??0;if(f&&(k==='hit'||k==='dig')&&(c.keen||WEP[c.hold.type]))m*=SKILL[k][f];return m};
  throughSuit=function(c,k,t,by){const m=suit0(c,k,t,by),G=c.fineW;if(!G)return m;const s=!k?'body':/^(leg)/.test(k)?'legs':/^foot/.test(k)?(wornFine(c,'feet')?'feet':'legs'):/^hand/.test(k)?'hands':/^(head|neck)/.test(k)?'head':'body',f=wornFine(c,s);return f&&SUIT[c.gear[s]]?m*SKILL.guard[f]:m};
  /* bows, guns and thrown things carry it with the shot */
  heroAct=function(c){const f=c.hold&&c.hold.fine;if(!f)return act0(c);const d0=new Set(darts),s0=new Set(shots);c.keen=f;try{act0(c)}finally{delete c.keen}for(const q of darts)if(q.by===c&&!d0.has(q)){if(q.drop)q.fine=f;else if(q.d)q.d*=SKILL.hit[f]}for(const q of shots)if(!s0.has(q)&&q.d)q.d*=SKILL.hit[f]};
  nameOf=o=>o.fine?fineWord(o)+' '+name0(o).replace(/^[A-Z](?=[a-z])/,q=>q.toLowerCase()):name0(o);
  about=s=>{const t=about0(s);if(!s||!s.o||!s.o.fine)return t;const w=name0(s.o),N_=nameOf(s.o),e=fineSay(s.o);return N_+(t.startsWith(N_)?t.slice(N_.length):t.startsWith(w)?t.slice(w.length):': '+t)+(e?'. '+capital(fineWord(s.o))+': '+e:'')};
  fillSlot=function(b,s,...a){fill0(b,s,...a);if(s&&s.o&&s.o.fine){const q=el('u','★'.repeat(s.o.fine),b);q.setAttribute('aria-hidden','true')}};
  wear=function(c,o,at){const k=at||slotOf(c,o),was=c.gear[k]?wornFine(c,k):0,old=c.gear[k],n=objs.length?objs[objs.length-1]:null;wear0(c,o,at);if(old&&was){const q=objs[objs.length-1];if(q!==n&&q.type===old)q.fine=was}
    if(o.fine)(c.fineW=c.fineW||{})[k]=[o.type,o.fine];else if(c.fineW)delete c.fineW[k]}}

/* ---- the three kinds of work ---- */
/* what a thing is made of decides how it is worked */
const workOf=k=>{if(COOK[k])return'cook';const q=RECIPE[k]||{};return q.leather||q.wool||q.grass||q.food?'sew':'forge'};
const WORKS={
  forge:{name:'Hammer it',tell:'Press when the marker is in the bright band. Four blows.',press:'Strike',
    start(G){G.n=0;G.of=4;G.t=0;G.aim()},aim(G){G.w=.13-.017*G.n;G.at=rnd(.22,.8);G.per=1.55*Math.pow(.88,G.n);G.t=0},
    pos:G=>{const u=(G.t/G.per)%2;return u<1?u:2-u},
    tick(G,dt){if(G.rest>0){if((G.rest-=dt)<=0){if(G.n>=G.of)G.end();else G.aim()}}else G.t+=dt},
    down(G){if(G.rest>0)return;const d=Math.abs(WORKS.forge.pos(G)-G.at),v=d<G.w*.45?1:d<G.w?.72:d<G.w*1.9?.3:0;G.mark(v);G.n++;G.rest=.55;G.sound(v>.5?'tink':'thunk')}},
  sew:{name:'Stitch it',tell:'Hold to pull the thread, let go in the bright band. Four stitches.',press:'Hold to pull',
    start(G){G.n=0;G.of=4;G.aim()},aim(G){G.w=.12-.012*G.n;G.at=rnd(.5,.86);G.v=0;G.per=1.25*Math.pow(.88,G.n);G.on=false},
    tick(G,dt){if(G.rest>0){if((G.rest-=dt)<=0){if(G.n>=G.of)G.end();else G.aim()}}else if(G.on){G.v+=dt/G.per;if(G.v>=1){G.v=1;WORKS.sew.judge(G,0)}}},
    down(G){if(!(G.rest>0)){G.on=true;G.v=0}},up(G){if(G.on&&!(G.rest>0)){const d=Math.abs(G.v-G.at);WORKS.sew.judge(G,d<G.w*.45?1:d<G.w?.72:d<G.w*1.9?.3:0)}},
    judge(G,v){G.on=false;G.mark(v);G.n++;G.rest=.55;G.sound(v>.5?'flap':'thunk')}},
  cook:{name:'Cook it',tell:'Stir before it burns, and add the seasoning when it calls for it.',press:'Stir',
    start(G){G.long=10;G.t=0;G.v=.45;G.lo=.32;G.hi=.72;G.ok=0;G.all=0;G.calls=[rnd(2,4),rnd(5.6,8)].map(at=>({at,done:0}));G.n=0},
    tick(G,dt){if(G.rest>0){if((G.rest-=dt)<=0)G.end();return}G.t+=dt;G.v=cl(G.v+dt*(.2+.1*Math.sin(G.t*1.7)+.012*G.t));G.all+=dt;if(G.v>G.lo&&G.v<G.hi)G.ok+=dt;if(G.v>.93)G.ok-=dt*.7;for(const q of G.calls)if(!q.done&&G.t>q.at+1.5){q.done=-1;G.mark(0)}if(G.t>=G.long){G.total=.72*cl(G.ok/G.all/.92)+.14*G.calls.filter(q=>q.done>0).length;G.rest=.35}},
    down(G){if(G.rest>0)return;G.v=cl(G.v-.17);G.stir=1;G.sound('splash')},
    call:G=>G.calls.find(q=>!q.done&&G.t>=q.at),
    extra(G){if(G.rest>0)return;const q=WORKS.cook.call(G);if(q){q.done=1;G.mark(1)}else{G.ok-=.5;G.mark(.3,'Too soon')}}}};
let WORK=null;
document.head.appendChild(document.createElement('style')).textContent='#hud .cell u{position:absolute;right:3px;top:2px;font-size:9px;line-height:1;letter-spacing:-1px;color:#ffd35c;text-decoration:none;text-shadow:0 0 2px #000,0 1px 2px #000;pointer-events:none}#hud .cell{position:relative}#hud .ghost.cell{position:fixed}#work{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(10,15,17,.34);touch-action:none;user-select:none;-webkit-user-select:none;color:#f7f8f3;cursor:pointer}#work .p{width:min(420px,calc(100vw - 24px));box-sizing:border-box;padding:14px 16px 16px;border-radius:12px;background:rgba(22,30,32,.97);cursor:default}#work h2{margin:0;font-size:18px}#work p{margin:3px 0 10px;font-size:13px;line-height:1.35;min-height:1.35em}#work canvas{position:static;inset:auto;display:block;width:100%;height:auto;border-radius:8px;background:#10181a}#work .b{display:flex;gap:8px;margin-top:10px}#work button{min-height:42px;padding:8px 14px;font-size:14px}#work .main{flex:1;background:#8a6420;font-weight:600}#work .call{background:#3f7d3a}#work .skip{background:transparent;border:1px solid rgba(255,255,255,.28)}#hud .make .two{display:flex;flex-direction:column;gap:4px;flex:none}';
/* begin working on one thing. It is paid for when it is finished */
function workOn(c,k){if(WORK||!c||c!==hero)return;if(!handsOf(c)){say(c,'I have no hands to make it with.');return}const kind=workOf(k),W=WORKS[kind],hearth=isHearth(makeAt),need=hearth?COOK[k].need:RECIPE[k];if(!ownCan(c,need))return;
  const box=el('div',null,document.body);box.id='work';box.setAttribute('role','dialog');box.setAttribute('aria-label',W.name);const p=el('div',null,box);p.className='p';el('h2',W.name+': '+(WEP[k]?WEP[k].n:capital(called(k))).toLowerCase(),p);const tell=el('p',W.tell+' Space or click.',p),q=document.createElement('canvas');q.width=776;q.height=360;p.append(q);const b=el('div',null,p);b.className='b';
  const G=WORK={c,k,kind,W,box,q,tell,hp:c.hp,x:c.x,marks:[],pops:[],place:makeAt,need,hearth,clock:0,over:0,
    mark(v,word){G.marks.push(v);G.pops.push({t:1,v,s:word||(v>=1?'Perfect':v>.5?'Good':v>0?'Close':kind==='cook'?'Missed it':'Missed')})},sound(n){c.swing=1;if(typeof SND!=='undefined'&&SND.play)SND.play(n,c.x,c.fl-50,{gap:.05})},aim(){W.aim&&W.aim(G)},
    end(){if(G.over)return;const s=G.total??G.marks.reduce((a,v)=>a+v,0)/G.of;G.finish(s>=SKILL.master?2:s>=SKILL.fine?1:0)},
    finish(f,why){if(G.over)return;G.over=1.7;G.fine=f;b.remove();const it=workDone(G,f),e=fineSay({type:k,fine:f});tell.textContent=why||(f?fineWord({type:k,fine:f})+'! '+capital(e)+'.':'A normal one. Nothing lost.');if(!it||why)shutWork()}};
  const main=el('button',W.press,b);main.className='main';if(kind==='cook'){G.add=el('button','Season (E)',b);G.add.onpointerdown=e=>{e.stopPropagation();e.preventDefault();G.over||W.extra(G)}}const skip=el('button','Just make it',b);skip.className='skip';skip.title='Stop here and take the normal one (Esc)';skip.onpointerdown=e=>e.stopPropagation();skip.onclick=e=>{e.stopPropagation();G.finish(0)};
  box.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();e.stopPropagation();if(G.over){shutWork();return}try{box.setPointerCapture(e.pointerId)}catch(x){}W.down(G)});for(const n of['pointerup','pointercancel'])box.addEventListener(n,e=>{e.stopPropagation();if(!G.over&&W.up)W.up(G)});for(const n of['click','contextmenu','wheel'])box.addEventListener(n,e=>{e.stopPropagation();if(n==='contextmenu')e.preventDefault()});
  W.start(G);let last=performance.now();const loop=n=>{if(WORK!==G)return;const dt=Math.min(.05,(n-last)/1000);last=n;workTick(G,dt);if(WORK===G)requestAnimationFrame(loop)};requestAnimationFrame(loop);workPaint(G)}
function workTick(G,dt){const c=G.c;if(G.over){if((G.over-=dt)<=0)shutWork();else workPaint(G);return}
  if(hero!==c||c.dead||!c.inv){shutWork();return}if(c.hp<G.hp-.02||c.bleed>0&&!G.bled&&(G.bled=1)&&c.hp<G.hp-.004){G.finish(0,'You were hurt.');return}G.hp=Math.max(c.hp,G.hp-.0004);/* people squeezing past do not push you away from your work */{const d=G.x-c.x;if(d&&Math.abs(d)<40&&!(c.limp>0)){for(const k in c.p){c.p[k].x+=d;c.p[k].px+=d}c.x+=d}}if(Math.abs(c.x-G.x)>60||G.place!=='hand'&&!objs.includes(G.place)){G.finish(0,'You moved away.');return}
  if(paused){workPaint(G);return}G.clock+=dt;G.W.tick(G,dt);for(const q of G.pops)q.t-=dt*1.4;G.pops=G.pops.filter(q=>q.t>0);if(G.stir)G.stir=Math.max(0,G.stir-dt*3);if(G.add){const on=!!G.W.call(G);G.add.classList.toggle('call',on)}workPaint(G)}
function shutWork(){const G=WORK;if(!G)return;WORK=null;G.box.remove();makeSig='';hudSig='';if(makeAt&&opened)drawMake()}
/* hand over what was made */
function workDone(G,f){const c=G.c,at=makeAt;if(hero!==c||!c.inv)return false;makeAt=G.place;const ok=makeOwn(c,G.k,f);makeAt=at;if(ok&&f)say(c,f>1?FOODS[G.k]?'I could sell this.':'My best work yet.':FOODS[G.k]?'That turned out well.':'That came out well.',3);return ok}
addEventListener('keydown',e=>{const G=WORK;if(!G)return;const k=e.key.toLowerCase(),eat=()=>{e.preventDefault();e.stopImmediatePropagation()};if(G.over){eat();if(!e.repeat)shutWork();return}
  if(k===' '||k==='enter'&&e.target.tagName!=='BUTTON'){eat();if(!e.repeat)G.W.down(G);return}if(k==='e'){eat();if(!e.repeat&&G.W.extra)G.W.extra(G);return}if(k==='escape'){eat();G.finish(0);return}if(k==='tab'||k==='shift'||k==='enter'){if(k!=='tab')return;e.stopImmediatePropagation();return}
  /* walking off means it can wait: take the normal one */
  if(['a','d','w','s','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){G.finish(0,'You moved away.');return}eat()},true);
addEventListener('keyup',e=>{const G=WORK;if(!G||e.key!==' ')return;e.preventDefault();e.stopImmediatePropagation();if(!G.over&&G.W.up)G.W.up(G)},true);
addEventListener('blur',()=>{const G=WORK;if(G&&!G.over&&G.W.up)G.W.up(G)});

/* ---- drawing it ---- */
function workPaint(G){const x=G.q.getContext('2d');x.save();x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,388,180);const R_=(c,a,b,w,h,r=3)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()},I=(k,a,b,s,rot=0)=>{x.save();x.translate(a,b);x.rotate(rot);x.drawImage(icon(k),-s/2,-s/2,s,s);x.restore()};
  const bar=(at,w,v,y=140)=>{R_('#2b383b',24,y,340,18,9);x.save();x.beginPath();x.roundRect(24,y,340,18,9);x.clip();R_('#6f5a22',24+340*(at-w),y,680*w,18,0);R_('#f0b93c',24+340*(at-w*.45),y,680*w*.45,18,0);x.restore();if(v!=null){R_('#fff',24+340*v-2,y-6,4,30,2)}};
  if(G.kind==='forge'){R_('#39464a',146,96,96,14,4);R_('#39464a',172,108,44,14,2);R_('#2b3639',158,120,72,8,3);x.fillStyle='#39464a';x.beginPath();x.moveTo(146,96);x.lineTo(118,99);x.lineTo(148,108);x.fill();I(G.k,196,70,60);const k=G.rest>.35?(G.rest-.35)/.2:0,a=G.rest>0?-.15+k*.2:-.95;x.save();x.translate(288,92);x.rotate(a);R_('#8a5c33',-74,-4,76,8,3);R_('#9fb0b8',-90,-17,24,34,4);x.restore();
    if(G.rest>.3&&G.marks[G.marks.length-1]>.5)for(let i=0;i<9;i++){const u=(.55-G.rest)/.25,A=-Math.PI*(i+.5)/9;x.fillStyle=i%2?'#ffd35c':'#ff9a3c';x.fillRect(196+Math.cos(A)*(14+60*u)-2,84+Math.sin(A)*(10+44*u)-2,4,4)}bar(G.at,G.w,WORKS.forge.pos(G))}
  else if(G.kind==='sew'){R_((G.need.leather?'#8a5630':'#cfc4ad'),44,34,300,40,8);R_(G.need.leather?'#6e4224':'#b9ad94',44,76,300,40,8);const X=i=>86+i*72;for(let i=0;i<G.of;i++){x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;for(const y of[62,88]){x.beginPath();x.arc(X(i)+(y>70?14:0),y,2.4,0,7);x.stroke()}}
    x.lineCap='round';for(let i=0;i<Math.min(G.marks.length,G.of);i++){x.strokeStyle=G.marks[i]>.5?'#fff3d0':'#b0584a';x.lineWidth=3.4;x.beginPath();x.moveTo(X(i),62);if(G.marks[i]>.5)x.lineTo(X(i)+14,88);else x.quadraticCurveTo(X(i)-12,84,X(i)+14,88);x.stroke()}
    if(G.n<G.of&&!(G.rest>0)){const i=G.n,u=G.v||0;x.strokeStyle='#fff3d0';x.lineWidth=2.4;x.beginPath();x.moveTo(X(i),62);x.lineTo(X(i)+14,88);x.quadraticCurveTo(X(i)+30,60-20*u,X(i)+22+30*u,48-26*u);x.stroke();x.strokeStyle='#dfe7ea';x.lineWidth=2.6;x.beginPath();x.moveTo(X(i)+22+30*u,48-26*u);x.lineTo(X(i)+38+30*u,34-26*u);x.stroke()}
    I(G.k,356,30,44);bar(G.at,G.w,G.v||0)}
  else{const h=G.v,t=G.clock;for(let i=0;i<7;i++){const a=130+i*20,f=10+h*18+4*Math.sin(t*9+i*2);x.fillStyle=i%2?'#ff9a3c':'#e0502c';x.beginPath();x.moveTo(a-8,130);x.quadraticCurveTo(a-6,130-f*.6,a,130-f);x.quadraticCurveTo(a+7,130-f*.5,a+8,130);x.fill()}R_('#2f3b3f',118,58,144,54,16);R_('#46555a',108,52,164,11,5);
    x.save();x.beginPath();x.ellipse(190,56,74,8,0,0,7);x.fillStyle=h>.93?'#4a2f22':h>G.hi?'#a8642c':'#b98a4a';x.fill();x.clip();for(let i=0;i<9;i++){const u=(t*(.7+h*1.6)+i*.37)%1;x.fillStyle='rgba(255,240,205,'+(.6*(1-u))+')';x.beginPath();x.arc(126+((i*53)%128),56+((i*7)%9)-4,1.5+u*4*(.4+h),0,7);x.fill()}x.restore();
    const A=t*2.2+(1-(G.stir||0))*0,sx=190+Math.sin(A+(G.stir||0)*7)*(22+30*(G.stir||0));x.strokeStyle='#a5743f';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(sx,54);x.lineTo(sx+20,8);x.stroke();const smoke=cl((h-G.hi)*3.4);for(let i=0;i<5;i++){const u=(t*.5+i*.2)%1;x.fillStyle=smoke>.05?'rgba(70,64,60,'+(.7*smoke*(1-u))+')':'rgba(240,245,245,'+(.2*(1-u))+')';x.beginPath();x.arc(150+i*20+Math.sin(t*2+i)*5,44-u*40,5+u*8,0,7);x.fill()}
    I(G.k,340,34,52);const q=G.W.call(G);if(q){x.fillStyle='#8fd27a';x.font='600 17px system-ui,sans-serif';x.textAlign='center';x.fillText('Season now!',60,40);I(G.need.spices?'spices':G.need.herbs?'herbs':'spices',60,66,36)}
    R_('#2b383b',24,140,340,18,9);x.save();x.beginPath();x.roundRect(24,140,340,18,9);x.clip();R_('#f0b93c',24+340*G.lo,140,340*(G.hi-G.lo),18,0);R_('#a03a28',24+340*.93,140,40,18,0);x.restore();R_('#fff',24+340*h-2,134,4,30,2);R_('rgba(255,255,255,.55)',24,170,340*cl(1-G.t/G.long),3,1)}
  if(G.of)for(let i=0;i<G.of;i++){x.fillStyle=i>=G.marks.length?'rgba(255,255,255,.2)':G.marks[i]>=1?'#ffd35c':G.marks[i]>.5?'#8fd27a':'#b0584a';x.beginPath();x.arc(24+7+i*18,14,5.5,0,7);x.fill()}
  x.textAlign='center';for(const q of G.pops){x.globalAlpha=Math.min(1,q.t*2);x.fillStyle=q.v>=1?'#ffd35c':q.v>.5?'#a9e397':'#f0a08f';x.font='700 19px system-ui,sans-serif';x.fillText(q.s,G.kind==='cook'?72:G.kind==='forge'?84:194,(G.kind==='sew'?22:104)-14*(1-q.t));}x.globalAlpha=1;
  if(G.over){R_('rgba(16,24,26,.9)',0,0,388,180,8);I(G.k,194,74,100);x.fillStyle=G.fine?'#ffd35c':'#cfd6d2';x.font='700 22px system-ui,sans-serif';x.fillText(G.fine?'★'.repeat(G.fine)+' '+fineWord({type:G.k,fine:G.fine}):'Done',194,158)}x.restore()}
