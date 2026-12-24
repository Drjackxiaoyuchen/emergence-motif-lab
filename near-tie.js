// Stress a correction step equal to the strict flow-spread limit.
const {simulate}=require('./quantize')
const assert=require('node:assert/strict')
const results=[]
for(const dt of [1/640,1/1280,1/1920]){
 for(const levels of [0,294,295,296,512,null])for(const cut of [false,true]){
  const cases=[]
  for(const j of [30,120,210])for(const epsilon of [0,.0001,.001]){
   const b=1+(j+.5)*.001/5.86
   const d=((3-b)/2-.001*(j+epsilon))/b
   for(const k of [-.375,.375])cases.push({j,epsilon,d,k,...simulate(d,k,levels,dt,cut)})
  }
  const passed=cases.filter(v=>v.pass).length
  if(cut)assert.equal(passed,0)
  else console.error(dt,levels,passed,[0,.0001,.001].map(e=>cases.filter(r=>r.epsilon===e&&r.pass).length))
  results.push({dt,levels,cut,passed,cases})
 }
}
console.log(JSON.stringify(results,null,2))
