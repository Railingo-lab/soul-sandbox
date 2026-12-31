/* ================= crouching =================
   Hold S on solid ground (S still drops through planks and climbs down), or hold C anywhere you can stand.
   A ceiling that is too low keeps you down until you are out from under it. */
const CROUCH={speed:.5,   /* share of walking speed */
  gap:54,                 /* lowest gap that fits, for a grown body: three blocks as the player lays them */
  stand:80,               /* below this you have to crouch */
  squat:98,               /* how tall a crouching body is in the open; it bends lower under a low ceiling */
  tall:132,               /* a grown body standing straight; between the two it bows its head */
  seen:.55};              /* how far away monsters and zombies notice you, as a share of the usual */
const ducking=c=>c===hero&&!!c.duck;
/* the free height above a spot, up to most */
function roomUp(x,y,most=132,from=44){for(let h=from;h<=most+CS;h+=CS)if(SOLID(at_(x,y-h)))return Math.max(0,Math.min(most,y-(Math.floor((y-h)/CS)+1)*CS));return most}
/* the lowest ceiling over the body; a column that is wall all the way down is not a ceiling */
function headRoom(c,ahead=0){const k=c.sz||1,most=CROUCH.tall*k;let r=most;for(const d of[-9,0,9,...ahead?[ahead]:[]]){const q=roomUp(c.x+d*k,c.fl,most,44*k);if(q>=CROUCH.gap*k-4&&q<r)r=q}return r}
function duckStep(c,dn,climbing,wet){const k=c.sz||1,f=holdAt(c,c.x,c.fl,floorAt(c.x,c.fl-38*k,null,true)),down=!(c.hvy>0||c.hvy<0)&&f<=c.fl+9,room=headRoom(c),plank=at_(c.x,f+2)===M.platform;
  c.duck=!climbing&&(room<CROUCH.stand*k||down&&!wet&&!crawling(c)&&(!!keys.c||dn&&!plank));
  const want=climbing||!down&&!c.duck?CROUCH.tall:Math.min(c.duck?CROUCH.squat:CROUCH.tall,Math.min(room,headRoom(c,c.face*26))/k);c.stoop=(c.stoop??CROUCH.tall)+cl(want-(c.stoop??CROUCH.tall),-7,6)}
/* is there room for a crouched body one step ahead? */
function duckWall(c,x){const k=c.sz||1,f=floorAt(x,c.fl-38*k,null,true);return roomUp(x,Math.min(f,c.fl),CROUCH.tall*k,4)<CROUCH.gap*k-4}
const BENDS=[[130,58.6,41,17],[98,30,38.5,15.5],[80,28,29,10],[54,22,15,3.5]];
const noLeap=c=>headRoom(c)<112*(c.sz||1);
{const targets2=targets,unstick2=unstick,tick2=hudTick,see=(a,b,q)=>a+(b-a)*q;
  /* the drawn people and the picture models both follow these joints */
  targets=function(c){const t=targets2(c);if(c!==hero||!(c.stoop<129)||crawling(c)||c.pose!=='stand'||c.alt>12)return t;
    const H=Math.max(54,c.stoop),f=c.face,G=c.fl,w=cl((130-H)/32),mv=c.walk>0;
    /* total height, then hip above the ground, neck above the hip, head above the neck */
    let i=0;while(i<2&&H<BENDS[i+1][0])i++;const A_=BENDS[i],B_=BENDS[i+1],q=cl((A_[0]-H)/(A_[0]-B_[0])),hip=see(A_[1],B_[1],q),ny=see(A_[2],B_[2],q),hy=see(A_[3],B_[3],q),nx=Math.sqrt(42*42-ny*ny),hx=Math.sqrt(17*17-hy*hy)*w+1.5*(1-w);
    const n0=t.neck,X=c.x-f*nx*.5*w,Y=G-hip+(mv?Math.abs(Math.sin(c.ph))*1.5:0);t.hip=[X,Y];t.neck=[X+f*see(4,nx,w),Y-ny];t.head=[t.neck[0]+f*hx,t.neck[1]-hy];
    for(const [kn,ft,o] of[['knA','ftA',0],['knB','ftB',Math.PI]]){const s=mv?Math.sin(c.ph+o)*see(18,11,w)*f:f*(o?9:-9),x=c.x-f*4*w+s,y=G-(mv?Math.max(0,Math.cos(c.ph+o))*see(9,5,w):0),r=ik(X,Y,x,y,30,30,-f);t[kn]=[r[0],r[1]];t[ft]=[r[2],r[3]]}
    const [x,y]=t.neck,sw=mv?Math.sin(c.ph)*7:0;
    for(const [el_,ha,d,s] of[['elA','haA',9,-sw],['elB','haB',c.hold?20:14,sw]]){const x0=t[ha][0]-n0[0],y0=t[ha][1]-n0[1];let hx_,hy_;if(ha==='haB'&&c.reach){hx_=c.reach.x;hy_=c.reach.y}else{hx_=x+see(x0,f*(d+s),w);hy_=Math.min(G-5,y+see(y0,c.hold&&ha==='haB'?18:30,w))}
      const r=ik(x,y,hx_,hy_,22,22,f);t[el_]=[r[0],Math.min(G-4,r[1])];t[ha]=[r[2],r[3]]}
    return t};
  /* taking over someone in a low place makes them crouch instead of breaking the ceiling */
  unstick=function(c){const k=c.sz||1,r=roomUp(c.x,c.fl,CROUCH.tall*k,14);c.duck=false;c.stoop=Math.min(CROUCH.tall,r/k);return r>=CROUCH.gap*k&&r<104*k?false:unstick2(c)};
  hudTick=function(){tick2();const c=hero;if(c&&!c.ghost&&c.duck&&hb.what)hb.what.textContent+=', crouching'}}
