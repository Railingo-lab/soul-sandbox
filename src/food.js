/* ================= food =================
   Three places for food instead of a hunger bar. Each food works at full strength until its time is up, 6 minutes for the plainest, 24 for the best dish cooked perfectly.
   Nobody you play starves. With nothing eaten you cannot sprint and blood comes back at half the speed.
   c.meals: [{k:food, end:world time it runs out, T:how long it was}] */
const MEAL={places:3,most:1440,again:.5,empty:.5};   /* most seconds; a food can be renewed when this share of its time or less is left; healing with nothing eaten */
/* minutes, and what each does while it lasts. The words are made from the numbers */
const FOODS={
  apple:{min:6,boon:{tire:.85}},
  bread:{min:8,boon:{tire:.7}},
  meat:{min:6,boon:{heal:1.1},say:'Chewy. It would be better cooked.'},
  'cooked meat':{min:10,boon:{heal:1.3,guard:.94}},
  'herb tea':{min:10,boon:{mana:1.6,heal:1.15},drink:1},
  'baked apple':{min:10,boon:{tire:.65,speed:1.06}},
  'spiced bread':{min:12,boon:{tire:.6,dig:.8}},
  'spiced roast':{min:12,boon:{hit:1.15,guard:.92}},
  'herb stew':{min:12,boon:{heal:1.8,guard:.88}}};
