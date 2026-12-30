/* ================= heavy things sink, and water gets out of the way =================
   Dirt and coal set over water with nothing solid under them go down as a block until they reach the bottom.
   A side of a bank does not hold them. Stone, brick, wood and metal still build out from a bank, as before. */
const SINKS={soil:1,sand:1,coal:1},SINKING=[];
/* is there water, or another liquid, right under this square with at most a small gap? */
function overWet(X,Y){let wet=false;for(let k=0;k<2;k++)for(let y=Y;y<Math.min(CH-1,Y+5);y++){const t=T[y*CW+X+k];if(FLUID(t)){wet=true;break}if(SOLID(t)){if(y>=Y+2)break;return false}}return wet}
/* the same for one painted cell; loose stuff that is still falling does not count as ground */
function wetUnder(X,Y){for(let y=Y;y<Math.min(CH-1,Y+14);y++){const t=T[y*CW+X];if(FLUID(t))return true;if(t&&PH[t]===4)return false}return false}
/* move the liquid in this cell to the top of the pool, so none of it is lost */
function pushOut(t,l,from){const seen=new Set(from),free=j=>T[j]===0||GAS(T[j])&&T[j]!==4;let list=from;
  for(let n=0;list.length&&n<9000;){const next=[];for(const j of list)for(const k of[j-CW,j-1,j+1,j+CW]){if(k<CW||k>=N_-CW||seen.has(k))continue;seen.add(k);n++;if(free(k)&&k!==j+CW){put(k,t,l);return true}if(FLUID(T[k]))next.push(k)}list=next}
  return false}
/* set a square of four cells down in place of whatever liquid is there */
function setSquare(X,Y,t,sink){const q=[Y*CW+X,Y*CW+X+1,(Y+1)*CW+X,(Y+1)*CW+X+1],w=q.map(i=>FLUID(T[i])?[T[i],L[i]]:null);
  for(const i of q)put(i,t);for(const o of w)if(o)pushOut(o[0],o[1],q);
  if(sink&&overWet(X,Y+2)||sink&&w.some(Boolean))SINKING.push({X,Y,t})}
function sinkStep(){for(let n=SINKING.length-1;n>=0;n--){const b=SINKING[n],{X,Y,t}=b,a=Y*CW+X,u=(Y+2)*CW+X;
  const soft=j=>T[j]===0||PH[T[j]]===2||PH[T[j]]===3;
  if(Y>CH-6||[a,a+1,a+CW,a+CW+1].some(i=>T[i]!==t)||!soft(u)||!soft(u+1)){SINKING.splice(n,1);continue}
  if(!FLUID(T[a-CW])&&!FLUID(T[u])&&!FLUID(T[u+1])&&!overWet(X,Y+2)){SINKING.splice(n,1);continue}
  for(let k=0;k<2;k++){const z=T[u+k],l=L[u+k];put(u+k,t);put(a+k,z,l)}b.Y++}}
{const step9=step;step=function(){const r=step9.apply(this,arguments);if(SINKING.length&&!NET.client)sinkStep();return r}}
