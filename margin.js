const {trial,score}=require('./delay')
const assert=require('node:assert/strict')
const grid=[]
for(const lag of [0,.2,.225,.25]){
 for(let i=116;i<=124;i++)grid.push(score(i/20,lag,.003125))
}
const checks=[]
for(const g of [5.85,5.9,5.95,6])for(const lag of [0,.2,.225,.25]){
 for(const dt of [.00625,.003125,.0015625]){
  const x=score(g,lag,dt,true)
  const cut=trial(g,.65,0,lag,dt,true)
  assert(!cut.pass&&cut.flow===0)
  checks.push(x)
 }
}
assert(!score(0,0,.003125).pass)
console.log(JSON.stringify({grid,checks},null,2))
