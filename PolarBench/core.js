'use strict';
// F tensor power, row vectors, no bit reversal
function transform(u){
  const x = u.slice();
  for(let s=1;s<x.length;s*=2)
    for(let i=0;i<x.length;i++)
      if(i&s) x[i-s] ^= x[i];
  return x;
}
function build(n){
  if(![4,8,16].includes(n)) throw RangeError('N');
  // BEC(0.5) design, increasing erasure probability
  let z=[0.5];
  while(z.length<n) z=z.flatMap(p=>[2*p-p*p,p*p]);
  const info=z.map((_,i)=>i).sort((a,b)=>z[a]-z[b]).slice(0,n/2);
  const words=Array.from({length:2**info.length},(_,m)=>{
    const u=Array(n).fill(0);
    info.forEach((i,j)=>u[i]=(m>>j)&1);
    return transform(u);
  });
  return {info,words};
}
function nearest(y,words){
  const v=y.map(t=>t*Math.SQRT2);
  let best=Infinity, winner;
  for(const c of words){
    let d=0;
    for(let i=0;i<v.length;i++){
      const r=v[i]-c[i];
      d+=(r-2*Math.round(r/2))**2;
      if(d>=best) break;
    }
    if(d<best){ best=d; winner=c; }
  }
  return v.map((t,i)=>(winner[i]+2*Math.round((t-winner[i])/2))/Math.SQRT2);
}
function normal(seed){
  let x=seed;
  function uniform(){
    x^=x<<13; x^=x>>>17; x^=x<<5;
    return (x>>>0)/4294967296;
  }
  return ()=>Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform());
}
function run(n,frames,seed,sigma){
  if(!Number.isInteger(frames)||frames<1||frames>20000||
     !Number.isInteger(seed)||seed<1||seed>4294967295||
     !Number.isFinite(sigma)||sigma<0||sigma>2) throw RangeError('invalid parameters');
  const {words}=build(n), rand=normal(seed);
  let grid=0,polar=0;
  const start=performance.now();
  for(let j=0;j<frames;j++){
    const y=Array.from({length:n},()=>sigma*rand());
    if(y.some(t=>Math.round(t)!==0)) grid++;
    if(nearest(y,words).some(t=>t!==0)) polar++;
  }
  return {n,frames,seed,sigma,grid,polar,gridFER:grid/frames,polarFER:polar/frames,
    totalMs:+(performance.now()-start).toFixed(2)};
}
if(typeof module!=='undefined') module.exports={build,transform,nearest,run};
