/* ================= play together =================
   One PC keeps the world (the host). It runs everything: people, monsters, water, fire, towns.
   Every other PC runs the full game for one person only, the one its player lives in, and is shown the rest.
   Both sides look for what they changed and send that, so new fields and new things travel without extra work:
     host to player   people, monsters, things, land, air, sounds, sparks and news near that player
     player to host   their own body and bag, what they dug or built, what they did to others ("I hit this one")
   lan-host.ps1 passes the messages on. First byte: which player. Second byte: what kind (below 10 belongs to that program). */
const LAN={port:8321,every:3,      /* send every 3rd step, 20 times a second */
  busy:6,everyBusy:5,              /* and every 5th step with more than 6 others */
  near:1500,                       /* what is this close is sent every time, the rest in turn */
  turns:24,                        /* how many turns until everything far away was looked at */
  land:[104,74],                   /* squares of land around each player that are compared every time */
  slab:10,                         /* rows of the whole land compared each time, in turn */
  ease:.34,snap:260,               /* how others glide to where they are, and when they jump instead */
  lag:40};                         /* wait for a slow computer after this many unanswered messages */
{
const N=NET;N.V=41;N.me=null;N.port=LAN.port;N.stats={out:0,in:0,ms:0,n:0,patch:{}};
const te=new TextEncoder(),td=new TextDecoder();
let ws=null,peers=new Map(),reg_=new Map(),ids=new WeakMap(),nextId=1,SEQ=1,tickNo=0,stepNo=0,SH=null,slabY=0,joinNo=0,fxSeen=new WeakSet(),turn=0,who=[],myNid=0,myM=null,mail=[],hostNews='',addresses=[],uidStep=1e6;
/* every kind of thing that is shared: how to get the list and put it back */
const LISTS={c:[()=>chars,v=>chars=v],f:[()=>foes,v=>foes=v],o:[()=>objs,v=>objs=v],d:[()=>darts,v=>darts=v],s:[()=>shots,v=>shots=v],k:[()=>blackShots,v=>blackShots=v],
  h:[()=>homes,v=>homes=v],t:[()=>trees,v=>trees=v],w:[()=>towns,v=>towns=v],m:[()=>mines,v=>mines=v],r:[()=>realms,v=>realms=v]};
const FLY={d:1,s:1,k:1},SLOW={h:1,t:1,w:1,m:1,r:1};
/* smaller tables, sent whole when they change */
const WHOLE=['raids','links','villages','zones','shafts','ruins','dens','rels','laws','propped','happen','webs','timber','wires','swires','research','elements'];
/* what never needs to travel */
const S_=(...a)=>new Set(a.join(' ').split(' '));
const SKIP={c:S_('memory why ties inv hcd digT scan trek warm heatT heat stuck path pushT nextT hungT typeT tooT seenDead ax0 hinted boom lx'),f:S_('p tr look cd ph fl bond memory need trait age life bag hvy grip go spin jam off spit rest pw bk call hx hy tome lord'),o:S_('jolt x0 bt sq was still ground heat pop claim lift goal goalN goalV fedT biteT barkT findT comeT love bredT prey'),d:S_('hit'),s:S_('hit'),k:S_('hit'),h:S_('bangT homeT'),t:S_('gt y'),w:S_('zz'),m:S_('zz'),r:S_('zz'),
  mine:S_('net player scan trek warm heatT digT hcd boom')};
/* small clocks: sent in halves, so that they do not change on every step */
const CLOCK=S_('sayT limp burn frozen web venom hitT wait hurt atk ward allyT tm lost castT sham swing fuse busy left run_ sick bleed alt air');
/* animation, which only the one who runs a body decides */
const ANIM=S_('p x fl y ph walk reach aim swing strike drawn arc m px py mv');
const BODY_=S_('p x fl y ph walk reach aim swing strike drawn arc m act hold inv at face bed claim pose net run duck stoop hvy climb jump memory uidx');
const ADD=S_('hp vx vy life mood'),BAGS=S_('bag need bond res');
const plainObj=v=>v!==null&&typeof v==='object'&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
/* ---- a value to plain JSON and back. Shared things become a number, tables a name ---- */
function enc(v,d=0){switch(typeof v){case'number':return Number.isInteger(v)?v:v!==v?null:v===Infinity?{$i:1}:v===-Infinity?{$i:-1}:Math.round(v*1000)/1000;case'string':case'boolean':return v;case'object':break;default:return undefined}
  if(v===null)return null;const id=ids.get(v);if(id)return{$:id};const x=OUTER.get(v);if(x)return{$x:x};if(v===hero&&v.ghost||d>6)return undefined;
  if(Array.isArray(v))return v.map(q=>enc(q,d+1)??null);if(v instanceof Set)return{$s:[...v].map(q=>enc(q,d+1)??null)};if(v instanceof Map)return{$m:[...v].map(([a,b])=>[enc(a,d+1)??null,enc(b,d+1)??null])};
  if(ArrayBuffer.isView(v))return{$t:[v.constructor.name,Array.from(v)]};if(v.nodeType||v instanceof ImageBitmap)return undefined;
  const o={};for(const k in v){const q=enc(v[k],d+1);if(q!==undefined&&k!=='__proto__')o[k]=q}return o}
function dec(v){if(v===null||typeof v!=='object')return v;if(Array.isArray(v))return v.map(dec);
  if('$'in v){const m=reg_.get(v.$);return m?m.e:null}if('$x'in v){const t=Object.hasOwn(TABLES,v.$x[0])?TABLES[v.$x[0]]:null;return t&&Object.hasOwn(t,v.$x[1])?t[v.$x[1]]:null}if('$i'in v)return v.$i*Infinity;if('$s'in v)return new Set(v.$s.map(dec));if('$m'in v)return new Map(v.$m.map(([a,b])=>[dec(a),dec(b)]));if('$t'in v)return new(TYPED[v.$t[0]]||Float64Array)(v.$t[1]);
  const o={};for(const k of Object.keys(v))if(k!=='__proto__')o[k]=dec(v[k]);return o}
const r1=v=>Math.round(v*10)/10;
function js(k,v){if(k==='p'&&v&&v.head){let s='[';for(const q of P)s+=(s.length>1?',':'')+r1(v[q].x)+','+r1(v[q].y);return s+']'}
  if(typeof v==='number'){if(k==='x'||k==='y'||k==='fl'||k==='vx'||k==='vy'||k==='ph'||k==='stoop')return''+r1(v);if(k==='m')return''+r1(v);if(CLOCK.has(k)&&Number.isFinite(v))return v>0?''+Math.ceil(v*2)/2:'0'}
  const q=enc(v);return q===undefined?undefined:JSON.stringify(q)}
const GONE='{"$u":1}';
/* ---- what we know about each shared thing: k holds every field as it was last sent or received ---- */
function track(kind,e,id=0){const M_={id:id||(N.client?N.base_+nextId++:nextId++),kind,e,k:Object.create(null),last:0,n:turn++};ids.set(e,M_.id);reg_.set(M_.id,M_);return M_}
const untrack=m=>{reg_.delete(m.id);if(ids.get(m.e)===m.id)ids.delete(m.e)};
const metaOf=e=>e&&reg_.get(ids.get(e))||null;
/* look for fields that changed since then. cb(field, old text, new text, value) */
function scan(m,skip,cb){const e=m.e,K=m.k;for(const k in e){if(skip.has(k))continue;const v=e[k],c=K[k];if(c&&c.r===v&&(typeof v!=='object'||v===null))continue;let s=js(k,v);if(s===undefined){if(!c||c.s===GONE)continue;s=GONE}
    if(c){if(c.s===s){c.r=v;continue}const o=c.s;c.s=s;c.r=v;c.q=SEQ;m.last=SEQ;if(cb)cb(k,o,s,v)}else{K[k]={s,r:v,q:SEQ};m.last=SEQ;if(cb)cb(k,undefined,s,v)}}
  for(const k in K)if(!(k in e)&&K[k].s!==GONE){const o=K[k].s;K[k].s=GONE;K[k].r=undefined;K[k].q=SEQ;m.last=SEQ;if(cb)cb(k,o,GONE)}}
/* put a received field into a thing, changing small tables in place */
function setField(e,k,v){if(v&&typeof v==='object'&&'$u'in v){delete e[k];return}const c=e[k];if(plainObj(v)&&!('$'in v||'$x'in v||'$i'in v||'$s'in v||'$m'in v||'$t'in v)&&plainObj(c)&&!ids.has(c)&&!OUTER.has(c)){for(const q in c)if(!(q in v))delete c[q];for(const q of Object.keys(v))if(q!=='__proto__')c[q]=dec(v[q]);return}e[k]=dec(v)}
function noted(m,k){const v=m.e[k];let s=k in m.e?js(k,v):GONE;if(s===undefined)s=GONE;m.k[k]={s,r:v,q:SEQ};m.last=SEQ}
/* a change as an order: add to a number, add to entries of a table, or set */
function order(k,o,s,v){if(ADD.has(k)&&typeof v==='number'&&o!==undefined&&Number.isFinite(+o))return['+',Math.round((v-+o)*1000)/1000];
  if(BAGS.has(k)&&o&&o[0]==='{'&&s[0]==='{'){const a=JSON.parse(o),b=JSON.parse(s),d={};for(const q in b)if(typeof b[q]==='number'&&b[q]!==a[q])d[q]=Math.round((b[q]-(a[q]||0))*1000)/1000;for(const q in a)if(!(q in b)&&typeof a[q]==='number')d[q]=-a[q];return['d',d]}
  if(CLOCK.has(k)&&typeof v==='number')return['=',enc(v)];return['=',JSON.parse(s)]}
function obey(e,k,o){if(k==='__proto__')return;if(o[0]==='+'){e[k]=(e[k]||0)+o[1];if(k==='hp'&&!e.foe&&!e.beast)e[k]=Math.min(1,e[k]);if(k==='mood')e[k]=cl(e[k])}else if(o[0]==='d'){const t=e[k]||(e[k]={});for(const q of Object.keys(o[1]))if(q!=='__proto__')t[q]=(t[q]||0)+o[1][q];if(k==='need')for(const q in t)t[q]=cl(t[q]);if(k==='bond')for(const q in t)t[q]=cl(t[q],-1,1);if(k==='bag'||k==='res')for(const q in t)if(t[q]<0)t[q]=0}else setField(e,k,o[1])}

/* ---- where a shared thing should be, and gliding there ---- */
function aimAt(m,k,v){if(k==='p')m.tp=v;else if(k==='x')m.tx=v;else if(k==='fl')m.tf=v;else m.ty=v}
const PLACE=S_('p x fl y');
function snapTo(m){const e=m.e;if(m.tx!=null)e.x=m.tx;if(m.ty!=null)e.y=m.ty;if(m.tf!=null)e.fl=m.tf;if(m.tp&&e.p&&m.kind==='c')P.forEach((q,i)=>{const b=e.p[q]||(e.p[q]={});b.x=b.px=m.tp[i*2];b.y=b.py=m.tp[i*2+1]});if(m.kind==='f')pin(e);m.lx=e.x;m.ly=m.kind==='c'?e.fl:e.y}
function glide_(m){const e=m.e;if(m.tx==null)return;const c=m.kind==='c';
  /* something here moved it (a blow, a spell): tell the side that runs it */
  if(m.lx!=null){const dx=e.x-m.lx,dy=(c?e.fl:e.y)-m.ly;if(Math.abs(dx)>.02||Math.abs(dy)>.02){m.sx=(m.sx||0)+dx;m.sy=(m.sy||0)+dy}}
  const ty=c?m.tf:m.ty,far=Math.abs(m.tx-e.x)>LAN.snap||ty!=null&&Math.abs(ty-(c?e.fl:e.y))>LAN.snap;if(far){snapTo(m);return}const k=LAN.ease;
  e.x+=(m.tx-e.x)*k;if(c){if(m.tf!=null)e.fl+=(m.tf-e.fl)*k;if(m.tp)for(let i=0;i<P.length;i++){const b=e.p[P[i]];b.x+=(m.tp[i*2]-b.x)*k;b.y+=(m.tp[i*2+1]-b.y)*k;b.px=b.x;b.py=b.y}}else if(m.ty!=null)e.y+=(m.ty-e.y)*k;
  if(m.kind==='f'){if(e.K&&e.K.dig&&(gridT&1)===0&&e.tr){e.tr.unshift([e.x,e.y]);if(e.tr.length>(e.K.s>2?60:34))e.tr.pop()}e.ph=(e.ph||0)+.05+(e.mv||0)*.05;pin(e)}
  m.lx=e.x;m.ly=c?e.fl:e.y}

/* ---- messages ---- */
function raw(slot,kind,bytes){if(!ws||ws.readyState!==1)return;const b=new Uint8Array(bytes.length+2);b[0]=slot;b[1]=kind;b.set(bytes,2);N.stats.out+=b.length;ws.send(b)}
function post(slot,kind,bytes){const p=slot===255?null:peers.get(slot);if(p&&p.hold){p.hold.push([kind,bytes]);return}raw(slot,kind,bytes)}
const say_=(slot,o)=>post(slot,10,te.encode(typeof o==='string'?o:JSON.stringify(o)));
const RUN=new Map();/* what the other side can ask for, by name */
let calls=[];
const call=(...a)=>{if(N.ready)calls.push(a.map(v=>enc(v)??null))};
const tell_=(p,...a)=>{if(p&&p.ready)p.calls.push(a.map(v=>enc(v)??null))};
const owner=c=>N.host&&c&&c.net>0&&c!==N.me?peers.get(c.net)||null:null;

/* ---- land ---- */
let landBuf=new Uint8Array(1<<16),landN=0;
function landOut(i,n){const need=landN+6+n*2;if(need>landBuf.length){const b=new Uint8Array(Math.max(need,landBuf.length*2));b.set(landBuf);landBuf=b}const B=landBuf;B[landN++]=i&255;B[landN++]=i>>8&255;B[landN++]=i>>16&255;B[landN++]=i>>>24;B[landN++]=n&255;B[landN++]=n>>8;B.set(T.subarray(i,i+n),landN);landN+=n;B.set(L.subarray(i,i+n),landN);landN+=n;SH.set(T.subarray(i,i+n),i)}
/* find squares that differ from what the others know. Short equal gaps are sent along */
function compare(x0,x1,y0,y1){x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(CW,x1);y1=Math.min(CH,y1);for(let y=y0;y<y1;y++){const e=y*CW+x1;let i=y*CW+x0;while(i<e){while(i<e&&T[i]===SH[i])i++;if(i>=e)break;const a=i;let z=i+1;for(let g=0;i<e&&g<7;i++)if(T[i]!==SH[i]){z=i+1;g=0}else g++;landOut(a,z-a);i=z}}}
function landIn(b,edit){let p=0;while(p+6<=b.length){const i=(b[p]|b[p+1]<<8|b[p+2]<<16|b[p+3]<<24)>>>0,n=b[p+4]|b[p+5]<<8;p+=6;if(i+n>N_||p+n*2>b.length)return;for(let k=0;k<n;k++){const j=i+k,t=b[p+k],l=b[p+n+k];if(edit){if(T[j]!==t){mats=1;put(j,t,l)}}else{T[j]=t;L[j]=l;SH[j]=t}}p+=n*2}}
const landMsg=()=>{const b=landBuf.slice(0,landN);landN=0;return b};

/* ================= the host ================= */
const near2=(p,e)=>Math.abs(e.x-p.x)<LAN.near&&Math.abs((e.fl??e.y??p.y)-p.y)<LAN.near;
/* every list: what is new, what is gone */
function census(){for(const kind in LISTS){const l=LISTS[kind][0]();for(const e of l){let m=metaOf(e);if(!m){m=track(kind,e);m.fresh=1}m.at=tickNo}}
  for(const m of reg_.values())if(m.at!==tickNo){untrack(m);for(const p of peers.values())if(p.seen.delete(m.id))p.out.d.push(m.id)}}
/* other changes to a player's body than the player's own are passed on to them */
function puppetScan(m){const p=owner(m.e);scan(m,SKIP.c,p?(k,o,s,v)=>{if(!BODY_.has(k))(p.fix||(p.fix={}))[k]=order(k,o,s,v)}:null);
  if(p&&(m.sx||m.sy)){if(Math.abs(m.sx)+Math.abs(m.sy)>.4&&!foes.some(f=>f.eat===m.e))p.push=[r1(m.sx),r1(m.sy)];m.sx=m.sy=0}}
function hostTick(){const t0=performance.now();tickNo++;SEQ++;census();const L_=[...peers.values()];
  for(const m of reg_.values()){const e=m.e;if(FLY[m.kind]){if(m.fresh||tickNo%4===0)scan(m,SKIP[m.kind]);m.fresh=0;continue}
    const close=!SLOW[m.kind]&&L_.some(p=>p.ready&&near2(p,e));if(m.kind==='c'&&(close||e.net||(m.n+tickNo)%LAN.turns===0))puppetScan(m);else if(m.fresh||close||(m.n+tickNo)%(SLOW[m.kind]?LAN.turns*3:LAN.turns)===0)scan(m,SKIP[m.kind]);m.fresh=0}
  /* land: around everyone, and a strip of the rest */
  for(const p of L_)if(p.ready){const a=Math.floor(p.x/CS),b=Math.floor(p.y/CS);compare(a-LAN.land[0],a+LAN.land[0],b-LAN.land[1],b+LAN.land[1])}
  if(L_.length){compare(0,CW,slabY,slabY+LAN.slab);slabY=(slabY+LAN.slab)%CH;if(landN){const m=landMsg();if(L_.some(p=>p.hold||!p.known)){for(const p of L_)if(p.known)post(p.slot,12,m)}else raw(255,12,m)}}
  let whole=null;if(tickNo%40===0)whole=wholeNews();
  const w=JSON.stringify(whoList());if(w!==hostNews){hostNews=w;for(const p of L_)p.out.who=1}
  for(const p of L_)if(p.ready){if(whole)Object.assign(p.out.g,whole);if(tickNo-p.ack<LAN.lag)hostSend(p)}
  N.stats.ms+=performance.now()-t0;N.stats.n++}
const wholeWas={};function wholeNews(all){const r={};let n=0;for(const k of WHOLE){const s=JSON.stringify(enc(KEEPS[k][0]()));if(all||wholeWas[k]!==s){wholeWas[k]=s;r[k]=JSON.parse(s);n++}}return n?r:null}
const freshOut=()=>({d:[],fx:[],sd:[],lg:[],g:{},who:1});
function fieldsFor(m,since){let s='';for(const k in m.k){const c=m.k[k];if(c.q>since)s+=(s?',':'')+JSON.stringify(k)+':'+c.s}return s?'{'+s+'}':''}
function hostSend(p){const o=p.out;let n='',u='';
  for(const m of reg_.values()){if(m.last===0)continue;const seen=p.seen.get(m.id);if(seen===undefined){n+=(n?',':'')+'["'+m.kind+'",'+m.id+','+(fieldsFor(m,0)||'{}')+']';p.seen.set(m.id,SEQ);continue}
    if(m.last<=seen)continue;const e=m.e;if(e===p.c||m.kind==='o'&&e.holder&&e.holder===p.c){p.seen.set(m.id,m.last);continue}
    if(!SLOW[m.kind]&&!FLY[m.kind]&&!near2(p,e)&&(m.n+tickNo)%LAN.turns!==0)continue;const f=fieldsFor(m,seen);if(f)u+=(u?',':'')+'"'+m.id+'":'+f;p.seen.set(m.id,m.last)}
  let s='{"k":'+tickNo+',"t":'+Math.round(time*1000)/1000;if(n)s+=',"n":['+n+']';if(u)s+=',"u":{'+u+'}';if(o.d.length)s+=',"d":'+JSON.stringify(o.d);if(o.fx.length)s+=',"fx":'+JSON.stringify(o.fx);if(o.sd.length)s+=',"sd":'+JSON.stringify(o.sd);if(o.lg.length)s+=',"lg":'+JSON.stringify(o.lg);
  if(Object.keys(o.g).length)s+=',"g":'+JSON.stringify(o.g);if(o.who)s+=',"who":'+JSON.stringify(whoList());if(p.fix){s+=',"fix":'+JSON.stringify(p.fix);p.fix=null}if(p.push){s+=',"push":'+JSON.stringify(p.push);p.push=null}if(p.calls.length){s+=',"r":'+JSON.stringify(p.calls);p.calls=[]}
  p.out=freshOut();p.out.who=0;say_(p.slot,s+'}');if(tickNo%10===0)airTo(p);if((tickNo+p.slot*7)%90===0)tally(p)}
/* now and then a list of what stands around: whatever a player is missing, or has wrong, is sent again */
function tally(p){const l=[];for(const m of reg_.values()){const e=m.e;if(m.kind!=='o'||e.holder&&e.holder===p.c||!p.seen.has(m.id))continue;if(e.fixed||near2(p,e))l.push(e.fixed?[m.id,e.type,Math.round(e.x),Math.round(e.y),e.holder?1:0]:m.id)}tell_(p,'tally',l)}
RUN.set('again',(p,l)=>{if(!Array.isArray(l))return;for(const id of l.slice(0,400))if(reg_.has(id))p.seen.delete(id);N.stats.again=(N.stats.again||0)+l.length});
/* the air around a player: how much to breathe, and how hard it presses */
function airTo(p){const a=cl(Math.floor(p.x/CS/4)-26,0,PW-52),b=cl(Math.floor(p.y/CS/4)-18,0,PHT-36),m=new Uint8Array(4+52*36*2);m[0]=a&255;m[1]=a>>8;m[2]=b&255;m[3]=b>>8;let q=4;for(let y=0;y<36;y++)for(let x=0;x<52;x++){const i=(b+y)*PW+a+x;m[q++]=cl(Math.round(O2[i]*200),0,255);m[q++]=cl(Math.round(AP[i]*3)+128,0,255)}post(p.slot,13,m)}
function airIn(m){const a=m[0]|m[1]<<8,b=m[2]|m[3]<<8;let q=4;for(let y=0;y<36;y++)for(let x=0;x<52;x++){const i=(b+y)*PW+a+x;O2[i]=m[q++]/200;AP[i]=(m[q++]-128)/3}}
const whoList=()=>{const h=N.me||hero,l=[[0,N.name||'Host',h&&!h.ghost?ids.get(h)||0:0]];for(const p of peers.values())if(p.known)l.push([p.slot,p.name,p.c?ids.get(p.c)||0:0]);return l};

/* a new player: the whole world once, then only what changes */
async function welcome(p,j){if(j.v!==N.V){say_(p.slot,{no:'This page is from another version of the game. Reload it.'});return}
  let nm=knownName(tidyName(j.name).slice(0,20))||'Player '+p.slot;while([...peers.values()].some(q=>q!==p&&q.name===nm)||nm===N.name)nm+=' 2';p.name=nm;
  SEQ++;tickNo++;census();for(const m of reg_.values())scan(m,SKIP[m.kind]);const idl={};for(const k in LISTS)idl[k]=LISTS[k][0]().map(e=>ids.get(e));p.seen=new Map();for(const m of reg_.values())p.seen.set(m.id,m.last);SEQ++;
  p.base=(++joinNo)*1e8;const parts=packParts({name:world?world.name:'A world',mode:MODE});p.out=freshOut();p.known=true;kidsOf();p.hold=[];raw(p.slot,10,te.encode(JSON.stringify({ids:idl,base:p.base,uid:uid+joinNo*uidStep,name:nm,mode:MODE,world:world?world.name:''})));
  const b=new Uint8Array(await(await zip(parts)).arrayBuffer());if(peers.get(p.slot)!==p)return;raw(p.slot,11,b);for(const [k,m] of p.hold)raw(p.slot,k,m);p.hold=null}
function freePuppet(p){const c=p.c;p.c=null;if(!c)return;if(c===N.me)return;c.net=0;delete c.net;if(!c.dead&&chars.includes(c)){release(c);if(c.inv)shutKit(c);/* what they carry is kept for them */c.pack=c.pack||{};for(const k in LAY)if(c.bag[k]>0){c.pack[k]=(c.pack[k]||0)+c.bag[k];c.bag[k]=0}c.wait=1;c.hvy=0;c.memory=c.memory||[]}}
function give(p,c){if(p.c)freePuppet(p);c.net=p.slot;p.c=c;release(c);c.trek=null;c.climb=null;c.jump=null;c.limp=0;const m=metaOf(c)||track('c',c);SEQ++;scan(m,SKIP.c);const f={};for(const k in c){const s=js(k,c[k]);if(s!==undefined)f[k]=JSON.parse(s)}if(p.seen.has(m.id))p.seen.set(m.id,m.last);p.x=c.x;p.y=c.fl;for(const q of chars)if(q.player===p.name)delete q.player;c.player=p.name;m.tx=m.tf=null;m.tp=null;m.lx=null;m.sx=m.sy=0;
  p.calls.push(['yours',m.id,f]);kidsOf();saveSoon()}
RUN.set('claim',(p,o)=>{o=o||{};let c=null;const ok=q=>q&&chars.includes(q)&&!q.dead&&alive(q)&&!q.net&&q!==N.me&&q!==hero&&!q.taken;
  if(o.old){const q=comeBack(p.name)||chars.find(q=>q.player===p.name);if(ok(q))c=q;else{mapTo(p);p.calls.push(['pick',awayNames(p)]);return}}
  else if(typeof o.back==='string'){const q=comeBack(o.back);if(!ok(q)){p.calls.push(['refused','That character is not there any more.']);return}renameGuest(o.back,p.name);p.mapped=0;c=q}
  else if(o.id){const m=reg_.get(o.id);if(m&&m.kind==='c'&&ok(m.e))c=m.e;else{p.calls.push(['refused','Someone else is there already.']);return}}
  else if(o.baby){/* a ghost that faded: a new life far away */const far=q=>Math.abs(q.x-p.x)>4000,k=chars.filter(q=>ok(q)&&young(q)&&far(q)).sort((a,b)=>a.age-b.age)[0];if(k&&k.age<4)c=k;else{const a=chars.find(q=>ok(q)&&q.mate&&grown(q)&&far(q)&&byId(q.mate)&&!byId(q.mate).dead);c=a?birth(a,byId(a.mate)):k||null}}
  else if(o.home){const h=o.home,q=wakeBody(p.name,{id:+h.id||0,x:Number.isFinite(h.x)?h.x:p.x},p.x);if(!q){p.calls.push(['refused','No village stands any more. You have to find a host.']);return}c=q;census()}
  if(!c){const sp=PEOPLES.includes(o.species)?o.species:'human',h=N.me||hero;let x=h&&!h.ghost&&Math.abs(h.fl-surfaceY(h.x))<260?h.x+rnd(-70,70):villages[0]?villages[0].x+rnd(-150,150):cam.x;x=cl(x,LX0+60,LX1-60);c=addBeing(sp,x,surfaceY(x)-150);c.arr=0;if(young(c)||aged(c))c.age=18+R()*8;c.sz=c.sz&&c.sz<.8?1:c.sz;c.name=p.name;const t=towns.slice().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(t&&Math.abs(t.x-x)<1800)c.town=t.id;census();log(p.name+' has arrived.','#4f8a5b',true)}
  give(p,c);mapTo(p)});
const mapTo=p=>{if(p.mapped)return;p.mapped=1;const q=MAPS[p.name]||{};tell_(p,'map',q.m||null,q.u||null)};
RUN.set('free',p=>freePuppet(p));
/* what this guest has explored, and their story, kept in the host's world under their name */
RUN.set('map',(p,m,u)=>{if(!p.known)return;const q=MAPS[p.name]||(MAPS[p.name]={});if(typeof m==='string'&&m.length<4e6)q.m=m;if(u&&typeof u==='object')q.u=u});N.sendMap=(m,u)=>call('map',m,u);
RUN.set('market',(p,t,w,o,f,k,n)=>{if(p.c&&typeof w==='string'&&typeof o==='string')dealAt(p.c,t,w,o,f,k,n)});N.market=(...a)=>call('market',...a);N.given=(c,o,f)=>{const p=owner(c);if(p)tell_(p,'given',o,f)};
RUN.set('foundAtom',(p,z)=>{if(p.c)foundAtom(+z,p.c)});N.foundAtom=z=>call('foundAtom',z);
RUN.set('study',(p,k,q)=>{if(p.c&&typeof k==='string'&&q&&typeof q==='object')studyAsk(p.c,k,q)});N.study=(k,q)=>call('study',k,q);N.repay=(c,q)=>{const p=owner(c);if(p)tell_(p,'repay',q)};
RUN.set('elec',(p,o,w,x)=>{if(p.c&&isThing(o)&&elecOf(o)&&['wire','cut','fuel','turn','take','swire','scut','tap','set','smash'].includes(w))elecAsk(p.c,o,w,x)});N.elec=(o,w,x)=>call('elec',o,w,x??null);N.haul=(c,got)=>{const p=owner(c);if(p)tell_(p,'haul',got)};
RUN.set('snip',(p,id,k)=>{if(p.c)snipWeb(id,k>=1?1:SPIN.cut.fists)});N.snip=(id,k)=>call('snip',id,k);
RUN.set('hew',(p,w,id,k,r)=>{if(p.c)hew(p.c,w,id,Math.min(8,+k||1),r)});N.hew=(...a)=>call('hew',...a);RUN.set('log+',(p,id)=>{const o=TIMBER.logs.find(q=>q.id===id);if(!o||!p.c)return;TIMBER.logs=TIMBER.logs.filter(q=>q!==o);tell_(p,'wood',o.n)});N.takeLog=id=>call('log+',id);
RUN.set('died',(p,by)=>{const c=p.c;if(!c)return;p.c=null;delete c.net;delete c.player;c.inv=null;c.hold=null;const m=metaOf(c);if(m){p.seen.set(m.id,0);m.tx=m.tf=m.tp=null}c.hp=Math.min(c.hp,0);c.dead=false;die(c,by&&by.p?by:null)});
/* what a player did to someone, played as if it happened here */
function asPlayer(c,ax,ay,f){if(N.me)return f();const h=hero,x=aimX,y=aimY;N.me=h||{};hero=c;aimX=ax;aimY=ay;try{return f()}finally{hero=h;aimX=x;aimY=y;N.me=null}}
function blow(a,f){const [S,Q,W_,k,cr,o]=a,m=[SPELLT,HITQ,HITW,MET,critNow];SPELLT=S||null;HITQ=Q||null;HITW=W_||null;MET=k?{o,k}:null;critNow=!!cr;try{return f()}finally{[SPELLT,HITQ,HITW,MET,critNow]=m}}
const blowNow=c=>[SPELLT,HITQ?{k:HITQ.k,w:HITQ.w}:null,HITW,MET&&MET.o===c?MET.k:null,critNow];
const isThing=c=>c&&(c.foe?foes.includes(c):c.p?chars.includes(c):objs.includes(c));
RUN.set('wound',(p,c,by,s,...a)=>{if(!isThing(c))return;asPlayer(by===p.c?p.c:hero,p.ax,p.ay,()=>blow([...s,c],()=>wound(c,by,...a)))});
RUN.set('foe',(p,c,by,s,...a)=>{if(!isThing(c)||!c.foe)return;asPlayer(by===p.c?p.c:hero,p.ax,p.ay,()=>blow([...s,c],()=>hurtFoe(c,by,...a)))});
RUN.set('beast',(p,c,by,s,...a)=>{if(!isThing(c)||!p.c)return;asPlayer(p.c,p.ax,p.ay,()=>blow([...s,c],()=>hurtBeast(c,by,...a)))});
RUN.set('knock',(p,c,...a)=>{if(isThing(c)&&c.p)knock(c,...a)});
RUN.set('bang',(p,...a)=>bang(...a));
RUN.set('cast',(p,kind,w,x,y,k)=>{if(!p.c||typeof kind!=='string')return;const was=POW.k;asPlayer(p.c,p.ax,p.ay,()=>{POW.k=cl(+k||1,0,4);try{cast(kind,p.c,w,x,y)}finally{POW.k=was}})});
RUN.set('flora',(p,i,s)=>{if(!Number.isInteger(i)||!flora[i]||!(s>0))return;s=Math.min(s,900);plantGone0(i,s);for(const q of peers.values())if(q!==p)tell_(q,'flora',i,s)});
RUN.set('well',(p,o,w)=>{if(p.c&&isThing(o)&&(o.type==='oil pump'||o.type==='gas heater')&&(w==='take'||w==='fuel'))wellAsk(p.c,o,w)});
RUN.set('feed',(p,o)=>{if(p.c&&isThing(o)&&GRAZE.includes(o.type)&&Math.hypot(o.x-p.c.x,o.y-p.c.fl)<260)feedIt(p.c,o)});
RUN.set('pet',(p,o,w,x)=>{if(p.c&&typeof w==='string'&&(w==='whistle'||isThing(o)))petAsk(p.c,o,w,x)});N.pet=(o,w,x)=>call('pet',o,w,x??null);
RUN.set('boat',(p,o,w)=>{if(p.c&&isThing(o)&&(w==='pack'||w==='fuel'))boatAsk(p.c,o,w)});N.boat=(o,w)=>call('boat',o,w);
RUN.set('rule',(p,w,a,b)=>{if(p.c&&typeof w==='string')ruleAsk(p.c,w,a,b)});N.rule=(w,a,b)=>call('rule',w,a,b);
RUN.set('mem',(p,c,s)=>{if(c&&c.memory)remember(c,s)});
RUN.set('aid',(p,k,o)=>{if(!p.c||!isThing(o)||!o.p||Math.hypot(o.x-p.c.x,o.fl-p.c.fl)>200)return;if(k==='draw'){if(!o.net&&o!==hero)drawBlood(o,p.c)}else if(typeof k==='string'&&AID[k]){if(o.net>0)N.aidTell(k,o,p.c);else aidDo(k,o,p.c)}});N.aid=(k,o)=>call('aid',k,o);N.aidTell=(k,o,by)=>{const p=owner(o);if(p)tell_(p,'aid',k,by.id);return true};
RUN.set('let',(p,c)=>{if(c&&c.p&&!c.net)release(c)});
RUN.set('log',(p,s,col,loud)=>log(s,col,loud));
RUN.set('rung',(p,X,Y,v)=>{rung0(X,Y,v);for(const q of peers.values())if(q!==p)tell_(q,'rung',X,Y,v)});
RUN.set('prop',(p,i,on)=>{if(on)PROPPED.add(i);else PROPPED.delete(i);for(const q of peers.values())if(q!==p)tell_(q,'prop',i,on)});
RUN.set('sink',(p,l)=>{for(const b of l)SINKING.push(b)});
RUN.set('fly',(p,k,q)=>{if(!FLY[k]||!q||!Number.isFinite(q.x+q.y+q.vx+q.vy))return;q.t=q.t||2;if(q.hit)delete q.hit;LISTS[k][0]().push(q)});
/* a message from a player */
function fromPlayer(p,j){if(j.hello){welcome(p,j.hello);return}if(j.ready){p.ready=true;p.ack=tickNo;p.out.g=wholeNews(true)||{};return}if(!p.ready)return;if(j.k)p.ack=j.k;if(j.v){p.x=j.v[0];p.y=j.v[1]}if(j.a){p.ax=j.a[0];p.ay=j.a[1]}
  for(const [kind,id,f] of j.n||[]){if(kind!=='o'&&kind!=='f'||reg_.has(id)||id<p.base||id>=p.base+1e8)continue;const e=shell(kind);const m=track(kind,e,id);m.at=tickNo;fill(m,f);snapTo(m);LISTS[kind][0]().push(e);scan(m,SKIP[kind]);p.seen.set(id,SEQ)}
  for(const id of j.x||[]){const m=reg_.get(id);if(!m||m.kind!=='o'||m.e.holder&&m.e.holder.net&&m.e.holder!==p.c){p.calls.push(['deny',id]);continue}objs=objs.filter(o=>o!==m.e);p.seen.delete(id);if(m.e.holder)m.e.holder=null;for(const q of peers.values())if(q!==p&&q.seen.delete(id))q.out.d.push(id);untrack(m)}
  for(const id in j.o||{}){const m=reg_.get(+id);if(!m)continue;const h=m.e.holder;if(h&&h!==p.c&&isPl(h)){p.calls.push(['deny',+id]);continue}const f=j.o[id];for(const k of Object.keys(f)){setField(m.e,k,f[k]);if(k==='holder'&&h&&h!==m.e.holder&&h.hold===m.e)h.hold=null}m.tx=null}
  if(j.h&&p.c){const m=metaOf(p.c);if(m)for(const k of Object.keys(j.h)){if(k==='net')continue;if(PLACE.has(k)){aimAt(m,k,j.h[k]);if(m.lx==null&&k==='fl')snapTo(m);noteText(m,k,JSON.stringify(j.h[k]));continue}
      /* something here changed it a moment ago: pass that on first */
      const c=m.k[k];if(c&&!BODY_.has(k)&&!SKIP.c.has(k)){const s=k in p.c?js(k,p.c[k]):GONE;if(s!==undefined&&s!==c.s)(p.fix||(p.fix={}))[k]=order(k,c.s,s,p.c[k])}
      setField(p.c,k,j.h[k]);const fx_=p.fix&&p.fix[k];if(!SKIP.c.has(k))noted(m,k);if(fx_)obey(p.c,k,fx_),noted(m,k)}}
  for(const a of j.r||[]){const f=RUN.get(a[0]);if(f&&N.host)try{f(p,...a.slice(1).map(dec))}catch(x){console.error('lan',a[0],x)}}
  for(const id in j.p||{}){const m=reg_.get(+id);if(!m||m.e===p.c)continue;for(const k of Object.keys(j.p[id])){if(k==='net')continue;obey(m.e,k,j.p[id][k])}if(m.kind==='c'&&m.e.hp<=0&&!m.e.dead)m.e.hp=.01}
  for(const id in j.s||{}){const m=reg_.get(+id);if(m&&m.e!==p.c&&!SLOW[m.kind]){m.e.x+=j.s[id][0];if(m.kind==='c')m.e.fl+=j.s[id][1];else m.e.y+=j.s[id][1]}}
  for(const f of j.fx||[]){fx.push(f);fxSeen.add(f);for(const q of peers.values())if(q!==p&&q.ready&&q.out.fx.length<160)q.out.fx.push(f)}
  for(const s of j.sd||[])heard_(s,p);
  }
const noteText=(m,k,s)=>{m.k[k]={s,r:undefined,q:SEQ};m.last=SEQ};
const LOCALSND=/^(door|step|tick|music)/;
function heard_(s,from){if(typeof SND==='object'&&SND.raw)SND.raw(s[0],s[1],s[2],s[3]||{});for(const q of peers.values())if(q!==from&&q.ready&&q.out.sd.length<24&&Math.abs(q.x-s[1])<1800)q.out.sd.push(s)}

/* ================= a player ================= */
function shell(kind){if(kind==='c'){const p={};for(const k of P)p[k]={x:0,y:0,px:0,py:0};return{p,memory:[],inv:null}}if(kind==='f'){const q={head:{},neck:{},hip:{}},p={};for(const k of P)p[k]=q[k]||q.hip;return{p,tr:[],bond:{},memory:[],need:{},trait:{kind:0,brave:1,playful:0,curious:0},bag:{},ph:R()*6,age:1,life:1e9,cd:0,look:0}}return kind==='o'?{pop:0}:{}}
function fill(m,f){for(const k of Object.keys(f)){if(k==='__proto__')continue;if(PLACE.has(k)&&!FLY[m.kind]&&!SLOW[m.kind]){aimAt(m,k,f[k]);if(m.tx!=null&&m.lx==null&&k!=='p'){m.e[k]=f[k]}noteText(m,k,JSON.stringify(f[k]));continue}
    /* we changed it ourselves a moment ago: keep that for the host */
    const c=m.k[k];if(N.client&&c&&patchable(m,k)){const s=k in m.e?js(k,m.e[k]):GONE;if(s!==undefined&&s!==c.s)patch(m,k,order(k,c.s,s,m.e[k]))}
    if(k==='holder'&&hero&&m.e===hero.hold){const h=dec(f[k]);if(h&&h!==hero){lose(m.e)}}
    setField(m.e,k,f[k]);noted(m,k)}
  if(m.lx==null&&!FLY[m.kind]&&!SLOW[m.kind])snapTo(m)}
let patches={},gone_=new Map();
const patchable=(m,k)=>!FLY[m.kind]&&!ANIM.has(k)&&!SKIP[m.kind].has(k)&&k!=='net'&&!(m.kind==='r'||m.kind==='m'),patch=(m,k,o)=>{const p=patches[m.id]||(patches[m.id]={}),w=p[k];if(w&&w[0]==='+'&&o[0]==='+')w[1]+=o[1];else if(w&&w[0]==='d'&&o[0]==='d')for(const q in o[1])w[1][q]=(w[1][q]||0)+o[1][q];else p[k]=o;const s=N.stats.patch;s[m.kind+'.'+k]=(s[m.kind+'.'+k]||0)+1};
/* a thing we thought we had is with someone else */
function lose(o){const c=hero;if(!c||!c.inv)return;const i=c.inv.findIndex(s=>s&&s.o===o);if(i>=0){const s=c.inv[i];if(s.n>1){s.n--;s.o=twin(o)}else c.inv[i]=null}else{const s=c.inv.find(s=>s&&s.o&&s.o.type===o.type&&s.n>1);if(s)s.n--}if(c.hold===o)c.hold=null;hudSig=''}
function fromHost(j){if(j.no){farewell(j.no);return}if(j.ids){N.pre_=j;return}N.k=j.k;if(j.t!=null){if(Math.abs(j.t-time)>.4)time=j.t;else time+=(j.t-time)*.1}
  if(j.who)who=j.who;for(const id of j.d||[]){const m=reg_.get(id);if(!m||m===myM)continue;const g_=LISTS[m.kind];g_[1](g_[0]().filter(e=>e!==m.e));if(hero&&hero.hold===m.e)lose(m.e);untrack(m)}
  if(j.n){const l=[];for(const [kind,id,f] of j.n){if(reg_.has(id)){fill(reg_.get(id),f);continue}const m=track(kind,shell(kind),id);l.push([m,f])}for(const [m,f] of l)try{fill(m,f)}catch(x){console.error('lan',m.kind,x)}for(const [m] of l)LISTS[m.kind][0]().push(m.e)}
  for(const id in j.u||{}){const m=reg_.get(+id);if(!m||m===myM)continue;if(FLY[m.kind]){const q=m.e,f=j.u[id];if(f.x!=null&&Math.hypot(f.x-q.x,(f.y??q.y)-q.y)<60){delete f.x;delete f.y}for(const k in f)setField(q,k,f[k]);continue}if(m.own){continue}try{fill(m,j.u[id])}catch(x){console.error('lan',m.kind,x)}}
  for(const k in j.g||{})if(WHOLE.includes(k)&&KEEPS[k])KEEPS[k][1](dec(j.g[k]));
  for(const f of j.fx||[]){fx.push(f);fxSeen.add(f)}if(typeof SND==='object'&&SND.raw)for(const s of j.sd||[])SND.raw(s[0],s[1],s[2],s[3]||{});for(const l of j.lg||[])log0(...l);
  const c=myM&&hero===myM.e?hero:null;if(c){for(const k in j.fix||{})obey(c,k,j.fix[k]);if(j.push){const [x,y]=j.push;c.x+=x;c.fl+=y;for(const k of P){const q=c.p[k];q.x+=x;q.px+=x;q.y+=y;q.py+=y}}if(c.hp<=0&&!c.dead)die(c,null)}
  for(const a of j.r||[]){const f=TOLD[a[0]];if(f)try{f(...(a[0]==='yours'?a.slice(1):a.slice(1).map(dec)))}catch(x){console.error('lan',a[0],x)}}}
/* colored flames and flashes are worked out by the host only, so the guests who can see the place are told, a few at a time */
{let got=[],last=0;N.puffs=(i,col,n)=>{if(N.host&&peers.size&&got.length<60)got.push([i,col,n]);if(performance.now()-last>120&&got.length){last=performance.now();const L=got;got=[];for(const p of peers.values()){const c=p.c;if(!c)continue;const m=L.filter(([i])=>Math.abs(i%CW*CS-c.x)<1700&&Math.abs(Math.floor(i/CW)*CS-c.fl)<1100);if(m.length)tell_(p,'puffs',m.flat())}}}}
const TOLD={aid(k,id){if(hero&&typeof k==='string'&&AID[k])aidDo(k,hero,chars.find(c=>c.id===id)||null)},puffs(L){if(Array.isArray(L))for(let k=0;k+2<L.length;k+=3)puffAt(L[k],String(L[k+1]),Math.min(8,+L[k+2]||1))},given(o,f){if(hero&&hero.inv&&THINGS[o])handTo(hero,o,f)},repay(q){if(hero&&q)giveBack_(hero,q)},haul(got){if(hero&&got)haulIn(hero,got)},wood(n){if(hero)gotWood(hero,n)},tree(id,L){if(L&&L[id]){lineage=L;drawTree(id)}},
  yours(id,f){const m=reg_.get(id);if(!m)return;const c=m.e;for(const k of Object.keys(f)){if(k==='p'){m.tp=f.p;continue}setField(c,k,f[k])}m.tx=f.x;m.tf=f.fl;snapTo(m);m.k=Object.create(null);myM=m;myNid=id;if(c.hold){const h=metaOf(c.hold);if(h)h.own=1}delete c.net;if(!c.memory)c.memory=[];
    if(survival()){if(!seenT)seenT=new Uint8Array(N_);const G=hero&&hero.ghost;if(me&&N.host_){Object.assign(me,{own:!!N.baby||!!N.home_,host:c.id,since:time,strain:0,slip:0});if(N.baby||N.home_)me.name=c.name}else me={name:c.name,own:true,host:c.id,since:time,strain:0,slip:0,bodies:[],deaths:0};if(G)hero=null}
    if(seenT)seenT.who=c.id;wearSoul(c,true);if(N.home_)wokeCard(c,me&&me.home);else if(N.baby)showCard('A new life','Your ghost faded away, and somewhere far off a child opened their eyes. You are '+c.name+' now.',[['Begin again',null,1]]);else if(N.host_)note('You are '+c.name+' now. The body remembers its own friends.');N.host_=N.baby=N.home_=false;asking=-1e9;joinBox.hidden=true;for(const k in keys)keys[k]=false},
  map(m,u){mapBack(m,u)},
  pick(l){asking=-1e9;N.olds=Array.isArray(l)?l:[];picker()},refused(s){asking=-1e9;N.host_=N.baby=N.home_=false;note(s||'That did not work.');if(!hero)picker()},
  wound(c,by,s,...a){if(c&&c===hero&&!c.dead&&!pals(by,c))blow([...s,c],()=>wound0(c,by,...a))},knock(c,...a){if(c&&c===hero&&!c.dead)knock0(c,...a)},mem(c,s){if(c&&c===hero)remember0(c,s)},say(c,s,t){if(c===hero)say(c,s,t)},note(s){note(s)},die(by){if(hero&&!hero.dead&&!hero.ghost)die(hero,by)},
  flora(i,s){plantGone0(i,s)},
  rung(X,Y,v){rung0(X,Y,v)},prop(i,on){if(on)PROPPED.add(i);else PROPPED.delete(i)},
  tally(l){const bad=[],there=new Set(),have=new Set(objs);for(const q of l){const full=Array.isArray(q),id=full?q[0]:q,m=reg_.get(id);there.add(id);if(!m){if(!gone_.has(id)||gone_.get(id).lost_===1)bad.push(id);else gone_.get(id).lost_=1;continue}m.sure=1;const e=m.e;if(!have.has(e)){untrack(m);bad.push(id);continue}
      if(full&&!m.own&&(e.type!==q[1]||!!e.holder!==!!q[4]||!q[4]&&Math.hypot((m.tx??e.x)-q[2],(m.ty??e.y)-q[3])>60)){m.off=(m.off||0)+1;if(m.off>1){m.off=0;bad.push(id)}}else m.off=0}
    /* standing things that only we have: tell the host about them once more, or let them go */
    for(const m of [...reg_.values()])if(m.kind==='o'&&m.e.fixed&&!m.e.holder&&!m.own&&!there.has(m.id)){m.odd=(m.odd||0)+1;if(m.odd<3)continue;untrack(m);if(m.sure||m.id<N.base_||m.id>=N.base_+1e8)objs=objs.filter(o=>o!==m.e)}else m.odd=0;
    if(bad.length)call('again',bad)},
  deny(id){const o=gone_.get(id)||(reg_.get(id)||{}).e;gone_.delete(id);if(o)lose(o)}};
let asking=-1e9,uTick=0;
const claim=o=>{if(asking>performance.now()-4000)return;asking=performance.now();call('claim',o)};
/* one step of the world as a player sees it */
N.base=function(){time+=1/60;gridT++;const c=hero&&!hero.ghost&&chars.includes(hero)&&!hero.dead?hero:null;
  if(c&&myM&&myM.e===c){const f=foes.find(f=>f.eat===c);if(f){c.limp=.6;c.m=0;c.x=f.x;for(const k of P){const q=c.p[k];q.x+=(f.x+Math.sin(time*2+q.y)*3-q.x)*.09;q.y+=(f.y-f.K.h*.5-q.y)*.05;q.px=q.x;q.py=q.y}}
    mind(c);if(!c.dead){body(c);if(!(c.arr>0))soak(c)}const o=c.hold;if(o&&hero===c){if(c.inv)aimHeld(o,c);else{o.x=c.p.haB.x;o.y=c.p.haB.y}}}
  for(const m of reg_.values()){if(m===myM||SLOW[m.kind])continue;if(FLY[m.kind]){const q=m.e;if(!SOLID(at_(q.x,q.y))){q.vy+=q.g||0;q.x+=q.vx;q.y+=q.vy}continue}if(m.own)continue;if(m.e.holder&&m.e.holder===hero)continue;glide_(m)}
  fx=fx.filter(f=>(f.t-=f.wisp?.0035:f.line?.14:f.zap||f.arc?.06:f.ring?.045:.02)>0);for(const f of fx){if(f.wisp)f.vx=Math.sin(time*2+f.s)*.6;f.x+=f.vx;f.y+=f.vy;if(!f.wisp&&!f.line&&!f.text&&!f.float&&!f.ring&&!f.zap&&!f.arc)f.vy+=.04}};
/* tell the host what we did */
function playerTick(){SEQ++;tickNo++;const o={k:N.k},c=hero&&!hero.ghost&&myM&&myM.e===hero?hero:null,h=hero,vx_=h?h.x:cam.x,vy_=h?h.fl??h.y:cam.y;o.v=[r1(vx_),r1(vy_)];o.a=[r1(aimX),r1(aimY)];
  /* land we changed */
  {const a=Math.floor(vx_/CS),b=Math.floor(vy_/CS);compare(a-100,a+100,b-95,b+95);if(landN)raw(0,12,landMsg())}
  /* things that are new or gone */
  const n=[],x=[],own={};uTick++;for(const e of objs){let m=metaOf(e);if(!m){m=track('o',e);scan(m,SKIP.o);n.push(['o',m.id,JSON.parse(fieldsFor(m,0)||'{}')]);m.tx=null;m.own=e.holder===hero?1:0;if(!m.own){m.tx=e.x;m.ty=e.y;m.lx=e.x;m.ly=e.y}}m.at=uTick}
  for(const e of foes)if(!ids.has(e)){const m=track('f',e);scan(m,SKIP.f);n.push(['f',m.id,JSON.parse(fieldsFor(m,0)||'{}')]);m.tx=e.x;m.ty=e.y;m.lx=e.x;m.ly=e.y}
  for(const m of reg_.values())if(m.kind==='o'&&m.at!==uTick){x.push(m.id);gone_.set(m.id,m.e);untrack(m)}if(gone_.size>60)gone_.delete(gone_.keys().next().value);
  const push={};for(const m of reg_.values()){if(m===myM||FLY[m.kind])continue;const e=m.e;
    if(m.kind==='o'){const mine=c&&e.holder===c;if(mine||m.own){const f={};scan(m,SKIP.o,(k,a,s)=>{f[k]=JSON.parse(s)});if(m.own&&!mine||mine&&!m.own){f.x=r1(e.x);f.y=r1(e.y);f.holder=mine?{$:myM.id}:enc(e.holder)??null}if(Object.keys(f).length&&!n.some(q=>q[1]===m.id))own[m.id]=f;m.own=mine?1:0;if(!mine){m.tx=e.x;m.ty=e.y;m.lx=e.x;m.ly=e.y;m.sx=m.sy=0}continue}}
    if(m.sx||m.sy){if(Math.abs(m.sx)+Math.abs(m.sy)>.6)push[m.id]=[r1(m.sx),r1(m.sy)];m.sx=m.sy=0}
    if(!c)continue;const d=Math.abs(e.x-c.x);if(m.kind==='c'||m.kind==='f'||m.kind==='o'?d<900:m.kind==='t'?d<220&&uTick%3===0:m.kind==='w'?d<2500&&uTick%5===0:m.kind==='h'&&d<500&&uTick%10===0)scan(m,SKIP[m.kind],(k,a,s,v)=>{if(patchable(m,k))patch(m,k,order(k,a,s,v))})}
  if(n.length)o.n=n;if(x.length)o.x=x;if(Object.keys(own).length)o.o=own;if(Object.keys(push).length)o.s=push;
  if(c){const f={};scan(myM,SKIP.mine,(k,a,s)=>{f[k]=JSON.parse(s)});if(Object.keys(f).length)o.h=f}
  if(Object.keys(patches).length){o.p=patches;patches={}}if(SINKING.length){call('sink',SINKING.map(b=>({...b})));SINKING.length=0}if(calls.length){o.r=calls;calls=[]}
  if(newFx.length){o.fx=newFx;newFx=[]}if(newSd.length){o.sd=newSd;newSd=[]}raw(0,10,te.encode(JSON.stringify(o)))}
/* arrows and fireballs belong to the host as soon as they fly */
function handOver(){let any=false;for(const k in FLY){const l=LISTS[k][0]();if(!l.some(q=>!ids.has(q)))continue;for(const q of l)if(!ids.has(q)){const {hit,...f}=q;call('fly',k,f);any=true}LISTS[k][1](l.filter(q=>ids.has(q)))}return any}
let newFx=[],newSd=[];
const fxOut=f=>{const o={};for(const k in f){const v=f[k];o[k]=typeof v==='number'?Math.round(v*100)/100:v}return o};
/* sparks and sounds made here, for the others to see and hear */
function gatherFx(){for(const f of fx){if(fxSeen.has(f))continue;fxSeen.add(f);if(N.client){if(newFx.length<80)newFx.push(fxOut(f));continue}let s=null;for(const p of peers.values())if(p.ready&&p.out.fx.length<160&&(f.wisp||Math.abs(f.x-p.x)<1100&&Math.abs(f.y-p.y)<900||f.zap&&Math.abs(f.zap[0]-p.x)<1200))p.out.fx.push(s||(s=fxOut(f)))}}
if(typeof SND==='object')SND.tap=(n,x,y,o)=>{if(!N.on||LOCALSND.test(n)||!Number.isFinite(x+y))return;const q={};for(const k of['v','r','gap','range','key','many'])if(o[k]!=null&&typeof o[k]!=='object')q[k]=typeof o[k]==='number'?Math.round(o[k]*100)/100:o[k];const s=[n,Math.round(x),Math.round(y),q];if(N.client){if(N.ready&&newSd.length<20)newSd.push(s)}else for(const p of peers.values())if(p.ready&&p.out.sd.length<24&&Math.abs(p.x-x)<1800&&Math.abs(p.y-y)<1500)p.out.sd.push(s)};

/* ---- the same verbs on both sides: a blow goes to whoever runs the one that is hit ---- */
const wound0=wound,foe0=hurtFoe,beast0=hurtBeast,knock0=knock,bang0=bang,cast0=cast,remember0=remember,release0=release,log0=log,die0=die,rung0=setRung,door0=useDoor,gone0=removeBeing,note0=note;
wound=function(c,by,...a){if(pals(by,c))return;if(N.client){if(c===hero||c===(myM&&myM.e))return wound0(c,by,...a);return call('wound',c,by,blowNow(c),...a)}if(N.host){const p=owner(c);if(p)return tell_(p,'wound',c,by,blowNow(c),...a);const q=owner(by);if(q&&!N.me)return asPlayer(by,q.ax,q.ay,()=>wound0(c,by,...a))}return wound0(c,by,...a)};
hurtFoe=function(c,by,...a){if(N.client)return call('foe',c,by,blowNow(c),...a);const q=owner(by);if(q&&!N.me)return asPlayer(by,q.ax,q.ay,()=>foe0(c,by,...a));return foe0(c,by,...a)};
hurtBeast=function(c,by,...a){if(N.client)return call('beast',c,by,blowNow(c),...a);const q=owner(by);if(q&&!N.me)return asPlayer(by,q.ax,q.ay,()=>beast0(c,by,...a));return beast0(c,by,...a)};
knock=function(c,...a){if(N.client&&c!==hero)return call('knock',c,...a);const p=owner(c);if(p)return tell_(p,'knock',c,...a);return knock0(c,...a)};
bang=function(...a){if(N.client)return call('bang',...a);return bang0(...a)};
cast=function(kind,by,w,x,y){if(N.client&&by===hero&&kind!=='between'){call('cast',kind,w||null,x??null,y??null,POW.k);return}return cast0(kind,by,w,x,y)};
remember=function(c,s){if(N.client&&c!==hero){call('mem',c,s);return}const p=owner(c);if(p){tell_(p,'mem',c,s);return}return remember0(c,s)};
release=function(c){if(N.client&&c!==hero&&ids.has(c)&&N.ready){call('let',c);c.act=null;return}return release0(c)};
log=function(s,col,loud){if(N.client){call('log',s,col,loud);return}if(N.host)for(const p of peers.values())if(p.ready)p.out.lg.push([s,col,!!loud]);return log0(s,col,loud)};
note=function(s){if(N.host&&N.me){const p=owner_(hero);if(p){tell_(p,'note',s);return}}return note0(s)};
const owner_=c=>c&&c.net>0?peers.get(c.net):null;
const plantGone0=plantGone;plantGone=function(i,s){plantGone0(i,s);s=Math.round(s);if(N.client)call('flora',i,s);else if(N.host)for(const p of peers.values())tell_(p,'flora',i,s)};N.feed=o=>call('feed',o);N.well=(o,w)=>call('well',o,w);N.tree=id=>call('tree',id);N.deal=(w,i)=>call('deal',w,i);RUN.set('deal',(p,w,i)=>{const e=happening('merchant'),q=e&&(w==='stock'||w==='wants')&&e[w][i];if(!p.c||!q)return;if(w==='stock')q.n=Math.max(0,q.n-1);else q.left=Math.max(0,q.left-1)});RUN.set('tree',(p,id)=>{if(!Number.isInteger(id))return;bookAll();tell_(p,'tree',id,treePart(id))});
setRung=function(X,Y,v){rung0(X,Y,v);if(N.client)call('rung',X,Y,v);else if(N.host)for(const p of peers.values())tell_(p,'rung',X,Y,v)};
useDoor=function(c){const was=N.on?new Set(PROPPED):null,r=door0(c);if(was){const out=(i,on)=>{if(N.client)call('prop',i,on);else for(const p of peers.values())tell_(p,'prop',i,on)};for(const i of PROPPED)if(!was.has(i))out(i,1);for(const i of was)if(!PROPPED.has(i))out(i,0)}return r};
removeBeing=function(c){if(c&&c.net>0&&owner(c))return;return gone0(c)};
die=function(c,by){if(N.client){if(c!==hero||!myM||myM.e!==c||c.dead)return;c.burn=c.frozen=0;leaveSack(c);for(const k in c.gear)addThing(c.gear[k],c.x+rnd(-20,20),c.fl-50);c.gear={};if(c.hold){const h=c.hold;c.hold=null;h.holder=null}playerTick();c.dead=true;c.hp=0;c.limp=1e9;c.sayT=0;call('died',by||null);const m=myM;myM=null;m.k=Object.create(null);m.tx=c.x;m.tf=c.fl;m.tp=null;m.lx=c.x;m.ly=c.fl;return}
  const p=owner(c);if(p){tell_(p,'die',by||null);return}return die0(c,by)};

/* the body of another player lives on their PC: here it must not bleed, heal or starve a second time */
{const mind0=mind;mind=function(c){if(N.on&&c!==hero&&c.net>0&&!c.dead)return;return mind0(c)}}
/* ---- every step ---- */
function readMail(){if(!mail.length)return;const l=mail;mail=[];for(const [slot,kind,b] of l){if(N.host){const p=peers.get(slot);if(!p)continue;if(kind===12&&p.ready)landIn(b,true);else if(kind===10)try{fromPlayer(p,JSON.parse(td.decode(b)))}catch(x){console.error('lan',x)}}
    else if(kind===12)landIn(b,false);else if(kind===13)airIn(b);else if(kind===10)fromHost(JSON.parse(td.decode(b)))}}
N.pre=function(){readMail();for(const p of peers.values())if(p.c){const m=metaOf(p.c);if(m){glide_(m);const o=p.c.hold;if(o){const h=metaOf(o);if(h){h.tx=null}}}}};
const step0_=step;step=function(){if(!N.on)return step0_();stepNo++;if(N.client){readMail();if(!N.ready)return;step0_();handOver();gatherFx();if(stepNo%LAN.every===0)playerTick();return}
  step0_();gatherFx();if(peers.size&&stepNo%(peers.size>LAN.busy?LAN.everyBusy:LAN.every)===0)hostTick()};
/* the browser slows a hidden page down; the beat of the host program keeps it going */
function beat(){if(!looping||!N.on||N.client&&!N.ready)return;const n=performance.now();if(n-last<90)return;acc+=Math.min(.25,(n-last)/1000);last=n;while(acc>=1/60){acc-=1/60;step()}}

/* ---- connecting ---- */
const url=(k)=>{const h=location.protocol==='http:'?location.host:'127.0.0.1:'+N.port;return'ws://'+(k==='host'&&location.protocol==='http:'?'127.0.0.1:'+(location.port||N.port):h)+'/'+k};
function link(k,ok,bad){let done_=false;try{ws=new WebSocket(url(k))}catch(x){bad('none');return}const w=ws;w.binaryType='arraybuffer';w.onmessage=e=>{if(ws!==w)return;const b=new Uint8Array(e.data),kind=b[1];N.stats.in+=b.length;if(kind===2){beat();return}
    if(kind===3){const s=td.decode(b.subarray(2));if(!done_){done_=true;bad(s)}else lost(s);return}if(kind===4){done_=true;addresses=td.decode(b.subarray(2)).split(',').filter(Boolean);ok();return}if(kind===5&&N.client){done_=true;N.slot=b[2];ok();return}
    if(N.host){if(kind===1){peers.set(b[0],{slot:b[0],name:'',ready:false,known:false,seen:new Map(),out:freshOut(),calls:[],x:0,y:0,ax:0,ay:0,ack:0,c:null,hold:null});return}if(kind===0){const p=peers.get(b[0]);if(p){const c=p.c;peers.delete(b[0]);freePuppet(p);goOffline(c);saveSoon();if(p.known)note(p.name+' left.');hostNews='';kidsOf()}return}}
    if(kind===11){load(b.subarray(2));return}if(N.client&&!N.pre_&&kind>11)return;/* meant for those who already have the world */if(kind>=10)mail.push([b[0],kind,b.subarray(2)]);if(N.host&&kind===10&&!looping||N.client&&!N.ready&&kind===10&&!N.pre_)readMail()};
  w.onclose=()=>{if(ws!==w)return;if(!done_){done_=true;bad('none')}else lost('closed')};w.onerror=()=>{}}
function lost(s){if(N.host){stopHost(false);note('The host program was closed, so the others have left.')}else if(N.client)farewell(s==='closed'?'The host closed the world.':'The connection was lost.')}

/* the host opens the world */
function startHost(ok,bad){link('host',()=>{N.on=N.host=true;N.slot=0;reg_=new Map();ids=new WeakMap();nextId=1;SEQ=1;tickNo=0;SH=T.slice();peers=new Map();mail=[];for(const c of chars)delete c.net;census();setPause(false);undoB.hidden=true;saved_=null;ok()},bad)}
function stopHost(close=true){for(const p of peers.values()){const c=p.c;freePuppet(p);goOffline(c)}guestsNow();if(N.host)saveSoon();peers=new Map();N.on=N.host=false;N.me=null;const w=ws;ws=null;if(close&&w)w.close();SH=null;reg_=new Map();ids=new WeakMap();kidsOf()}
N.stop=stopHost;N.start=startHost;N.peers=()=>peers;N.link=()=>ws;N.reg=()=>reg_;N.idOf=e=>ids.get(e);
/* a player gets the world */
async function load(b){try{joinSay('Opening the world…');const s=await openSave(new Blob([b]));const j=N.pre_,L0={c:'chars',f:'foes',o:'objs',d:'darts',s:'shots',k:'blackShots',h:'homes',t:'trees',w:'towns',m:'mines',r:'realms'},was_={};for(const k in LISTS)was_[k]=Array.isArray(s.state[L0[k]])?[...s.state[L0[k]]]:null;useSave(s);SH=T.slice();reg_=new Map();ids=new WeakMap();N.base_=j.base;for(const k in LISTS){const l=LISTS[k][0](),a=was_[k]&&(!l.length||l.some(e=>was_[k].includes(e)))?was_[k]:l,here=new Set(l);a.forEach((e,i)=>{if(j.ids[k][i]&&here.has(e))track(k,e,j.ids[k][i])})}for(const m of reg_.values()){scan(m,SKIP[m.kind]);if(!FLY[m.kind]&&!SLOW[m.kind]){m.tx=m.e.x;m.ty=m.kind==='c'?null:m.e.y;m.tf=m.kind==='c'?m.e.fl:null;m.lx=m.e.x;m.ly=m.kind==='c'?m.e.fl:m.e.y}m.at=0}
    N.name=j.name;uid=j.uid;nextId=1;me=null;world={id:'lan',name:j.world||'A shared world',created:0,rev:0};R=Math.random;undoB.hidden=true;setBars(false);const h=who[0];if(villages[0]){cam.x=villages[0].x;cam.y=surfaceY(cam.x)-80}cam.z=1;N.ready=true;goPlay();raw(0,10,te.encode('{"ready":1}'));call('claim',{old:1});asking=performance.now()}catch(x){console.error(x);farewell('The world could not be opened. '+(x&&x.message||''))}}
const setBars=on=>{for(const q of[bar,panel,zoomer,hint,undoB])if(q)q.classList.toggle('off',!on)};

N.isHost=c=>{const w=who.find(q=>q[0]===0);return!!w&&!!c&&w[2]>0&&ids.get(c)===w[2]};
/* ---- names over the heads of players ---- */
{const draw0=draw;draw=function(){draw0();if(!N.on||onScreen)return;const d=devicePixelRatio||1,z=d*cam.z;g.save();g.setTransform(z,0,0,z,d*(innerWidth/2)-cam.x*z,d*viewH()/2-cam.y*z);g.globalAlpha=1;g.textAlign='center';g.font='700 14px "Segoe UI",sans-serif';for(const [slot,name,id] of N.host?whoList():who){const m=reg_.get(id),c=m&&m.e;if(!c||c===hero||c.dead||!c.p||hero&&!inSight(c.p.hip.x,c.p.hip.y))continue;const y=c.p.head.y-34,w=g.measureText(name).width+16;g.fillStyle='rgba(20,34,38,.8)';g.beginPath();g.roundRect(c.p.head.x-w/2,y-15,w,21,6);g.fill();g.fillStyle=(TEAMS[c.side]||TEAMS[0])[1];g.fillText(name,c.p.head.x,y);if(c.pvp){const x=c.p.head.x+w/2+9;g.strokeStyle='#ffb3a8';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(x-5,y-10);g.lineTo(x+5,y);g.moveTo(x+5,y-10);g.lineTo(x-5,y);g.stroke()}}g.restore()}}

/* ---- the rest of the game while playing together ---- */
{const pause0=setPause,save0=saveWorld,make0=makeWorld,use0=useSave,open0=openWorlds,leave0=leaveSoul,menu0=pauseMenu,take0=takeOver,enter0=enterHost,fade0=fadeOut,undo0=unsnap,can0=setTool;
  setPause=function(v){if(N.on&&v){paused=false;return}return pause0(v)};
  saveWorld=function(l){return N.client?Promise.resolve(false):save0(l)};
  makeWorld=function(o){if(N.host)stopHost();return make0(o)};
  useSave=function(s){if(N.host)stopHost();for(const c of s.state.chars||[])if(!N.client)delete c.net;return use0(s)};
  openWorlds=function(m){if(N.client){menu_();return Promise.resolve()}return open0(m)};
  unsnap=function(s){if(N.on){note('Undo does not work while others are playing.');return}return undo0(s)};
  setTool=function(t){return can0(N.client?null:t)};
  leaveSoul=function(){if(!N.client)return leave0();if(!hero||hero.dead&&!hero.ghost||!hero.ghost&&!chars.includes(hero)){quietLeave();setBars(false);picker();return}menu_()};
  pauseMenu=function(){if(N.client)return menu_();return menu0()};
  takeOver=function(c){if(c&&c.net>0){note('Another player lives there.');return}if(N.client&&!(myM&&myM.e===c))return;return take0(c)};
  enterHost=function(c){if(!N.client){if(c.net>0)return;return enter0(c)}const G=spirit();if(asking>performance.now()-4000)return;N.home_=false;N.host_=true;const m=metaOf(c);if(m){if(G)G.hold_=.5;claim({id:m.id})}};
  N.letGo=function(h,x){if(asking>performance.now()-4000)return;N.home_=N.host_=true;claim({home:{id:h?h.id:0,x:h?h.x:x}})};
  fadeOut=function(G){if(!N.client)return fade0(G);if(asking>performance.now()-4000)return;N.home_=false;N.baby=true;N.host_=true;G.left=1;claim({baby:1})};
}
function menu_(){const l=[['Keep playing',null,1]];if(hero&&!hero.ghost&&!survival())l.push(['Be someone else',()=>{const c=hero;if(!c||!myM)return;playerTick();call('free');const m=myM;myM=null;if(c.hold){const h=metaOf(c.hold);if(h)h.own=0}m.tx=c.x;m.tf=c.fl;m.tp=null;m.lx=c.x;m.ly=c.fl;quietLeave();setBars(false);picker()}]);if(typeof SND==='object')l.push(['Sound',()=>SND.open(menu_)]);l.push(['Leave this world',async()=>{card.hidden=true;try{await keepMap(true)}catch{}setTimeout(()=>{ws&&ws.close();farewell('You left the world.')},250)}]);showCard('Playing together',who.map(w=>w[1]).join(', '),l,'pause')}

/* ---- the screens: joining, choosing a person, and the host's card ---- */
{const s=document.createElement('style');s.textContent=`#lan{position:fixed;inset:0;z-index:65;background:rgba(16,25,24,.93);color:#f2efe6;display:grid;place-items:center;padding:20px;font:16px/1.45 "Segoe UI",sans-serif;overflow:auto}#lan[hidden]{display:none}#lan>div{width:min(460px,100%);background:#22302f;border-radius:12px;padding:24px;box-sizing:border-box}#lan h1{font-size:26px;margin:0 0 6px}#lan p{margin:6px 0 14px;color:#c6cfc7}#lan label{display:block;margin:0 0 14px}#lan input,#lan select{display:block;width:100%;box-sizing:border-box;margin-top:5px;padding:10px 12px;border-radius:7px;border:1px solid #4a5d5c;background:#17211f;color:#f2efe6;font:16px "Segoe UI",sans-serif}#lan button{font:600 16px "Segoe UI",sans-serif;padding:11px 18px;border-radius:7px;border:0;background:#33464a;color:#f2efe6;cursor:pointer;margin:0 8px 8px 0}#lan button.go{background:#f2b950;color:#1d2a2c}#lan button:disabled{opacity:.5}#lan :focus-visible{outline:3px solid #fff;outline-offset:2px}#lan .adr{font:700 22px Consolas,monospace;color:#a6e3ff;user-select:all;overflow-wrap:anywhere;margin:2px 0 8px}#lan ul{margin:0 0 14px;padding-left:20px}#lan ol{margin:0 0 14px;padding-left:22px;color:#c6cfc7}#lan .msg{color:#f2b950;min-height:1.4em;margin:0 0 10px}`;document.head.append(s)}
const joinBox=el('div',null,document.body);joinBox.id='lan';joinBox.hidden=true;for(const n of['keydown','keyup','wheel'])joinBox.addEventListener(n,e=>e.stopPropagation());
let msgAt=null;const joinSay=s=>{if(msgAt)msgAt.textContent=s};
function sheet(title){joinBox.replaceChildren();joinBox.hidden=false;const b=el('div',null,joinBox);el('h1',title,b);msgAt=null;return b}
const msgIn=b=>{msgAt=el('p','',b);msgAt.className='msg';msgAt.setAttribute('role','status')};
const WHY={none:'The world is not answering. Is the host program still open?',nohost:'The world is not open yet. Ask the host to press "Play together", then try again.',busy:'A world is already open in another window.',full:'This world is full.',closed:'The host closed the world.'};
function farewell(s){N.on=false;N.ready=false;const w=ws;ws=null;if(w)w.close();looping=true;paused=true;const b=sheet('Play together');el('p',s,b);const r=el('button','Join again',b);r.className='go';r.onclick=()=>location.reload();r.focus()}
function joinPage(){N.client=true;veil.hidden=true;const b=sheet('Play together');el('p','You are about to join a world on another computer.',b);const f=el('form',null,b),l=el('label','Your name',f),i=el('input',null,l);i.maxLength=20;i.autocomplete='off';i.spellcheck=false;try{i.value=localStorage.getItem('soul-name')||''}catch{}msgIn(f);const go=el('button','Join',f);go.className='go';i.focus();
  f.onsubmit=e=>{e.preventDefault();const name=tidyName(i.value).slice(0,20);if(!name){joinSay('Type a name first.');return}try{localStorage.setItem('soul-name',name)}catch{}go.disabled=true;joinSay('Connecting…');link('play',()=>{N.on=true;joinSay('Getting the world…');raw(0,10,te.encode(JSON.stringify({hello:{name,v:N.V}})))},s=>{ws=null;go.disabled=false;joinSay(WHY[s]||WHY.none)})}}
function picker(){const b=sheet('Who do you want to be?');for(const n of N.olds||[]){const k=el('button','Come back as '+n[0]+' ('+n[1]+')',b);k.onclick=()=>{N.olds=[];joinSay('One moment…');claim({back:n[0]})}}if((N.olds||[]).length)el('p','Or begin as someone new:',b);el('p',survival()?'You live as one person. When you die, your ghost can look for a new host.':'You start beside the host, with a pickaxe, a wooden sword and an axe.',b);const l=el('label','People',b),s=el('select',null,l);for(const k of PEOPLES){const o=el('option',k[0].toUpperCase()+k.slice(1),s);o.value=k}msgIn(b);const go=el('button','Begin',b);go.className='go';go.onclick=()=>{go.disabled=true;joinSay('One moment…');claim({species:s.value});setTimeout(()=>{go.disabled=false},4000)};go.focus()}
/* the host's card */
let hostOpen=false;
function kidsOf(){if(hostOpen&&!joinBox.hidden)hostCard();lanB.textContent=N.host?'Together ('+(1+[...peers.values()].filter(p=>p.known).length)+')':'Play together'}
function hostCard(s=''){hostOpen=true;const b=sheet('Play together'),close=()=>{hostOpen=false;joinBox.hidden=true};
  if(!N.host){el('p','Others on your home network can join this world from their own browser.',b);const o=el('ol',null,b);el('li','Open "Play together (host).bat", the file that came with the game, and leave its window open.',o);el('li','Press the button below.',o);el('li','If the browser asks to reach devices on your network, allow it.',o);const l=el('label','Your name',b),i=el('input',null,l);i.maxLength=20;i.autocomplete='off';try{i.value=localStorage.getItem('soul-name')||''}catch{}msgIn(b);joinSay(s);
    const go=el('button','Open my world',b);go.className='go';go.onclick=()=>{N.name=tidyName(i.value).slice(0,20)||'Host';try{localStorage.setItem('soul-name',N.name)}catch{}go.disabled=true;joinSay('Connecting…');startHost(()=>{kidsOf();hostCard()},w=>{ws=null;hostCard(w==='busy'?WHY.busy:'The host program is not answering. Open "Play together (host).bat" first, then try again.')})};const x=el('button','Not now',b);x.onclick=close;go.focus();return}
  el('p','Your world is open. On each other computer, open a browser and type:',b);const port=location.protocol==='http:'?location.port||N.port:N.port;for(const a of addresses){const q=el('div','http://'+a+':'+port,b);q.className='adr'}if(!addresses.length)el('p','This PC does not seem to be on a network yet.',b);
  const L_=[...peers.values()].filter(p=>p.known);el('p',L_.length?'Playing with you:':'Nobody has joined yet.',b);if(L_.length){const u=el('ul',null,b);for(const p of L_)el('li',p.name,u)}el('p','The world keeps running while others play, also when a menu is open. It is saved on this PC as always.',b);
  const go=el('button','Back to the game',b);go.className='go';go.onclick=close;const x=el('button','Close my world to others',b);x.onclick=()=>{stopHost();hostCard()};go.focus()}
const lanB=el('button','Play together',tabs);lanB.className='quiet';lanB.title='Let others on your home network join this world';lanB.onclick=()=>{hostCard();lanB.blur()};worldB.before(lanB);
{const worlds0=drawWorlds;drawWorlds=async function(m){await worlds0(m);const t=screen_.querySelector('.top');if(!t||!world||N.client)return;const b=el('button',N.host?'Players':'Play together');b.onclick=()=>{closeWorlds();hostCard()};t.lastChild.before(b);b.style.marginLeft='auto'};
  const menu1=pauseMenu;pauseMenu=function(){menu1();if(N.client)return;const r=card.querySelector('.acts');if(!r)return;const b=el('button','Play together');b.onclick=()=>{card.hidden=true;setPause(false);hostCard()};r.insertBefore(b,r.lastChild)}
  const hud0=drawHud;drawHud=function(){hud0();if(!N.client||!hero||hero.ghost)return;const b=[...hud.querySelectorAll('.me button')].find(b=>b.textContent==='Leave body');if(b){b.textContent='Menu';b.onclick=()=>menu_()}}}
/* a page that came from the host program is always a guest */
const boot0=bootGame;bootGame=async function(){if(location.protocol==='http:'&&!/seed=/.test(location.hash)){try{const r=await(await fetch('/lan',{cache:'no-store'})).json();if(r&&r.game==='soul-sandbox'){openTab('Beings');joinPage();return}}catch{}}return boot0()};
}

