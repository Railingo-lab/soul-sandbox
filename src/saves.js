/* ================= saving and loading =================
   A saved world is one gzip file: a small header, the living world as a graph of
   plain things (so two friends still point at each other), and the raw land.
   Everything is stored by NAME, never by position, so later versions can add
   fields (body parts, players, seasons) and older saves still open: whatever a
   save does not have keeps the default. When a field changes meaning, raise SAVEV
   and add a step to UPGRADE. */
const SAVEV=1,MAGIC='SOULWORLD',UPGRADE={/* 1:s=>{...turn a version 1 state into version 2...} */};
let MODE='creative',world=null,saving=null,looping=false,saveNote='',onScreen=false;
/* each saved value: how to read it, how to put it back, and (for anything added later) what an older save should start with.
   Fields inside a being need nothing here: a missing one is simply not there, so treat "no body parts recorded" as an intact body */
const KEEPS={chars:[()=>chars,v=>chars=v],objs:[()=>objs,v=>objs=v],realms:[()=>realms,v=>realms=v],towns:[()=>towns,v=>towns=v],rels:[()=>rels,v=>rels=v],raids:[()=>raids,v=>raids=v],annals:[()=>annals,v=>annals=v],links:[()=>links,v=>links=v],foes:[()=>foes,v=>foes=v],bones:[()=>bones,v=>bones=v],away:[()=>away,v=>away=v],skyT:[()=>skyT,v=>skyT=v],trees:[()=>trees,v=>trees=v],homes:[()=>homes,v=>homes=v],mines:[()=>mines,v=>mines=v],zones:[()=>zones,v=>zones=v],shafts:[()=>shafts,v=>shafts=v],regs:[()=>regs,v=>regs=v],villages:[()=>villages,v=>villages=v],ruins:[()=>ruins,v=>ruins=v],dens:[()=>dens,v=>dens=v],lakes:[()=>lakes,v=>lakes=v],lands:[()=>lands,v=>lands=v],shots:[()=>shots,v=>shots=v],darts:[()=>darts,v=>darts=v],portalQ:[()=>portalQ,v=>portalQ=v],
  time:[()=>time,v=>time=v],uid:[()=>uid,v=>uid=v],seed:[()=>worldSeed,v=>worldSeed=v],gridT:[()=>gridT,v=>gridT=v],civT:[()=>civT,v=>civT=v],lifeOn:[()=>lifeOn,v=>lifeOn=v],mats:[()=>mats,v=>mats=v],
  laws:[()=>laws,v=>Object.assign(laws,v)],cam:[()=>({...cam}),v=>Object.assign(cam,v)],propped:[()=>[...PROPPED],v=>{PROPPED.clear();for(const i of v)PROPPED.add(i)}]};
/* the raw land */
const LANDS_={T:()=>T,L:()=>L,surf:()=>surf,reg:()=>reg,AP:()=>AP,O2:()=>O2,ROOF:()=>ROOF};
const EXTRA=[];/* other systems add {get:()=>({name:typedArray}),put:sections=>{}} for more raw data */
const AFTERLOAD=[];
/* shared tables: things point into these, so they are saved as "FOES.grub" and not copied */
const TABLES={FOES,WEP,BEAST,RACE,THINGS,FURN,BUILD,ONE:{GUARD}},OUTER=new Map();
for(const t in TABLES)for(const k in TABLES[t]){const v=TABLES[t][k];if(v&&typeof v==='object'&&!OUTER.has(v))OUTER.set(v,[t,k])}

