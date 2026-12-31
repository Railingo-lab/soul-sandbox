/* ================= sound =================
   Every sound is worked out in code, so the game stays one file.
   1 synth: small functions that draw a sound into a list of numbers
   2 SOUND: every sound by name, [how many versions, loudness, maker]
   3 the player: distance, left and right, walls, water, a limit on voices
   4 the events of the game that make a sound
   5 places: wind, sea, crickets, caves, and calls now and then
   6 music, and 7 the sliders
   Math.random is used here on purpose: R belongs to the world and its seed. */
const SND={ready:false,ac:null,set:{fx:.8,amb:.6,mus:.45,mute:false},live:[],log:null,max:30,danger:0,mood:'',ear:{x:0,y:0,range:900,wet:0,under:0,roof:0,own:false}};
{
const S=SND,SR=32000,rr=(a,b)=>a+Math.random()*(b-a),one=a=>a[Math.floor(Math.random()*a.length)],TAU=Math.PI*2;
try{const q=JSON.parse(localStorage.getItem('soul-sound')||'{}');for(const k of['fx','amb','mus'])if(typeof q[k]==='number'&&q[k]>=0&&q[k]<=1)S.set[k]=q[k];S.set.mute=q.mute===true}catch{}
const keep=()=>{try{localStorage.setItem('soul-sound',JSON.stringify(S.set))}catch{}};

/* ---- 1 synth ---- */
const blank=t=>new Float32Array(Math.ceil(t*SR));
const env=(t,len,atk,dec)=>(t<atk?t/atk:Math.exp(-(t-atk)/dec))*Math.min(1,(len-t)/.012);
/* a note: slides from f to g */
function tone(b,o){const {at=0,len,f,g=f,a=1,atk=.003,dec=len/3,wave='sin',vib=0,vr=6,rough=0}=o,s=Math.floor(at*SR),n=Math.min(b.length-s,Math.floor(len*SR));let p=Math.random(),r=0;
  for(let i=0;i<n;i++){const t=i/SR,k=i/n;if(rough&&i%90===0)r=(Math.random()*2-1)*rough;p+=f*Math.pow(g/f,k)*(1+vib*Math.sin(TAU*vr*t)+r)/SR;const q=p-Math.floor(p),v=wave==='sin'?Math.sin(TAU*q):wave==='tri'?1-4*Math.abs(q-.5):wave==='saw'?2*q-1:q<.5?1:-1;b[s+i]+=v*a*env(t,len,atk,dec)}return b}
/* filtered noise: the filter slides from f to g */
function hiss(b,o){const {at=0,len,f,g=f,q=1,a=1,atk=.002,dec=len/3,kind='bp',flut=0,fr=20}=o,s=Math.floor(at*SR),n=Math.min(b.length-s,Math.floor(len*SR)),d=1/Math.max(.5,q);let lo=0,bp=0,F=0;
  for(let i=0;i<n;i++){if(i%16===0)F=2*Math.sin(Math.PI*Math.min(10000,f*Math.pow(g/f,i/n))/(SR*2));const x=Math.random()*2-1;let hi=0;for(let j=0;j<2;j++){lo+=F*bp;hi=x-lo-d*bp;bp+=F*hi}const t=i/SR;
    b[s+i]+=(kind==='bp'?bp:kind==='lp'?lo:hi)*a*env(t,len,atk,dec)*(flut?1-flut*(.5+.5*Math.sin(TAU*fr*t)):1)}return b}
/* many small bits: gravel, rubble, glass, leaves */
function bits(b,n,o){const {from=0,to,f=[800,3000],len=[.01,.03],q=3,a=1,ring=0}=o;for(let i=0;i<n;i++){const at=rr(from,to),l=rr(...len),F=rr(...f),v=a*rr(.3,1)*(1-.6*(at-from)/(to-from+.001));if(ring)tone(b,{at,len:l,f:F,a:v,dec:l/3});else hiss(b,{at,len:l,f:F,q,a:v*1.6,dec:l/3})}return b}
/* a mouth: a buzz through three resonances that glide between two vowels */
const VOW={a:[730,1090,2440],e:[530,1840,2480],i:[300,2200,2900],o:[500,900,2400],u:[320,870,2240]};
function mouth(b,o){const {at=0,len,f,g=f,v='a',w=v,k=1,a=1,air=.06,rough=0,atk=.02,buzz=0,vib=.012,flat=0}=o,A=VOW[v],B=VOW[w],s=Math.floor(at*SR),n=Math.min(b.length-s,Math.floor(len*SR)),lo=[0,0,0],bp=[0,0,0],F=[0,0,0],G=[1,.62,.3];let p=0,r=0;
  for(let i=0;i<n;i++){const u=i/n,t=i/SR;if(i%32===0){for(let j=0;j<3;j++)F[j]=2*Math.sin(Math.PI*Math.min(9000,(A[j]+(B[j]-A[j])*u)*k)/(SR*2));if(rough)r=(Math.random()*2-1)*rough}
    p+=f*Math.pow(g/f,u)*(1+vib*Math.sin(TAU*5.5*t)+r)/SR;const q=p%1;let x=flat?(q<.5?.7:-.7):(q<.6?Math.sin(Math.PI*q/.6):0)*2-.75;x+=(Math.random()*2-1)*air*3;let y=0;for(let j=0;j<3;j++)for(let m=0;m<2;m++){lo[j]+=F[j]*bp[j];const hi=x-lo[j]-.12*bp[j];bp[j]+=F[j]*hi;if(m)y+=bp[j]*G[j]}
    if(buzz)y*=.6+.4*Math.sin(TAU*buzz*t);b[s+i]+=y*a*Math.min(1,t/atk)*Math.min(1,(len-t)/(len*.35))}return b}
/* a plucked string, tuned to 220 */
function string(b,o){const {f=220,a=1,damp=.995,soft=.5}=o,N=Math.round(SR/f),d=new Float32Array(N);let l=0;for(let i=0;i<N;i++){l+=(Math.random()*2-1-l)*soft;d[i]=l}for(let i=0,j=0;i<b.length;i++){const m=(j+1)%N,y=d[j];b[i]+=y*a*Math.min(1,(b.length-i)/2000);d[j]=(d[j]+d[m])*.5*damp;j=m}return b}
/* even loudness: the loudest twentieth of a second of every sound comes out the same */
function even(b){const w=1280;let m=1e-6,pk=1e-6;for(let i=0;i<b.length;i+=w/2){let e=0;for(let j=i;j<i+w&&j<b.length;j++){e+=b[j]*b[j];pk=Math.max(pk,Math.abs(b[j]))}m=Math.max(m,Math.sqrt(e/w))}const k=Math.min(.22/m,1/pk);for(let i=0;i<b.length;i++)b[i]*=k;return b}
/* a loop without a seam: the end melts into the beginning */
function loop(b,t=.6){const n=Math.floor(t*SR),L=b.length-n,o=b.slice(0,L);for(let i=0;i<n;i++){const u=i/n;o[i]=b[i]*Math.sqrt(u)+b[L+i]*Math.sqrt(1-u)}return o}
/* slow wandering 0..1, for gusts and waves */
const drift=(n,sec)=>{const step_=Math.max(1,Math.floor(sec*SR)),v=Array.from({length:Math.ceil(n/step_)+2},()=>Math.random());return i=>{const p=i/step_,k=Math.floor(p),u=p-k,q=u*u*(3-2*u);return v[k]+(v[k+1]-v[k])*q}};
function bed(sec,o){const b=blank(sec);for(const l of[].concat(o)){const t=blank(sec);hiss(t,{len:sec,f:l.f,q:l.q||.7,kind:l.kind||'bp',atk:.001,dec:1e6});const d=l.gust?drift(t.length,l.gust):null,lo=l.lo??.2;for(let i=0;i<b.length;i++)b[i]+=t[i]*(l.a||1)*(d?lo+(1-lo)*Math.pow(d(i),1.6):1)}return b}

/* ---- 2 every sound ---- */
const hitBody=(b,f=110,a=1)=>tone(b,{len:.16,f:f*rr(.9,1.1),g:f*.45,a,dec:.05});
const stepOf=(n,o,low=0)=>{const b=blank(.16);bits(b,n,{to:.07,...o});if(low)tone(b,{len:.07,f:low*rr(.9,1.1),g:low*.6,a:.8,dec:.02});return b};
const metal=(b,F,len,a=1)=>{for(const k of[1,1.47,2.09,2.56,3.39,4.1])tone(b,{len,f:F*k*rr(.99,1.01),a:a/(k*1.2),dec:len/(2+k)});return b};
const call=(len,o)=>mouth(blank(len),{len,...o});
const SOUND={
  /* weapons */
  swish:[3,.32,()=>hiss(blank(.2),{len:.2,f:rr(700,900),g:rr(2200,2800),q:1.6,atk:.07,dec:.05})],
  whoosh:[3,.5,()=>hiss(blank(.36),{len:.36,f:rr(280,360),g:rr(900,1200),q:1.4,atk:.14,dec:.08})],
  punch:[3,.6,()=>hiss(hitBody(blank(.18),130),{len:.06,f:900,q:.8,a:.8,dec:.015})],
  slice:[4,.62,()=>{const b=hitBody(blank(.24),95,.6);hiss(b,{len:.05,f:3800,g:2000,q:1.2,dec:.014});hiss(b,{at:.02,len:.18,f:rr(700,900),g:320,q:2.2,a:1.1,dec:.045,flut:.6,fr:38});return b}],
  thump:[3,.75,()=>{const b=hitBody(blank(.26),78,1.3);bits(b,5,{to:.05,f:[500,1500],a:.7});return b}],
  stab:[3,.5,()=>{const b=hitBody(blank(.15),140,.6);return hiss(b,{len:.1,f:1700,g:500,q:1.8,dec:.025})}],
  clang:[3,.42,()=>hiss(metal(blank(.5),rr(620,800),.5),{len:.03,f:4000,q:.8,a:.8,dec:.008})],
  tink:[3,.3,()=>hiss(metal(blank(.22),rr(1500,1900),.22,.7),{len:.03,f:3000,a:.8,dec:.008})],
  bones:[3,.5,()=>{const b=blank(.24);for(let i=0;i<6;i++)tone(b,{at:i*rr(.01,.035),len:.05,f:rr(500,1500),a:rr(.4,1),dec:.01,wave:'tri'});return b}],
  squelch:[3,.55,()=>{const b=blank(.28);tone(b,{len:.2,f:240,g:80,a:.9,dec:.06});return hiss(b,{len:.24,f:420,g:900,q:4,a:1,dec:.07,flut:.8,fr:26})}],
  rockhit:[3,.6,()=>bits(hitBody(blank(.24),120,.8),9,{to:.08,f:[700,2400],q:4})],
  gush:[3,.8,()=>{const b=hitBody(blank(.6),85,.8);bits(b,4,{to:.04,f:[1200,2600],a:1.1});return hiss(b,{at:.03,len:.5,f:900,g:350,q:1.8,a:.9,dec:.13,flut:.7,fr:22})}],
  bow:[3,.42,()=>{const b=string(blank(.28),{f:rr(150,175),damp:.97,a:.9});return hiss(b,{at:.01,len:.14,f:2400,g:1100,q:1.2,a:.5,dec:.04})}],
  thunk:[3,.4,()=>{const b=hitBody(blank(.18),190,.9);tone(b,{len:.14,f:460,a:.4,dec:.03,vib:.05,vr:40});return hiss(b,{len:.02,f:2600,dec:.005})}],
  shot:[3,1.15,()=>{const b=hitBody(blank(.6),120,1.3);hiss(b,{len:.12,f:3500,g:900,kind:'lp',q:.7,a:2.4,atk:.0006,dec:.022});return hiss(b,{at:.02,len:.55,f:900,g:220,kind:'lp',q:.7,a:.7,dec:.13})}],
  blunder:[2,1.25,()=>{const b=hitBody(blank(.8),85,1.7);hiss(b,{len:.2,f:2600,g:500,kind:'lp',q:.7,a:2.5,atk:.0006,dec:.04});return hiss(b,{at:.03,len:.7,f:600,g:140,kind:'lp',q:.7,a:.9,dec:.18})}],
  empty:[1,.3,()=>bits(blank(.08),3,{to:.05,f:[1800,3200],q:5})],
  /* spells and blasts */
  fireball:[3,.6,()=>hiss(blank(.6),{len:.6,f:300,g:1100,q:.8,atk:.05,dec:.16,flut:.4,fr:24})],
  firehit:[3,.8,()=>{const b=tone(blank(.7),{len:.35,f:130,g:42,a:1.1,dec:.1});hiss(b,{len:.65,f:1500,g:260,kind:'lp',q:.7,a:1.3,dec:.15});return bits(b,14,{from:.08,to:.6,f:[1500,4500],a:.5})}],
  frost:[3,.42,()=>{const b=hiss(blank(.5),{len:.5,f:3500,g:6000,q:2.5,atk:.06,dec:.12,a:.6});return bits(b,9,{to:.4,f:[2200,5200],len:[.05,.14],ring:1,a:.4})}],
  frosthit:[3,.6,()=>{const b=hiss(blank(.55),{len:.16,f:5200,g:2500,q:.9,a:.9,dec:.04});return bits(b,20,{to:.35,f:[1900,6000],len:[.05,.16],ring:1,a:.5})}],
  force:[3,.75,()=>{const b=tone(blank(.6),{len:.4,f:210,g:48,a:1.3,dec:.1});return hiss(b,{len:.5,f:500,g:1700,q:.7,a:1,atk:.02,dec:.11})}],
  dark:[3,.6,()=>{const b=blank(1);[0,3,6].forEach(s=>tone(b,{len:.9,f:98*2**(s/12),g:82*2**(s/12),a:.6,atk:.08,dec:.25,vib:.02,vr:5}));return hiss(b,{len:.8,f:900,g:260,q:2,a:.6,atk:.1,dec:.2,flut:.6,fr:9})}],
  whisper:[4,.5,()=>{const b=blank(1.7);for(let i=0;i<7;i++)hiss(b,{at:i*.2+rr(0,.08),len:.2,f:rr(1800,3600),g:rr(1500,4200),q:3,a:rr(.4,.9),atk:.05,dec:.07});return b}],
  zap:[2,1.2,()=>{const b=hiss(blank(1.8),{len:.25,f:6000,g:1500,q:.6,a:2,atk:.0006,dec:.05,flut:.8,fr:70});return hiss(b,{at:.04,len:1.7,f:420,g:80,kind:'lp',q:.7,a:2.2,dec:.42,flut:.5,fr:7})}],
  heal:[2,.36,()=>{const b=blank(1.1);[0,4,7,12,16].forEach((s,i)=>tone(b,{at:i*.07,len:.8,f:523*2**(s/12),a:.5,atk:.01,dec:.2}));return b}],
  soul:[1,.5,()=>{const b=blank(1.7);[0,7,12,15].forEach((s,i)=>tone(b,{at:i*.05,len:1.5,f:196*2**(s/12),g:220*2**(s/12),a:.5,atk:.4,dec:.35,vib:.006}));return hiss(b,{len:1.4,f:500,g:3000,q:3,a:.25,atk:.6,dec:.2})}],
  ward:[1,.45,()=>metal(blank(.9),880,.9)],
  boom:[3,1.25,()=>{const b=tone(blank(1.1),{len:.6,f:95,g:30,a:2,dec:.16});hiss(b,{len:.3,f:2200,g:400,kind:'lp',q:.7,a:2,atk:.001,dec:.06});hiss(b,{at:.03,len:1,f:500,g:90,kind:'lp',q:.7,a:1.6,dec:.25});return bits(b,12,{from:.15,to:.9,f:[300,1600],a:.5})}],
  thunder:[3,1.1,()=>{const b=hiss(blank(4.6),{len:4.4,f:260,g:60,kind:'lp',q:.7,a:2.4,atk:.25,dec:1.5,flut:.75,fr:5});return hiss(b,{at:.3,len:3.6,f:110,g:40,kind:'lp',q:.8,a:3,atk:.3,dec:1.4,flut:.6,fr:3})}],
  spark:[3,.55,()=>{const b=blank(.35);for(let i=0;i<9;i++)hiss(b,{at:i*.028+rr(0,.01),len:.02,f:rr(2600,6400),q:2,a:rr(.4,1),dec:.006});return tone(b,{len:.2,f:120,g:90,a:.4,dec:.05,wave:'saw'})}],
  motor:[3,.35,()=>{const b=blank(.8);for(let i=0;i<11;i++)tone(b,{at:i*.07,len:.06,f:rr(58,64),g:44,a:.8,dec:.022});return hiss(b,{len:.78,f:300,g:260,kind:'lp',q:.7,a:.25,atk:.05,dec:.5})}],
  switch:[2,.4,()=>bits(blank(.08),3,{to:.03,f:[1800,3600],q:4})],
  creak:[3,.7,()=>{const b=blank(1.3);for(let i=0;i<26;i++)hiss(b,{at:1.2*(1-Math.pow(1-i/26,.6)),len:.03,f:rr(320,700),g:rr(260,520),q:9,a:rr(.4,1),dec:.012});tone(b,{len:1.1,f:120,g:85,a:.25,atk:.3,dec:.4,vib:.08,vr:11});return b}],
  treefall:[2,1.3,()=>{const b=hitBody(blank(1.6),62,1.9);hiss(b,{len:.5,f:900,g:180,kind:'lp',q:.7,a:2,atk:.001,dec:.12});hiss(b,{at:.05,len:1.4,f:3200,g:1500,q:.7,a:.7,atk:.03,dec:.35,flut:.8,fr:30});return bits(b,16,{from:.01,to:.5,f:[500,2200],a:.8})}],
  thunderclap:[2,1.6,()=>{const b=hiss(blank(4),{len:.35,f:5200,g:900,q:.5,a:2.6,atk:.0008,dec:.07,flut:.8,fr:50});hiss(b,{at:.03,len:1,f:900,g:120,kind:'lp',q:.7,a:3,atk:.002,dec:.3,flut:.5,fr:14});return hiss(b,{at:.15,len:3.7,f:300,g:50,kind:'lp',q:.7,a:2.6,atk:.05,dec:1.2,flut:.7,fr:6})}],
  bigboom:[2,1.6,()=>{const b=tone(blank(2.6),{len:1.4,f:70,g:22,a:2.6,dec:.42});hiss(b,{len:.6,f:1800,g:200,kind:'lp',q:.7,a:2.4,atk:.002,dec:.14});hiss(b,{at:.05,len:2.5,f:300,g:50,kind:'lp',q:.7,a:2.8,dec:.65,flut:.3,fr:9});return bits(b,30,{from:.3,to:2.3,f:[200,1500],a:.45})}],
  fuse:[2,.22,()=>hiss(blank(.32),{len:.32,f:4200,q:1.4,atk:.02,dec:.4,flut:.7,fr:47})],
  /* feet, one kind for each floor */
  s_grass:[4,.13,()=>stepOf(10,{f:[1300,3600],q:1.5,len:[.015,.035]},80)],
  s_dirt:[4,.15,()=>stepOf(7,{f:[350,1300],q:1.6},85)],
  s_sand:[4,.13,()=>hiss(blank(.16),{len:.15,f:1900,g:1100,q:.8,atk:.03,dec:.035})],
  s_snow:[4,.17,()=>stepOf(20,{f:[900,2300],q:5,len:[.006,.016]},70)],
  s_stone:[4,.16,()=>stepOf(3,{f:[1300,2700],q:3,to:.03,len:[.008,.02]},150)],
  s_wood:[4,.2,()=>{const b=stepOf(2,{f:[700,1500],to:.02},190);return tone(b,{len:.1,f:rr(280,330),a:.5,dec:.018,wave:'tri'})}],
  s_metal:[4,.16,()=>metal(stepOf(2,{f:[1500,3000]},140),rr(420,520),.15,.4)],
  s_glass:[4,.16,()=>stepOf(12,{f:[2600,6500],ring:1,len:[.01,.04]})],
  s_water:[4,.24,()=>{const b=hiss(blank(.3),{len:.28,f:700,g:1700,q:1.1,atk:.04,dec:.06});return bits(b,6,{from:.06,to:.26,f:[500,1500],ring:1,len:[.015,.04],a:.4})}],
  land:[2,.5,()=>hiss(hitBody(blank(.24),75,1.3),{len:.12,f:700,g:300,q:.7,a:.7,dec:.03})],
  /* digging, building, things */
  d_soil:[4,.4,()=>bits(hitBody(blank(.24),95,.7),16,{to:.17,f:[300,1500],q:1.5})],
  d_sand:[4,.33,()=>hiss(blank(.26),{len:.25,f:2100,g:1000,q:.8,atk:.03,dec:.06})],
  d_snow:[3,.33,()=>bits(blank(.24),26,{to:.17,f:[900,2300],q:4,len:[.006,.018]})],
  d_stone:[4,.45,()=>{const b=bits(blank(.32),12,{from:.02,to:.26,f:[600,2600],q:4,a:.6});tone(b,{len:.14,f:rr(1900,2300),a:.5,dec:.025});return hitBody(b,170,.7)}],
  d_wood:[4,.45,()=>{const b=hitBody(blank(.24),210,1);tone(b,{len:.12,f:rr(480,580),a:.6,dec:.02,wave:'tri'});return bits(b,7,{from:.02,to:.16,f:[1200,3200],a:.5})}],
  d_metal:[3,.4,()=>metal(hitBody(blank(.5),170,.5),rr(900,1100),.5,.9)],
  d_glass:[3,.5,()=>bits(hiss(blank(.55),{len:.05,f:5000,dec:.012}),26,{to:.42,f:[2200,7000],ring:1,len:[.03,.1],a:.6})],
  place:[3,.3,()=>{const b=hitBody(blank(.12),180,1);return hiss(b,{len:.03,f:1300,a:.8,dec:.008})}],
  splash:[3,.5,()=>{const b=hiss(blank(.7),{len:.6,f:600,g:2200,q:.7,atk:.03,dec:.14});return bits(b,16,{from:.1,to:.65,f:[400,1700],ring:1,len:[.015,.05],a:.35})}],
  pour:[2,.28,()=>bits(hiss(blank(.4),{len:.38,f:1300,q:.8,atk:.05,dec:.2,a:.5}),14,{to:.36,f:[350,1300],ring:1,len:[.02,.05],a:.5})],
  dooropen:[2,.24,()=>{const b=blank(.42);tone(b,{len:.05,f:700,a:.5,dec:.01});return tone(b,{at:.05,len:.34,f:rr(210,260),g:rr(330,400),a:.35,atk:.06,dec:.2,wave:'saw',vib:.1,vr:23,rough:.1})}],
  doorshut:[2,.42,()=>{const b=hitBody(blank(.24),120,1.2);bits(b,4,{to:.06,f:[700,1700],a:.7});return tone(b,{at:.03,len:.05,f:1500,a:.3,dec:.01})}],
  pound:[3,.75,()=>{const b=hitBody(blank(.3),90,1.6);tone(b,{len:.14,f:260,a:.6,dec:.03,wave:'tri'});return bits(b,5,{to:.12,f:[600,1800],a:.5})}],
  crack:[2,.8,()=>{const b=hitBody(blank(.6),130,1.2);return bits(b,30,{to:.45,f:[500,3400],q:3,len:[.008,.03],a:1.1})}],
  eat:[2,.34,()=>{const b=blank(.62);for(const at of[0,.2,.4])bits(b,10,{from:at,to:at+.09,f:[700,3000],q:2,a:.9});return b}],
  drink:[2,.34,()=>{const b=blank(.65);for(const at of[0,.2,.4])tone(b,{at,len:.13,f:260,g:560,a:.8,atk:.03,dec:.04});return b}],
  pick:[2,.2,()=>tone(tone(blank(.14),{len:.07,f:560,a:.7,dec:.02}),{at:.045,len:.09,f:840,a:.7,dec:.025})],
  tick:[1,.12,()=>tone(blank(.05),{len:.045,f:950,g:620,a:1,dec:.009})],
  craft:[2,.42,()=>{const b=blank(.75);for(const at of[0,.17,.34]){tone(b,{at,len:.08,f:330,g:200,a:.9,dec:.018,wave:'tri'});hiss(b,{at,len:.03,f:2300,a:.8,dec:.007})}return tone(b,{at:.48,len:.26,f:1046,a:.3,dec:.07})}],
  horn:[1,.7,()=>{const b=blank(1.9);for(const [k,a] of[[1,.6],[1.005,.6],[1.5,.25]])tone(b,{len:.7,f:146*k,a,atk:.06,dec:.5,wave:'saw'}),tone(b,{at:.72,len:1.1,f:196*k,a,atk:.06,dec:.6,wave:'saw'});return b}],
  /* animals */
  bark:[3,.42,()=>{const b=blank(.42);for(const at of Math.random()<.5?[0]:[0,.21])mouth(b,{at,len:.14,f:rr(330,390),g:210,v:'a',w:'o',k:1.05,air:.25,rough:.12,atk:.008});return b}],
  whine:[2,.34,()=>call(.34,{f:760,g:520,v:'i',w:'e',k:1.2,air:.05})],
  whistle:[1,.4,()=>{const b=blank(.75);tone(b,{len:.24,f:1500,g:2350,a:.8,atk:.03,dec:.2,vib:.01,vr:9});return tone(b,{at:.3,len:.36,f:2350,g:1650,a:.8,atk:.03,dec:.25,vib:.015,vr:9})}],
  meow:[3,.3,()=>call(rr(.4,.6),{f:rr(520,600),g:rr(400,470),v:'i',w:'a',k:1.4,air:.06,vib:.03})],
  yowl:[2,.45,()=>call(.55,{f:640,g:900,v:'a',w:'i',k:1.35,rough:.14,air:.2})],
  bleat:[3,.4,()=>call(rr(.5,.75),{f:rr(270,330),g:250,v:'e',w:'a',k:1.05,buzz:rr(14,18),air:.1})],
  moo:[3,.42,()=>call(rr(.9,1.3),{f:rr(125,150),g:rr(95,115),v:'u',w:'o',k:.72,air:.08,buzz:rr(8,11)})],
  neigh:[3,.4,()=>call(rr(.8,1.1),{f:rr(700,820),g:rr(330,400),v:'i',w:'a',k:.95,air:.22,rough:.16,vib:.09,vr:13})],
  deer:[2,.36,()=>call(.42,{f:190,g:130,v:'o',w:'a',k:.9,air:.35,rough:.12})],
  yap:[3,.36,()=>{const b=blank(.55);for(const at of[0,.18,.35])mouth(b,{at,len:.11,f:rr(560,640),g:430,v:'a',w:'e',k:1.35,air:.2,rough:.08,atk:.008});return b}],
  squeak:[2,.26,()=>tone(blank(.18),{len:.16,f:1900,g:2500,a:.8,atk:.02,dec:.06,vib:.06,vr:32})],
  chirp:[5,.2,()=>{const b=blank(.75),n=Math.floor(rr(2,6)),f=rr(2300,3600);let at=0;for(let i=0;i<n;i++){const u=rr(.8,1.25);tone(b,{at,len:.075,f:f*u,g:f*u*rr(.8,1.3),a:rr(.6,1),atk:.012,dec:.03});at+=rr(.08,.14)}return b}],
  song:[4,.18,()=>{const b=blank(1.3),f=rr(1900,2700);[0,4,2,7,5].slice(0,Math.floor(rr(3,6))).forEach((s,i)=>tone(b,{at:i*.2,len:.17,f:f*2**(s/12),g:f*2**((s+rr(-2,2))/12),a:.8,atk:.03,dec:.07,vib:.02,vr:24}));return b}],
  flap:[2,.24,()=>{const b=blank(.42);for(let i=0;i<5;i++)hiss(b,{at:i*.075,len:.06,f:700,g:1200,q:.9,atk:.02,dec:.015,a:1-i*.14});return b}],
  /* monsters and the dead */
  blob:[3,.36,()=>{const b=tone(blank(.32),{len:.26,f:130,g:330,a:.9,atk:.03,dec:.08});return hiss(b,{len:.28,f:500,g:300,q:4,a:.5,dec:.08,flut:.7,fr:19})}],
  bat:[3,.24,()=>{const b=blank(.32);for(let i=0;i<4;i++)tone(b,{at:i*.065,len:.045,f:rr(4200,5600),g:rr(3300,4400),a:.7,atk:.006,dec:.015});return b}],
  chitter:[3,.32,()=>{const b=blank(.5);for(let i=0;i<13;i++)hiss(b,{at:i*.034,len:.02,f:rr(2000,3400),q:4,a:rr(.4,1),dec:.005});return b}],
  rattle:[3,.36,()=>{const b=blank(.55);for(let i=0;i<9;i++)tone(b,{at:rr(0,.42),len:.05,f:rr(420,1100),a:rr(.3,.9),dec:.011,wave:'tri'});return b}],
  ghoul:[3,.5,()=>call(rr(.6,.9),{f:rr(190,240),g:120,v:'a',w:'e',k:1.08,rough:.3,air:.5})],
  moan:[3,.42,()=>call(rr(1.3,1.8),{f:rr(230,300),g:rr(170,210),v:'u',w:'o',k:1.1,air:.5,vib:.05,atk:.4})],
  king:[2,.6,()=>call(1.2,{f:82,g:58,v:'o',w:'u',k:.75,rough:.12,air:.3,atk:.1})],
  growl:[3,.65,()=>call(rr(.8,1.1),{f:rr(64,78),g:46,v:'a',w:'o',k:.72,rough:.35,air:.3,buzz:27,atk:.07})],
  scrape:[3,.36,()=>bits(hiss(blank(.55),{len:.5,f:700,g:1100,q:2.4,a:.7,atk:.12,dec:.15,flut:.8,fr:17}),12,{to:.5,f:[500,2100],a:.5})],
  rumble:[2,.8,()=>hiss(blank(1.5),{len:1.5,f:130,g:80,kind:'lp',q:1.2,a:2,atk:.4,dec:.4,flut:.5,fr:13})],
  roar:[2,1,()=>{const b=call(1.9,{f:74,g:42,v:'a',w:'o',k:.6,rough:.4,air:.6,atk:.18});return hiss(b,{len:1.8,f:600,g:200,q:.8,a:.5,atk:.2,dec:.5})}],
  clicks:[3,.36,()=>{const b=blank(.7);let at=0;for(let i=0;i<9;i++){hiss(b,{at,len:.014,f:rr(1300,1700),q:6,a:1.2,dec:.004});at+=.11-i*.009}return b}],
  grind:[2,.7,()=>bits(hiss(blank(.9),{len:.85,f:210,g:150,q:1.6,a:1.6,atk:.12,dec:.3,flut:.7,fr:15}),22,{to:.8,f:[250,1300],q:3,a:.7})],
  cackle:[3,.38,()=>{const b=blank(.72);for(let i=0;i<5;i++)mouth(b,{at:i*.12,len:.09,f:520-i*34,g:430-i*34,v:'e',w:'a',k:1.4,rough:.09,air:.14,atk:.008});return b}],
  hum:[2,.36,()=>{const b=tone(blank(1.4),{len:1.35,f:320,g:350,a:.6,atk:.3,dec:.5,vib:.12,vr:9});return tone(b,{len:1.35,f:480,g:520,a:.35,atk:.3,dec:.5,vib:.12,vr:9.4})}],
  zombie:[5,.46,()=>call(rr(.7,1.3),{f:rr(78,115),g:rr(62,90),v:one(['o','u','a']),w:one(['a','o','e']),k:rr(.86,.98),rough:.17,air:.45,atk:.16})],
  spit:[2,.36,()=>hiss(blank(.22),{len:.2,f:900,g:2100,q:2.4,atk:.02,dec:.04})],
  /* places */
  owl:[2,.3,()=>{const b=blank(1.4);tone(b,{len:.26,f:390,g:370,a:.7,atk:.06,dec:.12});tone(b,{at:.5,len:.17,f:395,g:380,a:.6,atk:.04,dec:.08});return tone(b,{at:.72,len:.6,f:400,g:345,a:.8,atk:.08,dec:.24})}],
  frog:[4,.24,()=>{const b=blank(.5),f=rr(210,330);for(const at of[0,.22])mouth(b,{at,len:.17,f,g:f*1.15,v:'o',w:'a',k:1.05,buzz:36,air:.05});return b}],
  gull:[3,.24,()=>{const b=blank(1.2);let at=0;for(let i=0;i<3;i++){mouth(b,{at,len:.27,f:rr(900,1000),g:rr(640,720),v:'i',w:'a',k:1.45,air:.1,rough:.05});at+=rr(.31,.38)}return b}],
  cicada:[2,.12,()=>hiss(blank(2.6),{len:2.5,f:4800,q:7,atk:.8,dec:.7,flut:.8,fr:31})],
  parrot:[3,.24,()=>{const b=blank(.75);for(const at of[0,.3])mouth(b,{at,len:.22,f:rr(700,860),g:rr(560,980),v:'a',w:'i',k:1.35,rough:.22,air:.25});return b}],
  drip:[5,.24,()=>{const f=rr(900,1900);return tone(blank(.3),{len:.16,f,g:f*1.7,a:.9,atk:.004,dec:.035})}],
  pebbles:[3,.26,()=>bits(blank(1),11,{to:.9,f:[500,2100],q:4,len:[.01,.03]})],
  howl:[2,.26,()=>call(2.3,{f:300,g:390,v:'u',w:'o',k:1.05,air:.12,atk:.5,vib:.02})],
  groan:[3,.42,()=>hiss(tone(blank(2.6),{len:2.5,f:rr(48,66),g:36,a:.8,atk:.8,dec:.8,wave:'saw',vib:.05,vr:3}),{len:2.5,f:240,g:130,q:1.6,a:.7,atk:.7,dec:.7})],
  chime:[4,.17,()=>metal(blank(2),one([523,587,659,784,880])*rr(.995,1.005),1.9,.8)],
  icecrack:[2,.3,()=>{const b=tone(blank(.8),{len:.5,f:1700,g:260,a:.6,dec:.08});return bits(b,6,{to:.25,f:[1500,4200],a:.7})}],
  /* long beds, made to loop */
  b_wind:[1,.26,()=>loop(bed(8,[{f:330,q:.8,gust:1.7,lo:.25},{f:900,q:1.6,a:.35,gust:1.1,lo:0}]))],
  b_leaves:[1,.17,()=>loop(bed(8,[{f:2600,q:.6,gust:1.3,lo:.12},{f:1200,q:.7,a:.5,gust:1.8,lo:.1}]))],
  b_snow:[1,.24,()=>loop(bed(8,[{f:480,q:3.2,gust:1.6,lo:.1},{f:1150,q:7,a:.7,gust:1.1,lo:0}]))],
  b_surf:[1,.34,()=>loop(bed(9,[{f:480,q:.5,gust:1.9,lo:.12},{f:2100,q:.5,a:.4,gust:1.9,lo:0}]))],
  b_rain:[1,.3,()=>{const b=bed(7,[{f:3200,q:.4,gust:.5,lo:.55},{f:1100,q:.5,a:.5,gust:.8,lo:.4}]);return loop(bits(b,260,{to:6.6,f:[1400,5200],q:3,len:[.004,.014]}))}],
  b_night:[1,.1,()=>{const b=blank(7);for(const [f,r,p] of[[4300,2.6,0],[4650,2.1,.2],[3900,3.2,.4]])for(let t=p;t<6.8;t+=1/r)for(let i=0;i<3;i++)tone(b,{at:t+i*.028,len:.022,f:f*rr(.995,1.005),a:rr(.5,.8),atk:.006,dec:.01});return loop(b,.4)}],
  b_jungle:[1,.14,()=>{const b=bed(7,[{f:3600,q:3,gust:.35,lo:.3},{f:5200,q:6,a:.8,gust:.2,lo:.1}]);for(let i=0;i<22;i++){const f=rr(1200,2600);tone(b,{at:rr(0,6.6),len:.09,f,g:f*1.25,a:rr(.05,.16),atk:.02,dec:.03})}return loop(b)}],
  b_cave:[1,.3,()=>loop(bed(8,[{f:95,q:2.5,gust:2.2,lo:.4},{f:210,q:5,a:.5,gust:1.7,lo:.1}]))],
  b_hell:[1,.42,()=>loop(bed(8,[{f:60,q:1.6,a:1.6,gust:1.4,lo:.45},{f:170,q:3,a:.8,gust:.6,lo:.1},{f:900,q:1,a:.12,gust:.25,lo:0}]))],
  b_odd:[1,.17,()=>{const b=blank(9);for(const f of[220,277.2,329.6,415.3]){const t=blank(9);tone(t,{len:9,f,a:.5,atk:.01,dec:1e6,vib:.004,vr:rr(.2,.5)});const d=drift(t.length,2.1);for(let i=0;i<b.length;i++)b[i]+=t[i]*d(i)}return loop(b,1.2)}],
  b_deepwater:[1,.4,()=>{const b=bed(7,[{f:150,q:.9,gust:1.3,lo:.4}]);for(let i=0;i<20;i++){const f=rr(240,600);tone(b,{at:rr(0,6.6),len:.08,f,g:f*1.6,a:.2,atk:.02,dec:.025})}return loop(b)}],
  b_fire:[1,.34,()=>{const b=bed(5,[{f:260,q:.6,kind:'lp',gust:.16,lo:.4},{f:1100,q:.6,a:.25,gust:.1,lo:.1}]);return loop(bits(b,120,{to:4.8,f:[900,4600],q:2,len:[.003,.014],a:1.2}))}],
  b_lava:[1,.4,()=>{const b=bed(6,[{f:110,q:1.3,gust:.7,lo:.4}]);for(let i=0;i<26;i++){const f=rr(70,170);tone(b,{at:rr(0,5.7),len:.16,f,g:f*1.9,a:rr(.2,.5),atk:.05,dec:.04})}return loop(b)}],
  b_stream:[1,.26,()=>{const b=bed(6,[{f:900,q:.6,gust:.3,lo:.5},{f:2400,q:.8,a:.4,gust:.2,lo:.3}]);return loop(bits(b,150,{to:5.8,f:[380,1500],ring:1,len:[.012,.04],a:.22}))}],
  /* instruments, all tuned to the A below middle C (220) */
  i_pluck:[2,.5,()=>string(blank(2.2),{damp:.997,soft:.35})],
  i_harp:[2,.5,()=>string(blank(2.6),{damp:.9985,soft:.75})],
  i_mallet:[1,.5,()=>{const b=tone(blank(1),{len:1,f:220,a:1,dec:.16});tone(b,{len:.4,f:876,a:.35,dec:.05});return hiss(b,{len:.015,f:1500,a:.4,dec:.004})}],
  i_bell:[1,.4,()=>{const b=blank(3);for(const [k,a,d] of[[1,1,.8],[2,.6,.6],[2.76,.35,.35],[5.4,.15,.15]])tone(b,{len:3,f:220*k,a,dec:d});return b}],
  i_flute:[1,.4,()=>{const b=tone(blank(2),{len:2,f:220,a:1,atk:.09,dec:1.1,vib:.006,vr:5});tone(b,{len:2,f:440,a:.22,atk:.1,dec:.8,vib:.006,vr:5});return hiss(b,{len:2,f:900,q:2,a:.06,atk:.09,dec:.7})}],
  i_pad:[1,.4,()=>{const b=blank(6);for(const [k,a] of[[1,.6],[1.004,.6],[.997,.5],[2.002,.18],[.5,.4]])tone(b,{len:6,f:220*k,a,atk:1.3,dec:2,wave:'tri'});return b}],
  i_low:[1,.55,()=>{const b=blank(1.5);tone(b,{len:1.4,f:220,a:1,atk:.01,dec:.3,wave:'tri'});return tone(b,{len:1.4,f:440,a:.3,atk:.01,dec:.12,wave:'saw'})}],
  i_drone:[1,.45,()=>{const b=blank(8);for(const [k,a] of[[1,.5],[1.007,.5],[1.498,.25]])tone(b,{len:8,f:220*k,a,atk:2.4,dec:3,wave:'saw'});let l=0;for(let i=0;i<b.length;i++){l+=(b[i]-l)*.07;b[i]=l}return b}],
  i_drum:[2,.9,()=>hiss(tone(blank(.6),{len:.55,f:105,g:52,a:1.4,dec:.13}),{len:.04,f:1000,a:.6,dec:.01})],
  i_tom:[2,.6,()=>tone(blank(.4),{len:.36,f:190,g:115,a:1,dec:.08})],
  i_shake:[2,.2,()=>hiss(blank(.1),{len:.09,f:5200,q:.9,atk:.012,dec:.02})]
};
/* a voice for each people: pitch, size of the throat, and its flaws */
const SPEAK={human:{f:135,k:1,air:.08,rough:.02},elf:{f:190,k:1.1,air:.2,rough:0},dwarf:{f:98,k:.9,air:.08,rough:.09},orc:{f:74,k:.8,air:.16,rough:.22},alien:{f:250,k:1.35,air:.05,rough:0,buzz:43,vib:.07},android:{f:128,k:1.05,air:0,rough:0,flat:1,vib:0,buzz:64}};
for(const k in SPEAK)SOUND['v_'+k]=[8,.34,n=>{const k=n.slice(2),V=SPEAK[k],len=rr(.1,.2),b=blank(len+.03);if(Math.random()<.6)hiss(b,{len:.025,f:one([1400,2600,4500])*V.k,q:1.2,a:k==='android'?.2:.5,dec:.008});return mouth(b,{at:.012,len,f:V.f,g:V.f*rr(.9,1.1),v:one([...'aeiou']),w:one([...'aeiou']),...V,atk:.014})}];

/* a helper beside the game draws the sounds, so nothing stutters. Without one they are drawn a few at a time */
const bufs=new Map(),queue=[],slow=n=>n[1]==='_'&&(n[0]==='b'||n[0]==='i');let helper=null;
function keepBuf(n,d){const b=S.ac.createBuffer(1,d.length,SR);b.copyToChannel(d,0);let a=bufs.get(n);if(!a)bufs.set(n,a=[]);if(a.length<SOUND[n][0])a.push(b);return b}
const drawSound=n=>keepBuf(n,even(SOUND[n][2](n)));
function buffer(n){const a=bufs.get(n);if(a&&a.length)return a[Math.floor(Math.random()*a.length)];return helper&&slow(n)?null:drawSound(n)}
function hire(){try{const parts={rr,one,blank,env,drift,loop,bed,call,metal,hitBody,stepOf};let q=`const SR=${SR},TAU=Math.PI*2,VOW=${JSON.stringify(VOW)},SPEAK=${JSON.stringify(SPEAK)};${[tone,hiss,bits,mouth,string,even].join(';')};`;for(const k in parts)q+=`const ${k}=${parts[k]};`;
  q+=`const MAKE={${Object.keys(SOUND).map(k=>k+':'+SOUND[k][2]).join(',')}};onmessage=e=>{for(const n of e.data){const d=even(MAKE[n](n));postMessage([n,d],[d.buffer])}}`;const u=URL.createObjectURL(new Blob([q],{type:'text/javascript'})),w=new Worker(u);
  w.onmessage=e=>{keepBuf(e.data[0],e.data[1]);const i=queue.indexOf(e.data[0]);if(i>=0)queue.splice(i,1);if(!queue.length){w.terminate();URL.revokeObjectURL(u)}};w.onerror=e=>{helper=null;S.helperErr=e.message||'refused'};w.postMessage(queue.slice());helper=w}catch(e){helper=null;S.helperErr=String(e)}}

/* ---- 3 the player ---- */
let N=null;/* the fixed parts of the mixer */
function start_(){if(S.ac||S.off)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{S.ac=new C({latencyHint:'interactive'})}catch{S.off=true;return}
  const A=S.ac,G=v=>{const g=A.createGain();g.gain.value=v;return g},F=f=>{const q=A.createBiquadFilter();q.type='lowpass';q.frequency.value=f;q.Q.value=.4;return q};
  N={out:G(0),press:A.createDynamicsCompressor(),fx:G(0),ui:G(0),amb:G(0),mus:G(0),calm:G(1),fight:G(0),fxIn:F(18000),ambIn:F(18000),musIn:F(18000),hall:A.createConvolver(),hallG:G(0),beds:{}};
  N.press.threshold.value=-14;N.press.ratio.value=5;N.press.attack.value=.004;N.press.release.value=.22;N.press.knee.value=10;
  /* the echo of a cave */
  {const n=Math.floor(A.sampleRate*1.5),b=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=((Math.random()*2-1)-l)*.35;d[i]=l*Math.pow(1-i/n,3.2)*(i<A.sampleRate*.018?0:1)}}N.hall.buffer=b}
  N.fxIn.connect(N.fx);N.fxIn.connect(N.hallG);N.hallG.connect(N.hall);N.hall.connect(N.fx);N.ambIn.connect(N.amb);N.calm.connect(N.musIn);N.fight.connect(N.musIn);N.musIn.connect(N.mus);
  for(const k of['fx','ui','amb','mus'])N[k].connect(N.out);N.out.connect(N.press);N.press.connect(A.destination);S.nodes=N;
  for(let i=0;i<8;i++)for(const n in SOUND)if(i<SOUND[n][0])queue.push(n);hire();S.ready=true;levels()}
