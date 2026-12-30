/* ================= what you wear =================
   Nine places: helm, necklace, chest, belt, trousers, boots, gloves and a ring for each hand. c.gear holds the name of what is in each.
   A click in the open bag wears or wields a thing, dragging moves it. Old gear can be recycled at a workbench or thrown in the trash,
   and what the dead and the workshops leave lying about fades. */
const WORN=[['head','Helm'],['neck','Necklace'],['body','Chest'],['legs','Trousers'],['feet','Boots'],['hands','Gloves'],['belt','Belt'],['ringL','Left ring'],['ringR','Right ring']];
const LITTER={dead:240,made:600,most:10};        /* seconds before gear left by the dead, and made or dropped by villagers, fades; how much a village leaves lying before it stops making more */
/* new things to wear: place, cost, how they protect (as SUIT), what else they do (as BOON) */
const FINERY={
  'leather trousers':{slot:'legs',cost:{leather:4},suit:{cut:.6,stab:.65,pierce:.75,blunt:.7,bite:.5,cold:.8,pace:1},col:'#7d5232'},
  'wool trousers':{slot:'legs',cost:{wool:4},suit:{blunt:.8,cold:.5,burn:1.2,pace:1},warm:.75,col:'#b9ad94'},
  'chain leggings':{slot:'legs',cost:{iron:7},suit:{cut:.2,stab:.6,pierce:.75,bite:.3,shock:1.2,pace:.98},col:'#77848b'},
  'plate greaves':{slot:'legs',cost:{iron:11},suit:{cut:.28,stab:.45,pierce:.55,blunt:.7,bite:.25,blast:.6,shock:1.3,pace:.94},col:'#9fb0b8'},
  'leather gloves':{slot:'hands',cost:{leather:2},suit:{cut:.6,stab:.7,bite:.5,cold:.8},boon:{dig:.92},tip:'digs a little faster',col:'#7a4a28'},
  'wool mittens':{slot:'hands',cost:{wool:2},suit:{cold:.5,blunt:.85},warm:.85,tip:'warm hands',col:'#b5483a'},
  'iron gauntlets':{slot:'hands',cost:{iron:5},suit:{cut:.3,stab:.45,pierce:.6,blunt:.6,bite:.3,shock:1.2},boon:{punch:1.7},tip:'bare fists hit much harder',col:'#8b9aa3'},
  'leather belt':{slot:'belt',cost:{leather:2},boon:{tire:.85},tip:'sprinting tires you less',col:'#5a3820'},
  'tool belt':{slot:'belt',cost:{leather:3,iron:2},boon:{dig:.8},tip:'digs and chops faster',col:'#8a5c33'},
  'silver necklace':{slot:'neck',cost:{silver:4},boon:{heal:1.3},tip:'blood comes back faster',col:'#dfe7ea'},
  'crystal pendant':{slot:'neck',cost:{silver:2,crystal:1},boon:{mana:1.4},tip:'mana comes back faster',col:'#8fb4ff'},
  'warding pendant':{slot:'neck',cost:{gold:4,crystal:1},boon:{magic:.75},tip:'takes a quarter off fire, cold, lightning and force',col:'#f2c14e'},
  'copper ring':{slot:'ring',cost:{copper:3},boon:{tire:.9},tip:'sprinting tires you a little less',col:'#c9793f'},
  'iron ring':{slot:'ring',cost:{iron:3},boon:{guard:.94},tip:'every blow hurts a little less',col:'#9aa6ac'},
  'silver ring':{slot:'ring',cost:{silver:3},boon:{mana:1.15},tip:'mana comes back a little faster',col:'#e6edf0'},
  'gold ring':{slot:'ring',cost:{gold:3},boon:{heal:1.15},tip:'blood comes back a little faster',col:'#f2c14e'},
  'starmetal ring':{slot:'ring',cost:{starmetal:3,crystal:1},boon:{hit:1.08},tip:'weapons hit a little harder',col:'#8f7bff'}};
