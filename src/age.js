/* ================= longer lives =================
   Samuel: 4 hours for a human life, from childhood to old age. Children still grow up in 8 minutes (16 years at YEAR seconds).
   After that the years, and the calendar, go by 7.6 times slower: 61 more years make 3 hours and 52 minutes, 4 hours in all.
   The other peoples keep their years, so they stay in proportion. */
const AGE={slow:7.6,old:.88,human:[75,79]};     /* how many times slower grown people age; from what part of their life they count as old; how old humans get */
SPAN.human=AGE.human;
const evenLives=()=>{for(const c of chars)if(c.species==='human'&&!c.dead&&!(c.life>=AGE.human[0]&&c.life<=AGE.human[1]))c.life=Math.max(rnd(...AGE.human),c.age+4)};
/* marks worlds whose people have the longer lives */
let CAL={t:0,y:0};KEEPS.cal=[()=>CAL,v=>{CAL=v&&v.t>=0?v:null},()=>null];FRESH.push(()=>{CAL={t:0,y:0}});
AFTERLOAD.unshift(()=>{if(!CAL){CAL={t:Math.round(time),y:Math.floor(time/YEAR)};if(typeof NET==='undefined'||!NET.client)evenLives()}});
/* a year is the four seasons, and a new one begins with spring */
const yearsIn=()=>Math.max(0,Math.floor((time+(laws.turn||0))/(DAY*SEASON.days*4)+1e-6));
