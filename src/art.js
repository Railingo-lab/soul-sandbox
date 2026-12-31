/* ================= the pictures Grok drew =================
   Every grown person gets one of these looks: same sex, nearest skin and hair, so families still look alike.
   The pictures show close up on healthy, awake people. The game draws the same person itself, in the same colours, when they are
   far away, hurt, in armour, asleep or missing a part. Pictures from Load models go on top of the look with the same number. */
const ARTPX=8,ARTTILT=Math.atan2(1.5,17),ARTPARTS=['head','neck','torso','upper-arm','lower-arm','upper-leg','lower-leg'],ARTIMG={},ARTOF=new WeakMap(),ARTAS=new WeakMap();
const artRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),artGap=(a,b)=>{if(!a||!b||a[0]!=='#'||b[0]!=='#')return a||b?90:0;const p=artRgb(a),q=artRgb(b);return Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])+Math.abs(p[2]-q[2])};
/* which look someone has: [number, sex, skin, hair, hair style, clothes, seed, parts] */
function artLook(c){const A=ART[c.species];if(!A)return null;const key=c.species+c.sex+c.skin+c.hair,o=ARTOF.get(c.p);if(o&&o.key===key)return o.L;
  let l=A.l.filter(L=>L[1]===c.sex);if(!l.length)l=A.l;const hair=c.hair||chrPick(chrRace(c.species).hair,c.id+7),d=l.map(L=>artGap(L[2],c.skin)+artGap(L[3],hair)*.8),m=Math.min(...d)+45,n=l.filter((L,i)=>d[i]<=m),L=n[Math.floor(chrHash(c.id*1.7+5)*n.length)];
  ARTOF.set(c.p,{key,L});return L}
/* the sheets are unpacked the first time that people is seen, at half and quarter size, which is plenty for the closest zoom */
function artSheet(s){const A=ARTIMG[s];if(A)return A.big?A:null;const o=ARTIMG[s]={};const I=new Image();I.onload=()=>{const half=(src,w,h)=>{const q=document.createElement('canvas');q.width=w/2;q.height=h/2;const x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w/2,h/2);return q};
    const big=half(I,I.width,I.height);o.small=half(big,big.width,big.height);o.dark={};o.sash={};o.big=big};I.src=ARTSHEET[s];return null}
function artDark(o,small){const k=small?'small':'big';if(o.dark[k])return o.dark[k];const s=o[k],q=document.createElement('canvas');q.width=s.width;q.height=s.height;const x=q.getContext('2d');x.drawImage(s,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(0,0,0,.15)';x.fillRect(0,0,q.width,q.height);return o.dark[k]=q}
/* one picture with its joint at 0,0 */
function artPut(o,r,far,I){cg.imageSmoothingEnabled=true;cg.imageSmoothingQuality='high';if(I){cg.drawImage(I,-r[4]/ARTPX,-r[5]/ARTPX,r[2]/ARTPX,r[3]/ARTPX);return}const small=cam.z*(devicePixelRatio||1)<1.7,S=far?artDark(o,small):small?o.small:o.big,k=small?4:2;cg.drawImage(S,r[0]/k,r[1]/k,r[2]/k,r[3]/k,-r[4]/ARTPX,-r[5]/ARTPX,r[2]/ARTPX,r[3]/ARTPX)}
/* only the part of the picture between these edges; clipping does the same but is slow */
function artCut(o,r,far,x0,y0,x1,y1){const L=-r[4]/ARTPX,U=-r[5]/ARTPX;x0=Math.max(x0,L);y0=Math.max(y0,U);x1=Math.min(x1,L+r[2]/ARTPX);y1=Math.min(y1,U+r[3]/ARTPX);if(x1<=x0||y1<=y0)return;cg.imageSmoothingEnabled=true;cg.imageSmoothingQuality='high';const small=cam.z*(devicePixelRatio||1)<1.7,S=far?artDark(o,small):small?o.small:o.big,k=(small?4:2)/ARTPX;cg.drawImage(S,(x0-L)/k+r[0]/(k*ARTPX),(y0-U)/k+r[1]/(k*ARTPX),(x1-x0)/k,(y1-y0)/k,x0,y0,x1-x0,y1-y0)}
const ARTSASH=['#2f9e8f','#5b57b8','#8f4a30','#4c9440','#c0508a','#c8403a','#d9742b','#8a4fa0'];
/* the painted sash takes the colour of the kingdom */
function artTorso(o,n,r,rc){if(!rc||rc[0]!=='#')return null;const key=n+rc;if(o.sash[key]!==undefined)return o.sash[key];const w=r[2]>>1,h=r[3]>>1,q=document.createElement('canvas');q.width=w;q.height=h;const x=q.getContext('2d',{willReadFrequently:true});x.drawImage(o.big,r[0]/2,r[1]/2,w,h,0,0,w,h);let D;try{D=x.getImageData(0,0,w,h)}catch{return o.sash[key]=null}const d=D.data;
  /* the sash is what crosses the middle of the chest and is not the cloth */
  const at=(X,Y)=>{const i=(Y*w+X)*4;return[d[i],d[i+1],d[i+2]]},gap=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]),top=Math.floor(r[5]/2),X=w>>1,H=42*4;let s=null;const cloth=at(Math.min(w-1,Math.round(w*.62)),Math.min(h-1,Math.round(top+H*.6)));
  for(let y=Math.round(top+H*.2);y<top+H*.6;y++){const a=at(X,y);if(gap(a,cloth)>60&&a[0]+a[1]+a[2]>150&&gap(a,at(X,Math.min(h-1,y+3)))<12&&gap(a,at(X,y+7))<12){s=a;break}}
  if(!s)return o.sash[key]=null;const to=artRgb(rc);for(let i=0;i<d.length;i+=4)if(gap([d[i],d[i+1],d[i+2]],s)<36){d[i]=to[0];d[i+1]=to[1];d[i+2]=to[2]}x.putImageData(D,0,0);return o.sash[key]=q}