const BOON={},wearCol=k=>FINERY[k]&&FINERY[k].col;
for(const k in FINERY){const q=FINERY[k];THINGS[k]={r:q.slot==='legs'?12:8,bounce:.1,slot:q.slot};RECIPE[k]=q.cost;KEEP.push(k);TABS.Equipment.push(k);if(q.suit)SUIT[k]=q.suit;if(q.warm)WARM[k]=q.warm;if(q.boon||q.tip)BOON[k]={...q.boon,tip:q.tip}}
SOME.push('leather trousers','wool trousers','chain leggings','plate greaves','leather gloves','wool mittens','iron gauntlets');
/* how much everything worn changes one thing */
const boonGear=(c,k)=>{let m=1;if(c.gear)for(const s in c.gear){const b=BOON[c.gear[s]];if(b&&b[k])m*=b[k]}return m};
let boon=boonGear;
/* the place a thing goes: a ring takes the free hand first */
const slotOf=(c,o)=>o.slot==='ring'?(!c.gear.ringL?'ringL':!c.gear.ringR?'ringR':'ringL'):o.slot;
const fitsIn=(o,k)=>!!o&&(o.slot===k||o.slot==='ring'&&(k==='ringL'||k==='ringR'));
const isGear=t=>!!(WEP[t]&&t!=='fists'||THINGS[t]&&THINGS[t].slot);

/* ---- armor made from the new materials. Villagers have none, so their workshops go on using food ---- */
const VILLAGECOST=new Map();
for(const [k,q] of[['leather armor',{leather:4}],['padded armor',{wool:3,wood:3}],['padded cap',{wool:2}]]){VILLAGECOST.set(q,RECIPE[k]);RECIPE[k]=q}

/* ---- protection and gifts at work ---- */
{const suit0=throughSuit,text0=suitText,mind0=mind,pace0=suitPace,sack0=leaveSack,die0=die,drop0=drop,stash0=stash,step0=step,weather0=weather;
  throughSuit=function(c,k,type,by){let m=suit0(c,k,type,by);const G=c.gear||{},t=k&&/^(leg|foot)/.test(k)?G.legs:k&&/^hand/.test(k)?G.hands:null,A=t&&SUIT[t];
    if(A&&A[type]!=null){const w=strikeWith(by),thru=w&&!SPELLT&&w.thru||0;let v=A[type];if(v<1)v=cl(1-(1-v)*(1-thru),.05,1);if(/^foot/.test(k))v=1-(1-v)*.4;m=Math.min(m,v)}
    m*=boon(c,'guard');if(['burn','cold','shock','force'].includes(type))m*=boon(c,'magic');return m};
  suitText=function(t){const s=text0(t),b=BOON[t]&&BOON[t].tip;return b?s?s+', '+b:': '+b:s};
  mind=function(c){const p=c.gear&&(c===hero||!c.net)&&(c.gear.neck||c.gear.ringL||c.gear.ringR||c.meals&&c===hero);if(!p||!c.need)return mind0(c);const m0=c.mana,h0=c.hp;mind0(c);if(c.dead)return;let d=c.mana-m0;if(d>0&&d<.01)c.mana=cl(m0+d*boon(c,'mana'));d=c.hp-h0;if(d>0&&d<.01)c.hp=cl(h0+d*boon(c,'heal'))};
  weather=function(c){const t=weather0(c);return t<0&&c.gear?t*(WARM[c.gear.legs]||1)*(WARM[c.gear.hands]||1):t};
  /* a player's clothes wait in their sack with everything else */
  leaveSack=function(c){if(c.inv&&c.gear){for(const k in c.gear)c.inv.push({o:wornItem(c,k),n:1});c.gear={}}return sack0(c)};
  die=function(c,by){const mine=isPl(c)||c.inv,had=new Set(objs),h=c.hold,r=die0(c,by);if(!mine&&!NET.client){for(const o of objs)if(!had.has(o)&&isGear(o.type))o.fade=time+LITTER.dead;if(h&&!h.holder&&isGear(h.type))h.fade=time+LITTER.dead}return r};
  drop=function(c,...a){const o=drop0(c,...a);if(o&&!isPl(c)&&!NET.client&&isGear(o.type))o.fade=time+LITTER.made;return o};
  stash=function(c,o){if(o)delete o.fade;return stash0(c,o)};
  step=function(){const r=step0.apply(this,arguments);if(!NET.client&&gridT%30===0){let gone=null;for(const o of objs)if(o.fade){if(o.holder)delete o.fade;else if(time>o.fade)(gone=gone||new Set()).add(o)}if(gone)objs=objs.filter(o=>!gone.has(o))}return r}}
