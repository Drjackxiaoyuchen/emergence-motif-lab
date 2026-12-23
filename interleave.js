// Freeze the outlet law and test loads between the original levels.
const {simulate}=require('./quantize')
const assert=require('node:assert/strict')
const results=[]
for(const dt of [1/640,1/1280]){
 for(const levels of [0,256,280,294,295,296,320,512,null]){
  for(const cut of [false,true]){
   const cases=[]
   for(const d of [.6501,.651,.655,.675,.775,.90,1,1.10,1.225,1.325,1.3499]){
    for(const k of [-.375,.375])cases.push({d,k,...simulate(d,k,levels,dt,cut)})
   }
   const passed=cases.filter(c=>c.pass).length
   if(cut)assert.equal(passed,0)
   else console.error(dt,levels,passed,Math.max(...cases.map(r=>r.error)),Math.max(...cases.map(r=>r.spread)))
   results.push({dt,levels,cut,passed,cases})
  }
 }
}
console.log(JSON.stringify(results,null,2))
