/* ================= doors =================
   The world still stores a door as "door" squares, so walls, saves, zombies and
   repairs all keep working. This block finds each group of door squares and
   treats it as ONE door: it swings open, closes behind you, cracks and breaks whole.
   To give doors new art, replace doorArt() only. */
const DOOR_=M.door,DOORS=new Map(),PROPPED=new Set(),DOORH=14;let DOORSEEN=[],doorT=0;
const doorOpenAt=i=>{for(const d of DOORSEEN)if(d.o>.45||d.kind==='plain'){const X=i%CW,Y=(i-X)/CW;if(X>=d.a&&X<d.a+d.w&&Y>=d.b&&Y<d.b+d.h)return d.o>.45}return false};
function doorForget(){DOORS.clear();DOORSEEN=[]}
/* the home a door belongs to, and which side of it */
function doorHome(d){if(d.homeT>time&&d.homeT<time+3)return d.home;d.homeT=time+2;const x=(d.a+d.w/2)*CS,y=(d.b+d.h)*CS;return d.home=homes.find(h=>x>h.x0-14&&x<h.x1+34&&Math.abs(h.y-y)<30)||null}
function findDoors(){const [x0,x1,b0,b1]=vis,got=[],used=new Set(),A=Math.max(0,x0-8),B=Math.min(CW,x1+8),C=Math.max(0,b0-20),D=Math.min(CH,b1+20);
  for(let y=C;y<D;y++)for(let i=y*CW+A,e=y*CW+B;i<e;i++){if(T[i]!==DOOR_||used.has(i))continue;const a=i%CW;let w=1,h=1;while(w<12&&a+w<CW&&T[i+w]===DOOR_&&!used.has(i+w))w++;
    row:while(h<40&&y+h<CH){for(let q=0;q<w;q++)if(T[i+h*CW+q]!==DOOR_)break row;h++}
    for(let q=0;q<h;q++)for(let p=0;p<w;p++)used.add(i+q*CW+p);
    let d=DOORS.get(i);if(!d||d.w!==w||d.h!==h)d={i,a,b:y,w,h,o:0,dir:1,hold:0,kind:h<8||w>h?'plain':w<4?'side':'front'};d.t=time;got.push(d)}
  /* a door that lost a piece falls as a whole */
  if(!NET.client)for(const d of DOORSEEN)if(d.kind!=='plain'&&!got.includes(d)){const left=[];for(let q=0;q<d.h;q++)for(let p=0;p<d.w;p++){const j=d.i+q*CW+p;if(T[j]===DOOR_)left.push(j)}
    if(left.length<d.w*d.h){const h=doorHome(d);if(h&&(!h.done||h.plan_))continue;for(const j of left)put(j,0);PROPPED.delete(d.i);const x=(d.a+d.w/2)*CS;if(left.length){splash(x,(d.b+d.h*.6)*CS,'#86582f',14);const at=got.findIndex(g=>left.includes(g.i));if(at>=0)got.splice(at,1)}if(h&&!h.pub&&!h.ruin){h.doorOut=(h.doorOut||0)|(x<h.x?1:2);h[x<h.x?'dl':'dr']=null}}}
  for(const d of got)DOORS.set(d.i,d);if(DOORS.size>900)for(const [k,d] of DOORS)if(!got.includes(d))DOORS.delete(k);return got}
/* doors open for whoever comes close, and shut again behind them */
function doorStep(dt){for(const d of DOORSEEN){if(d.kind==='plain')continue;const x=(d.a+d.w/2)*CS,top=d.b*CS,bot=(d.b+d.h)*CS,r=d.w*CS/2+26,near_=(X,Y)=>Math.abs(X-x)<r&&Y>top+20&&Y<bot+16;let who=null;
    for(const c of chars)if(!c.dead&&alive(c)&&!(c.limp>0)&&!(c.arr>0)&&near_(c.x,c.fl)&&(c===hero||c.walk>0||Math.abs(c.x-x)<r-16)){who=c;break}
    if(!who)for(const o of objs)if(o.beast&&!o.holder&&near_(o.x,o.y+(o.r||0))){who=o;break}
    if(!who)for(const f of foes)if(!f.dead&&f.kind!=='ghost'&&near_(f.x,f.y)){who=f;break}
    if(who){if(d.o<.05)d.dir=who.x<x?1:-1;d.hold=.45}else d.hold-=dt;
    d.o=cl(d.o+(d.hold>0||PROPPED.has(d.i)?5.5:-3.2)*dt)}}