/* gear lying about on the ground near here */
const loose=(x,y,w=900,h=400)=>objs.filter(o=>!o.holder&&!o.stuck&&!o.lift&&isGear(o.type)&&Math.abs(o.x-x)<w&&Math.abs(o.y-y)<h);
const willFade=(o,s)=>{if(o&&isGear(o.type))o.fade=time+s;return o};
/* a survival world from before this: what already litters the ground fades too, except what a player threw down */
let tidied=true;KEEPS.tidied=[()=>tidied,v=>{tidied=!!v},()=>false];
AFTERLOAD.push(()=>{if(NET.client||tidied)return;tidied=true;if(!survival())return;for(const o of objs)if(!o.holder&&!o.fade&&isGear(o.type)&&Math.abs(o.y-surfaceY(o.x))<260&&!(o.thrower&&o.thrower.inv))o.fade=time+LITTER.made});
FRESH.push(()=>{tidied=true});

/* ---- putting on and taking off ---- */
function wearFrom(c,i,at){const s=c.inv[i];if(!s||!s.o||!s.o.slot)return false;const o=s.o,k=at||slotOf(c,o),old=c.gear[k],was=old&&wornItem(c,k);if(!fitsIn(o,k))return false;c.inv[i]=null;if(c.hold===o)c.hold=null;o.holder=null;objs=objs.filter(x=>x!==o);delete c.gear[k];wear(c,o,k);if(old)c.inv[i]={o:was,n:1};handOn(c);hudSig='';return true}
/* one click in the open bag: wear it, or take it in hand */
function quickUse(i){const c=hero,s=c.inv[i];if(!s||!s.o)return false;if(s.o.slot)return wearFrom(c,i);if(!WEP[s.o.type]&&!LAMPS[s.o.type])return false;if(i===c.at)return false;c.arc=null;if(i<BAR)c.at=i;else{c.inv[i]=c.inv[c.at];c.inv[c.at]=s}handOn(c);hudSig='';return true}
function moveSlot(i,j){picked=i;tap9(j);picked=-1;hudSig=''}
let tap9=tapSlot,TRASH=null;
tapSlot=function(i){if(opened&&!boxT&&hero&&hero.inv&&picked<0&&quickUse(i))return;tap9(i)};

/* ---- the trash keeps the last thing, in case you change your mind ---- */
function trashSlot(i){const c=hero,s=c.inv[i];if(!s)return;if(s.px){const n=Math.floor(c.bag[s.px]||0);TRASH={px:s.px,n};c.bag[s.px]=0;c.inv[i]=null}else{if(s.o.box&&s.o.items&&s.o.items.some(Boolean)){say(c,'There are things in it.');return}if(c.hold===s.o)c.hold=null;s.o.holder=null;objs=objs.filter(x=>x!==s.o);c.inv[i]=null;TRASH={o:s.o,n:s.n}}picked=-1;c.arc=null;handOn(c);hudSig='';trashShow();if(typeof SND!=='undefined'&&SND.play)SND.play('place',c.x,c.fl-60,{gap:.1})}
function trashWorn(k){const c=hero,t=c.gear[k];if(!t)return;const o=wornItem(c,k);delete c.gear[k];TRASH={o,n:1};hudSig='';trashShow()}
function trashBack(){const c=hero,s=TRASH;if(!s||!c||!c.inv)return;if(s.px)c.bag[s.px]=(c.bag[s.px]||0)+s.n;else{const j=c.inv.findIndex(q=>!q);if(j<0){say(c,'My slots are full.');return}c.inv[j]={o:s.o,n:s.n}}TRASH=null;handOn(c);hudSig='';trashShow()}
function trashShow(){const b=hb.trash;if(!b)return;fillSlot(b,TRASH,-1,null,TRASH&&TRASH.n);if(!TRASH){const q=document.createElement('canvas');q.width=q.height=44;const x=q.getContext('2d');x.strokeStyle='#cfd6d2';x.lineWidth=2.6;x.lineCap='round';x.beginPath();x.moveTo(11,13);x.lineTo(33,13);x.moveTo(18,13);x.lineTo(19,9);x.lineTo(25,9);x.lineTo(26,13);x.moveTo(14,17);x.lineTo(16,36);x.lineTo(28,36);x.lineTo(30,17);x.moveTo(19.5,19);x.lineTo(20,32);x.moveTo(24.5,19);x.lineTo(24,32);x.stroke();b.append(q)}
  b.title=TRASH?'Click to take it back: '+(TRASH.px?LAY[TRASH.px][0]:nameOf(TRASH.o)):'Trash: drag something here to throw it away';b.setAttribute('aria-label',b.title)}

