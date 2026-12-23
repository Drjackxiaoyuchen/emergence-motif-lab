// At a rounding boundary, set demand close to balance on the lower setting.
const {simulate}=require('./quantize')
const assert=require('node:assert/strict')
const tests=[]
for(const dt of [1/640,1/1280])for(const design of [280,294]){
 const loads=[30,120,210].map(j=>{
  const b=1+(j+.5)*.295/design/5.86
  return ((3-b)/2-.295*(j+.001)/design)/b
 })
 for(const levels of [0,256,280,294,295,296,320,512,null])for(const cut of [false,true]){
  const cases=[]
  for(const d of loads)for(const k of [-.375,.375])cases.push({d,k,...simulate(d,k,levels,dt,cut)})
  const passed=cases.filter(v=>v.pass).length
  if(cut)assert.equal(passed,0)
  else if(dt===1/1280)console.error(design,levels,passed,Math.max(...cases.map(r=>r.spread)))
  tests.push({dt,design,levels,cut,passed,cases})
 }
}
console.log(JSON.stringify(tests,null,2))