/* ---- graph to text and back ---- */
function freeze(root){const ids=new Map(),nodes=[null],todo=[];let odd=0;
  const enc=(v,inArr)=>{switch(typeof v){case'number':return Number.isFinite(v)?v:v!==v?['n']:v>0?['i']:['-i'];case'string':case'boolean':return v;case'undefined':return['u'];case'object':break;default:odd++;return['u']}
    if(v===null)return null;const x=OUTER.get(v);if(x)return['x',...x];
    if(inArr&&Array.isArray(v)&&v.length&&v.length<9&&v.every(Number.isFinite))return[0,...v];
    let id=ids.get(v);if(!id){if(v.nodeType||v instanceof ImageBitmap){odd++;return['u']}id=nodes.length;ids.set(v,id);nodes.push(null);todo.push(v)}return[id]};
  const top=enc(root);while(todo.length){const v=todo.pop(),id=ids.get(v);let n;
    if(Array.isArray(v)){n={a:Array.from(v,q=>enc(q,true))};const extra=Object.keys(v);if(extra.length>v.length){n.p={};for(const k of extra)if(!/^\d+$/.test(k))n.p[k]=enc(v[k])}}
    else if(v instanceof Set)n={s:[...v].map(q=>enc(q))};else if(v instanceof Map)n={m:[...v].map(([a,b])=>[enc(a),enc(b)])};
    else if(ArrayBuffer.isView(v))n={t:v.constructor.name,d:Array.from(v)};
    else{const o={};for(const k in v)if(typeof v[k]!=='function'&&k!=='__proto__')o[k]=enc(v[k]);n={o}}nodes[id]=n}
  freeze.odd=odd;return{top,nodes}}
const TYPED={Uint8Array,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array,Float32Array,Float64Array};
function thaw(g_){const src=g_.nodes;if(!Array.isArray(src))throw Error('The save is damaged.');const made=src.map(n=>!n?null:n.a?[]:n.s?new Set():n.m?new Map():n.t?new(TYPED[n.t]||Float64Array)(n.d):{});
  const dec=v=>{if(!Array.isArray(v))return v;const k=v[0];if(typeof k==='number'){if(k===0)return v.slice(1);const m=made[k];if(!m)throw Error('The save is damaged.');return m}
    switch(k){case'n':return NaN;case'i':return Infinity;case'-i':return-Infinity;case'u':return undefined;case'x':{const t=Object.hasOwn(TABLES,v[1])?TABLES[v[1]]:null;return t&&Object.hasOwn(t,v[2])?t[v[2]]:undefined}}throw Error('The save is damaged.')};
  src.forEach((n,i)=>{if(!n)return;const m=made[i];if(n.a){for(const v of n.a)m.push(dec(v));if(n.p)for(const k in n.p)if(k!=='__proto__')m[k]=dec(n.p[k])}else if(n.s)for(const v of n.s)m.add(dec(v));else if(n.m)for(const [a,b] of n.m)m.set(dec(a),dec(b));else if(n.o)for(const k of Object.keys(n.o))if(k!=='__proto__')m[k]=dec(n.o[k])});return dec(g_.top)}

/* ---- one world to bytes ---- */
const alive_=()=>chars.filter(c=>!c.dead&&alive(c)).length;
function record(){return{id:world.id,name:world.name,mode:MODE,seed:worldSeed,created:world.created,saved:Date.now(),years:Math.floor(time/YEAR),people:alive_(),rev:(world.rev||0)+1,v:SAVEV}}
function packParts(meta){const state={};for(const k in KEEPS)state[k]=KEEPS[k][0]();const raw={};for(const k in LANDS_)raw[k]=LANDS_[k]();for(const e of EXTRA)Object.assign(raw,e.get());
  const secs=[],bufs=[];for(const k in raw){const v=raw[k];if(!v)continue;const b=v.slice();secs.push([k,v.constructor.name,v.length]);bufs.push(b.buffer)}
  const head=new TextEncoder().encode(JSON.stringify({magic:MAGIC,v:SAVEV,meta,size:[CW,CH],els:DEF.map(d=>d.name),secs,state:freeze(state)}));
  const len=new Uint32Array([0x4c554f53,head.length]);return[len.buffer,head.buffer,new ArrayBuffer((4-head.length%4)%4),...bufs]}