/* ---- recycling at the workbench: about half of what it cost ---- */
const SCRAP={gun:{iron:10,wood:4},staff:{wood:8},crown:{gold:8},'golden sword':{gold:10,wood:4},'leather armor':{leather:4},'padded armor':{wool:3,wood:3},'padded cap':{wool:2}};
function scrapOf(t,n=1){const q=SCRAP[t]||RECIPE[t]||{},y=YIELD[t]||1,r={};for(const k in q){if(k==='food')continue;const m=Math.floor(q[k]*n/y/2);if(m>0)r[k]=m}if(!Object.keys(r).length&&n>=y){const k=Object.keys(q).find(k=>k!=='food');if(k)r[k]=1}return r}
const canScrap=t=>isGear(t)||!!LAMPS[t]||!!FITS[t];
function scrapPay(c,r,b){for(const k in r)if(STUFF[k])c.bag[k]=(c.bag[k]||0)+r[k];else for(let i=0;i<r[k];i++)give_(c,k,c.x+c.face*30,c.fl-30);splash(b?b.x:c.x,b?b.y-18:c.fl-50,'#c9d2d6',7);hudSig='';if(typeof SND!=='undefined'&&SND.play)SND.play('craft',c.x,c.fl-50,{gap:.1})}
function scrapSlot(c,i){const s=c.inv[i];if(!s||!s.o||!canScrap(s.o.type))return;const r=scrapOf(s.o.type,s.n);if(!Object.keys(r).length)return;if(c.hold===s.o)c.hold=null;s.o.holder=null;objs=objs.filter(x=>x!==s.o);c.inv[i]=null;handOn(c);scrapPay(c,r,isBench(makeAt)?makeAt:null)}
function scrapGround(c,b){const L=loose(b.x,b.y,260,130),sum={},cnt={};for(const o of L)cnt[o.type]=(cnt[o.type]||0)+1;for(const t in cnt){const r=scrapOf(t,cnt[t]);for(const k in r)sum[k]=(sum[k]||0)+r[k]}return{L,sum,go(){const S=new Set(L);objs=objs.filter(o=>!S.has(o));scrapPay(c,sum,b);say(c,'That is tidier.')}}}
function drawScrap(c,b,p){el('p','Takes a thing apart. You get back about half of what it cost.',p);const row=(k,name,back,f)=>{const r=el('div',null,p);r.className='line';if(k){const z=icon(k),q=document.createElement('canvas');q.width=z.width;q.height=z.height;q.getContext('2d').drawImage(z,0,0);r.append(q)}const s=el('span',name,r),t=Object.keys(back).length?costText(back):'nothing useful',w=el('small','Gives '+t,s);w.style.cssText='display:block;opacity:.72;line-height:1.25';const m=el('button','Recycle',r);m.setAttribute('aria-label','Recycle '+name);m.disabled=!Object.keys(back).length||!handsOf(c);m.onclick=()=>{f();drawMake()}};
  const G=scrapGround(c,b);if(G.L.length)row(null,'All gear on the ground close by ('+G.L.length+')',G.sum,G.go);let n=0;c.inv.forEach((s,i)=>{if(!s||!s.o||!canScrap(s.o.type))return;n++;row(s.o.type,nameOf(s.o)+(s.n>1?', '+s.n:'')+(i===c.at?', in hand':''),scrapOf(s.o.type,s.n),()=>scrapSlot(c,i))});if(!n&&!G.L.length)el('p','You carry nothing to recycle.',p)}

