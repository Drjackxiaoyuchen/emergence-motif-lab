// Same shocks as donor.js, removing storage of past measurements.
const {trial}=require('./delay')
const assert=require('node:assert/strict')
const output=[]
for(const dt of [1/640,1/1280]){
 for(const [g,lag,cut] of [[0,0,false],[5.84,0,false],[5.85,0,false],[5.86,0,false],[5.9,0,false],[5.9,.21875,false],[5.86,0,true]]){
  const rows=[]
  for(const d of [.65,.7,.85,.95,1.05,1.15,1.3,1.35])for(const k of [-.45,-.225,.225,.45]){
   const m=trial(g,d,k,lag,dt,cut)
   const steady=1+(1-d)/(.5+d+g)
   if(!lag&&!cut)assert(Math.abs(m.error-Math.abs(steady-1))<.00001)
   rows.push({d,k,...m})
  }
  const passes=rows.filter(r=>r.pass).length
  output.push({dt,g,lag,cut,passes,rows})
  console.error(dt,g,lag,cut,passes,Math.max(...rows.map(r=>r.error)))
 }
}
console.log(JSON.stringify(output,null,2))
