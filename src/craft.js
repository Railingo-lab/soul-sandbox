/* ================= making things yourself =================
   By hand, from the bag, anywhere: the things in BYHAND. Beside a workbench you made and set down: everything.
   Both use only what you carry. The village store works as before and also uses what the village has. */
const BYHAND=['workbench','pickaxe','axe','shovel','hoe','wooden sword','bandage'],LOAF={bread:2,apple:2,meat:2,'cooked meat':3},BENCHR=130;
THINGS.workbench={r:22,bounce:.05,fixed:true,box:1};RECIPE.workbench={wood:12};KEEP.push('workbench');TABS.Things.push('workbench');SEE.human.workbench='Now I can make things.';
let makeAt=null,makeSig='';
document.head.appendChild(document.createElement('style')).textContent='#hud .make canvas{position:static;inset:auto;width:26px;height:26px;flex:none}@media(min-width:1200px){#hud .make{max-height:calc(100vh - 130px)}}#hud.touch .make{max-height:max(200px,calc(100vh - 480px))}@media(max-height:500px){#hud .make{width:270px}#hud.touch .gear p{display:none}}';
/* what the player has of a stuff; food is also counted in loaves and apples */
const ownHas=(c,k)=>Math.floor(c.bag[k]||0)+(k==='food'&&c.inv?c.inv.reduce((n,s)=>n+(s&&s.o&&LOAF[s.o.type]?s.n*LOAF[s.o.type]:0),0):0);
const ownCan=(c,q)=>Object.keys(q).every(k=>ownHas(c,k)>=q[k]);
function ownPay(c,q){if(!ownCan(c,q))return false;for(const k in q){let n=q[k];const m=Math.min(Math.floor(c.bag[k]||0),n);if(m){c.bag[k]-=m;n-=m}
  for(let i=0;n>0&&i<c.inv.length;i++){const s=c.inv[i];if(!s||!s.o||!LOAF[s.o.type])continue;while(n>0&&s.n>0){s.n--;n-=LOAF[s.o.type]}if(s.n<1){if(c.hold===s.o)c.hold=null;s.o.holder=null;objs=objs.filter(x=>x!==s.o);c.inv[i]=null}}}
  handOn(c);hudSig='';return true}
const benchNear=c=>near(c,objs.filter(o=>o.type==='workbench'&&!o.holder&&Math.abs(o.x-c.x)<BENCHR&&Math.abs(o.y-c.fl+30)<110));
const isBench=o=>o&&o.type==='workbench';
const makeName=k=>(YIELD[k]?YIELD[k]+' x ':'')+(WEP[k]?WEP[k].n:capital(called(k)));
const ownSig=c=>Object.keys(STUFF).map(k=>ownHas(c,k)).join()+handsOf(c)+(c.inv?c.inv.filter(Boolean).length:0);
function makeOwn(c,k){if(!handsOf(c)){say(c,'I have no hands to make it with.');return}if(!ownPay(c,RECIPE[k]))return;
  for(let i=0;i<(YIELD[k]||1);i++){const q=newItem(k);if(!stash(c,q)){q.x=c.x+c.face*30;q.y=c.fl-30;objs.push(q)}}
  const b=isBench(makeAt)?makeAt:null;splash(b?b.x:c.x+c.face*22,(b?b.y-18:c.fl-50),'#c69a63',6);c.swing=1;hudSig='';say(c,'I made '+(SOME.includes(k)?'some ':'a ')+called(k)+'.');remember(c,'Made '+(SOME.includes(k)?'some ':'a ')+called(k)+' myself')}
