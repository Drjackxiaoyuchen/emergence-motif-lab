// Test a fixed history of B readings. Delay adds memory, not material stocks.
const assert=require('node:assert/strict')
const {metrics}=require('./cycle')
function trial(g,d,k,lag,dt,cut=false){
 const rows=[]
 let a=1,b=1,c=1
 const steps=Math.round(lag/dt)
 for(let i=0;i<=16/dt;i++){
  const t=i*dt
  if(i===2/dt){a-=k;b+=k}
  const sense=steps===0?b:(rows[i-steps]?.x[1]??1)
  const v=Math.min(3*b,Math.max(0,(t>=2?d:1)*b+g*(sense-1)))
  const w=cut?0:c
  rows.push({t,x:[a,b,c],f:[a,v,w]})
  ;[a,b,c]=[a+dt*(w-a),b+dt*(a-v),c+dt*(v-w)]
 }
 return metrics(rows)
}
function score(g,lag,dt,extra=false,cut=false){
 const cases=[]
 for(const d of extra?[.65,.8,1,1.2,1.35]:[.65,1.35]){
  for(const k of extra?[-.3,0,.3]:[0])cases.push(trial(g,d,k,lag,dt,cut))
 }
 return {g,lag,dt,pass:cases.every(x=>x.pass),error:Math.max(...cases.map(x=>x.error)),
  minFlow:Math.min(...cases.map(x=>x.flow)),spread:Math.max(...cases.map(x=>x.spread))}
}
if(module.parent)module.exports={trial,score}
else {
const grid=[]
for(let j=0;j<=8;j++)for(let g=0;g<=12;g++)grid.push(score(g,j/20,.05))
for(const r of require('./results/outlet.json').grid){
 const v=grid[r.g]
 assert(v.pass===r.pass&&v.error===r.error&&v.minFlow===r.flow)
}
const validation=grid.filter(v=>v.g===6).flatMap(v=>[.05,.025,.0125,.00625,.003125].map(dt=>score(6,v.lag,dt,true)))
const cut=grid.filter(v=>v.g===6).map(v=>score(6,v.lag,.05,false,true))
assert(cut.every(x=>!x.pass&&x.minFlow===0))
console.log(JSON.stringify({grid,validation,cut},null,2))
}