function wake_(){if(document.hidden)return;start_();if(S.ac&&S.ac.state!=='running')S.ac.resume().catch(()=>{})}
for(const n of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(n,wake_,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!S.ac)return;if(document.hidden)S.ac.suspend().catch(()=>{});else S.ac.resume().catch(()=>{})});
const glide=(p,v,t=.08)=>p.setTargetAtTime(v,S.ac.currentTime,t);
function levels(){if(!N)return;const q=S.set,c=v=>v*v*1.25;glide(N.out.gain,q.mute?0:1.7,.03);glide(N.fx.gain,c(q.fx)*(paused?.25:1));glide(N.ui.gain,c(q.fx));glide(N.amb.gain,c(q.amb)*(paused?.45:1),.2);glide(N.mus.gain,c(q.mus)*.75,.2)}

/* how a sound at x,y reaches the ear: null when too far */
function reach(x,y,range=1){const e=S.ear,r=e.range*range,dx=x-e.x,dy=(y-e.y)*1.15,d=Math.hypot(dx,dy);if(d>r)return null;const near_=e.range*.1,u=Math.max(0,d-near_)/(r-near_);let v=(1-u)**2,cut=18000-15000*u**.7;
  if(e.own&&d>60){let wall=0;for(let i=1;i<=12;i++){const t=at_(e.x+dx*i/13,e.y+(y-e.y)*i/13);if(SOLID(t)&&t!==M.leaves)wall++}if(wall){v*=1-.055*wall;cut=Math.min(cut,Math.max(260,3600-290*wall))}}
  return{v:v*e.loud,pan:cl(dx/(e.range*.62),-.85,.85),cut,d}}
