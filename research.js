const {run,metrics}=require('./cycle')
const fs=require('node:fs'), assert=require('node:assert/strict')
const training=[[.75,0],[1.25,0]]
const holdout=[[.8,-.3],[1.2,.3],[.75,.3],[1.25,-.3],[1,-.3],[1,.3]]
function check(g,tests,dt=.05,cut=false){
 const cases=tests.map(([d,k])=>metrics(run(g.length,g,d,k,cut,dt)))
 return {pass:cases.every(c=>c.pass),maxError:Math.max(...cases.map(c=>c.error)),minFlow:Math.min(...cases.map(c=>c.flow))}
}
const result={training,holdout,networks:[]}
for(const n of [2,3]){
 const all=[]
 for(let mask=0;mask<2**n;mask++){
  for(let gain=mask?1:0;gain<=(mask?12:0);gain++){
   const g=Array.from({length:n},(_,i)=>mask>>i&1?gain:0)
   const fit=check(g,training)
   all.push({g,links:g.filter(Boolean).length,fit})
  }
 }
 const passing=all.filter(r=>r.fit.pass).sort((a,b)=>a.links-b.links||Math.max(...a.g)-Math.max(...b.g))
 const winner=passing[0].g
 const validation=check(winner,holdout),halfStep=check(winner,training.concat(holdout),.025)
 const passive=check(Array(n).fill(0),training),broken=check(winner,training,.05,true)
 assert(validation.pass&&halfStep.pass&&!passive.pass&&!broken.pass)
 // Independent steady solution for the selected inlet-only, unsaturated rule.
 assert(winner.slice(1).every(v=>v===0))
 for(const [d,k] of training.concat(holdout)){
  const steady=(n+winner[0])/(1+(n-1)*d+winner[0])
  const f=run(n,winner,d,k).at(-1)
  assert(Math.abs(f.x[1]-steady)<1e-6)
  assert(f.f.every(v=>Math.abs(v-d*steady)<1e-6))
 }
 const record={n,scanned:all.length,passing:passing.length,winner,validation,halfStep,passive,broken}
 console.log(record)
 result.networks.push({...record,all})
}
fs.writeFileSync('results/cycles.json',JSON.stringify(result,null,2)+'\n')