let zipper=null;const ZIP='onmessage=async e=>{try{const b=await new Response(new Blob(e.data.parts).stream().pipeThrough(new CompressionStream("gzip"))).blob();postMessage({id:e.data.id,b})}catch(x){postMessage({id:e.data.id,err:String(x)})}}';
function zip(parts){const here=()=>new Response(new Blob(parts).stream().pipeThrough(new CompressionStream('gzip'))).blob();
  if(zipper===null)try{zipper=new Worker(URL.createObjectURL(new Blob([ZIP],{type:'text/javascript'})));zipper.wait=new Map();zipper.n=0;zipper.onmessage=e=>{const w=zipper.wait.get(e.data.id);zipper.wait.delete(e.data.id);if(w)e.data.err?w[1](Error(e.data.err)):w[0](e.data.b)};zipper.onerror=()=>{const w=[...zipper.wait.values()];zipper=false;for(const q of w)q[1](Error('worker'))}}catch{zipper=false}
  if(!zipper)return here();return new Promise((ok,no)=>{const id=++zipper.n;zipper.wait.set(id,[ok,no]);zipper.postMessage({id,parts})}).catch(here)}
const MAXSAVE=600e6;
async function unzip(blob){const r=blob.stream().pipeThrough(new DecompressionStream('gzip')).getReader(),got=[];let n=0;for(;;){let q;try{q=await r.read()}catch{throw Error('This file is not a Soul Sandbox world, or it is damaged.')}if(q.done)break;n+=q.value.length;if(n>MAXSAVE){r.cancel();throw Error('This file is too big to be a world.')}got.push(q.value)}const all=new Uint8Array(n);let p=0;for(const c of got){all.set(c,p);p+=c.length}return all}
/* read everything and check it BEFORE anything in the running world is touched */
async function openSave(blob){const a=await unzip(blob),bad=()=>Error('This file is not a Soul Sandbox world, or it is damaged.');if(a.length<8)throw bad();const h=new Uint32Array(a.buffer,0,2);if(h[0]!==0x4c554f53||h[1]>a.length-8)throw bad();let j;try{j=JSON.parse(new TextDecoder().decode(a.subarray(8,8+h[1])))}catch{throw bad()}
  if(j.magic!==MAGIC||!j.state||!Array.isArray(j.secs))throw bad();if(j.v>SAVEV)throw Error('This world was saved by a newer version of the game.');const slim=j.size[0]===OCW&&j.size[1]===CH;if(!slim&&(j.size[0]!==CW||j.size[1]!==CH))throw Error('This world has a different size and cannot be opened here.');
  let p=8+h[1]+(4-h[1]%4)%4;const raw={};for(const [k,t,n] of j.secs){const C=TYPED[t];if(!C||!(n>=0)||p+n*C.BYTES_PER_ELEMENT>a.length)throw bad();raw[k]=new C(a.buffer.slice(p,p+n*C.BYTES_PER_ELEMENT));p+=n*C.BYTES_PER_ELEMENT}
  if(slim)widen_(raw);
  for(const k in LANDS_){const live=LANDS_[k]();if(!raw[k]||raw[k].length!==live.length)throw bad()}
  const state=thaw(j.state);for(const k of['chars','objs','homes','towns','realms','foes','trees'])if(!Array.isArray(state[k]))throw bad();
  for(let v=j.v;v<SAVEV;v++)if(UPGRADE[v])UPGRADE[v](state,raw);
  if(slim)shiftCells(state);
  /* elements are matched by name, in case a later version numbers them differently */
  const map_=new Uint8Array(256);let same=true;j.els.forEach((n,i)=>{map_[i]=i&&n?M[String(n).toLowerCase()]??0:0;if(map_[i]!==i)same=false});
  if(!same){const Q=raw.T;for(let i=0;i<Q.length;i++)Q[i]=map_[Q[i]];for(const h of state.homes)for(const l of new Set([h.plan,h.plan_,h.down]))if(l)for(const q of l)if(q[1]>0)q[1]=map_[q[1]]}
  return{meta:j.meta||{},state,raw,slim}}