const lastAt=new Map();
/* play a sound by name. o: v loudness, r pitch, gap seconds before the same again, range, wait, ui */
function play(n,x,y,o={}){if(S.tap&&!S.watching&&!o.ui)S.tap(n,x,y,o);return play_(n,x,y,o)}
function play_(n,x,y,o={}){if(!S.ready||S.set.mute||S.set.fx<=0||!SOUND[n]||S.ac.state!=='running')return false;const A=S.ac,t=A.currentTime,gap=o.gap??.045;if(t-(lastAt.get(o.key||n)??-9)<gap)return false;
  let q={v:1,pan:0,cut:18000};if(!o.ui){if(onScreen||!world&&!chars.length)return false;q=reach(x,y,o.range);if(!q)return false}
  const v=SOUND[n][1]*(o.v??1)*q.v;if(v<.004)return false;
  /* a full house: the faintest makes way, or the new one stays out */
  S.live=S.live.filter(l=>l.end>t);let same=0;for(const l of S.live)if(l.n===n)same++;if(same>=(o.many||4))return false;
  if(S.live.length>=S.max){let w=S.live[0];for(const l of S.live)if(l.v<w.v)w=l;if(w.v>=v)return false;w.g.gain.setTargetAtTime(0,t,.01);try{w.s.stop(t+.06)}catch{}S.live.splice(S.live.indexOf(w),1)}
  const b=buffer(n);if(!b)return false;lastAt.set(o.key||n,t);const s=A.createBufferSource(),g=A.createGain(),at=t+(o.wait||0),r=(o.r||1)*(o.ui?1:rr(.94,1.06));s.buffer=b;s.playbackRate.value=r;g.gain.value=v;let z=s;
  if(q.cut<15000){const f=A.createBiquadFilter();f.type='lowpass';f.Q.value=.3;f.frequency.value=q.cut;z.connect(f);z=f}z.connect(g);z=g;if(q.pan&&A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=q.pan;z.connect(p);z=p}
  z.connect(o.ui?N.ui:N.fxIn);s.start(at);S.live.push({n,v,s,g,end:at+b.duration/r});if(S.log)S.log.push(n);return true}