/* the look's own colours, for when the game draws the person */
{const look1=chrLook;chrLook=function(c){const L=artLook(c);if(!L||chrPreview.get(c.p))return look1(c);const key=L[0]+c.species;let q=ARTAS.get(c);if(!q||q.artKey!==key){q=Object.create(c,{skin:{value:L[2]},hair:{value:L[3]||null},hairStyle:{value:L[4]},cloth:{value:L[5]},id:{value:L[6]},artKey:{value:key}});ARTAS.set(c,q);chrLooks.delete(c.p)}const K=look1(q);K.look=L;return K}}
function artFor(c,K,lod){if(!K.look||lod<2||K.kid||K.elder||K.arm||K.boot||K.wear!=='|||'||K.st||c.gold>0)return null;for(const k in c.lost)return null;return artSheet(c.species)}
const artPart=(c,K,i)=>ART[c.species].r[K.look[7][i]],artOwn=(c,K,i)=>{const m=MODEL[c.species];return m&&m[K.look[0]]&&m[K.look[0]][ARTPARTS[i]]};
function artBone(c,K,o,i,a,b,far){cg.save();cg.translate(a.x,a.y);cg.rotate(Math.atan2(b.y-a.y,b.x-a.x)-1.5708);cg.scale(c.face,1);artPut(o,artPart(c,K,i),far,artOwn(c,K,i));cg.restore()}
function artArm(c,K,p,far){const o=K.art,n=p.neck,e=far?p.elA:p.elB,h=far?p.haA:p.haB,a={x:n.x+(e.x-n.x)*.08,y:n.y+(e.y-n.y)*.08};artBone(c,K,o,4,e,h,far);artBone(c,K,o,3,a,e,far);if(K.O.joints)chrDot(e.x,e.y,K.aw*.7,K.eye)}
function artLeg(c,K,p,far){const o=K.art,k=far?p.knA:p.knB,f=far?p.ftA:p.ftB,h=p.hip,r=artPart(c,K,6),I=artOwn(c,K,6),w=K.lw,C=far?K.far:K.near;artBone(c,K,o,5,h,k,far);if(I)return artBone(c,K,o,6,k,f,far);
  /* the boot turns less than the shin, so it stays flat on the ground */
  let a=Math.atan2(f.y-k.y,f.x-k.x)-1.5708;if(a<-3.1416)a+=CHR_TAU;const up=c.limp<=0&&c.pose!=='lie',sole=(r[3]-r[5])/ARTPX,oy=sole-w*1.15-1.6,cut=oy-w*.9-1.4;
  chrLimb(k.x,k.y,k.x+(f.x-k.x)*.84,k.y+(f.y-k.y)*.84,w*.92,w*.78,C.leg,C.legE,2);
  cg.save();cg.translate(k.x,k.y);cg.rotate(a);cg.scale(c.face,1);artCut(o,r,far,-20,-20,20,cut);cg.restore();
  cg.save();cg.translate(f.x,f.y-(up?w*.6:0));cg.rotate(up?a*.6:a);cg.scale(c.face,1);/* the soles of these were cut off in the pictures */if(K.race==='elf'||K.race==='alien'||K.race==='human'&&K.look[0]<=10){chrDraw(C.F,2);cg.restore();return}cg.translate(0,-oy);artCut(o,r,far,-30,oy-w*.9-1.6,50,oy-w*.9+38.4);cg.restore()}
