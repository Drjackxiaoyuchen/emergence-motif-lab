const {score}=require('./delay')
const assert=require('node:assert/strict')
const rows=[]
for(const g of [0,5.85,5.9,5.95,6]){
 for(let i=32;i<=36;i++){
  const lag=i/160
  for(const dt of [1/320,1/640,1/1280]){
   const fit=score(g,lag,dt)
   const valid=score(g,lag,dt,true)
   const broken=score(g,lag,dt,false,true)
   assert(!broken.pass&&broken.minFlow===0)
   if(!g)assert(!fit.pass&&!valid.pass)
   rows.push({fit,valid,broken})
  }
 }
}
console.log(JSON.stringify(rows))