S.play=play;S.raw=play_;S.names=SOUND;S.even=even;S.reach=reach;S.start=start_;S.levels=levels;

/* ---- 4 what makes a sound ---- */
const floorKind=t=>{if(!t)return'dirt';if(BODY[t]==='water')return'water';const k=DEF[t].name.toLowerCase();return FLOOR[k]||(DEF[t].ph===1?'sand':'stone')};
const FLOOR={};for(const [k,s] of Object.entries({grass:'leaves|vine|seeds|sponge|wet sponge|grass',dirt:'dirt|soil|clay|mud|rubber|coal|sulfur|ash|dust|sawdust|gunpowder',sand:'sand|salt|sugar|cement powder|quicklime|yeast|glitter|gravel|sodium',snow:'snow|packed snow',wood:'wood|log|platform|door|wallpaper|wax',metal:'metal|iron|gold|copper|titanium|battery|tesla coil|heater|cooler|sprinkler|lamp|broken metal|rust|air pump|vacuum pump|air vent|vibranium',glass:'glass|broken glass|window|crystal ore|diamond'}))for(const n of s.split('|'))FLOOR[n]=k;FLOOR.leaves='grass';
const DUG={grass:'soil',dirt:'soil',sand:'sand',snow:'snow',stone:'stone',wood:'wood',metal:'metal',glass:'glass',water:'soil'};
const heavy=c=>(c.species==='orc'?1.35:c.species==='dwarf'?1.15:c.species==='elf'?.75:c.species==='android'?1.25:1)*(young(c)?.6:1);
function stepSound(c,k=1){const u=at_(c.x,c.fl-14),t=BODY[u]==='water'?u:at_(c.x,c.fl+4)||at_(c.x,c.fl+12),f=floorKind(t),v=k*(c===hero?1:.6)*heavy(c)*(c.duck?.35:1)*(c.run?1.35:1);play('s_'+f,c.x,c.fl,{v,r:1/Math.sqrt(heavy(c)),gap:c===hero?.05:.03,key:c===hero?'mystep':'step'+f,many:c===hero?5:4,range:c===hero?1:.6});if(c.species==='android'&&f!=='water')play('s_metal',c.x,c.fl,{v:v*.4,range:.5,gap:.1})}
const MON={blue:['blob',1.35],bat:['bat',1],slime:['blob',1],spider:['chitter',1],skeleton:['rattle',1],archer:['rattle',1.15],ghoul:['ghoul',1],dissolver:['blob',.6],wraith:['moan',1],king:['king',1],daemon:['growl',1],grub:['scrape',1.3],worm:['scrape',.7],wyrm:['roar',.85],stalker:['clicks',1],golem:['grind',1],imp:['cackle',1],devourer:['roar',.6],saucer:['hum',1],lich:['king',1.2],vampire:['moan',1.3],blackdaemon:['growl',.75],phaser:['clicks',.7],plague:['ghoul',.6],hound:['rattle',1.4],shark:['growl',.6],kraken:['roar',.45]};
const cry=(f,o={})=>{const m=MON[f.kind];if(m)play(m[0],f.x,f.y-f.K.h*.5,{...o,r:m[1]*(o.r||1)*(f.size<1?1.3:1),range:(f.K.th>3?1.6:1)*(o.range||1)})};
/* a people speaks: a few syllables, never words */
let talk=[];const spoke=new WeakMap(),pitch=c=>{const h=Math.sin(c.id*12.9898)*43758.5453;return(.84+.36*(h-Math.floor(h)))*(young(c)?1.45:c.age/c.life>.85?.92:1)};
function speak(c,s,k=1){if(!S.ready||!c||c.dead&&k===1||c.foe||c.ghost)return;const T0=S.ac.currentTime;if(T0<(spoke.get(c)||0))return;const x=c.x,y=c.p?c.p.head.y:c.fl-90;if(c.species==='zombie'){spoke.set(c,T0+1.4);return play('zombie',x,y,{r:pitch(c),gap:.25})}
  if(!SPEAK[c.species])return;talk=talk.filter(t=>t>T0);if(talk.length>=(c===hero?4:2))return;const n=cl(Math.round(s.length/7),1,6),loud=/!/.test(s),ask=/\?/.test(s),p=pitch(c)*(loud?1.14:1),v=k*(c===hero?.8:.62)*(loud?1.25:1);let at=0,any=false;
  for(let i=0;i<n;i++){const r=p*(1+(ask&&i===n-1?.18:-.035*i)+rr(-.05,.05));any=play('v_'+c.species,x,y,{v:v*rr(.8,1),r,wait:at,gap:0,many:12,range:.75})||any;at+=rr(.11,.17)/Math.sqrt(p)}if(any){talk.push(T0+at);spoke.set(c,T0+at+.9)}}
