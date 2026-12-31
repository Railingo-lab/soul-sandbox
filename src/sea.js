/* ================= the eastern sea =================
   The world is twice as wide. The first half (OW, OCW) is made exactly as it always was; the second half is open sea with four islands
   and is made here, for new worlds and once for older ones. Nobody lives there: villages and travellers keep to the first half (LX1). */
const SEASET={deep:[560,430],rough:240,trench:900,   /* how deep, how much deeper far out, how uneven, how deep the trench is */
  isles:[[9,1300,340],[11,3150,390],[10,5000,430],[12,6750,560]],   /* kind, about where, half width; which kind lies where is mixed by the seed */
  tall:{9:150,10:950,11:460,12:280},bars:4,wrecks:5,fish:34,foes:55,dens:26};
CLIME[9]=.12;CLIME[10]=.32;CLIME[11]=-.62;CLIME[12]=.16;
Object.assign(GROWS,{9:[3,1,2,130],10:[0,0,2,420],11:[0,1,0,330],12:[2,2,4,80]});
{const k0=kindIn;kindIn=function(r,k){return k0(r===11?5:r===9||r===10||r===12?8:r,k)}}

/* ---- an older world gets the new half: every row of land is made longer, and everything that remembers a square by number is moved ---- */
function widen_(raw){const rows=(a,w0,w1,h,fill)=>{const b=new a.constructor(w1*h);if(fill)b.fill(fill);for(let y=0;y<h;y++)b.set(a.subarray(y*w0,(y+1)*w0),y*w1);return b},P0=OCW/4;
  for(const k in raw){const a=raw[k],n=a.length;if(n===OCW*CH)raw[k]=rows(a,OCW,CW,CH);else if(n===P0*PHT)raw[k]=rows(a,P0,PW,PHT,k==='O2'?1:0);else if(n===OCW)raw[k]=rows(a,OCW,CW,1,k==='surf'?SY:k==='reg'?8:0);else if(n===P0)raw[k]=rows(a,P0,PW,1,Math.floor(SY/(CS*4)))}}
const cellTo=i=>Math.floor(i/OCW)*CW+i%OCW;
function shiftCells(state){const seen=new Set(),todo=[state];const see=v=>{if(v&&typeof v==='object'&&!seen.has(v)&&!ArrayBuffer.isView(v)&&!OUTER.has(v)){seen.add(v);todo.push(v)}};seen.add(state);
  while(todo.length){const v=todo.pop();if(v instanceof Set||Array.isArray(v)){for(const q of v)see(q);continue}if(v instanceof Map){for(const [a,b] of v){see(a);see(b)}continue}
    for(const k in v){const q=v[k];if((k==='W'||k==='L')&&q instanceof Set&&!seen.has(q)){seen.add(q);const l=[...q];q.clear();for(const i of l)q.add(cellTo(i));continue}
      if((k==='plan'||k==='plan_'||k==='down')&&Array.isArray(q)&&!seen.has(q)&&q.every(e=>Array.isArray(e)&&e.length>1)){seen.add(q);for(const e of q)if(!seen.has(e)){seen.add(e);e[0]=cellTo(e[0])}continue}see(q)}}
  if(Array.isArray(state.propped))state.propped=state.propped.map(cellTo);if(Array.isArray(state.rungs))state.rungs=state.rungs.map(q=>cellTo(Math.floor(q/4))*4+q%4)}
const BEFORE=' (before the sea)';
async function keepCopy(w,blob){const m={...w,id:newId(),name:tidyName(w.name.replace(BEFORE,'').slice(0,48-BEFORE.length)+BEFORE),rev:1};await storeWorld(m,blob,0);seaNote='This world is twice as wide now: there is a sea with islands in the east. A copy from before is in your list of worlds.'}
let seaNote='',sea=null;
KEEPS.sea=[()=>sea,v=>{sea=v},()=>null];

