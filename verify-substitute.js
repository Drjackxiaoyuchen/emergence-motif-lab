const assert=require('node:assert/strict')
const {life}=require('./model')
const {hits,ship}=require('./results/substitute.json')
const old=require('./results/joint.json').results[0]
const toSet=pts=>new Set(pts.map(p=>p.join(',')))
const diff=(a,b)=>new Set([...a,...b].filter(k=>a.has(k)!==b.has(k)))
const refs=require('./results/double.json').hits.map(h=>h.toggle.map(([x,y])=>[2-y,2-x]))
refs.unshift([[0,0]])
function replay(a,d,t){
 const target=toSet(a.concat(ship))
 assert.deepEqual(life(target),target)
 let b=diff(target,toSet(d))
 const trace=[]
 for(let i=0;i<t;i++){
  const change=diff(target,b)
  assert(change.size)
  trace.push([...change].sort())
  b=life(b)
 }
 for(let i=0;i<=8;i++){
  assert.deepEqual(b,target)
  b=life(b)
 }
 for(const c of [a,ship]){
  assert(trace.some(row=>row.some(p=>toSet(c).has(p))))
 }
 return trace
}
const known=refs.map((d,i)=>replay(old.a,d,i===2?4:3))
assert.equal(hits.length,78)
const groups=new Map()
for(const h of hits){
 const trace=replay(h.a,h.d,h.t)
 const k=JSON.stringify(h.a)
 if(!groups.has(k))groups.set(k,new Set())
 const j=known.findIndex(row=>JSON.stringify(row)===JSON.stringify(trace))
 assert(j>=0)
 groups.get(k).add(j)
}
assert.equal(groups.size,26)
assert([...groups.values()].every(g=>g.size===3))
console.log(groups.size,'partners, all three activity traces matched')