S.speak=speak;
/* the sound of a blow: what struck, and what it struck */
const struckAt=new WeakMap(),BLUNT={test:w=>(WEP[w]||{}).dt==='blunt'};
function blow(c,by,d,x,y,how){if(!S.ready||!(d>.015))return;const t=S.ac.currentTime;if(t-(struckAt.get(c)??-9)<.07)return;struckAt.set(c,t);const w=by&&!by.foe&&by.hold&&by.hold.type||'fists',v=cl(.55+d*1.6,.5,1.3),K=c.foe&&c.kind,put_=(n,o)=>play(n,x,y,{v,gap:.03,...o});if(how==='magic'||how==='burn')return;
  if(['blue','slime','dissolver'].includes(K))put_('squelch');else if(['skeleton','archer','king'].includes(K))put_('bones');else if(K==='golem')put_('rockhit');else if(K==='saucer'||c.species==='android')put_('clang');else if(K==='wraith')put_('moan',{v:.4});
  else if(!c.foe&&c.gear&&['chainmail','scale armor','armour'].includes(c.gear.body)&&Math.random()<.7)put_('clang',{v:v*.8,r:.8});else if(by&&by.foe)put_(by.K.r>30?'thump':'slice',{v:v*.85});else if(how==='shot'||how==='arrow')put_('stab');else if(BLUNT.test(w)||how!=='hit')put_(/hammer|mace|flail|club/.test(w)?'thump':'punch');else put_((WEP[w]||{}).dt==='stab'?'stab':'slice');
  if(/hammer|mace|flail/.test(w)&&how==='hit')put_('thump')}

