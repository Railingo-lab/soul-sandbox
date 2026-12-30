/* ================= stamina =================
   For the soul you play, energy is short breath: only sprinting spends it, and it comes back by itself, even while walking.
   Villagers left to themselves keep their own tiredness and their own beds. */
const STAMINA={run:10,back:5,wait:.5,again:.25};/* seconds of sprint in a full bar, seconds to refill, the pause before it refills, how much is needed to sprint again after running dry */
{const step1=step,hstep1=heroStep;let last=null,eased=0;
  step=function(){const c=hero&&!hero.ghost&&hero.need?hero:null,e=c?c.need.energy:0;step1();
    if(last&&last!==hero&&last.need&&!last.dead)last.need.energy=Math.max(.6,last.need.energy);/* a soul you leave is not left worn out */
    last=c&&c===hero?c:null;if(!last||c.dead)return;
    let d=c.need.energy-e;if(d<0&&d>-.1)d=0;/* work and time cost nothing; a wraith still drains */
    const run=c.run&&c.walk>0;eased=run?0:eased+1/60;if(run)d-=1/60/STAMINA.run*boon(c,'tire');else if(eased>STAMINA.wait)d+=1/60/STAMINA.back;
    c.need.energy=cl(e+d);if(c.need.energy<=.07)c.winded=true;else if(c.need.energy>=STAMINA.again)c.winded=false};
  heroStep=function(c){if(!c.winded)return hstep1(c);const k=keys.shift,r=pad.r;keys.shift=false;pad.r=false;hstep1(c);keys.shift=k;pad.r=r}}
