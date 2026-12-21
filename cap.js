// Bound only the correction, leaving the physical outlet limit unchanged.
const {metrics}=require('./cycle')
const {trial}=require('./delay')
const assert=require('node:assert/strict')
function simulate(d,k,cap,dt,cut){
 let a=1,b=1,c=1
 const rows=[]
 for(let i=0;i<=16/dt;i++){
  const t=i*dt
  if(t===2){a-=k;b+=k}
  const correction=Math.max(-cap,Math.min(cap,5.86*(b-1)))
  const v=Math.min(3*b,Math.max(0,(t>=2?d:1)*b+correction))
  const w=cut?0:c
  rows.push({t,x:[a,b,c],f:[a,v,w]})
  ;[a,b,c]=[a+dt*(w-a),b+dt*(a-v),c+dt*(v-w)]
 }
 return metrics(rows)
}
const tests=[]
for(const dt of [1/640,1/1280]){
 for(const [cap,cut] of [[0,false],[.29,false],[.2925,false],[.295,false],[.30,false],[10,false],[.30,true]]){
  const cases=[]
  for(const d of [.65,.7,.85,.95,1.05,1.15,1.3,1.35])for(const k of [-.45,-.225,.225,.45]){
   const m=simulate(d,k,cap,dt,cut)
   if(cap===10||cap===0)assert.deepEqual(m,trial(cap?5.86:0,d,k,0,dt))
   cases.push({d,k,...m})
  }
  const passed=cases.filter(x=>x.pass).length
  tests.push({dt,cap,cut,passed,cases})
  console.error(dt,cap,cut,passed,Math.max(...cases.map(x=>x.error)))
 }
}
console.log(JSON.stringify(tests,null,2))