const wrap=(o,before,after)=>function(...a){let m;if(S.ready)try{m=before&&before(...a)}catch(e){S.err=e}const r=o.apply(this,a);if(S.ready&&after)try{after(r,m,...a)}catch(e){S.err=e}return r};
swing=wrap(swing,null,(r,m,c,W_)=>play(W_.t>.5||W_.kb>6?'whoosh':'swish',c.x+c.face*30,c.fl-70,{r:cl(.42/W_.t,.75,1.3),gap:.08}));
wound=wrap(wound,(c,by,d,ux,x,y,how)=>{if(!c.foe)blow(c,by,d,x,y,how)});
hurtFoe=wrap(hurtFoe,(f,by,d,ux,x,y,how)=>{if(!f.dead){blow(f,by,d,x,y,how);if(Math.random()<.25)cry(f,{r:1.15,gap:.3})}});
slay=wrap(slay,null,(r,m,f)=>cry(f,{r:.78,v:1.3,gap:.02}));
hurtBeast=wrap(hurtBeast,(o,by,d)=>{if(!(d>0))return;blow(o,by,d,o.x,o.y,'hit');beastCry(o,true)});
die=wrap(die,c=>!!c.dead,(r,was,c)=>{if(was||!c.dead)return;if(alive(c))speak(c,'Aaaah!',1.4);else play('zombie',c.x,c.fl-60,{r:.75,v:1.2});play('land',c.x,c.fl,{wait:.35,v:.8,gap:.1})});
sever=wrap(sever,(c,k)=>gone(c,k),(r,was,c)=>{if(!was)play(c.species==='android'?'clang':'gush',c.x,c.fl-50,{gap:.1})});
const CRY={cow:['moo','moo'],horse:['neigh','neigh'],dog:['bark','whine'],cat:['meow','yowl'],sheep:['bleat','bleat'],deer:['deer','deer'],fox:['yap','yap'],bird:['chirp','flap'],rabbit:['squeak','squeak']};
function beastCry(o,hurt){const c=CRY[o.type];if(c)play(c[hurt?1:0],o.x,o.y,{r:(hurt?1.12:1)*(o.size<.7?1.4:1),v:hurt?1.2:1,gap:hurt?.2:.35,range:.85})}
fire=wrap(fire,null,(r,m,o,by)=>{const x=o.x,y=o.y;play(r===false?'empty':'shot',x,y,{gap:.05,range:r===false?.5:2.2})});
cast=wrap(cast,(kind,by,w,x,y)=>{if(kind==='bolt')play('zap',w?w.x:x,w?w.p.head.y:S.ear.y,{gap:.1,range:2})});
glow=wrap(glow,null,(r,m,c)=>play('heal',c.x,c.fl-50,{gap:.15}));
pop=wrap(pop,null,(r,m,c)=>play('ward',c.x,c.fl-60,{gap:.15}));
bang=wrap(bang,null,(r,m,x,y,p=4)=>play(p>8?'bigboom':'boom',x,y,{gap:.09,range:p>8?3:2,v:cl(.6+p*.07,.6,1.2)}));
dig=wrap(dig,(c,xa,xb,ya,yb)=>{const n={};for(let y=ya;y<yb;y++)for(let x=xa;x<=xb;x++){if(x<1||x>=CW||y<0||y>=CH)continue;const t=T[y*CW+x];if(t&&SOLID(t)){const k=floorKind(t);n[k]=(n[k]||0)+1}}return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]},(r,k,c)=>{if(k&&r!==0&&r!==false){S.dug=1;play('d_'+(DUG[k]||'stone'),c.x+c.face*40,c.fl-40,{gap:.07,v:c===hero?1:.6})}});
digAt=wrap(digAt,()=>{S.dug=0},(r,m,c)=>{if(r&&!S.dug)play('tink',c.x+c.face*40,c.fl-50,{gap:.12})});
chopAt=wrap(chopAt,null,(r,m,c)=>{if(r)play('d_wood',c.x+c.face*50,c.fl-50,{gap:.1})});
tillAt=wrap(tillAt,null,(r,m,c)=>play('d_soil',c.x+c.face*30,c.fl,{gap:.15,v:.6}));
setSquare=wrap(setSquare,null,(r,m,X,Y,t)=>{if(t)play(['sand','snow'].includes(floorKind(t))?'d_'+floorKind(t):'place',X*CS,Y*CS,{gap:.06,r:floorKind(t)==='wood'?1.2:1})});
spill=wrap(spill,()=>hero&&{...hero.bag},(r,m)=>{if(hero&&m&&Object.keys(m).some(k=>hero.bag[k]<m[k]))play('d_sand',hero.x,hero.fl-40,{v:.8})});
poundDoor=wrap(poundDoor,(c,h,u)=>{const k=c.x+u*16<h.x?'dl':'dr';play('pound',c.x+u*20,c.fl-60,{gap:rr(.38,.6),key:'pound'+h.x,range:1.4});return[k,h[k]??1]},(r,m,c,h)=>{if(m[1]>0&&h[m[0]]<=0)play('crack',c.x,c.fl-60,{range:1.5})});
useItem=wrap(useItem,(c,s)=>[s.o&&s.o.type,s.n,c.inv&&c.inv[c.at]===s],(r,m,c,s)=>{const [t,n]=m,used=s.n!==n||c.inv[c.at]!==s;if(!used)return;const k=/apple|bread|meat|roast|stew/.test(t)?'eat':/medicine|potion|tea/.test(t)?'drink':t==='bomb'?'swish':'place';play(k,c.x,c.fl-80)});
stash=wrap(stash,null,(r,m,c)=>{if(r&&c===hero)play('pick',c.x,c.fl-60,{gap:.08})});
ownPay=wrap(ownPay,null,(r,m)=>{if(hero)play('craft',hero.x,hero.fl-50,{gap:.3})});
takeOver=wrap(takeOver,()=>hero,(r,was,c)=>{if(hero===c&&was!==c)play('soul',c.x,c.fl-60,{v:1})});
say=wrap(say,null,(r,m,c,s)=>{if(s&&typeof s==='string')speak(c,s)});
doorStep=wrap(doorStep,()=>DOORSEEN.map(d=>[d,d.o]),(r,m)=>{for(const [d,o] of m||[]){const x=(d.a+d.w/2)*CS,y=(d.b+d.h/2)*CS;if(o<=.02&&d.o>.02)play('dooropen',x,y,{gap:.12,range:.6});else if(o>.08&&d.o<=.08)play('doorshut',x,y,{gap:.12,range:.6})}});
{const p0=pour;pour=wrap(p0,null,()=>{if(tool&&!hero)play(FLUID(M[tool.id]||0)?'pour':'d_sand',mouse.x,mouse.y,{gap:.16,v:.55})})}
addEventListener('click',e=>{if(S.ready&&e.target&&e.target.closest&&e.target.closest('button'))play('tick',0,0,{ui:1})},true);

/* things to watch from one moment to the next */
const phase=new WeakMap(),flying=new Map(),wasSt=new WeakMap();let hvy0=0,raids0=0,tickN=0,wet0=new WeakMap();
const wetAt=(x,y)=>BODY[at_(x,y)]==='water';
function watch(){const e=S.ear,R1=e.range*.65;tickN++;
  for(const c of chars){if(c.dead||c.ghost||Math.abs(c.x-e.x)>R1||Math.abs(c.fl-e.y)>R1)continue;
    if(c.walk>0&&!(c.limp>0)&&!(c.arr>0)&&!(c===hero&&c.hvy)&&!c.climb&&!c.jump){const k=Math.floor((c.ph||0)/Math.PI),o=phase.get(c);if(o!==undefined&&o!==k)stepSound(c);phase.set(c,k)}
    if(tickN%5===0){const w=wetAt(c.x,c.fl-40),o=wet0.get(c);if(o!==undefined&&w!==o)play('splash',c.x,c.fl-40,{v:w?1:.5,gap:.2});wet0.set(c,w)}
    if(!alive(c)&&Math.random()<1/900)play('zombie',c.x,c.fl-80,{r:pitch(c),gap:.5})}
  const h=hero;if(h&&!h.ghost){const v=h.hvy||0;if(hvy0>3&&v===0){stepSound(h,1.8);if(hvy0>9)play('land',h.x,h.fl,{v:cl(hvy0/14,.4,1.3)})}else if(hvy0>=0&&v<-5)stepSound(h,1.1);hvy0=v}
  const now_=new Set();for(const q of darts){now_.add(q);if(!flying.has(q)){const k=q.k;flying.set(q,k);if(k==='pellet')play('blunder',q.x,q.y,{gap:.2,range:2});else if(k==='arrow')play('bow',q.x,q.y,{gap:.03});else play(['knife','axe','javelin','stone'].includes(k)?'swish':['flame','ember','hex'].includes(k)?'fireball':k==='bone'?'bow':'spit',q.x,q.y,{gap:.03,v:.8})}}
  for(const q of shots){now_.add(q);if(!flying.has(q)){flying.set(q,q.kind);play(q.kind==='fire'?'fireball':'frost',q.x,q.y,{gap:.05})}}
  for(const [q,k] of flying)if(!now_.has(q)){flying.delete(q);if(k==='fire'||k==='frost')play(k+'hit',q.x,q.y,{gap:.05,range:1.3});else if((k==='arrow'||k==='knife'||k==='bone')&&SOLID(at_(q.x+q.vx*.5,q.y+q.vy*.5)))play('thunk',q.x,q.y,{gap:.05,v:.8})}
  for(const o of objs){if(o.fuse>0)play('fuse',o.x,o.y,{gap:.24});if(!o.beast||Math.abs(o.x-e.x)>e.range||Math.abs(o.y-e.y)>e.range)continue;if(o.type==='bird'){const s=o.st;if(s==='fly'&&wasSt.get(o)&&wasSt.get(o)!=='fly')play('flap',o.x,o.y,{range:.5});wasSt.set(o,s);if(night()<.5&&Math.random()<1/700)play(Math.random()<.3?'song':'chirp',o.x,o.y,{gap:.3})}else if(Math.random()<(o.scare>0?1/150:1/2000)&&(night()<.6||o.scare>0))beastCry(o,o.scare>2)}
  for(const f of foes)if(!f.dead&&Math.abs(f.x-e.x)<e.range*1.4&&Math.random()<(f.t?1/260:1/800))cry(f,{gap:.4,v:f.t?1:.6});
  if(raids.length>raids0){const z=raids[raids.length-1],t=towns.find(t=>t.id===z.town);if(t&&(!hero||hero.town===t.id||hero.id&&z.ids.includes(hero.id)))play('horn',cl(t.x??S.ear.x,S.ear.x-400,S.ear.x+400),S.ear.y,{gap:8})}raids0=raids.length}