/* ---- PVP and teams: everyone sets their own ---- */
document.head.appendChild(document.createElement('style')).textContent='#hud .side{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:8px}#hud .side button{font-size:13px}#hud .side .t{width:22px;height:22px;min-width:0;padding:0;border-radius:50%;border:2px solid transparent;margin:0}#hud .side .t[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 1px #16201f}';
{const hud10=drawHud,tick10=hudTick;let was='';const sig=()=>NET.on&&hero&&!hero.ghost?hero.id+'/'+!!hero.pvp+'/'+(hero.side||0):'';
  const box=()=>{was=sig();const o=hud.querySelector('.side');if(o)o.remove();if(!was)return;const me_=hud.querySelector('.me');if(!me_)return;const c=hero,d=el('div',null,me_);d.className='side';
    const b=el('button',c.pvp?'PVP: on':'PVP: off',d);b.setAttribute('aria-pressed',!!c.pvp);b.title='You and another player can only hurt each other when you both have PVP on and are not on the same team';if(c.pvp)b.style.background='#8b3a32';b.onclick=()=>{c.pvp=!c.pvp;b.blur();box();note(c.pvp?'PVP is on. Players who also have it on can hurt you, unless you share a team.':'PVP is off. Other players cannot hurt you.')};
    TEAMS.forEach(([n,col],i)=>{const t=el('button','',d);t.className='t';t.style.background=i?col:'#59686c';t.title=i?n+' team':n;t.setAttribute('aria-label',t.title);t.setAttribute('aria-pressed',(c.side||0)===i);t.onclick=()=>{c.side=i;t.blur();box()}})};
  drawHud=function(){hud10.apply(this,arguments);box()};
  hudTick=function(){tick10.apply(this,arguments);if(sig()!==was)box()}}