function useSave(s){if(hero)quietLeave();for(const k in LANDS_)LANDS_[k]().set(s.raw[k]);MV.fill(0);stamp=1;AVX.fill(0);AVY.fill(0);GUST.fill(0);AW.fill(KEEP_);holes=new Map();whites=new Map();outs=[];holesN=new Map();whitesN=new Map();outsN=[];
  civT=gridT=0;portalQ=[];shots=[];darts=[];laws.age=laws.war=laws.dead=laws.foes=laws.sky=true;for(const k in KEEPS)if(k in s.state&&s.state[k]!==undefined)KEEPS[k][1](s.state[k]);else if(KEEPS[k][2])KEEPS[k][1](KEEPS[k][2]());
  uid=Math.max(uid,1+Math.max(0,...chars.map(c=>c.id||0),...objs.map(o=>o.id||0)));fx=[];news=[];mapC=null;follow=null;drag=down=null;pouring=null;saved_=null;undoB.hidden=true;place='';doorForget();setTool(null);select(null);view_();
  const m=s.meta;MODE=m.mode==='survival'?'survival':'creative';for(const f of AFTERLOAD)f(s);clampCam();resize()}
function quietLeave(){hero=null;boxT=null;opened=false;hud.hidden=true;for(const k in pad)pad[k]=0;for(const q of[bar,panel,zoomer,hint,undoB])if(q)q.classList.remove('off');follow=null}

/* ---- where worlds are kept ---- */
let db_=null;const ask=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function openDb(){return db_||(db_=new Promise((ok,no)=>{let r;try{r=indexedDB.open('soul-sandbox',1)}catch(e){return no(e)}r.onupgradeneeded=()=>{r.result.createObjectStore('meta',{keyPath:'id'});r.result.createObjectStore('data')};r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();db_=null};ok(r.result)};r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('blocked'))}).catch(e=>{db_=null;throw e}))}
const listWorlds=async()=>{const d=await openDb();return(await ask(d.transaction('meta').objectStore('meta').getAll())).sort((a,b)=>b.saved-a.saved)};
const readWorld=async id=>{const d=await openDb();return ask(d.transaction('data').objectStore('data').get(id))};
const dropWorld=async id=>{const d=await openDb(),t=d.transaction(['meta','data'],'readwrite');t.objectStore('meta').delete(id);t.objectStore('data').delete(id);return new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})};
/* the list and the world are written together or not at all. If another tab saved this world since, ours becomes a copy */
async function storeWorld(meta,blob,known){const d=await openDb();return new Promise((ok,no)=>{const t=d.transaction(['meta','data'],'readwrite'),ms=t.objectStore('meta'),q=ms.get(meta.id);let m=meta;q.onsuccess=()=>{const old=q.result;if(old&&(old.rev||0)>known)m={...meta,id:newId(),name:tidyName(meta.name+' (copy)'),rev:1};m.size=blob.size;ms.put(m);t.objectStore('data').put(blob,m.id)};t.oncomplete=()=>ok(m);t.onerror=t.onabort=()=>no(t.error||Error('The browser refused to store it.'))})}
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8),tidyName=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,48);
let saveWait=0,blocked=false;
/* only one save runs at a time; asking again while it runs gives you that one */
function saveWorld(loud){if(!world||onScreen&&!loud)return Promise.resolve(false);if(saving)return loud?saving.then(()=>saveWorld(true)):saving;const w=world;saveWait=0;const t0=performance.now();let parts,meta;try{meta=record();parts=packParts(meta)}catch(e){console.error(e);note('This world could not be saved.');return Promise.resolve(false)}saveWorld.ms=performance.now()-t0;
  saving=(async()=>{try{const blob=await zip(parts),m=await storeWorld(meta,blob,w.rev||0);if(m.id!==w.id&&world===w)note('This world is also open in another tab, so this one was saved as a copy.');else if(loud)note('Saved');w.id=m.id;w.name=m.name;w.rev=m.rev;blocked=false;return true}
    catch(e){console.warn('save failed',e);if(!blocked||loud)note(/quota/i.test(e&&e.name)?'Saving failed: the browser is out of space. Delete an old world, or download this one.':'This browser would not store the world. Use Worlds, then Download a copy.');blocked=true;return false}finally{saving=null}})();return saving}