step=wrap(step,null,()=>{if(S.ac.state==='running'&&!S.set.mute){S.watching=true;try{watch()}finally{S.watching=false}}});

/* ---- 5 places ---- */
/* what each region sounds like. calls: [sound, times a minute, when: d day, n night, a always] */
const PLACE=[
  {bed:{b_wind:.5,b_leaves:.35},calls:[['chirp',7,'d'],['song',3,'d'],['owl',1,'n']]},
  {bed:{b_surf:1,b_wind:.4},calls:[['gull',3,'d']]},
  {bed:{b_wind:.9},calls:[['cicada',3,'d'],['howl',.7,'n']],still:1},
  {bed:{b_leaves:1,b_wind:.25},calls:[['chirp',9,'d'],['song',5,'d'],['owl',2.4,'n']]},
  {bed:{b_jungle:1,b_leaves:.5},calls:[['parrot',5,'d'],['chirp',7,'d'],['frog',6,'n'],['cicada',2,'a']]},
  {bed:{b_snow:1},calls:[['howl',1,'n'],['icecrack',.7,'a']],still:1},
  {bed:{b_leaves:.9,b_wind:.5},calls:[['chirp',4,'d'],['song',2,'d'],['owl',2,'n']]},
  {bed:{b_odd:1,b_wind:.3},calls:[['chime',5,'a'],['moan',.5,'n']],still:1},
  {bed:{b_surf:1,b_wind:.4},calls:[['gull',3,'d']]},
  {bed:{b_surf:.6,b_wind:.3},calls:[['gull',3,'d'],['parrot',2,'d'],['cicada',1.5,'n']]},
  {bed:{b_surf:.4,b_wind:.8},calls:[['moan',.4,'a']],still:1},
  {bed:{b_snow:.9,b_surf:.3},calls:[['icecrack',.7,'a'],['gull',1,'d']],still:1},
  {bed:{b_jungle:1,b_surf:.3},calls:[['parrot',5,'d'],['chirp',6,'d'],['frog',5,'n']]}];
function bedOn(n,v,pan=0,cut=18000){let b=N.beds[n];if(!b){if(v<.01||!bufs.has(n)&&queue.length)return;const A=S.ac,s=A.createBufferSource(),g=A.createGain(),f=A.createBiquadFilter();s.buffer=buffer(n);s.loop=true;f.type='lowpass';f.Q.value=.3;g.gain.value=0;s.connect(f);f.connect(g);let z=g,p=null;if(A.createStereoPanner){p=A.createStereoPanner();g.connect(p);z=p}z.connect(N.ambIn);s.start(0,Math.random()*s.buffer.duration);b=N.beds[n]={s,g,f,p,idle:0}}
  glide(b.g.gain,v*SOUND[n][1],.5);glide(b.f.frequency,cut,.4);if(b.p)glide(b.p.pan,pan,.4);b.v=v;b.idle=v<.01?b.idle+1:0;if(b.idle>60){try{b.s.stop()}catch{}b.g.disconnect();if(b.p)b.p.disconnect();delete N.beds[n]}}
let want={},scanT=0;
/* where the listener stands: the one you control, or the middle of the view */
function listen(){const e=S.ear,c=hero&&!onScreen?hero:null,z=cam.z;e.own=!!c;if(c){e.x=c.x;e.y=c.ghost?c.y:c.p.head.y;e.range=1000;e.loud=1}else{e.x=cam.x;e.y=cam.y;e.range=Math.max(700,Math.min(5200,innerWidth/z*.75));e.loud=cl(Math.pow(z,.45),.22,1.05)}
  if(!mats)return;const s=surfaceY(e.x),d=e.y-s;e.wet=c&&!c.ghost&&BODY[at_(e.x,e.y)]==='water'?1:0;e.under=cl((d-20)/260);e.hell=cl((e.y/CS-HELL+60)/120);e.high=cl((-d-500)/1500);let roof=0;if(d<20)for(const u of[-30,0,30]){for(let h=30;h<330;h+=CS)if(SOLID(at_(e.x+u,e.y-h))&&at_(e.x+u,e.y-h)!==M.leaves){roof++;break}}e.roof=roof>=2?1:0}
S.listen=listen;
function scan(){const e=S.ear,H=Math.round(Math.min(700,e.range*.7)/CS),step_=Math.max(2,Math.floor(H/28)),n={fire:[0,0],lava:[0,0],stream:[0,0]},X=Math.floor(e.x/CS),Y=Math.floor(e.y/CS);let water=0;
  for(let y=Math.max(1,Y-H);y<Math.min(CH-2,Y+H);y+=step_)for(let x=Math.max(1,X-H+(y%step_));x<Math.min(CW-1,X+H);x+=step_){const i=y*CW+x,t=T[i];if(!t)continue;const hot=t===4,b=BODY[t];if(!hot&&b!=='lava'&&b!=='water')continue;const d=Math.hypot(x-X,y-Y)/H;if(d>1)continue;const w=(1-d)**2;if(b==='water'){water++;if(!T[i+CW]||GAS(T[i+CW])){n.stream[0]+=w*3;n.stream[1]+=w*3*(x-X)/H}continue}const k=hot?'fire':'lava';n[k][0]+=w;n[k][1]+=w*(x-X)/H}
  for(const o of objs)if((o.type==='fireplace'||o.type==='stove'||o.type==='campfire')&&Math.abs(o.x-e.x)<e.range*.5&&Math.abs(o.y-e.y)<300){const w=(1-Math.abs(o.x-e.x)/(e.range*.5))**2*3;n.fire[0]+=w;n.fire[1]+=w*(o.x-e.x)/(e.range*.5)}
  S.near={...n,water};return n}
function places(){const e=S.ear;listen();if(!mats||!world&&!chars.length||onScreen){for(const n in N.beds)bedOn(n,0);return}
  const day=1-night(),R_=PLACE[reg[cl(Math.floor(e.x/CS),0,CW-1)]]||PLACE[0],open=(1-e.under)*(1-e.wet),w={};
  for(const k in R_.bed)w[k]=R_.bed[k]*open*(e.roof?.35:1);if(!R_.still)w.b_night=(1-day)*open*(e.roof?.4:1);if(e.high)w.b_wind=Math.max(w.b_wind||0,e.high*open*1.3);
  {const r=wetNow(),f=r>0?fallsAt(e.x):0;if(f===1)w.b_rain=r*open*(e.roof?.45:1);else if(f===2)w.b_snow=Math.max(w.b_snow||0,r*.7*open);if(r>.2||ofYear([0,0,0,1])>.5&&FOURS[reg[cl(Math.floor(e.x/CS),0,CW-1)]])w.b_night=(w.b_night||0)*.15}
  {const v=Math.abs(windAt(e.x))*open*(e.roof?.4:1);if(v>.05)w.b_wind=Math.max(w.b_wind||0,v*2.1)}
  w.b_cave=e.under*(1-e.hell)*(1-e.wet);w.b_hell=e.hell*(1-e.wet);w.b_deepwater=e.wet;
  if(scanT--<=0){scanT=4;scan()}for(const [k,q,m] of[['fire',.9,14],['lava',.8,24],['stream',.8,10]]){const [a,s]=S.near[k];w['b_'+k]=a>0?q*Math.min(1,Math.sqrt(a/m))*e.loud:0;w['p_'+k]=a?cl(s/a,-.8,.8):0}
  const all=new Set([...Object.keys(want),...Object.keys(w)]);for(const k of all)if(k[0]==='b'){const hot=k==='b_fire'||k==='b_lava'||k==='b_stream';bedOn(k,(w[k]||0)*(hot?1:cl(e.loud+.25,.4,1)),hot?w['p_'+k.slice(2)]||0:0,e.roof&&!hot?1100:18000)}want=w;
  glide(N.fxIn.frequency,e.wet?520:18000,.06);glide(N.musIn.frequency,e.wet?700:18000,.2);glide(N.hallG.gain,e.own?.5*e.under:0,.4);
  if(paused)return;/* a call now and then, from somewhere out of sight */
  const ring_=(n,per,v=1)=>{if(Math.random()<per/600){const s=Math.random()<.5?-1:1;amb1(n,s*rr(.15,.8),v*rr(.4,1))}};
  if(open>.5)for(const [n,per,when] of R_.calls)if(when==='a'||when==='d'&&day>.5||when==='n'&&day<.4)ring_(n,per,open*(e.roof?.35:1));
  if(open>.5&&day<.4&&S.near.water>6)ring_('frog',9);if(e.under>.4&&!e.wet&&!e.hell){ring_('drip',14,.9);ring_('pebbles',1.6,.8);ring_('groan',.7,.6)}if(e.hell>.4){ring_('groan',5);ring_('growl',.7,.4)}}
function amb1(n,pan,v){const A=S.ac;if(S.set.mute||S.set.amb<=0||A.state!=='running')return;const b=buffer(n);if(!b)return;const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.playbackRate.value=rr(.9,1.1);g.gain.value=SOUND[n][1]*v*1.1;s.connect(g);let z=g;if(A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=pan;g.connect(p);z=p}z.connect(N.ambIn);if(S.ear.under>.3){const h=A.createGain();h.gain.value=.5;z.connect(h);h.connect(N.hall)}s.start();if(S.log)S.log.push('~'+n)}

/* ---- 6 music ----
   Short made-up pieces with long rests between them. key: the root as a note number, 57 is A below middle C */
const TUNE={
  meadow:{key:55,scale:[0,2,4,7,9],chords:[[0,4,7],[-3,0,4],[5,9,12],[7,11,14]],lead:'i_pluck',bpm:76},
  sea:{key:53,scale:[0,2,4,6,7,9,11],chords:[[0,4,7],[2,6,9],[0,4,11],[-3,0,4]],lead:'i_harp',bpm:66},
  desert:{key:52,scale:[0,1,4,5,7,8,10],chords:[[0,4,7],[1,5,8],[0,4,7],[-2,1,5]],lead:'i_pluck',bpm:72},
  wood:{key:50,scale:[0,2,3,5,7,9,10],chords:[[0,3,7],[5,9,12],[0,3,10],[-2,2,5]],lead:'i_flute',bpm:70},
  jungle:{key:57,scale:[0,2,4,5,7,9,10],chords:[[0,4,7],[-2,2,5],[5,9,12],[0,4,10]],lead:'i_mallet',bpm:92},
  snow:{key:52,scale:[0,2,3,7,8],chords:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],lead:'i_bell',bpm:58},
  autumn:{key:50,scale:[0,2,3,5,7,10],chords:[[0,3,7],[-4,0,3],[-2,2,5],[0,3,7]],lead:'i_pluck',bpm:68},
  odd:{key:54,scale:[0,2,4,6,8,10],chords:[[0,4,8],[2,6,10],[0,6,8],[-2,4,8]],lead:'i_bell',bpm:62},
  night:{key:48,scale:[0,2,4,7,11],chords:[[0,4,11],[-3,4,7],[5,9,12],[0,7,14]],lead:'i_harp',bpm:52},
  deep:{key:45,scale:[0,3,5,7,8],chords:[[0,7,12],[-2,5,10],[0,3,7],[-4,3,8]],lead:'i_mallet',bpm:48},
  hell:{key:40,scale:[0,1,3,6,7],chords:[[0,7,12],[1,8,13],[0,6,12],[-2,1,6]],lead:'i_low',bpm:50},
  ghost:{key:57,scale:[0,2,3,7,10],chords:[[0,3,7],[-2,3,7],[-4,0,7],[0,3,10]],lead:'i_flute',bpm:46}};