/* E beside a door: leave it standing open, or let it shut */
function useDoor(c){let b=null,bd=62;for(const d of DOORSEEN){if(d.kind==='plain')continue;const x=(d.a+d.w/2)*CS,q=Math.abs(x-c.x);if(q<bd&&c.fl>d.b*CS&&c.fl<(d.b+d.h)*CS+20){bd=q;b=d}}if(!b)return false;const on=!PROPPED.has(b.i);if(on)PROPPED.add(b.i);else PROPPED.delete(b.i);fx.push({x:(b.a+b.w/2)*CS,y:b.b*CS-8,vx:0,vy:-.4,t:1.4,text:on?'left open':'will shut',col:'#f7f8f3'});return true}
/* how a door looks. d.o runs from 0 (shut) to 1 (open), d.dir is the side it swings to */
const DOORLOOK={cottage:{a:'#8a5a32',b:'#734723',e:'#4a2d16',m:'#4b5054',k:'#d9a93a'},keep:{a:'#6f4a2b',b:'#5b3a20',e:'#352010',m:'#3a4046',k:'#b9c0c4'},metal:{a:'#8b9aa4',b:'#74838d',e:'#46525a',m:'#c5d0d6',k:'#5fd6c8',slide:1},dome:{a:'#a7dbe0',b:'#86c3cc',e:'#4d8f9c',m:'#e6fbff',k:'#b7a9e6',slide:1}};
function doorArt(d,h){const S=DOORLOOK[h&&h.st]||DOORLOOK.cottage,X=d.a*CS,Y=d.b*CS,W_=d.w*CS,H=d.h*CS,o=d.o*d.o*(3-2*d.o),f=(c,x,y,w,q)=>{g.fillStyle=c;g.fillRect(x,y,w,q)};
  if(d.kind==='plain'){f(S.e,X,Y,W_,H);for(let y=0;y<H;y+=10)f(y%20?S.a:S.b,X+1,Y+y+1,W_-2,8);return}
  const c0=X+W_/2,hit=h?h[c0<h.x?'dl':'dr']:null,shake=h&&h.bangT&&time-h.bangT<.25&&hit!=null?Math.sin(time*60)*2:0,hurt=hit!=null?1-Math.max(0,hit)/DOORHP:0;
  /* the opening behind it, with a frame round it */
  f('rgba(38,25,17,'+(.35+.35*o)+')',X,Y,W_,H);
  if(S.slide){const y=-o*(H-14);g.save();g.beginPath();g.rect(X-4,Y,W_+8,H);g.clip();f(S.e,X,Y+y,W_,H);f(S.a,X+2,Y+y+2,W_-4,H-4);f(S.b,X+W_/2,Y+y+2,W_/2-2,H-4);f(S.m,X+2,Y+y+H*.2,W_-4,3);f(S.m,X+2,Y+y+H*.78,W_-4,3);f(S.k,X+W_/2-3,Y+y+H*.46,6,16);g.restore()}
  else if(d.kind==='side'){const u=d.dir,hx=u>0?X+W_:X,len=58*o,th=W_-4-(W_-11)*o,sx=(u>0?X+W_-2-th:X+2)+shake;
    if(len>3){/* the face of the door, swung into view */const far=5*o,pt=(k,v)=>[hx+u*len*k,Y+5+(H-7)*v+(v-.5)*far*2*k],quad=(c,k0,v0,k1,v1)=>{g.fillStyle=c;g.beginPath();g.moveTo(...pt(k0,v0));g.lineTo(...pt(k1,v0));g.lineTo(...pt(k1,v1));g.lineTo(...pt(k0,v1));g.fill()};
      quad(S.e,0,0,1,1);for(let i=0;i<4;i++)quad(i%2?S.a:S.b,i/4+.02,.012,(i+1)/4-.015,.988);quad(S.m,0,.14,.82,.175);quad(S.m,0,.8,.82,.835);const kx=pt(.86,.52);g.fillStyle=S.k;g.beginPath();g.arc(kx[0],kx[1],3.4,0,7);g.fill()}
    f(S.e,sx,Y+4,th,H-5);f(S.a,sx+1.5,Y+5,th/2-1,H-8);f(S.b,sx+th/2+.5,Y+5,th/2-2,H-8);for(const v of[.15,.48,.81])f(S.m,sx,Y+H*v,th,5);
    if(o<.6){f(S.k,sx-3,Y+H*.55,3,9);f(S.k,sx+th,Y+H*.55,3,9)}
    if(hurt>.15){g.strokeStyle='#24140a';g.lineWidth=1.6;for(let n=0;n<Math.ceil(hurt*6);n++){const y=Y+H*(.2+((n*.37)%.65));g.beginPath();g.moveTo(sx+2,y);g.lineTo(sx+th*.55,y+7);g.lineTo(sx+th*.35,y+14);g.lineTo(sx+th-2,y+22);g.stroke()}}}
  else{const n=d.w>6?2:1,lw=W_/n;for(let i=0;i<n;i++){const left=n===1?d.dir>0:i===0,w=(lw-2)*(1-.84*o),x=(left?X+i*lw+1:X+(i+1)*lw-1-w)+shake;f(S.e,x,Y+3,w,H-4);const m=Math.max(2,Math.round(lw/14));for(let q=0;q<m;q++)f(q%2?S.a:S.b,x+1+q*(w-2)/m,Y+5,(w-2)/m-1,H-8);f(S.m,x,Y+H*.15,w*.85,5);f(S.m,x,Y+H*.8,w*.85,5);g.fillStyle=S.k;g.beginPath();g.arc(left?x+w*.86:x+w*.14,Y+H*.54,3.4,0,7);g.fill();
      if(hurt>.15){g.strokeStyle='#24140a';g.lineWidth=1.8;for(let q=0;q<Math.ceil(hurt*5);q++){const y=Y+H*(.2+((q*.37)%.65));g.beginPath();g.moveTo(x+w*.2,y);g.lineTo(x+w*.5,y+9);g.lineTo(x+w*.75,y+4);g.stroke()}}}}
  f(S.e,X-3,Y-1,W_+6,6);f(S.m,X-1,Y+H-3,W_+2,3)}
