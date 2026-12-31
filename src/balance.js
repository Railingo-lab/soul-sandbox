/* ================= balance =================
   Numbers that were tuned after measuring: every weapon against a row of monsters, the first nights
   of a new world, and what things cost. Damage per hit; fists hit fast but should lose to any real weapon. */
const TUNED={fists:.13,'wooden sword':.18,club:.23,'copper sword':.235,longbow:.54,crossbow:.68,scythe:.36,halberd:.37,'war pick':.31,spear:.26,pike:.4,'throwing knife':.15,boomerang:.17};
for(const k in TUNED)if(WEP[k])WEP[k].d=TUNED[k];
YIELD['throwing knife']=6;
if(RECIPE.dagger)RECIPE.dagger={iron:3,wood:2};
/* the first nights of a new world are gentler: how many dead walk near you, and in the whole world */
const CALMNIGHTS={near:[1,2],world:[2,5]},nightNo=()=>Math.floor(time/DAY+.12),deadUp=(x,r)=>chars.filter(c=>c.species==='zombie'&&!c.dead&&c.fl<surfaceY(c.x)+150&&Math.abs(c.x-x)<r).length;
{const n0=nearNight,u0=undead;
 nearNight=function(){const k=nightNo(),m=CALMNIGHTS.near[k];if(m!==undefined&&hero&&deadUp(hero.x,1600)>=m)return;const z=n0.apply(this,arguments);if(z&&!k)z.zk='walker';return z};
 undead=function(){const m=CALMNIGHTS.world[nightNo()];if(m!==undefined&&deadUp(0,1e9)>=m)return;return u0.apply(this,arguments)}}
