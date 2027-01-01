/* ================= guests come back to what they had =================
   MAPS[name] = {m: what this guest has explored, packed, u: their story}. It lives in the host's world, so it is saved with it.
   OFFLINE: the bodies of guests who are not here. They are out of the world: nobody can hurt them, they do not age, work or
   wander off, and their home, partner and pets wait for them. */
let MAPS={},OFFLINE=[];
KEEPS.maps=[()=>MAPS,v=>{MAPS=v&&typeof v==='object'?v:{}},()=>({})];KEEPS.offline=[()=>OFFLINE,v=>{OFFLINE=Array.isArray(v)?v:[]},()=>[]];FRESH.push(()=>{MAPS={};OFFLINE=[]});
const offline_=id=>OFFLINE.length?OFFLINE.find(c=>c.id===id):undefined,sameName=(a,b)=>String(a).trim().toLowerCase()===String(b).trim().toLowerCase();
/* Anna and anna are the same guest */
const knownName=n=>{if(!n)return n;const l=[...OFFLINE,...chars].filter(c=>c.player&&!c.dead).map(c=>c.player).concat(Object.keys(MAPS));return l.find(q=>q===n)||l.find(q=>sameName(q,n))||n};
/* everything in the hands goes into the pack, and nothing in the pack counts as used up */
function putAway(c){const h=c.hold;c.hold=null;if(!c.inv)return;if(h&&!c.inv.some(s=>s&&s.o===h)){const j=c.inv.findIndex(s=>!s);if(j>=0)c.inv[j]={o:h,n:1}}const mine=new Set();for(const s of c.inv)if(s){s.gone=0;if(s.o){s.o.holder=null;mine.add(s.o)}}if(h)h.holder=null;if(objs.some(o=>mine.has(o)))objs=objs.filter(o=>!mine.has(o))}
function goOffline(c){if(!c||!c.player||c.dead||!alive(c)||c===hero||!chars.includes(c)||onGuest())return;if(c.mount)dismount(c,1);if(c.boat)c.boat=null;putAway(c);c.act=null;c.trek=null;c.climb=null;c.jump=null;c.limp=0;c.arr=1;delete c.net;chars=chars.filter(q=>q!==c);OFFLINE=OFFLINE.filter(q=>q.player!==c.player);OFFLINE.push(c)}
function comeBack(name){const c=OFFLINE.find(c=>c.player===name);if(!c)return null;OFFLINE=OFFLINE.filter(q=>q!==c);c.arr=0;c.say='';c.sayT=0;c.hitT=0;c.burn=0;if(!chars.includes(c))chars.push(c);
  /* the ground may have changed meanwhile */
  const k=Math.min(1,c.sz||1);let y=c.fl;if(SOLID(at_(c.x,y-6))||inRock(c.x,y,k))y=surfaceY(c.x);sendBody(c,c.x,y);return c}