const toast=el('div',null,document.body);toast.id='toast';toast.hidden=true;toast.setAttribute('role','status');let toastT=0;function note(s){toast.textContent=s;toast.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>toast.hidden=true,s.length>30?7000:1800)}
{const step1=step;step=function(){step1();if(world&&(saveWait+=1/60)>60&&!saving&&!drag)saveWorld()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveWorld()});addEventListener('pagehide',()=>saveWorld());
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(name.replace(/[^\p{L}\p{N} _-]+/gu,'').trim()||'world')+'.soulworld';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}

/* ---- the Worlds screen ---- */
{const s=document.createElement('style');s.textContent=`
#worlds{position:fixed;inset:0;z-index:60;background:#17211f;color:#f2efe6;overflow:auto;padding:36px 20px 60px;font:15px/1.45 "Segoe UI",sans-serif}
#worlds[hidden]{display:none}#worlds>div{max-width:720px;margin:0 auto}#worlds h1{font-size:30px;margin:0 0 4px}#worlds h2{font-size:18px;margin:28px 0 10px}#worlds p{margin:4px 0;color:#b9c2ba}
#worlds button{font:600 15px "Segoe UI",sans-serif;padding:9px 16px;border-radius:7px;border:0;background:#33464a;color:#f2efe6;cursor:pointer}#worlds button.go{background:#f2b950;color:#1d2a2c}#worlds button.bad{background:#8e3b30}#worlds button:disabled{opacity:.5}
#worlds button:focus-visible,#worlds input:focus-visible,#worlds .mode input:focus-visible+span{outline:3px solid #fff;outline-offset:2px}
#worlds .w{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#22302f;border-radius:10px;padding:12px 14px;margin:8px 0}#worlds .w>div:first-child{flex:1 1 240px;min-width:0}#worlds .w b{font-size:17px;overflow-wrap:anywhere}#worlds .w .acts{display:flex;gap:8px;flex-wrap:wrap}
#worlds .tag{display:inline-block;font-size:12px;font-weight:700;padding:2px 8px;border-radius:9px;margin-left:8px;background:#3f6a4a}#worlds .tag.survival{background:#9a4a2c}
#worlds .new{background:#22302f;border-radius:10px;padding:16px}#worlds label{display:block;margin:0 0 12px}#worlds label[hidden]{display:none}#worlds label.txt input{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:9px 11px;border-radius:7px;border:1px solid #4a5d5c;background:#17211f;color:#f2efe6;font:15px "Segoe UI",sans-serif}
#worlds .modes{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 14px;border:0;padding:0}#worlds .mode{flex:1 1 230px;margin:0;cursor:pointer}#worlds .mode input{position:absolute;opacity:0}#worlds .mode span{display:block;height:100%;box-sizing:border-box;padding:12px 14px;border-radius:9px;border:2px solid #4a5d5c;color:#b9c2ba}#worlds .mode b{display:block;font-size:17px;color:#f2efe6}#worlds .mode input:checked+span{border-color:#f2b950;background:#2d3a33}
#worlds .top{display:flex;justify-content:space-between;align-items:start;gap:12px}#worlds .msg{color:#f2b950;min-height:1.4em}
#toast{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:70;background:#1d2a2c;color:#f2efe6;padding:9px 16px;border-radius:8px;font:600 15px "Segoe UI",sans-serif;max-width:80vw}#toast[hidden]{display:none}
#veil{z-index:80}`;document.head.append(s)}
const MODES={creative:{n:'Creative',d:'Watch from above and shape everything. See the whole map, use every power, step into anyone.'},survival:{n:'Survival',d:'Live as one soul. See only what they see. When you die, find a new host as a ghost.'}};
const screen_=el('div',null,document.body);screen_.id='worlds';screen_.hidden=true;let wasPaused=false,pickMode='survival';
const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':new Date(t).toLocaleDateString()};
async function openWorlds(msg){if(!onScreen){wasPaused=paused;onScreen=true;setPause(true);card.hidden=true;if(world&&msg!=='nosave'){await saveWorld(true)}}toast.hidden=true;await drawWorlds(msg==='nosave'?'':msg)}
function closeWorlds(){onScreen=false;screen_.hidden=true;setPause(wasPaused)}
async function drawWorlds(msg=''){let list=[],trouble='';try{list=await listWorlds()}catch{trouble='This browser is not letting the game store worlds. You can still play, and download a world as a file to keep it.'}
  screen_.replaceChildren();const box=el('div',null,screen_),top=el('div',null,box);top.className='top';const ti=el('div',null,top);el('h1','Soul Sandbox',ti);el('p','Worlds save by themselves about once a minute while you play.',ti);
  if(world){const b=el('button','Back to '+world.name,top);b.className='go';b.onclick=closeWorlds}const say_=el('p',trouble||msg,box);say_.className='msg';say_.setAttribute('role','status');
  const busy=async(t,f)=>{for(const b of screen_.querySelectorAll('button'))b.disabled=true;say_.textContent=t;try{await f()}catch(e){console.warn(e);await drawWorlds(e&&e.message||'Something went wrong.')}};
  if(list.length||world){el('h2','Your worlds',box);for(const w of list){const r=el('div',null,box);r.className='w';const a=el('div',null,r);el('b',w.name,a);const tg=el('span',(MODES[w.mode]||MODES.creative).n,a);tg.className='tag '+w.mode;el('p','Year '+(w.years+1)+' · '+w.people+' people · saved '+ago(w.saved)+(w.seed?' · seed '+w.seed:''),a);
      const q=el('div',null,r);q.className='acts';const here=world&&world.id===w.id,p=el('button',here?'Keep playing':'Play',q);p.className='go';p.setAttribute('aria-label',(here?'Keep playing ':'Play ')+w.name);p.onclick=here?closeWorlds:()=>busy('Opening '+w.name+'…',()=>playWorld(w));
      const d=el('button','Download',q);d.setAttribute('aria-label','Download '+w.name);d.onclick=()=>busy('Preparing the file…',async()=>{const b=await readWorld(w.id);if(!b)throw Error('That world could not be read.');download(b,w.name);await drawWorlds('Downloaded '+w.name+'.')});
      const x=el('button','Delete',q);x.setAttribute('aria-label','Delete '+w.name);x.onclick=()=>{if(x.className!=='bad'){x.className='bad';x.textContent='Really delete?';return}busy('Deleting…',async()=>{if(here)world=null;await dropWorld(w.id);await drawWorlds(w.name+' was deleted.')})}}
    if(world&&!list.some(w=>w.id===world.id)){const d=el('button','Download '+world.name,box);d.onclick=()=>busy('Preparing the file…',async()=>{download(await zip(packParts(record())),world.name);await drawWorlds('Downloaded.')})}}
  el('h2','New world',box);const f=el('form',null,box);f.className='new';const fs=el('fieldset',null,f);fs.className='modes';for(const k of['survival','creative']){const l=el('label',null,fs);l.className='mode';const i=el('input',null,l);i.type='radio';i.name='mode';i.value=k;i.checked=k===pickMode;i.onchange=()=>pickMode=k;const s=el('span',null,l);el('b',MODES[k].n,s);s.append(MODES[k].d)}
  const txt=(t,ph)=>{const l=el('label',t,f);l.className='txt';const i=el('input',null,l);i.type='text';i.maxLength=40;i.placeholder=ph;i.autocomplete='off';i.spellcheck=false;return i},nm=txt('Name','Leave empty to name it after the seed'),sd=txt('Seed. The same words always make the same land.','Leave empty for a random one');
  const who=txt('Your first name, in Survival','Leave empty to keep the name they were born with'),showWho=()=>who.parentNode.hidden=pickMode!=='survival';fs.addEventListener('change',()=>setTimeout(showWho));showWho();
  const go_=el('button','Make this world',f);go_.className='go';f.onsubmit=e=>{e.preventDefault();const seed=tidySeed(sd.value)||makeSeed();busy('Growing the land…',()=>{firstName=pickMode==='survival'?tidyName(who.value).slice(0,20):'';return makeWorld({seed,name:nm.value,mode:pickMode})})};
  el('h2','From a file',box);const inp=el('input',null,box);inp.type='file';inp.accept='.soulworld';inp.hidden=true;const lf=el('button','Load a world file',box);lf.onclick=()=>inp.click();inp.onchange=()=>{const file=inp.files[0];if(file)busy('Reading '+file.name+'…',()=>importWorld(file))};
  if(world){const p=el('p','Seed of the world you are in: ',box);p.style.marginTop='18px';const b=el('b',worldSeed,p);b.style.userSelect='all'}
  screen_.hidden=false;screen_.scrollTop=0}
