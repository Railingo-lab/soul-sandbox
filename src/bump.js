/* ================= animals running into people =================
   One throw of the dice for each time an animal runs into somebody, not for every moment they touch. */
const BUMP={big:.25,small:.01,size:17,apart:1.5};     /* chance to be knocked over; from what half width an animal is big (sheep, deer, cow, horse); seconds apart before it counts as a new bump */
const bumped=new Map();
function tumbles(o,c){const k=o.id+'_'+c.id,l=bumped.get(k);bumped.set(k,time);if(bumped.size>400)for(const [q,t] of bumped)if(time-t>BUMP.apart)bumped.delete(q);if(l!=null&&time>=l&&time-l<BUMP.apart)return false;
  return R()<((BEAST[o.type]||{}).r>=BUMP.size&&!(o.size<.7)?BUMP.big:BUMP.small)}
