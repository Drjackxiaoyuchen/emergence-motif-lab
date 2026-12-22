const assert=require('node:assert/strict')
const {rows}=require('./results/toad.json')
const enc=a=>a.map(([x,y])=>x+y*1024)
const key=s=>[...s].sort((x,y)=>x-y).join(',')

function step(s){
 const counts=new Map(),out=new Set()
 for(const p of s)for(const d of [-1025,-1024,-1023,-1,1,1023,1024,1025])
  counts.set(p+d,1+(counts.get(p+d)||0))
 for(const [p,n] of counts)if(n===3||n===2&&s.has(p))out.add(p)
 return out
}
const [boat,toad,glider]=rows[1965].slice(0,3).map(enc)
const stationary=require('./results/support.json').rows
const periodic=require('./results/rotating.json').rows
function replay(b,r,t,period){
 const s0=new Set(b)
 assert.equal(key(step(step(s0))),key(s0))
 assert.equal(key(step(s0))!==key(s0),period)
 const ref=[new Set([...boat,...b]),new Set([...boat,...step(s0)])]
 for(let i=0;i<2;i++)assert.equal(key(step(ref[i])),key(ref[1-i]))
 let s=new Set([...ref[0],...glider])
 const seen=new Set()
 for(let i=1;i<=64;i++){
  seen.add(key(s))
  s=step(s)
  const k=key(s)
  const result=k===key(ref[i%2])?'return':k===key(ref[1-i%2])?'shift':
    !s.size?'empty':seen.has(k)?'repeat':i===64?'limit':null
  if(result){
   assert.deepEqual([result,i],[r,t])
   if(result==='return'){
    assert.equal(key(b),key(toad))
    for(let j=1;j<=8;j++){s=step(s);assert.equal(key(s),key(ref[(i+j)%2]))}
   }
   return
  }
 }
}
for(const [b,r,t] of stationary)replay(enc(b),r,t,false)
for(const [,b,r,t] of periodic)replay(enc(b),r,t,true)
let s=new Set([...boat,...toad,...glider])
const counts=[[],[]]
for(let i=0;i<4;i++){
 for(const [j,y] of [2,3].entries()){
  const p=y*1024-1
  assert(!s.has(p))
  counts[j].push([-1025,-1024,-1,1023,1024].filter(d=>s.has(p+d)).length)
  assert(!step(s).has(p))
 }
 s=step(s)
}
assert.deepEqual(counts,[[0,0,2,1],[1,1,3,2]])
const allowed=counts.map(c=>[0,1,2,3].filter(k=>c.every(n=>n+k!==3)))
assert.deepEqual(allowed,[[0],[3]])
console.log(stationary.length,periodic.length,counts,allowed)
const cap=require('./results/cap.json')
for(const run of require('./results/quantize.json')){
 if(run.cut)assert.equal(run.passed,0)
 if(!run.cut&&run.levels===null)assert.deepEqual(run.cases,
  cap.find(c=>c.dt===run.dt&&c.cap===.295&&!c.cut).cases)
}