const BYREG=['meadow','sea','desert','wood','jungle','snow','autumn','odd','sea','sea','desert','snow','jungle'];
const mus={next:0,bar:0,rest:4,piece:null,motif:[],fNext:0,fBar:0,riff:[]};S.mus=mus;
function note(n,midi,at,v,out,pan=0){const b=buffer(n);if(!b)return;const A=S.ac,s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.playbackRate.value=2**((midi-57)/12);g.gain.value=v*SOUND[n][1];s.connect(g);let z=g;if(pan&&A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=pan;g.connect(p);z=p}z.connect(out);s.start(at);if(S.log)S.log.push('#'+n)}
function moodNow(){const e=S.ear;if(!world&&!chars.length||onScreen&&!hero&&!world)return'meadow';if(hero&&hero.ghost)return'ghost';if(e.hell>.4)return'hell';if(e.under>.7)return'deep';if(night()>.6)return'night';return BYREG[reg[cl(Math.floor(e.x/CS),0,CW-1)]]||'meadow'}
/* a small tune: places on the scale and moments in a bar */
const motif=()=>{let p=Math.floor(rr(2,6));const m=[];for(let b=0;b<8;b++)if(b===0||Math.random()<(b%2?.28:.55)){m.push([b,p]);p=cl(p+one([-2,-1,-1,1,1,2]),0,9)}return m};
const deg=(P_,i)=>P_.key+12+P_.scale[i%P_.scale.length]+12*Math.floor(i/P_.scale.length);
function bar(P_,at,i,sec){const ch=P_.chords[(i>>1)%P_.chords.length],beat=sec/8;if(i%2===0){ch.forEach((n,j)=>note('i_pad',P_.key+n,at,.26,N.calm,(j-1)*.5));note(P_===TUNE.hell||P_===TUNE.deep?'i_drone':'i_low',P_.key+ch[0]-12,at,.3,N.calm)}
  if(i%8===7)return;/* a breath at the end of every phrase */const m=i%4===3?mus.motif2:mus.motif;for(const [b,p] of m){const q=i%4===2?p+1:p;note(P_.lead,deg(P_,q),at+b*beat+rr(0,.015),rr(.34,.5)*(b?1:1.15),N.calm,rr(-.25,.25))}
  if(i>=8&&i%2===0&&Math.random()<.7)note('i_harp',P_.key+24+ch[Math.floor(rr(0,3))],at+beat*5,.16,N.calm,.4)}
function fightBar(at,i,sec){const s=sec/16,hot=S.danger>.7,key=S.ear.hell>.4?40:S.ear.under>.7?43:45,root=key+[0,0,-4,-2][(i>>1)%4];if(i%8===0||!mus.riff.length)mus.riff=Array.from({length:8},()=>one([0,0,0,3,7,10,12]));
  for(const b of hot?[0,3,6,8,11,14]:[0,6,8])note('i_drum',57+rr(-.3,.3),at+b*s,b?.55:.8,N.fight);for(const b of hot?[4,10,12,13]:[4,12])note('i_tom',57+(b===13?-3:0),at+b*s,.5,N.fight,b===4?-.3:.3);for(let b=hot?0:2;b<16;b+=hot?2:4)note('i_shake',57,at+b*s,b%4?.5:.8,N.fight,.2);
  mus.riff.forEach((n,b)=>note('i_low',root+n+(b===7&&i%2?1:0),at+b*2*s,b%4?.36:.5,N.fight,-.1));if(i%2===0){for(const n of[0,7])note('i_drone',root+12+n,at,.24,N.fight,n?.4:-.4)}if(hot&&i%4===3)note('i_drone',root+25,at,.24,N.fight)}
let hp0=1,sore=0;
function dangerNow(){const e=S.ear,r=e.own?720:Math.min(900,e.range*.6);let d=0;if(onScreen||!e.own&&cam.z<.25)return 0;for(const f of foes){if(f.dead)continue;const q=Math.hypot(f.x-e.x,f.y-e.y);if(q>r*(f.K.th>3?1.5:1))continue;d+=(f.t?1:.25)*cl(.25+(f.K.th||1)*.18,.2,1)*(1.15-q/r*.6)*(f.t===hero&&hero?1.3:1)}
  for(const c of chars){if(c.dead||c===hero)continue;const z=!alive(c),q=Math.hypot(c.x-e.x,c.fl-e.y);if(q>r)continue;if(z&&!(c.sham>0))d+=.24*(1.15-q/r*.6);else if(hero&&!hero.ghost&&enemy(hero,c)&&armed(c))d+=.22;if(c.act&&['brawl','battle'].includes(c.act.type))d+=c.act.who===hero&&hero?.5:.12}
  const h=hero&&!hero.ghost?hero:null;if(h){if(h.hp<hp0-.02)sore=6;hp0=h.hp}sore=Math.max(0,sore-.1);if(sore)d+=.35;if(hero&&hero.ghost)d*=.3;return cl(d*(e.own?1:.6),0,1)}
function music(){const A=S.ac,t=A.currentTime;if(S.set.mus<=0||S.set.mute||!bufs.has('i_shake')){mus.next=mus.fNext=0;return}
  const d=dangerNow();S.danger+=(d-S.danger)*(d>S.danger?.12:.012);const was=mus.on;mus.on=was?S.danger>.18:S.danger>.4;if(mus.on!==was){glide(N.calm.gain,mus.on?0:1,mus.on?.35:2.2);glide(N.fight.gain,mus.on?1:0,mus.on?.12:1.6);if(mus.on)mus.fNext=t+.1,mus.fBar=0;else{mus.piece=null;mus.rest=t+rr(8,16);mus.quiet=t+7}}
  if((mus.on||t<(mus.quiet||0))&&!paused){if(mus.fNext<t)mus.fNext=t+.05;while(mus.fNext<t+.6){const sec=60/112*4;fightBar(mus.fNext,mus.fBar++,sec);mus.fNext+=sec}}if(mus.on)return;
  const m=moodNow();if(!mus.piece){if(!mus.rest0){mus.rest0=1;mus.rest=t+2.5}if(t<mus.rest)return;mus.piece=TUNE[m];S.mood=m;mus.left=Math.random()<.5?16:24;mus.bar=0;mus.motif=motif();mus.motif2=motif();mus.next=t+.1}
  if(mus.next<t)mus.next=t+.05;while(mus.piece&&mus.next<t+.6){const P_=mus.piece,sec=60/P_.bpm*4;bar(P_,mus.next,mus.bar++,sec);mus.next+=sec;/* a new place ends the piece at the next breath */if(mus.bar>=mus.left||mus.bar%8===0&&S.mood!==moodNow()){mus.piece=null;mus.rest=mus.next+(mus.bar>=mus.left?rr(18,45):rr(3,7))}}}

/* ten times a second: ears, places, music, and one more sound made ready */
let pausedWas=null;setInterval(()=>{if(!S.ready||S.ac.state!=='running')return;try{if(queue.length&&!helper){const t0=performance.now();while(queue.length&&performance.now()-t0<5)drawSound(queue.shift())}if(paused!==pausedWas){pausedWas=paused;levels()}places();music()}catch(e){S.err=e}},100);
S.tick=()=>{places();music()};S.stepWatch=watch;

/* ---- 7 the sliders ---- */
{const css=document.createElement('style');css.textContent='.mix{display:grid;grid-template-columns:auto 1fr 3.2em;gap:10px 12px;align-items:center;margin:12px 0 14px;max-width:420px}.mix label{white-space:nowrap;margin:0;display:block}.mix input{width:100%;min-width:90px;height:28px;margin:0;accent-color:#2f7d6b}.mix output{text-align:right;font-variant-numeric:tabular-nums}';document.head.append(css)}
const PARTS=[['fx','Effects','s_wood'],['amb','Places','chirp'],['mus','Music','']];
function mixer(box){const d=el('div',null,box);d.className='mix';const mute=el('button',null,box),label=()=>{mute.textContent=S.set.mute?'Turn sound on':'Mute everything';mute.setAttribute('aria-pressed',S.set.mute)};
  for(const [k,n,s] of PARTS){const id='mix-'+k,l=el('label',n,d),i=el('input',null,d),o=el('output',Math.round(S.set[k]*100)+'%',d);l.htmlFor=i.id=id;i.type='range';i.min=0;i.max=100;i.step=5;i.value=Math.round(S.set[k]*100);i.oninput=()=>{S.set[k]=i.value/100;o.textContent=i.value+'%';if(S.set.mute&&S.set[k]>0){S.set.mute=false;label()}levels();keep()};i.onchange=()=>{if(k==='fx')play('punch',0,0,{ui:1});else if(k==='amb'&&S.ready)amb1('chirp',0,1)};for(const e of['keydown','keyup'])i.addEventListener(e,q=>{if(q.key!=='Escape')q.stopPropagation()})}
  label();mute.onclick=()=>{S.set.mute=!S.set.mute;label();levels();keep()};return mute}
function openMixer(back){const was=paused;if(!was)setPause(true);const done_=()=>{if(back)back();else if(!was)setPause(false)};showCard('Sound','',[['Done',done_,1]],back?'pause':'sound');const acts=card.querySelector('.acts'),holder=el('div');card.insertBefore(holder,acts);acts.prepend(mixer(holder));
  /* closed another way (Escape): do not leave the world standing still */
  if(!back&&!was){const w=new MutationObserver(()=>{if(card.hidden||card.className!=='sound'){w.disconnect();if(card.hidden&&paused&&!onScreen)setPause(false)}});w.observe(card,{attributes:true,attributeFilter:['hidden','class']})}}
S.open=openMixer;
{const p0=pauseMenu;pauseMenu=function(){p0();const r=card.querySelector('.acts'),b=el('button','Sound');r.insertBefore(b,r.lastChild);b.onclick=()=>openMixer(pauseMenu)}}
{const b=el('button','Sound',tabs);b.className='quiet';b.title='How loud everything is';b.onclick=()=>openMixer();worldB.before(b)}
{const w0=drawWorlds;drawWorlds=async function(msg){await w0(msg);const box=screen_.firstChild;if(!box)return;el('h2','Sound',box);mixer(box)}}
{const h0=drawHud;drawHud=function(){h0();if(survival()||!hero||hero.ghost)return;const b=[...hud.querySelectorAll('.me button')].find(b=>b.textContent==='Leave body');if(b){const s=el('button','Sound');s.onclick=()=>openMixer();b.after(s)}}}
}