/* keys typed on this screen belong to it, not to the world behind */
for(const n of['keydown','keyup'])screen_.addEventListener(n,e=>{if(n==='keydown'&&e.key==='Escape'&&world)closeWorlds();e.stopPropagation()});
function beginLoop(){for(const k in keys)keys[k]=false;last=performance.now();acc=0;if(!looping){looping=true;requestAnimationFrame(frame)}}
function goPlay(){onScreen=false;screen_.hidden=true;setPause(false);beginLoop()}
async function playWorld(w){const b=await readWorld(w.id);if(!b)throw Error('That world could not be read.');const s=await openSave(b);if(s.slim)await keepCopy(w,b);useSave(s);world={id:w.id,name:w.name,created:w.created,rev:w.rev};goPlay()}
async function importWorld(file){const s=await openSave(file);useSave(s);world={id:newId(),name:tidyName(s.meta.name)||'A world',created:Date.now(),rev:0};goPlay();saveWorld()}
const FRESH=[];/* run when a brand new world is ready */
function makeWorld({seed,name,mode}){return new Promise((ok,no)=>{if(hero)quietLeave();world=null;saved_=null;undoB.hidden=true;time=0;uid=1;civT=gridT=0;lifeOn=false;laws.age=laws.war=laws.dead=laws.foes=laws.sky=true;AVX.fill(0);AVY.fill(0);L.fill(0);MODE=mode;
  clearWorld(()=>{try{peopleIt();world={id:newId(),name:tidyName(name)||tidyName(seed.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase())),created:Date.now(),rev:0};R=Math.random;for(const f of FRESH)f();goPlay();ok();setTimeout(()=>saveWorld(),4000)}catch(e){no(e)}},seed)})}
/* the old Worlds card is now this screen */
askWorld=function(){openWorlds()};worldB.onclick=()=>openWorlds();worldB.title='Save, open or make worlds';
{const b=el('button','Save',null);b.className='quiet';b.title='Save now (Ctrl+S)';b.onclick=()=>saveWorld(true);worldB.before(b)}
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();e.stopImmediatePropagation();if(!onScreen)saveWorld(true)}},true);
async function bootGame(){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch{}openTab('Beings');veil.hidden=true;
  if(BOOTSEED){pickMode='creative';let q=/mode=(survival|creative)/.exec(location.hash);await makeWorld({seed:BOOTSEED,name:'',mode:q?q[1]:'creative'});return}onScreen=true;await drawWorlds()}