/* ---- the character screen ---- */
document.head.appendChild(document.createElement('style')).textContent='#hud .char{position:absolute;left:240px;top:12px;width:470px;box-sizing:border-box;max-width:calc(100vw - 580px);max-height:calc(100vh - 312px);overflow:auto;padding:12px 14px;background:rgba(22,30,32,.94);border-radius:10px;pointer-events:auto;display:flex;gap:12px}#hud .char[hidden]{display:none}#hud .doll{display:grid;grid-template-columns:46px 128px 46px;gap:5px 6px;flex:none;align-content:start}#hud .doll canvas.face{position:static;inset:auto;grid-column:2;grid-row:1/6;width:128px;height:250px;background:rgba(255,255,255,.06);border-radius:8px}#hud .doll .cell,#hud .gear .cell{touch-action:none}#hud .cell{touch-action:none}#hud .doll .cell{width:46px;height:46px}#hud .doll .cell em{font-size:9.5px;line-height:1.05;display:block;overflow-wrap:anywhere}#hud .about{flex:1;min-width:0;font-size:12px;line-height:1.35}#hud .about h2{font-size:16px}#hud .about h3{margin:8px 0 3px;font-size:12px;font-weight:600;opacity:.8}#hud .about .bar{display:grid;grid-template-columns:62px 1fr 34px;gap:6px;align-items:center;margin:2px 0}#hud .about .bar div{height:6px;border-radius:3px;background:rgba(255,255,255,.16);overflow:hidden}#hud .about .bar i{display:block;height:100%;background:#7fb6c9}#hud .about .bar b{font-weight:600;text-align:right}#hud .about p{margin:2px 0;font-size:12px}#hud .cell.fits{border-color:#8ccf7e;background:rgba(140,207,126,.2)}#hud .cell.over{background:rgba(255,255,255,.34)}#hud .trash{margin-left:auto}#hud .gear.few{flex-wrap:wrap;max-width:520px}#hud .gear.few p{order:3;flex-basis:100%;max-width:none;margin:4px 0 0}#hud .gear.few .cell em{font-size:10px}#hud .ghost{position:fixed;z-index:30;width:46px;height:46px;pointer-events:none;opacity:.9}#hud .ghost i{position:absolute;inset:26%}#hud.touch .make{z-index:2}';
const roomy=()=>!touchy&&innerWidth>=1080&&innerHeight>=600;
function buildWorn(top){const cell=(p,k)=>{const b=el('button',null,p);b.className='cell';b.dataset.c='g'+k;b.onclick=()=>{takeOff(k);b.blur()};hb.gear[k]=b;return b};
  if(roomy()){const p=hb.char=el('div',null,hud);p.className='char';p.hidden=true;const d=el('div',null,p);d.className='doll';const q=hb.face=document.createElement('canvas');q.width=256;q.height=500;q.className='face';q.setAttribute('role','img');q.setAttribute('aria-label','How you look');
      const L=['head','neck','body','legs','feet'],R_=['hands','belt','ringL','ringR'];L.forEach((k,i)=>{const b=cell(d,k);b.style.gridArea=(i+1)+'/1'});d.append(q);R_.forEach((k,i)=>{const b=cell(d,k);b.style.gridArea=(i+1)+'/3'});hb.about=el('div',null,p);hb.about.className='about'}
  else{hb.char=hb.face=hb.about=null;top.classList.add('few');for(const [k] of WORN)cell(top,k)}
  const t=hb.trash=el('button',null,top);t.className='cell trash';t.dataset.c='t';t.onclick=()=>{if(picked>=0)trashSlot(picked);else trashBack();t.blur()};trashShow();charSig=''}
/* how much of a blow each kind of armor stops, over the whole body */
const COVER=[['torso',.4],['head',.2],['legA',.15],['footA',.05],['armA',.15],['handA',.05]],GUARDS=['cut','stab','pierce','blunt','bite','burn','cold'];
const guardOf=(c,t)=>1-COVER.reduce((n,[k,w])=>n+w*throughSuit(c,k,t,null),0);
let charSig='';
function charShow(){const c=hero,p=hb.char;if(!p||!c||!c.gear)return;p.hidden=!opened||!!boxT;if(p.hidden){charSig='';return}const s=cur(c),sig=Object.values(c.gear).join()+(s&&s.o?s.o.type+(s.o.fine||''):'')+JSON.stringify(c.fineW||0)+Math.floor(c.age)+Math.round(c.hp*20);if(sig===charSig)return;charSig=sig;const a=hb.about;a.replaceChildren();
  el('h2',c.name,a);el('p',capital(c.species)+(EATS(c)?', '+Math.floor(c.age)+' years old':''),a);el('p','In hand: '+(s&&s.o?nameOf(s.o):'nothing'),a);
  el('h3','Protection',a);for(const t of GUARDS){const v=Math.round(guardOf(c,t)*100),r=el('div',null,a);r.className='bar';el('span',capital(DAMAGE[t]),r);const b=el('div',null,r),i=el('i',null,b);i.style.width=cl(v/100)*100+'%';if(v<0)i.style.background='#d9742b';const n=el('b',v+'%',r);if(v<0)n.style.color='#ffb38a'}
  const pace=Math.round(suitPace(c)*(c.gear.feet?1.25:1)*100);el('h3','Also',a);el('p','Walking speed '+pace+'%',a);for(const [k] of WORN){const t=c.gear[k],b=BOON[t];if(b&&b.tip)el('p',capital(t)+': '+b.tip,a)}}
