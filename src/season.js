/* ================= the four seasons =================
   Everything here follows from the clock, so everyone in a shared world has the same season, the same rain and the same snow.
   The snow and the bare trees are only drawn: the land itself does not change, except that lakes freeze on winter nights.
   laws.turn moves the calendar, laws.hold stops it (0 spring to 4). Deserts, jungles, seas and strange lands keep their own weather. */
const SEASON={days:13,                                      /* days in a season; a day is DAY seconds, so a season is an hour and a year as long as a human life */
  blend:.16,                                                /* the last part of a season already looks like the next */
  names:['Spring','Summer','Autumn','Winter'],
  warmth:[0,.12,-.08,-.34],                                 /* added to how warm it is; past .32 people suffer */
  floor:-.72,                                               /* a winter never makes a place colder than this by itself */
  crops:[1.25,1.4,1,.4],                                    /* how fast fields grow */
  plants:[1,1,.75,.2],                                      /* how many of the wild plants can be picked */
  wet:[.34,.16,.4,.5],slot:80,rainCrops:1.4,                /* chance of rain or snow in each stretch of this many seconds */
  cold:{tire:1.1,heal:.6}};                                 /* what being cold or hot does to the one you play: sprinting tires more, blood comes back slower */
const FOURS={0:1,3:1,6:1};                                  /* lands that go through all four */
const yearAt=()=>{if(laws.hold!=null)return laws.hold;const v=(time+(laws.turn||0))/(DAY*SEASON.days);return((v%4)+4)%4},seasonNow=()=>Math.floor(yearAt())%4;
/* how much of each season there is right now, adding up to 1 */
let MIXV=-1,MIXW=[1,0,0,0];
const mixNow=()=>{const v=yearAt();if(v===MIXV)return MIXW;MIXV=v;return MIXW=mixAt(v)},mixAt=v=>{const i=Math.floor(v)%4,u=v-Math.floor(v),k=cl((u-1+SEASON.blend)/SEASON.blend),e=k*k*(3-2*k),w=[0,0,0,0];w[i]=1-e;w[(i+1)%4]+=e;return w};
const ofYear=L=>{const w=mixNow();return L.reduce((n,v,i)=>n+v*w[i],0)};
const dayOf=()=>Math.floor((yearAt()%1)*SEASON.days)+1;
/* the same dice for everyone, from the clock alone */
const dice=(n,s=0)=>{let h=Math.imul((n|0)^0x5bd1e995,374761393)+Math.imul(s+7,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
/* how hard it rains or snows, 0 to 1 */
function wetNow(){const at=t=>{const n=Math.floor(t/SEASON.slot),w=laws.hold!=null?mixNow():mixAt((((n*SEASON.slot+(laws.turn||0))/(DAY*SEASON.days)+1e-6)%4+4)%4);/* decided once for each stretch, so it cannot change its mind halfway */return dice(n,11)<SEASON.wet.reduce((a,v,i)=>a+v*w[i],0)?.45+.55*dice(n,12):0},v=at(time),n=at(time+12),u=cl((time%SEASON.slot-(SEASON.slot-12))/12);return v+(n-v)*u}
/* what falls here: 0 nothing, 1 rain, 2 snow */
let fallsAt=x=>{const k=regAt(x);if(k===2||k===7)return 0;if(k===5||surfaceY(x)<SY-1000)return 2;return FOURS[k]&&ofYear([0,0,0,1])>.5?2:1};
let coldOf=X=>FOURS[reg[X]]?ofYear(SEASON.warmth):reg[X]===5?ofYear([0,.14,0,-.1]):0;
/* a world from when seasons had another length goes on at the same point of the same season */
KEEPS.year=[()=>[laws.turn||0,laws.hold??null,SEASON.days],v=>{const d=v[2]||3;laws.turn=v[0]||0;if(d!==SEASON.days){const y=(time+laws.turn)/(DAY*d);laws.turn=(((y%4)+4)%4)*DAY*SEASON.days-time}laws.hold=v[1]??null},()=>[-(time%(DAY*SEASON.days*4)),null]];
FRESH.push(()=>{laws.turn=0;laws.hold=null});

/* ---- the colors ---- */
const BASEPAL=PAL.map(r=>r.slice()),DYE={leaves:[[122,184,82],null,{0:[218,142,52],3:[196,92,46],6:[204,96,40]},[112,94,82]],grass:[[112,172,74],null,[176,150,74],[232,240,246]],vine:[null,null,[170,140,60],[120,104,84]]},DYEK={leaves:[.38,0,.88,.9],grass:[.3,0,.6,.95],vine:[0,0,.6,.8]};
let dyed='',BARE=0,SNOWY=0;
function dye(){const w=mixNow(),sig=w.map(v=>Math.round(v*16)).join();if(sig===dyed)return;dyed=sig;SNOWY=cl(w[3]*1.6-.6);BARE=cl(Math.max(cl(w[3]*1.35-.1),.1*w[2]*w[2]));
  for(const r of[0,3,6])for(const n in DYE){const t=M[n],b=BASEPAL[r][t],q=[b[0],b[1],b[2]];for(let i=0;i<4;i++){let d=DYE[n][i];if(!d)continue;if(!Array.isArray(d))d=d[r];const k=DYEK[n][i]*w[i];for(let j=0;j<3;j++)q[j]+=(d[j]-b[j])*k}PAL[r][t]=b.length>3?[...q,b[3]]:q}}
/* leaves that have dropped: decided square by square, never for a roof made of leaves */
let ROOFED=new Uint8Array(CW),roofT=-1;
const bareAt=(x,b)=>BARE>0&&FOURS[reg[x]]&&!ROOFED[x]&&((Math.imul(x*7+b*13,2654435761)>>>9)%1000)/1000<BARE;
/* the first thing under the open sky in each column, for snow to lie on and rain to stop at */
let TOPS=new Int32Array(CW),topsT=-1,topsK='';
function findTops(x0,x1,s){const k=[x0>>5,x1>>5,s].join();if(k===topsK&&tick-topsT<20&&tick>=topsT)return;topsK=k;topsT=tick;for(let x=Math.max(0,x0-32);x<Math.min(CW,x1+32);x++){if(s>1&&x%s)continue;let b=Math.max(1,Math.floor(surf[x]/CS)-120);const e=Math.min(CH-1,Math.floor(surf[x]/CS)+90);for(;b<e;b++){const t=T[b*CW+x];if(t&&PH[t]!==2&&PH[t]!==3&&!(t===M.leaves&&bareAt(x,b)))break}TOPS[x]=b}}
function snowCaps(x0,b0,w,h,s,IW){if(!mats)return;const wet=wetNow();if(SNOWY<=0&&wet<=0)return;findTops(x0,x0+w*s,s);if(SNOWY<=0)return;for(let n=0;n<w;n++){const x=x0+n*s;if(!FOURS[reg[x]])continue;const d=(dice(x>>1,3)<.5?2:1)+(s>1?1:0);if(dice(x,4)>SNOWY*1.3)continue;for(let q=0;q<d;q+=s){const b=TOPS[x]+q,j=Math.floor((b-b0)/s);if(j<0||j>=h)continue;const t=T[b*CW+x];if(!t||PH[t]===2||PH[t]===3||t===M.ice)continue;const k=(j*IW+n)*4,v=q?-14:GRAIN[(b&255)<<8|x&255]*.4;px[k]=234+v;px[k+1]=241+v;px[k+2]=247+v;px[k+3]=255}}}
{const tone0=tone,cells0=drawCells,weather0=weather,boon0=boon,king0=kingTab,step0=step,draw0=draw;
  tone=function(f,x,k=1){const q=tone0(f,x,k),w=mixNow();let n=0;for(let i=-3;i<=3;i++)if(FOURS[regAt(x+i*420)])n++;n/=7;const to=(c,a)=>{for(let j=0;j<3;j++)q[j]+=(c[j]*k-q[j])*a*n};
    if(f==='hill'){to([170,206,150],.4*w[0]);to([206,160,112],.55*w[2]);to([226,233,240],.85*w[3])}else{to([198,206,214],.5*w[3]);to([214,206,196],.35*w[2]);const r=wetNow();if(r>0&&fallsAt(x)){for(let j=0;j<3;j++)q[j]+=([150,160,170][j]-q[j])*r*.6}}return q};
  drawCells=function(){dye();if(tick-roofT>60||tick<roofT){roofT=tick;ROOFED.fill(0);if(BARE>0)for(const h of homes)ROOFED.fill(1,Math.max(0,Math.floor(h.x0/CS)-3),Math.min(CW,Math.ceil(h.x1/CS)+3))}cells0()};
  /* being cold or hot wears you down, so warm clothes and a fire are worth having */
  boon=function(c,k){const m=boon0(c,k);if(c!==hero||k!=='tire'&&k!=='heal'||!EATS(c))return m;const e=Math.min(.6,strain(c));return e<.03?m:k==='tire'?m*(1+SEASON.cold.tire*e):m*(1-SEASON.cold.heal*e)};
  /* ---- turning ---- */
  let was=-1,wasFor=null;const SAID=[['The flowers are back!','Spring at last.','Time to plant.'],['What a warm day.','I could sleep in the grass.','Summer!'],['The leaves are turning.','We should fill the store.','I love this smell.'],['Snow!','Winter is here. Wrap up.','I hope we have enough food.']],TELL=['Spring has come. Fields and wild plants grow again.','Summer has come. Fields grow fastest now.','Autumn has come. Gather while you can.','Winter has come. It is cold, and little grows. Wear something warm.'];
  step=function(){const r=step0.apply(this,arguments);if(gridT%30===0&&mats){const n=seasonNow(),W_=worldSeed;if(wasFor!==W_||was<0){wasFor=W_;was=n}else if(n!==was){was=n;note(TELL[n]);if(!NET.client)for(const c of chars)if(c!==hero&&!c.net&&alive(c)&&c.sayT<=0&&!c.dead&&c.fl<surfaceY(c.x)+100&&R()<.12)say(c,pick(SAID[n]),3)}}return r};
  kingTab=function(){king0.apply(this,arguments);const acts=[...picks.querySelectorAll('button')].find(b=>/^Sky visitors/.test(b.textContent));if(!acts)return;const B=(n,f,why)=>{const b=el('button',n);b.className='being';b.title=why;b.onclick=f;acts.parentNode.insertBefore(b,acts.nextSibling)};
    B('Seasons change: '+(laws.hold==null?'on':'off'),()=>{if(laws.hold==null)laws.hold=yearAt();else{const v=laws.hold;laws.hold=null;laws.turn=v*DAY*SEASON.days-time}kingTab()},'Whether the seasons go by');
    B('Season: '+SEASON.names[seasonNow()].toLowerCase(),()=>{const v=(seasonNow()+1)%4;if(laws.hold!=null)laws.hold=v;else laws.turn=v*DAY*SEASON.days-time;kingTab()},'Click for the next season')};
  /* the season stands under the small map */
  draw=function(){MAPBOX=null;draw0.apply(this,arguments);if(!mats)return;const d=devicePixelRatio||1,s=SEASON.names[seasonNow()]+', day '+dayOf()+' of '+SEASON.days+(q_=>q_.v>.3&&WXN[q_.k]?', '+WXN[q_.k]:'')(wxAt(hero?hero.x:cam.x));g.save();g.setTransform(d,0,0,d,0,0);g.globalAlpha=1;g.font='600 13px system-ui,"Segoe UI",sans-serif';g.lineJoin='round';g.lineWidth=3.5;g.strokeStyle='rgba(22,30,32,.8)';g.fillStyle='#f7f8f3';let x,y;const b=MAPBOX||(hero&&!survival()&&!shopT&&!boxT&&!makeAt?{x:0,y:4,w:innerWidth-14,h:0}:null);if(b){g.textAlign='right';x=b.x+b.w;y=b.y+b.h+18}else if(map&&!hero){g.textAlign='left';x=map.x;y=map.y-12}else{g.restore();return}g.strokeText(s,x,y);g.fillText(s,x,y);g.restore()}}

/* ---- rain, snow, falling leaves and blossom, over the land and under the night ---- */
function drawFalling(){if(!mats||cam.z<.22||cam.y-viewH()/2/cam.z>SY+500)return;const [a,b]=VX(),hh=viewH()/2/cam.z,top=cam.y-hh,W_=b-a,H=hh*2,w=mixNow(),wet=wetNow(),clear=(x,y)=>{const X=cl(Math.floor(x/CS),0,CW-1);return y<TOPS[X]*CS&&(y<SEA*CS||surf[X]<SEA*CS+40||BODY[T[Math.floor(y/CS)*CW+X]]!=='water')},wrap=(v,n)=>((v%n)+n)%n;
  const s_=cut_.s;if(s_>1&&cam.z<.3)return;findTops(vis[0],vis[1],1);const big=cl(1/cam.z,.8,2.2);
  if(wet>0){const mid=fallsAt(cam.x),n=Math.round((mid===2?170:230)*wet);if(n){
    const sl=3.4-windAt(cam.x)*15;g.strokeStyle='rgba(176,200,222,.85)';g.lineWidth=1.9*big;g.lineCap='butt';g.beginPath();for(let i=0;i<n;i++){const v=1050+dice(i,1)*500,x=a+wrap(dice(i,2)*W_*3+DRIFT-a,W_),y=top+wrap(dice(i,3)*H*3+time*v-top,H);if(fallsAt(x)!==1||!clear(x,y))continue;g.moveTo(x,y);g.lineTo(x+sl*big,y-28*big)}g.stroke();
    g.fillStyle='rgba(248,251,255,.92)';for(let i=0;i<n;i++){const v=55+dice(i,4)*60,x=a+wrap(dice(i,5)*W_*3+Math.sin(time*.8+i)*26+DRIFTS-a,W_),y=top+wrap(dice(i,6)*H*3+time*v-top,H);if(fallsAt(x)!==2||!clear(x,y))continue;const r=(1.3+dice(i,7)*1.9)*big;g.fillRect(x-r,y-r,r*2,r*2)}}}
  const lf=w[2]*(1-w[3]),bl=w[0];if(lf>.2||bl>.3){const n=lf>.2?Math.round(26*lf):Math.round(12*bl);for(let i=0;i<n;i++){const v=30+dice(i,21)*34,x=a+wrap(dice(i,22)*W_*3+Math.sin(time*1.1+i*2)*34+DRIFTS*1.2-a,W_),y=top+wrap(dice(i,23)*H*3+time*v-top,H);if(!FOURS[regAt(x)]||!clear(x,y)||y<surfaceY(x)-620)continue;g.save();g.translate(x,y);g.rotate(Math.sin(time*2+i)*1.3);g.fillStyle=lf>.2?['#d98a34','#c4562e','#e0b04a'][i%3]:['#f6c9d8','#fbe6ee'][i%2];g.beginPath();g.ellipse(0,0,(lf>.2?5:3)*Math.min(big,1.4),2.3*Math.min(big,1.4),0,0,7);g.fill();g.restore()}}}
/* ---- fields and wild plants ---- */
let cropPace=x=>{const k=regAt(x);return(FOURS[k]?ofYear(SEASON.crops):1)*(wetNow()>.2&&fallsAt(x)===1?SEASON.rainCrops:1)};
function growsNow(q){if(!FOURS[q.g])return true;const p=ofYear(SEASON.plants);return p>=1||dice(Math.round(q.x),31)<p}
/* a lake or pond in these lands only gets a skin of ice, so that spring can take it away again */
const skinOnly=i=>!!FOURS[reg[i%CW]]&&Math.floor(i/CW)*CS<surf[i%CW]+300;
