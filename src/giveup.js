/* Giving up the ghost: instead of looking for a host, a ghost can let go and wake in a new body in its home village.
   If that village is in ruins, it wakes in the nearest village that still stands; with none left, it has to stay a ghost.
   me.home = {id,name,x} is the village the player's own person last belonged to. */
const WAKE={age:18,ages:10,near:150,kin:.12};/* age of the new body, how far around the village's middle it wakes, how warmly the neighbours greet it */
/* where a ghost would wake: [village, is it the real home] */
function wakeTown(h,x){if(h&&h.id){const t=towns.find(t=>t.id===h.id);if(t)return[t,true]}if(h&&isFinite(h.x))x=h.x;const l=towns.slice().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x));return l.length?[l[0],false]:null}
/* a grown body for a soul that comes back. Runs on the host's side only */
function wakeBody(name,h,x){const w=wakeTown(h,x);if(!w)return null;const t=w[0],n={};for(const c of folkOf(t))if(PEOPLES.includes(c.species))n[c.species]=(n[c.species]||0)+1;const r=realmOf(t),sp=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||r&&peopleOf(r)||'human';
  let X=cl(t.x,LX0+60,LX1-60);for(let i=0;i<30;i++){const q=cl(t.x+rnd(-1,1)*WAKE.near*(1+i*.15),LX0+60,LX1-60);if(!wetAt(q,surfaceY(q)-6)&&!foes.some(f=>!f.dead&&Math.hypot(f.x-q,f.y-surfaceY(q))<400)){X=q;break}}
  const c=addBeing(PEOPLES.includes(sp)?sp:'human',X,surfaceY(X)-150);c.arr=0;c.age=WAKE.age+R()*WAKE.ages;c.sz=1;c.town=t.id;c.name=name;for(const o of folkOf(t))if(o!==c)bond(o,c,WAKE.kin);ring(c.x,c.p.neck.y,'#fffbe0',90);log(name+' has come back to '+t.name+'.','#4f8a5b',true);return c}
const wokeCard=(c,old)=>{const t=townOf(c),nm=t?t.name:'a village',home=old&&t&&old.id===t.id;showCard('Back among the living',(home||!old?'You let go, and woke in a new body in '+nm+'.':old.name+' lies in ruins, so you woke in '+nm+' instead.')+' What you carried still lies where you fell.',[['Begin again',null,1]])};
/* the ghost lets go */
function giveUpNow(){const G=spirit();if(!G||!me)return;const old=me.home||null,x=me.lastX??G.x;if(!wakeTown(old,x)){note('No village stands any more. You have to find a host.');return}
  if(NET.client){NET.letGo(old,x);return}
  const c=wakeBody(me.name||G.name,old,x);if(!c)return;Object.assign(me,{own:true,name:c.name,host:c.id,since:time,strain:0,slip:0,sus:0});wearSoul(c,true);saveWorld();wokeCard(c,old)}
function askLetGo(){const G=spirit();if(!G||!me||!card.hidden||onScreen)return;const w=wakeTown(me.home,me.lastX??G.x);if(!w){note('No village stands any more. You have to find a host.');return}
  showCard('Give up the ghost?',(w[1]||!me.home?'You will wake in a new body in '+w[0].name+(w[1]?', your home village.':', the nearest village.'):me.home.name+' lies in ruins. You will wake in a new body in '+w[0].name+', the nearest village that still stands.')+' What you carried stays where you fell.',[['Give up the ghost',giveUpNow],['Stay a ghost',null,1]],'letgo')}
{const h0=hudTick,g0=ghostHud,e0=enterHost;
  /* remember the home village while living as your own person, and in a host only when there is none yet */
  hudTick=function(){h0();const c=hero;if(!me||!survival()||!c||c.ghost||c.dead||!(me.own||!me.home))return;const t=townOf(c);if(t&&(!me.home||me.home.id!==t.id||me.home.name!==t.name))me.home={id:t.id,name:t.name,x:t.x}};
  ghostHud=function(){g0();const a=hud.querySelector('.me');if(!a)return;const b=el('button','Give up the ghost',a);b.onclick=askLetGo;b.style.margin='0 6px 6px 0';b.title='Wake in a new body in your home village';a.insertBefore(b,a.lastElementChild===b?a.querySelector('button'):b);if(hb.tip)hb.tip.textContent=hb.tip.textContent.replace(' · Graves',' · G give up the ghost and wake at home · Graves')};
  enterHost=function(c){if(card.className==='letgo')card.hidden=true;return e0(c)}}
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='g'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&spirit()&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||'')){e.preventDefault();askLetGo()}});
