const assert=require('node:assert/strict');
const {build,transform,nearest,run}=require('./core');
for(const n of [4,8,16]){
  const {words}=build(n);
  assert.equal(new Set(words.map(String)).size,2**(n/2));
  for(const w of words){
    assert.deepEqual(transform(transform(w)),w);
    const p=w.map((b,i)=>(b+2*(i%3-1))/Math.SQRT2);
    assert.deepEqual(nearest(p,words),p);
  }
  assert.equal(run(n,100,1,0).polar,0);
}
assert.throws(()=>run(8,10,0,.2));
assert.deepEqual(build(4).info,[3,2]);
// Independent finite search in [-2,2]^4 for |y_i| < 0.7
const valid=new Set(build(4).words.map(String));
const points=[];
for(let j=0;j<625;j++){
  const a=[0,1,2,3].map(i=>Math.floor(j/5**i)%5-2);
  if(valid.has(String(a.map(t=>t&1)))) points.push(a.map(t=>t/Math.SQRT2));
}
for(let j=1;j<=100;j++){
  const y=[1,2,3,4].map(i=>.69*Math.sin(i*j));
  const dist=p=>p.reduce((s,t,i)=>s+(t-y[i])**2,0);
  assert.ok(Math.abs(dist(nearest(y,build(4).words))-Math.min(...points.map(dist)))<1e-12);
}
const sample=()=>run(8,500,42,.3).polar;
assert.equal(sample(),sample());
console.log('PASS');