/* near the camera the squares are hidden and the door is drawn; far away the squares do */
delete TILE[DOOR_];const doorPal=[...new Set([RGB[DOOR_],...PAL.map(p=>p[DOOR_])])].map(q=>[q,q[3]??255]);
{const cells0=drawCells,tiles0=drawTiles,step0=step,barred0=barred,use0=useTool,pour0=pour,land0=landscape,undo0=unsnap;
  drawCells=function(){const near_=cam.z>=.3;for(const [q,a] of doorPal)q[3]=near_?0:a;cells0()};
  drawTiles=function(){tiles0();if(cam.z<.3){DOORSEEN=[];return}DOORSEEN=findDoors();for(const d of DOORSEEN)doorArt(d,doorHome(d))};
  step=function(){step0();doorStep(1/60)};
  /* an open door stops nobody */
  barred=function(c,u){const h=barred0(c,u);if(!h||!PROPPED.size)return h;for(const i of PROPPED){const d=DOORS.get(i),a=i%CW,b=(i-a)/CW;if(T[i]!==DOOR_){PROPPED.delete(i);continue}if(Math.abs((a+(d?d.w:2)/2)*CS-c.x)<50&&c.fl>b*CS&&c.fl<(b+DOORH)*CS+30)return null}return h};
  /* the Door material hangs one whole door on the floor under the pointer */
  useTool=function(){if(!(tool&&tool.kind==='Materials'&&tool.id==='door'))return use0();const a=cl(2*Math.floor(mouse.x/CS/2),2,CW-4),y=Math.min(floorAt(a*CS+5,mouse.y-20),floorAt(a*CS+15,mouse.y-20)),b=Math.round(y/CS)-DOORH,all=[];if(b<2)return;for(let q=0;q<DOORH;q++)for(let p=0;p<2;p++){const i=(b+q)*CW+a+p,t=T[i];if(t&&t!==M.wallpaper&&t!==M.leaves&&PH[t]!==3){hint.textContent='There is no room for a door here.';return}all.push(i)}for(const i of all)put(i,DOOR_);splash(a*CS+10,y-6,'#b9a789',6)};
  landscape=function(){doorForget();PROPPED.clear();return land0()};unsnap=function(s){doorForget();return undo0(s)}}
