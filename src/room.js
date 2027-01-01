/* ================= room for things =================
   Every bed, crop, animal and apple in the world used to count toward one limit. An older world filled up with villagers'
   furniture, and then animals and monsters left nothing behind and the player could not put things down any more.
   What a player does now only stops at FULL, which is far away. Instead, food and scraps that lie about out in the open,
   forgotten and far from every player, rot away once there are many of them. */
const FULL=2600,ROT={most:380,far:1500,every:600,at:20,what:['apple','meat','cooked meat','wool','leather','grass','herbs','spices','bread']};
const rotten_=()=>{const P=chars.filter(c=>isPl(c)),n=objs.reduce((n,o)=>n+(!o.fixed&&!o.beast&&!o.holder?1:0),0);if(n<=ROT.most)return 0;
  const keep=objs.filter(o=>o.mine||o.pl),near_=(o,L,d)=>L.some(q=>Math.abs(q.x-o.x)<d),L=objs.filter(o=>ROT.what.includes(o.type)&&!o.holder&&!o.fixed&&!o.mine&&!o.fade&&!o.name&&!(o.thrower&&isPl(o.thrower))&&!near_(o,P,ROT.far)&&!near_(o,keep,500)).sort((a,b)=>a.id-b.id).slice(0,Math.min(ROT.at,n-ROT.most));
  if(L.length){const s=new Set(L);objs=objs.filter(o=>!s.has(o))}return L.length};
{const s0=step;step=function(){const r=s0.apply(this,arguments);if(!NET.client&&gridT%ROT.every===0)rotten_();return r}}
