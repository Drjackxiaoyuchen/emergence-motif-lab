const {run,metrics}=require('./cycle')
const assert=require('node:assert/strict')
function assess(g,dt=.05,cut=false,loads=[.65,1.35],kicks=[0]){
 const tests=loads.flatMap(d=>kicks.map(k=>metrics(run(3,[g,0,0],d,k,cut,dt))))
 return {g,pass:tests.every(v=>v.pass),worstError:Math.max(...tests.map(v=>v.error)),minFlow:Math.min(...tests.map(v=>v.flow))}
}
const grid=Array.from({length:13},(_,g)=>assess(g))
const winner=grid.find(r=>r.pass).g
const broken=assess(winner,.05,true)
const validation=assess(winner,.025,false,[.65,.8,1,1.2,1.35],[-.3,0,.3])
assert(!grid[8].pass&&!grid[0].pass&&!broken.pass&&validation.pass)
for(const g of [0,8,winner])for(const d of [.65,1.35]){
 const b=run(3,[g,0,0],d).at(-1).x[1]
 assert(Math.abs(b-(3+g)/(1+2*d+g))<1e-6)
}
console.log(JSON.stringify({grid,broken,validation},null,2))