function artBody(c,K,p,mood,lod){const o=K.art,m=K.m,dx=p.hip.x-p.neck.x,dy=p.hip.y-p.neck.y,hz=(1+(1-(c.sz||1))*.55)*m.headSize;
  artLeg(c,K,p,true);artArm(c,K,p,true);
  cg.save();cg.translate(p.neck.x,p.neck.y);cg.rotate(Math.atan2(-dx,dy));cg.scale(c.face,1);const r=artPart(c,K,2),I=artOwn(c,K,2)||artTorso(o,K.look[7][2],r,K.rc);
  /* the pictures all wear a sash; people without a kingdom have none, so the game draws those */
  if(I||K.race==='zombie')artPut(o,r,false,I);else chrDraw(K.torso,lod);if(K.core)chrDot(K.tw*.5,K.core,2.5,K.eye);cg.restore();
  if(K.race==='zombie')rotBody(c,p);artLeg(c,K,p,false);
  if(headless(c,p,K,lod))return;
  cg.save();cg.translate(p.neck.x,p.neck.y);cg.rotate(Math.atan2(p.head.y-p.neck.y,p.head.x-p.neck.x)+1.5708);{const q=artPart(c,K,1);cg.translate(0,-(q[3]-q[5]*2)/ARTPX+1);artPut(o,q,false,artOwn(c,K,1))}cg.restore();
  cg.save();cg.translate(p.head.x,p.head.y);cg.rotate(Math.atan2(p.head.y-p.neck.y,p.head.x-p.neck.x)+1.5708);cg.scale(c.face,1);
  const own=artOwn(c,K,0);if(own||!K.hat&&mood===(K.R.head.mood||'calm')){cg.save();cg.rotate(-ARTTILT);artPut(o,artPart(c,K,0),false,own);cg.restore();cg.scale(hz*m.headW,hz*m.headH)}else{cg.scale(hz*m.headW,hz*m.headH);chrDraw(K.head,lod);chrFace(c,K,mood,lod);chrDraw(K.front,lod)}
  if(K.race==='zombie')rotFace(c);if(c.gear.head){cg.translate(0,K.hatY);drawHat(c.gear.head)}cg.restore()}
/* a whole loaded set takes the place of the look with its number; a set with a new number joins in */
{const model1=modelOf;modelOf=function(c){const A=ART[c.species],m=MODEL[c.species];if(!A||!m)return model1(c);const full=Object.keys(m).filter(k=>PARTS.every(p=>m[k][p]));if(!full.length)return null;const n=A.l.length,more=full.filter(k=>+k>n||+k<1),x=c.id%(n+more.length);if(x>=n)return m[more[x-n]];const L=artLook(c),k=L&&String(L[0]);return full.includes(k)?m[k]:null}}
/* the browser may still hold Grok's pictures from Load models. They are part of the game now, so let the space go */
{const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i+=97)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return(s.length*31+h)>>>0};
  try{for(const k of Object.keys(localStorage))if(k.startsWith('soul-model:')&&ARTKNOWN.has(hash(localStorage.getItem(k)))){localStorage.removeItem(k);const q=k.slice(11).match(/^([a-z]+?)(?:-(\d+))?-(.+)\.\w+$/);if(q){const n=q[2]||'1',drop=()=>{const m=MODEL[q[1]];if(m&&m[n]){delete m[n][q[3]];if(!Object.keys(m[n]).length)delete m[n];if(!Object.keys(m).length)delete MODEL[q[1]]}};drop();setTimeout(drop,1500)}}}catch{}}
