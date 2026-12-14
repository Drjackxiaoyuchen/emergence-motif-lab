const {life}=require('./model')
const assert=require('node:assert/strict')
const {trials,counts,orbits}=require('./results/paired')
const {shape}=require('./worlds')
const board=arr=>new Set(arr.map(p=>p.join(',')))
function norm(b){
 const pts=[...b].map(p=>p.split(',').map(Number))
 const [x,y]=[0,1].map(i=>Math.min(...pts.map(p=>p[i])))
 return board(pts.map(([i,j])=>[i-x,j-y]))
}
const p=board(shape('pulsar',0,0))
assert.equal(trials.length,counts['period 3'])
assert.equal(orbits.length,1)
const orbit=[p,life(p),life(life(p))]
assert.deepEqual(life(orbit[2]),p)
let recover=0
for(const trial of trials){
 let b=board(trial.seed)
 const seen=new Set()
 for(let t=0;t<trial.delay+3;t++){
  const id=[...b].sort().join(';')
  assert(!seen.has(id))
  seen.add(id)
  b=life(b)
 }
 const first=b
 let match=false
 for(let t=0;t<3;t++){
  if(b.size===48){
   assert.deepEqual(norm(b),norm(p))
   match=true
  }
  b=life(b)
 }
 assert(match)
 assert.deepEqual(first,b)
}
let total=0
for(let i=0;i<3;i++)for(const cell of orbit[i]){
 total++
 let b=new Set(orbit[i])
 b.delete(cell)
 for(let t=1;t<=32;t++){
  b=life(b)
  const c=orbit[(t+i)%3]
  if(c.size===b.size&&[...c].every(v=>b.has(v))){recover++;break}
 }
}
console.log({replays:trials.length,total,recover})