/* ---- the land under and above the water ---- */
function growSea(){const R0=R,A=OCW,n_=CW-OCW,ease=t=>{t=cl(t);return t*t*(3-2*t)},flags=[wells,niter,atoms],old=dens;R=seeded(worldSeed+' sea');GA=OCW;GB=CW;try{
  const n1=noise(),n2=noise(),n3=noise(),n4=noise(),n5=noise(),n6=noise();
  /* which island lies where */
  const kinds=SEASET.isles.map(q=>[q[0],q[2]]);for(let i=kinds.length-1;i>1;i--){const j=1+Math.floor(R()*i);[kinds[i],kinds[j]]=[kinds[j],kinds[i]]}
  const isles=SEASET.isles.map((q,i)=>({k:kinds[i][0],w:kinds[i][1],c:Math.round(A+q[1]+rnd(-150,150))})),bars=[];
  for(let n=0;n<200&&bars.length<SEASET.bars;n++){const c=Math.floor(rnd(A+500,CW-500)),w=Math.floor(rnd(22,40));if(isles.every(q=>Math.abs(q.c-c)>q.w*2+140)&&bars.every(q=>Math.abs(q.c-c)>300))bars.push({c,w,k:0})}
  const tr=(isles[2].c+isles[3].c)/2;reg.fill(8,A);regs=regs.filter(r=>r.a<A);regs.push({k:8,a:A,b:CW,far:1});for(const q of isles){reg.fill(q.k,q.c-Math.round(q.w*1.05),q.c+Math.round(q.w*1.05));regs.push({k:q.k,a:q.c-q.w,b:q.c+q.w,far:1})}
  const s0=surf[A-1];
  for(let c=A;c<CW;c++){const x=c*CS;let down=SEASET.deep[0]+SEASET.deep[1]*ease((c-A)/2600)+(n1(x/900,3)-.5)*SEASET.rough+(n6(x/260,9)-.5)*70+SEASET.trench*ease(1-Math.abs(c-tr)/170),y=SY+down;
    for(const q of isles.concat(bars)){const d=Math.abs(c-q.c)/q.w,H=SEASET.tall[q.k]||30;if(d>2.1)continue;let up;if(d<1){up=q.k===10?26+H*Math.pow(1-d,1.35)+(n1(x/170,5)-.5)*70*Math.min(1,(1-d)*4):20+H*ease((1-d)*1.5)*(.72+.5*n1(x/520,8))+(n6(x/150,4)-.5)*H*.22*(1-d)}else up=20-ease((d-1)/1.1)*(down+20);
      if(q.k===10&&d<.13)up=26+H*Math.pow(1-.13,1.35)-150*ease((.13-d)/.05);y=Math.min(y,SY-up)}
    const u=ease((c-A)/160);surf[c]=Math.round((s0*(1-u)+y*u)/CS)*CS}
  for(let c=A;c<CW;c++)surf[c]=cl(surf[c],surf[c-1]-2*CS,surf[c-1]+2*CS);for(let c=CW-2;c>=A;c--)surf[c]=cl(surf[c],surf[c+1]-2*CS,surf[c+1]+2*CS);
  /* rock, sand, ore and caves, the same way as on land */
  const r0=Math.floor((SY/CS-200)/4),GH=Math.ceil(CH/4)+2,GW_=Math.ceil(n_/4)+2,F=[0,1,2,3,4,5,6,7].map(()=>new Float32Array(GW_*GH));
  for(let a=0;a<GW_;a++)for(let b=r0;b<GH;b++){const x=a*20,y=b*20,i=a*GH+b,wx=x+(n3(x/300,y/300+5)-.5)*260,wy=y+(n4(x/260,y/260+77)-.5)*190;F[0][i]=n5(wx/430,wy/235);F[1][i]=n1(wx/240,wy/150+40);F[2][i]=n6(wx/950,wy/430+9);F[5][i]=n2(x/1300+3,y/800);F[6][i]=n5(wx/190+99,wy/950);F[7][i]=n3(wx/900,wy/215+50);F[3][i]=n3(x/46,y/46);F[4][i]=n4(x/38+9,y/38)}
  const V=F.map(()=>new Float32Array(GH)),O=M.obsidian,salt=M['salt water'],snow=M['packed snow'];
  for(let c=A;c<CW;c++){const e=c-A,x=c*CS,top_=surf[c]/CS,k=reg[c],land=top_<SEA-2,beach=surf[c]>SY-46,deep=22+n2(x/160,1)*16,mouth=34+n4(x/70,50)*26,cx=e>>2,fx_=(e&3)/4,skin=!land||beach||k===8?M.sand:k===11?snow:k===10?(surf[c]<SY-330?M.stone:M.grass):M.grass,body_=!land||k===8?M.sandstone:k===10&&surf[c]<SY-330?M.stone:M.soil,cap=k===11&&land&&!beach?4+Math.floor(n2(x/90,3)*4):0;
    for(let f=0;f<8;f++){const G=F[f],v=V[f],p=cx*GH;for(let b=r0;b<GH;b++)v[b]=G[p+b]*(1-fx_)+G[p+GH+b]*fx_}
    const roof=HELL+Math.floor(n2(x/210,70)*46+n3(x/60,4)*10),bed=CH-22-Math.floor(Math.max(0,n4(x/330,90)-.42)*190+n3(x/50,8)*8);
    for(let y=0;y<top_;y++){const i=y*CW+c;T[i]=y>=SEA?salt:0;L[i]=0}
    for(let y=top_;y<CH;y++){const d=y-top_,b=y>>2,u=(y&3)/4,at=f=>V[f][b]*(1-u)+V[f][b+1]*u,q_=(at(5)-.5)*.16;let t;
      if(y>=CH-4)t=M.bedrock;else if(y>roof)t=y<bed?(y>CH-68?M.lava:0):O;
      else if(d>mouth&&hollow(d/(HELL-top_)+q_,d,at,k))t=0;
      else{t=d<cap?snow:d===0||skin===M.sand&&d<5?skin:d<deep?body_:rockAt(d/(HELL-top_)+q_+(at(1)-.5)*.05,O);
        if(d>=deep){const o=at(3),q=at(4);if(o>.86)t=d<330?(q>.5?M['copper ore']:M['iron ore']):d<700?(q>.5?M['silver ore']:M['iron ore']):d<1250?(q>.5?M['gold ore']:M['silver ore']):q>.5?M['starmetal ore']:M['gold ore'];else if(q>.875)t=d>110?M['crystal ore']:M.coal;else if(d>700&&o<.1)t=M.titanium}}
      const i=y*CW+c;T[i]=t;L[i]=0}}
  /* the volcano holds a lake of lava, with a hard bowl around it */
  for(const q of isles)if(q.k===10){const w=Math.round(q.w*.13)+3,rim=Math.min(surf[q.c-w],surf[q.c+w])/CS+7;for(let c=q.c-w-4;c<=q.c+w+4;c++){const f=surf[c]/CS;for(let y=f;y<Math.max(f,rim)+9;y++)T[y*CW+c]=O;for(let y=Math.floor(rim);y<f;y++)T[y*CW+c]=M.lava}for(let y=0;y<130;y++)for(let a=-2-(y>>4);a<=2+(y>>4);a++){const i=(surf[q.c]/CS+9+y)*CW+q.c+a;T[i]=Math.abs(a)>1+(y>>4)?O:M.lava}}
  /* lakes in the caves */
  for(let n=0;n<1100;n++){const c=Math.floor(rnd(A+40,CW-40));let y=Math.floor(rnd(surf[c]/CS+60,HELL-40));if(T[y*CW+c])continue;while(!T[(y+1)*CW+c])y++;const lv=y-Math.floor(rnd(3,12)),dp=(y-surf[c]/CS)/(HELL-surf[c]/CS),t=dp>.72||reg[c]===10&&dp>.3?M.lava:M.water,s=[y*CW+c];let p=0,ok=true;T[s[0]]=t;while(p<s.length){const i=s[p++];if(s.length>3600){ok=false;break}for(const j of[i-1,i+1,i+CW,i-CW])if(!T[j]&&j>=lv*CW&&j%CW>A&&j%CW<CW-2){T[j]=t;s.push(j)}else if(T[j]!==t&&PH[T[j]]===2)ok=false}if(!ok)for(const i of s)T[i]=0}
  drips();carveDens();dens=dens.slice(0,SEASET.dens);const mine=dens;pockets();
  hideOil();hideNiter();hideAtoms();
  /* trees, plants, wrecks, treasure, fish and what lives below */
  for(const q of isles.concat(bars.map(b=>({...b,k:9})))){const G_=REG[q.k];for(let x=(q.c-q.w+8)*CS+rnd(0,60);x<(q.c+q.w-8)*CS;x+=rnd(...G_.gap)){if(surfaceY(x)>SY-12||q.k===10&&surfaceY(x)<SY-420)continue;const t={x,r:0,h:0,wait:0};if(growTree(t,R()<.7?STG:3+Math.floor(R()*6))){t.kind=t.kind;trees.push(t)}}}
  const S=seeded(worldSeed+' sea plants');for(const q of isles)for(let x=(q.c-q.w+6)*CS;x<(q.c+q.w-6)*CS;){const w=GROWS[q.k],n=w[0]+w[1]+w[2];let r=S()*n,i=0;while(i<2&&(r-=w[i])>=0)i++;if(!w[i])i=w.findIndex(v=>v>0);if(surfaceY(x)<SY-14)flora.push({x:Math.round(x),k:PLANTS[i],g:q.k,s:Math.round((.8+S()*.45)*100)/100,t:0});x+=w[3]*(.4+S()*1.2)}
  flora.sort((a,b)=>a.x-b.x);
  const hull=[];for(let n=0;n<700&&hull.length<SEASET.wrecks;n++){const c=Math.floor(rnd(A+260,CW-260));if(surf[c]<SY+300||Math.abs(surf[c+30]-surf[c-30])>(n<450?70:160)||Math.abs(surf[c+15]-surf[c])>60||hull.some(q=>Math.abs(q-c)<700)||isles.some(q=>Math.abs(q.c-c)<q.w*1.5))continue;hull.push(c);wreckAt(c)}
  for(const q of isles)hoard(q);
  for(let n=0;n<SEASET.fish;n++){const x=rnd(A+60,CW-60)*CS,f=surfaceY(x);if(f>SEA*CS+140)addThing('fish',x,SEA*CS+rnd(60,Math.min(700,f-SEA*CS-50)))}
  for(const q of isles)for(const k of{9:['rabbit','rabbit','bird','bird','cat'],10:['bird'],11:['fox','deer','deer','rabbit','rabbit'],12:['horse','horse','deer','sheep','bird','bird','bird','fox','rabbit','rabbit']}[q.k]){const x=(q.c+rnd(-.6,.6)*q.w)*CS;addThing(k,x,surfaceY(x)-46)}
  dens=mine;fillDens();denLoot();for(let n=0;n<SEASET.foes;n++)lair();
  sea={isles:isles.map(q=>({k:q.k,x:q.c*CS,w:q.w*CS})),wrecks:hull.map(c=>c*CS)};
  }finally{R=R0;GA=0;GB=OCW;dens=old.concat(dens===old?[]:dens);[wells,niter,atoms]=flags}
  mats=1;for(let k=0;k<AW.length;k++)if(k%KW>=OCW/32)AW[k]=0;mapC=null;return sea}
