// Compare quantized corrections with the continuous bounded outlet law.
const {metrics}=require('./cycle')
const {trial}=require('./delay')
const assert=require('node:assert/strict')
function simulate(d,k,levels,dt,cut){
 let a=1,b=1,c=1
 const rows=[]
 for(let i=0;i<=16/dt;i++){
  const t=i*dt
  if(t===2){a-=k;b+=k}
  const desired=Math.max(-.295,Math.min(.295,5.86*(b-1)))
  const correction=levels===null?desired:levels===0?0:.295*Math.round(desired*levels/.295)/levels
  const v=Math.min(3*b,Math.max(0,(t>=2?d:1)*b+correction))
  const w=cut?0:c
  rows.push({t,x:[a,b,c],f:[a,v,w]})
  ;[a,b,c]=[a+dt*(w-a),b+dt*(a-v),c+dt*(v-w)]
 }
 return metrics(rows)
}
if(module.parent)module.exports={simulate}
else {
const tests=[]
for(const dt of [1/640,1/1280]){
 for(const levels of [0,1,2,4,8,16,32,64,128,256,512,null])for(const cut of [false,true]){
  const cases=[]
  for(const d of [.65,.7,.85,.95,1.05,1.15,1.3,1.35])for(const k of [-.45,-.225,.225,.45]){
   const m=simulate(d,k,levels,dt,cut)
   if(levels===0&&!cut)assert.deepEqual(m,trial(0,d,k,0,dt))
   cases.push({d,k,...m})
  }
  const passed=cases.filter(x=>x.pass).length
  tests.push({dt,levels,cut,passed,cases})
  if(!cut)console.error(dt,levels,passed,Math.max(...cases.map(x=>x.spread)))
 }
}
console.log(JSON.stringify(tests,null,2))
}