AFTERLOAD.push(()=>{if(onGuest())return;for(const c of[...chars])if(c.player&&c!==hero&&!c.dead){delete c.net;goOffline(c)}});
/* ---- the explored map, a bit for each pixel, only what was seen ---- */
const b64=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function packMap(){const S=seenT,w=new Uint32Array(S.buffer,S.byteOffset,S.length>>2),B=new Uint8Array(S.length>>3);let n=0;for(let i=0;i<w.length;i++)if(w[i]){const j=i*4;for(let k=0;k<4;k++)if(S[j+k]){B[(j+k)>>3]|=1<<((j+k)&7);n++}}
  return[n,async()=>b64(new Uint8Array(await new Response(new Blob([B]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()))]}
let mapIn=false,mapWait=null,mapN=-1,mapBusy=false;
function mapBack(m,u){mapIn=false;mapWait=null;mapN=-1;(async()=>{let B=null;try{if(typeof m==='string')B=new Uint8Array(await new Response(new Blob([un64(m)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch(x){console.error(x)}mapWait={B,u}})()}
function mapMerge(){if(!mapWait||!hero||!seenT)return;const {B,u}=mapWait;mapWait=null;if(B&&B.length===seenT.length>>3)for(let i=0;i<B.length;i++)if(B[i])for(let k=0;k<8;k++)if(B[i]&1<<k)seenT[i*8+k]=1;
  if(u&&me){for(const k of['bodies','deaths','home'])if(u[k]!=null)me[k]=u[k];if(u.host===hero.id)for(const k of['own','name','strain','slip'])if(u[k]!=null)me[k]=u[k]}mapIn=true}
async function keepMap(now){if(!onGuest()||!mapIn||!seenT||mapBusy)return;mapBusy=true;try{const [n,go_]=await packMap();if(n===mapN&&!now)return;mapN=n;const s=await go_();NET.sendMap(s,me?{own:me.own,name:me.name,host:me.host,strain:me.strain,slip:me.slip,bodies:me.bodies,deaths:me.deaths,home:me.home}:null)}finally{mapBusy=false}}
{let t=0;const s0=step;step=function(){const r=s0.apply(this,arguments);if(onGuest()){if(mapWait)mapMerge();if(++t===600||t%1500===0)keepMap()}return r}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&onGuest())keepMap()});
/* ---- guests whose name is not known here can pick someone who was left behind ---- */
const awayNames=p=>OFFLINE.filter(c=>!c.dead&&![...NET.peers().values()].some(q=>q!==p&&q.name===c.player)).slice(0,12).map(c=>[c.player,c.species+(c.name&&c.name!==c.player?', '+c.name:'')]);
function renameGuest(a,b){if(a===b)return;if(MAPS[a]){MAPS[b]=MAPS[a];delete MAPS[a]}for(const o of objs)if(o.pl===a)o.pl=b;for(const c of chars)if(c.band===a)c.band=b}
/* ---- nothing is lost when the server closes ----
   The world is saved when a guest comes or goes. Besides that, every few seconds and at the very moment the page closes, the guests'
   bodies and packs are written down separately, because that is small and quick enough to always finish. */
let soonT=0;function saveSoon(){if(onGuest()||!world||soonT)return;soonT=setTimeout(()=>{soonT=0;if(!onScreen)saveWorld()},700)}
/* a copy of one body without the world it points to */
function leanBody(c){const out=new Set([...chars,...homes,...towns,...realms,...foes]);const kit=new Set();if(c.hold)kit.add(c.hold);for(const s of c.inv||[])if(s&&s.o)kit.add(s.o);for(const k in c.gear||{})if(c.gear[k])kit.add(c.gear[k]);for(const o of objs)if(!kit.has(o))out.add(o);
  const made=new Map(),copy=(v,d)=>{if(!v||typeof v!=='object')return typeof v==='function'?undefined:v;if(OUTER.has(v))return v;if(v!==c&&out.has(v)||d>12||v.nodeType)return undefined;if(made.has(v))return made.get(v);if(ArrayBuffer.isView(v))return v.length>4000?undefined:v.slice();
    let q;if(Array.isArray(v)){q=[];made.set(v,q);for(const e of v)q.push(copy(e,d+1)??null);return q}if(v instanceof Set){q=new Set();made.set(v,q);for(const e of v){const x=copy(e,d+1);if(x!==undefined)q.add(x)}return q}if(v instanceof Map){q=new Map();made.set(v,q);for(const [a,b] of v){const x=copy(a,d+1),y=copy(b,d+1);if(x!==undefined&&y!==undefined)q.set(x,y)}return q}
    q={};made.set(v,q);for(const k in v){if(k==='holder'||v===c&&['act','bed','mount','boat','net','trek','climb'].includes(k))continue;const x=copy(v[k],d+1);if(x!==undefined)q[k]=x}return q};return copy(c,0)}
const leanThing=o=>{const q={};for(const k in o){const v=o[k];if(v===null||['number','string','boolean'].includes(typeof v)||OUTER.has(v))q[k]=v}return q};
const guestKey=id=>'soul-guests:'+id;
function guestsNow(){if(onGuest()||!world||!world.id)return;const l=[...OFFLINE,...chars.filter(c=>c.net>0&&c.player&&!c.dead&&alive(c))];if(!l.length)return;try{const s=JSON.stringify({t:time,at:Date.now(),g:freeze({l:l.map(leanBody),pets:objs.filter(o=>o.beast&&typeof o.pl==='string').slice(0,60).map(leanThing),maps:MAPS})});try{localStorage.setItem(guestKey(world.id),s)}catch{/* too big with the maps */const q=JSON.parse(s);q.g=freeze({...thaw(q.g),maps:null});localStorage.setItem(guestKey(world.id),JSON.stringify(q))};guestsNow.n=s.length}catch(x){guestsNow.err=String(x)}}
function guestsBack(id){if(onGuest())return;let j;try{j=JSON.parse(localStorage.getItem(guestKey(id))||'null')}catch{return}if(!j||!(j.t>time))return;let l,pets,maps;try{({l,pets,maps}=thaw(j.g))}catch{return}if(!Array.isArray(l))return;if(maps&&typeof maps==='object')Object.assign(MAPS,maps);
  for(const q of l){if(!q||!q.player||!q.p||!q.p.hip)continue;const old=OFFLINE.find(c=>c.player===q.player);if(old){for(const k of Object.keys(q))if(k!=='id')old[k]=q[k];putAway(old)}else{if(chars.some(c=>c.id===q.id||c.player===q.player))continue;uid=Math.max(uid,q.id+1);q.arr=1;putAway(q);OFFLINE.push(q)}}
  for(const o of pets||[]){if(!o||!o.type||!o.pl)continue;const was=objs.find(q=>q.id===o.id);if(was&&was.type===o.type)Object.assign(was,o);else if(!was){uid=Math.max(uid,o.id+1);objs.push(o)}}}
{const play0=playWorld;playWorld=async function(w){const r=await play0(w);guestsBack(w.id);return r};let t=0;const s0=step;step=function(){const r=s0.apply(this,arguments);if(NET.host&&++t%300===0)guestsNow();return r}}
addEventListener('pagehide',()=>{if(NET.host)guestsNow()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&NET.host)guestsNow()});
addEventListener('beforeunload',e=>{if(NET.host&&[...NET.peers().values()].some(p=>p.known)){guestsNow();saveWorld();e.preventDefault();e.returnValue=''}});