const pc_=v=>Math.round(Math.abs(v-1)*100)+'%',BOONWORD={tire:v=>'sprint '+Math.round((1/v-1)*100)+'% longer',heal:v=>'blood comes back '+pc_(v)+' faster',mana:v=>'mana comes back '+pc_(v)+' faster',speed:v=>'walk '+pc_(v)+' faster',dig:v=>'dig '+Math.round((1/v-1)*100)+'% faster',hit:v=>'hit '+pc_(v)+' harder',guard:v=>'take '+pc_(v)+' less damage'};
const boonText=b=>andList(Object.keys(b).filter(k=>BOONWORD[k]).map(k=>BOONWORD[k](b[k])));
const minutes_=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
for(const k in FOODS){const q=FOODS[k];TOMETIP[k]=': click to '+(q.drink?'drink':'eat')+'. For '+q.min+' minutes: '+boonText(q.boon)+(COOK[k]&&COOK[k].well?'. Also settles a sick stomach':'');if(COOK[k])COOK[k].tip=q.min+' min: '+boonText(q.boon)}
TOMETIP.meat+='. Better cooked beside a fire or a stove';
const eats_=c=>EATS(c),mealsOf=c=>(c.meals||[]).filter(m=>m.end>time&&FOODS[m.k]);
/* fed enough to sprint */
const fed=c=>!EATS(c)||!survival()||mealsOf(c).length>0;
const mealTime=(c,k,f)=>Math.min(MEAL.most,FOODS[k].min*60*SKILL.food[f||0])/(c.spells&&c.spells.includes('drain')?TOLL.food:1);
/* eat one thing. False when there is no place for it */
function eatMeal(c,k,quiet,fine){const L=mealsOf(c),T=mealTime(c,k,fine),left=m=>(m.end-time)/m.T,old=L.find(m=>m.k===k),no=s=>{if(c.sayT<=0||!quiet)say(c,s,2.4);return false};
  if(old){if(left(old)>MEAL.again)return no('I had that a moment ago. Something else, maybe.')}else if(L.length>=MEAL.places){const m=L.slice().sort((a,b)=>a.end-b.end)[0];if(left(m)>MEAL.again)return no('I am full.');L.splice(L.indexOf(m),1)}
  const m={k,end:Math.round((time+T)*10)/10,T};c.meals=old?L.map(q=>q===old?m:q):[...L,m];const C=COOK[k];if(C&&C.well)c.sick=0;feel(c,.05);say(c,FOODS[k].say||C&&C.say||'Mm. Good '+k+'.');hudSig='';return true}
{const boon0=boonGear,use0=useItem,mind0=mind,hud0=drawHud,tick0=hudTick,kit0=openKit;
  boon=function(c,k){let m=boon0(c,k);if(c.meals)for(const q of c.meals)if(q.end>time&&FOODS[q.k]){const v=FOODS[q.k].boon[k];if(v)m*=v}return m};
  mind=function(c){const p=c===hero&&!c.dead&&EATS(c)&&c.need;if(!p)return mind0(c);const h0=c.hp;mind0(c);if(c.dead)return;const L=mealsOf(c),n=L.length;if(!n&&survival()){const d=c.hp-h0;if(d>0&&d<.01)c.hp=h0+d*MEAL.empty}
    /* villagers still think in hunger, so a soul you leave is as hungry as it has eaten */
    c.need.food=cl(.4+.2*n);if(c.meals&&n<c.meals.length)c.meals=L;if(n)c.hungT=0;else if(survival()&&!c.hungT){c.hungT=1;say(c,'I need to eat before I can run.',3)}};
  useItem=function(c,s){const t=s.o.type;if(!FOODS[t]||t==='meat'&&byFire(c))return use0(c,s);c.hcd=.35;if(!EATS(c)){if(c.sayT<=0)say(c,'I do not eat.');return}if(!eatMeal(c,t,false,s.o.fine))return;spend(c);handOn(c);hudSig=''};
  /* the first time you play someone: something to eat, and what they had before counts */
  openKit=function(c){kit0(c);if(!c||c.ghost||!EATS(c)||!c.inv||c.meals)return;const f=c.need?c.need.food:0;c.meals=f>.2?[{k:'bread',end:Math.round(time+480*f),T:480}]:[];if(!survival())return;const i=c.inv.findIndex(s=>!s);if(i>=0)c.inv[i]={o:newItem('bread'),n:3};hudSig=''};
  document.head.appendChild(document.createElement('style')).textContent='#hud .meals{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:2px 0 8px}#hud .meals div{position:relative;height:44px;border-radius:6px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.12);overflow:hidden;text-align:center}#hud .meals i{position:absolute;left:0;bottom:0;height:3px;background:#d9742b}#hud .meals canvas{position:static;inset:auto;width:27px;height:27px;display:block;margin:1px auto 0}#hud .meals span{position:absolute;left:0;right:0;bottom:4px;font-size:10.5px;line-height:1;font-weight:600;text-shadow:0 1px 2px #000,0 0 3px #000}#hud .meals em{display:block;font-style:normal;font-size:11px;line-height:42px;opacity:.55}#hud .meals .low span{color:#ffb38a}';
  let sig='';
  const show=()=>{const c=hero,p=hb.meals;if(!p||!c||c.ghost)return;const L=mealsOf(c),s=L.map(m=>m.k+m.end).join();if(s!==sig){sig=s;p.replaceChildren();for(let i=0;i<MEAL.places;i++){const m=L[i],d=el('div',null,p);if(!m){el('em','Food',d);d.title='Nothing eaten. Food goes here, three kinds at a time';continue}const z=icon(m.k),q=document.createElement('canvas');q.width=z.width;q.height=z.height;q.getContext('2d').drawImage(z,0,0);d.append(q);el('span','',d);el('i',null,d);d.title=capital(m.k)+': '+boonText(FOODS[m.k].boon)}}
    L.forEach((m,i)=>{const d=p.children[i],t=m.end-time;d.children[1].textContent=minutes_(t);d.children[2].style.width=cl(t/m.T)*100+'%';d.classList.toggle('low',t<45)})};
  drawHud=function(){hud0.apply(this,arguments);hb.meals=null;sig='';const c=hero;if(!c||c.ghost||!hb.food||!EATS(c))return;const r=hb.food.closest('.row');r.style.display='none';const d=el('div');d.className='meals';d.setAttribute('role','group');d.setAttribute('aria-label','Food');r.after(d);hb.meals=d;sig='-';show()};
  hudTick=function(){tick0.apply(this,arguments);show()}}