/* a box with things in it */
function filled(type,x,y,L_){const o=addThing(type,x,y);o.pop=0;o.items=L_.map(([k,n])=>LAY[k]?{px:k,n}:{o:newItem(k),n:n||1});return o}
/* the hull of a ship that never got home, lying on the sand */
function wreckAt(c){const y=surf[c]/CS,u=R()<.5?-1:1,len=30,put_=(X,Y,t)=>{if(X>OCW+2&&X<CW-3)T[Y*CW+X]=t};for(let a=-len;a<=len;a++){const v=Math.abs(a)/len,bot=y+2-Math.round(Math.pow(v,2.4)*9)+Math.round(a*u*.08),top=y-9-Math.round(v*v*5)+Math.round(a*u*.08),gap=a*u>6&&a*u<15;for(let Y=top;Y<=bot;Y++){if(Y>=surf[c+a]/CS&&Y>bot-2)continue;if(Y>=bot-1||Y<=top+1&&!gap&&(a*7&15)>2||Math.abs(a)>len-2)put_(c+a,Y,M.wood)}for(let Y=bot+1;Y<surf[c+a]/CS+1;Y++)put_(c+a,Y,M.sand)}
  for(let h=0;h<17;h++)for(let a=0;a<2;a++)put_(c-u*7+a+Math.round(h*u*.35),y-6-h,M.log);
  filled('chest',(c-u*2)*CS,(y-1)*CS-16,[['gold',Math.floor(rnd(30,90))],['silver',Math.floor(rnd(40,120))],[pick(['rapier','katana','silver sword','gold ring','silver necklace','crown']),1],[pick(['potion','crystal','medicine']),2],[pick(['bullets','gunpowder','leather','radium lantern']),pick([4,8,12])]].map(q=>THINGS[q[0]]&&!stacksOk(q[0])?[q[0],1]:q))}