/* the picture is painted before the world is, so nobody sees it on the big canvas */
function paintFace(){const c=hero,q=hb.face;if(!q||!opened||boxT||!c||c.ghost||!c.p)return;const w=q.width,h=q.height,z0=cam.z,tag0=tag,p=c.p,k=h/150,top=Math.min(p.head.y,p.neck.y)-34,X=p.hip.x,sz=c.sz||1;g.save();try{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,w,h);g.beginPath();g.rect(0,0,w,h);g.clip();const s=Math.min(k,h/(Math.max(90*sz,c.fl-top)+16));g.translate(w/2,h-10*s);g.scale(s,s);g.translate(-X,-c.fl);cam.z=3;tag=()=>{};drawBeing(c)}finally{cam.z=z0;tag=tag0;g.restore()}
  const x=q.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(cv,0,0,w,h,0,0,w,h)}

/* ---- dragging ---- */
let dragC=null;
const cellAt=(x,y)=>{const e=document.elementFromPoint(x,y),q=e&&e.closest&&e.closest('#hud [data-c]');return q||null};
const dragThing=k=>{const c=hero,i=+k.slice(1);return k[0]==='i'?c.inv[i]:k[0]==='g'?c.gear[k.slice(1)]&&{o:wornItem(c,k.slice(1)),n:1}:k[0]==='b'?boxT&&boxT.items&&boxT.items[i]:null};
function dragDone(from,to){const c=hero,a=from[0],b=to[0],i=+from.slice(1),j=+to.slice(1),A=from.slice(1),B=to.slice(1);if(from===to)return;
  if(a==='i'){const s=c.inv[i];if(!s)return;if(b==='i')moveSlot(i,j);else if(b==='g'){if(s.o&&fitsIn(s.o,B))wearFrom(c,i,B);else say(c,'That does not go there.',2)}else if(b==='t')trashSlot(i);else if(b==='b'||b==='B'){toBox(i);drawBox()}}
  else if(a==='g'){const t=c.gear[A];if(!t)return;if(b==='t')trashWorn(A);else if(b==='g'){if(!fitsIn(newItem(t),B))return;const o=c.gear[B],F=c.fineW=c.fineW||{},fa=F[A],fb=F[B];delete F[A];delete F[B];if(fa)F[B]=fa;if(fb)F[A]=fb;c.gear[B]=t;if(o)c.gear[A]=o;else delete c.gear[A];hudSig=''}
    else if(b==='i'){const q=c.inv[j];if(q&&q.o&&fitsIn(q.o,A)){wearFrom(c,j,A);return}if(q){takeOff(A);return}const w=wornItem(c,A);delete c.gear[A];c.inv[j]={o:w,n:1};handOn(c);hudSig=''}}
  else if(a==='b'&&b==='i'){fromBox(i);drawBox()}}
hud.addEventListener('pointerdown',e=>{if(e.button>0||!hero||!opened||!hero.inv)return;const q=e.target.closest&&e.target.closest('[data-c]');if(!q||q.dataset.c==='t'||q.dataset.c==='B')return;const s=dragThing(q.dataset.c);if(s)dragC={k:q.dataset.c,x:e.clientX,y:e.clientY,s,on:false,id:e.pointerId}});
addEventListener('pointermove',e=>{const d=dragC;if(!d||e.pointerId!==d.id)return;if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;d.on=true;picked=-1;hudSig='';const G=d.g=el('div',null,hud);G.className='ghost cell';fillSlot(G,d.s,0,null,d.s.n);for(const [k] of WORN)if(d.s.o&&fitsIn(d.s.o,k)&&hb.gear[k])hb.gear[k].classList.add('fits')}
  d.g.style.left=e.clientX-23+'px';d.g.style.top=e.clientY-23+'px';const q=cellAt(e.clientX,e.clientY);if(q!==d.over){if(d.over)d.over.classList.remove('over');d.over=q;if(q&&q.dataset.c!=='B')q.classList.add('over')}});