function shutMake(){if(!makeAt)return;makeAt=null;makeSig='';if(hb.store){hb.store.remove();hb.store=null}hudSig=''}
function drawMake(){const c=hero;if(!c||!makeAt||!c.inv)return;const top=hb.store?hb.store.scrollTop:0;if(hb.store)hb.store.remove();const b=isBench(makeAt)?makeAt:null,p=hb.store=el('div',null,hud);p.className='store box make';makeSig=ownSig(c)+(b?b.id:'hand');
  el('h2',b?'Workbench':'Make by hand',p);const line=(k,name,cost,ok,f)=>{const r=el('div',null,p);r.className='line';if(k){const z=icon(k),q=document.createElement('canvas');q.width=z.width;q.height=z.height;q.getContext('2d').drawImage(z,0,0);r.append(q)}el('span',name+' ('+cost+')',r);if(k){r.title=about({o:{type:k}}).replace(', click to wear','');const w=el('small',kindOf(k)==='Weapons'&&WEP[k]?capital(DAMAGE[WEP[k].dt])+' '+Math.round(WEP[k].d*100)+(WEP[k].tip?', '+WEP[k].tip:''):suitText(k).slice(2),r.children[1]);w.style.cssText='display:block;opacity:.72;line-height:1.25'}const m=el('button','Make',r);m.setAttribute('aria-label','Make '+name);m.disabled=!ok;m.onclick=()=>{f();drawMake()}};
  const row=(k)=>line(k,makeName(k),costText(RECIPE[k]),ownCan(c,RECIPE[k])&&handsOf(c)>0,()=>makeOwn(c,k));
  if(b){const a=el('div',null,p);a.className='acts';for(const n of['Tools','Weapons','Armor','Other']){const t=el('button',n,a);t.setAttribute('aria-pressed',makeTab===n);if(makeTab===n)t.style.background='#8a6420';t.onclick=()=>{makeTab=n;drawMake()}}
    const u=el('button','Pick up',a);u.title='Carry the workbench somewhere else';u.onclick=()=>{if(!stash(c,b)){say(c,'My slots are full.');return}shutMake();opened=false;hudSig=''};
    const L=Object.keys(RECIPE).filter(k=>kindOf(k)===makeTab).sort((x,y)=>(TIER[x]?TIER[x].p:9)-(TIER[y]?TIER[y].p:9));
    if(makeTab==='Other'){const clay=ownHas(c,'soil')+ownHas(c,'sand')>=36,fuel=ownHas(c,'coal')>=3?'coal':ownHas(c,'wood')>=8?'wood':null;line(null,BAKE.out+' bricks','36 dirt or sand, 3 coal or 8 wood',clay&&fuel&&handsOf(c)>0,()=>{let n=36;for(const k of['sand','soil']){const q=Math.min(n,Math.floor(c.bag[k]||0));c.bag[k]=(c.bag[k]||0)-q;n-=q}c.bag[fuel]-=fuel==='coal'?3:8;c.bag.brick=(c.bag.brick||0)+BAKE.out;hudSig='';say(c,'I baked some bricks.')})}
    for(const k of[...L.filter(k=>ownCan(c,RECIPE[k])),...L.filter(k=>!ownCan(c,RECIPE[k]))])row(k)}
  else{el('p','Uses what you carry. Set down a workbench to make everything else.',p);for(const k of BYHAND)row(k)}
  p.scrollTop=top}
{const toggle1=toggleInv,open1=openBox,close1=closeStore,hud1=drawHud,tick1=hudTick,about1=useNear;
  toggleInv=function(){shutMake();toggle1();if(opened&&hero&&hero.inv&&!boxT){makeAt=benchNear(hero)||'hand';hudSig='';drawMake()}};
  /* a workbench is set down like a chest, but opens the list of things to make */
  openBox=function(o){if(!isBench(o))return open1(o);if(boxT)closeBox();opened=false;toggle1();makeAt=o;hudSig='';drawMake()};
  closeStore=function(){makeAt=null;close1()};
  drawHud=function(){makeAt=null;return hud1.apply(this,arguments)};
  useNear=function(){if(makeAt&&opened){toggleInv();return}return about1()};
  hudTick=function(){tick1();const c=hero;if(!makeAt||!c)return;if(!opened||boxT||!c.inv||c.dead){shutMake();return}
    const b=benchNear(c);if(isBench(makeAt)&&b!==makeAt||makeAt==='hand'&&b){makeAt=b||'hand';makeSig=''}if(ownSig(c)+(isBench(makeAt)?makeAt.id:'hand')!==makeSig)drawMake()}}