const stacksOk=k=>!THINGS[k].slot&&!THINGS[k].box&&!WEP[k];
/* something worth the trip on every island */
function hoard(q){const at=(d)=>{const X=q.c+Math.round(q.w*d);return[X,surf[X]/CS]},box=(d,L_,deep=0)=>{const [X,Y]=at(d);if(deep){for(let y=0;y<4;y++)for(let a=-2;a<3;a++)T[(Y+deep-y)*CW+X+a]=0}return filled('chest',X*CS,(Y+(deep?deep+1:0))*CS-16,L_)};
  if(q.k===9)box(.35,[['bread',4],['silver',60],['throwing knife',12],['bandage',4]].filter(k=>LAY[k[0]]||THINGS[k[0]]),9);
  if(q.k===10)box(-.55,[['starmetal',30],['titanium',60],['fire staff',1],['potion',3]].filter(k=>LAY[k[0]]||THINGS[k[0]]),12);
  if(q.k===11)box(.3,[['wool coat',1],['frost staff',1],['silver',90],['crystal',4]].filter(k=>LAY[k[0]]||THINGS[k[0]]),12);
  if(q.k===12){/* an old temple of the people who once lived here */const X=q.c-Math.round(q.w*.12);let lo=0,hi=1e9;for(let a=-17;a<=17;a++){lo=Math.max(lo,surf[X+a]/CS);hi=Math.min(hi,surf[X+a]/CS)}const F_=Math.round((lo+hi)/2),br=M['stone bricks'];
    for(let a=-17;a<=17;a++){for(let y=F_-26;y<F_;y++)T[y*CW+X+a]=0;for(let y=F_;y<Math.max(F_+3,surf[X+a]/CS+1);y++)T[y*CW+X+a]=br;surf[X+a]=F_*CS}
    for(let s=0;s<4;s++)for(let a=-17+s*4;a<=17-s*4;a++)for(let y=0;y<3;y++)T[(F_-14-s*3-y)*CW+X+a]=br;for(const a of[-15,-14,-8,-7,7,8,14,15])for(let y=1;y<=13;y++)if(R()>.06)T[(F_-y)*CW+X+a]=br;
    for(let i=trees.length-1;i>=0;i--)if(Math.abs(trees[i].x-X*CS)<330){fell(trees[i]);trees.splice(i,1)}
    filled('chest',X*CS,F_*CS-16,[['gold',160],['starmetal',40],[pick(['katana','greatsword','halberd']),1],['starmetal ring',1],['spellbook',1],['crystal',5]].filter(k=>LAY[k[0]]||THINGS[k[0]]))}}
FRESH.push(()=>{sea=null;growSea()});
AFTERLOAD.push(s=>{if(s.slim&&!NET.client){sea=null;growSea();if(seaNote)note(seaNote);seaNote=''}});
/* which parts of the land were moving is saved too: without that, a world this wide would have to come to rest again after every opening */
KEEPS.astir=[()=>{const l=[];for(let k=0;k<AW.length;k++)if(AW[k])l.push(k);return l},v=>{if(Array.isArray(v)){AW.fill(0);for(const k of v)if(k>=0&&k<AW.length)AW[k]=KEEP_}},()=>null];