const dragEnd=(e,ok)=>{const d=dragC;if(!d||e.pointerId!==d.id)return;dragC=null;if(!d.on)return;d.g.remove();if(d.over)d.over.classList.remove('over');for(const k in hb.gear)hb.gear[k].classList.remove('fits');const q=cellAt(e.clientX,e.clientY);
  /* the click that follows a drag is not a click */
  const stop=x=>{x.stopImmediatePropagation();x.preventDefault()};addEventListener('click',stop,true);setTimeout(()=>removeEventListener('click',stop,true),0);if(ok&&q&&hero&&hero.inv&&opened)dragDone(d.k,q.dataset.c)};
addEventListener('pointerup',e=>dragEnd(e,true));addEventListener('pointercancel',e=>dragEnd(e,false));
{const kit0=buildKit,box0=drawBox,tick0=hudTick,draw0=draw,hud0=drawHud,shut0=shutMake;
  buildKit=function(){kit0();hb.slots.forEach((b,i)=>b.dataset.c='i'+i)};
  drawBox=function(){box0();if(!hb.box)return;hb.box.dataset.c='B';hb.box.querySelectorAll('.boxes .cell').forEach((b,i)=>b.dataset.c='b'+i)};
  shutMake=function(){if(makeTab==='Recycle')makeTab='Tools';shut0()};
  hudTick=function(){tick0.apply(this,arguments);if(hero&&!hero.ghost)charShow()};
  drawHud=function(){hb.char=hb.face=hb.about=hb.trash=null;dragC=null;hud0.apply(this,arguments)};
  draw=function(){if(tick%10===0||hb.face&&hb.faceSig!==charSig){hb.faceSig=charSig;paintFace()};draw0.apply(this,arguments)};
  /* fading things blink before they go */
  const thing0=drawThing;drawThing=function(o){if(o.fade&&!o.holder&&o.fade-time<12){g.save();g.globalAlpha*=.35+.35*Math.abs(Math.sin(time*3));thing0(o);g.restore()}else thing0(o)}}
/* right click uses a thing straight from the bag: eat, drink, wear */
hud.addEventListener('contextmenu',e=>{const q=e.target.closest&&e.target.closest('[data-c]');if(!q||!hero||!opened||boxT)return;e.preventDefault();const k=q.dataset.c;if(k[0]!=='i')return;const c=hero,i=+k.slice(1),s=c.inv[i];if(!s||!s.o||s.o.box||WEP[s.o.type]&&!s.o.slot||GOODS.includes(s.o.type)||s.o.type==='bomb'||LAMPS[s.o.type])return;if(s.o.slot){wearFrom(c,i);return}if(c.hcd>0)return;const at=c.at;c.at=i;handOn(c);useItem(c,s);c.at=at;handOn(c);hudSig=''});

/* ---- on the body ---- */
const wearKey=c=>c.gear?[c.gear.legs,c.gear.hands,c.gear.belt,c.gear.neck].map(k=>k||'').join('|'):'|||';
const wornOf=c=>{const G=c.gear||{};return{legs:wearCol(G.legs),hands:wearCol(G.hands),belt:G.belt,neck:G.neck}};
function trimOn(L,K,tw,hw){const w=K.worn;if(w.belt){const y=K.len*.8,c=wearCol(w.belt);chrF(L,chrP(p=>p.rect(-tw,y,tw*2+.5,4.4)),c,0,1);chrF(L,chrP(p=>p.rect(tw*.35,y-.6,4.6,5.6)),'#e3c25a',0,1);if(w.belt==='tool belt'){chrF(L,chrP(p=>p.roundRect(-tw*.7,y+2,6,7,1.5)),chrSh(c,.75),0,1);chrF(L,chrP(p=>p.roundRect(-tw*.05,y+2,5,6,1.5)),chrSh(c,.85),0,1)}}
  if(w.neck){const c=wearCol(w.neck);chrS(L,chrQ([-tw*.55,1,tw*.25,10,tw*.75,1]),c,1.3,1);if(w.neck!=='silver necklace')chrF(L,chrEll(tw*.2,7.6,2.3,2.7),c,0,1)}}
