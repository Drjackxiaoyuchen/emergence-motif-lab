// Change the source of an instantaneous transfer while holding total stock fixed.
const {metrics}=require('./cycle')
const {trial}=require('./delay')
const assert=require('node:assert/strict')
function simulate(g,d,k,dt,cut,donor){
 const x=[1,1,1], rows=[], lag=Math.round(.21875/dt)
 for(let i=0;i<=16/dt;i++){
  const t=i*dt
  if(t===2){x[donor]-=k;x[1]+=k}
  const sense=rows[i-lag]?.x[1]??1
  const f=[x[0],Math.min(3*x[1],Math.max(0,(t<2?1:d)*x[1]+g*(sense-1))),cut?0:x[2]]
  rows.push({t,x:x.slice(),f})
  for(let j=0;j<3;j++)x[j]+=dt*(f[(j+2)%3]-f[j])
 }
 return metrics(rows)
}
const tests=[]
for(const dt of [1/640,1/1280])for(const donor of [0,2]){
 for(const [g,cut] of [[0,false],[5.9,false],[6,false],[5.9,true]]){
  const cases=[]
  for(const d of [.65,.7,.85,.95,1.05,1.15,1.3,1.35])for(const k of [-.45,-.225,.225,.45]){
   const m=simulate(g,d,k,dt,cut,donor)
   if(!donor)assert.deepEqual(m,trial(g,d,k,.21875,dt,cut))
   cases.push({d,k,...m})
  }
  tests.push({dt,donor,g,cut,passes:cases.filter(c=>c.pass).length,cases})
 }
}
assert(tests.every(v=>!v.cut||!v.passes))
console.log(JSON.stringify(tests,null,2))
