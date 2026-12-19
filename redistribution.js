const {trial}=require('./delay')
const assert=require('node:assert/strict')
function run(g,lag,dt,cut=false){
 const rows=[]
 for(const d of [.65,.7,.85,.95,1.05,1.15,1.3,1.35]){
  for(const kick of [-.45,-.225,.225,.45]){
   const m=trial(g,d,kick,lag,dt,cut)
   rows.push({d,kick,...m})
  }
 }
 const worst=rows.reduce((a,b)=>a.spread>b.spread?a:b)
 return {g,lag,dt,cut,passed:rows.filter(r=>r.pass).length,worst,
         error:Math.max(...rows.map(r=>r.error)),floor:Math.min(...rows.map(r=>r.flow))}
}
const checks=[]
for(const lag of [.2125,.21875]){
 for(const dt of [1/640,1/1280]){
  for(const g of [0,5.9,6])checks.push(run(g,lag,dt))
  checks.push(run(5.9,lag,dt,true))
 }
}
assert(checks.filter(x=>x.cut).every(x=>!x.passed))
console.log(JSON.stringify(checks,null,2))