const ring_=(c,gem)=>{g.strokeStyle='rgba(20,28,30,.6)';g.lineWidth=5.4;g.beginPath();g.arc(0,2,6.5,0,7);g.stroke();g.strokeStyle=c;g.lineWidth=3.6;g.beginPath();g.arc(0,2,6.5,0,7);g.stroke();if(gem){g.fillStyle=gem;g.beginPath();g.moveTo(0,-9);g.lineTo(4,-5);g.lineTo(0,-1);g.lineTo(-4,-5);g.closePath();g.fill()}};
const pants_=(c,f)=>{g.fillStyle=c;g.beginPath();g.moveTo(-9,-13);g.lineTo(9,-13);g.lineTo(11,13);g.lineTo(3,13);g.lineTo(0,-2);g.lineTo(-3,13);g.lineTo(-11,13);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-9,-13,18,3.4);if(f)f()};
const glove_=(c,m)=>{for(const s of[-1,1]){g.save();g.scale(s,1);g.translate(5.5,0);g.fillStyle=c;g.beginPath();g.roundRect(-4,-8,8.5,11,3.5);g.fill();if(!m){g.fillRect(-3.5,-10,2.2,5);g.fillRect(-.6,-11,2.2,5);g.fillRect(2.2,-10,2.2,5)}g.beginPath();g.ellipse(5.4,-1,2,4,-.5,0,7);g.fill();g.fillStyle='rgba(0,0,0,.28)';g.fillRect(-4,3,8.5,2);g.fillStyle=c;g.fillRect(-4.6,5,9.6,4);g.restore()}};
const neck_=(c,gem)=>{g.strokeStyle='rgba(20,28,30,.6)';g.lineWidth=3.6;g.beginPath();g.arc(0,-5,9,.35,2.8);g.stroke();g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.arc(0,-5,9,.1,3.04);g.stroke();if(gem){spot_(0,6,4.4,'rgba(20,28,30,.6)');spot_(0,6,3.4,gem);spot_(-1,5,1.1,'#fff')}};
const belt_=(c,t)=>{rect_(c,-14,-4,28,8,2);rect_('#e3c25a',-4,-5.4,9,10.8,2);rect_(c,-1.6,-3,4.2,6,1);if(t){rect_('#6b4526',-13,1,7,10,2);rect_('#8b9aa3',7,0,3,11,1)}};
Object.assign(ITEMART,{
  'leather trousers'(){pants_('#7d5232')},'wool trousers'(){pants_('#b9ad94',()=>{for(let y=-6;y<12;y+=5){curve_('#94876c',1.1,-9,y,-6,y+2,-4,y);curve_('#94876c',1.1,4,y,6,y+2,9,y)}})},
  'chain leggings'(){pants_('#77848b',()=>{for(let y=-7;y<12;y+=4)for(const x of[-7,-3.6,3.6,7])spot_(x,y,1.1,'#dee8ec')})},'plate greaves'(){pants_('#8b9aa3',()=>{for(const x of[-6.5,6.5]){rect_('#dbe3e6',x-2.6,-6,5.2,6,2);rect_('#c2cdd2',x-2.6,2,5.2,9,2)}})},
  'leather gloves'(){glove_('#8a5630')},'wool mittens'(){glove_('#b5483a',1)},'iron gauntlets'(){glove_('#9fb0b8')},
  'leather belt'(){belt_('#7a4a28')},'tool belt'(){belt_('#9a6a3c',1)},'silver necklace'(){neck_('#e6edf0')},'crystal pendant'(){neck_('#dfe7ea','#7fa6ff')},'warding pendant'(){neck_('#f2c14e','#e0502c')},
  'copper ring'(){ring_('#c9793f')},'iron ring'(){ring_('#9aa6ac')},'silver ring'(){ring_('#e6edf0','#9fd3e6')},'gold ring'(){ring_('#f2c14e','#d8452f')},'starmetal ring'(){ring_('#8f7bff','#d9d2ff')}});
