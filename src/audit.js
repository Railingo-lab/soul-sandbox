/* ================= where things come from (N.V 31) =================
   Nothing that takes research, and nothing magic, lies about in the open. What exists is hidden: in dens, caves, chests and with monsters. */
const MAGICAL=['staff','spellbook','potion','crystal','crown',...Object.keys(STUDYBOOK)],keptBack=k=>MAGICAL.includes(k)||!!LOCKOF[k]||k==='boots';
RECIPE.staff={wood:10,silver:4,crystal:3};WEP.staff.tip=(WEP.staff.tip||'')+(WEP.staff.tip?'. ':'')+'Made after research, or found deep underground';
BRANCH.splice(3,0,'Magic');STEPS.staffs={n:'Magic staff',b:'Magic',at:3,t:120,req:['fine'],cost:{wood:20,silver:14,gold:8},opens:['staff']};LOCKOF.staff='staffs';
/* iron tools and jewelry that could be made without knowing iron or jewelry */
for(const [k,L] of[['iron',['hammer','kitchen knife','shears','wrench','tool belt']],['jewel',['pearl necklace','coral ring']]])for(const i of L){STEPS[k].opens.push(i);LOCKOF[i]=k}
/* older worlds: what still lies in the open since the first day goes. Never something a player held, put down or built near, and never what somebody carries */
let openTidy=false;KEEPS.openTidy=[()=>openTidy,v=>{openTidy=!!v},()=>false];FRESH.push(()=>{openTidy=true});
function tidyOpen(){openTidy=true;const firsts=objs.filter(o=>FORBID[o.type]).map(o=>o.id),top=firsts.length?Math.min(...firsts)+40:0;if(!top)return 0;const mine_=objs.filter(o=>o.mine||o.items&&o.items.length||o.pl),P=chars.filter(c=>isPl(c)||c.inv);
  const gone=objs.filter(o=>keptBack(o.type)&&o.id<=top&&!o.holder&&!o.fixed&&!o.furn&&!o.mine&&!o.vil&&!o.who&&!o.name&&!(o.thrower&&(o.thrower.inv||isPl(o.thrower)))&&Math.abs(o.y-surfaceY(o.x))<260&&!mine_.some(q=>Math.abs(q.x-o.x)<320&&Math.abs(q.y-o.y)<320)&&!P.some(c=>Math.abs(c.x-o.x)<320&&Math.abs(c.fl-o.y)<320));
  const S=new Set(gone),D=dens.slice();for(const o of gone)if(STUDYBOOK[o.type]&&D.length){const q=D.splice(Math.floor(R()*D.length),1)[0];o.x=q.x+rnd(-.4,.4)*q.w;o.y=q.y-40;o.vx=o.vy=0;S.delete(o)}
  objs=objs.filter(o=>!S.has(o));for(const c of chars)if(c.act&&S.has(c.act.o))release(c);return gone.length}
AFTERLOAD.push(()=>{if(!openTidy&&!NET.client)tidyOpen()});
/* whoever steps into a villager's body gets the weapon they carried */
const ownArms=c=>{if(c&&c.inv&&c.arms&&!onGuest()){const i=c.inv.indexOf(null);if(i>=0){c.inv[i]={o:newItem(c.arms),n:1};c.arms=null;c.kit=null}}};
{const a0=openKit;openKit=function(c){const r=a0(c);ownArms(c);return r};const b0=enterHost;enterHost=function(c){const r=b0(c);ownArms(c);return r}}
