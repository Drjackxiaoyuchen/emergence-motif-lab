const {life}=require('./model')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const data=require('./results/joint.json')
const [hit]=data.results
assert.equal(data.results.length,1)
const cells=pts=>new Set(pts.map(p=>p.join(',')))
const a=cells(hit.a), b=cells(hit.b), target=new Set([...a,...b])
const add=c=>new Set([...c,'0,0'])
for(const c of [a,b,target])assert.deepEqual(life(c),c)
function trial(c){
 let x=add(c)
 const seen=new Set()
 for(let i=0;i<=128;i++){
  if(x.size===c.size&&[...x].every(p=>c.has(p)))return ['return',i]
  const key=[...x].sort().join(';')
  if(seen.has(key))return ['other',i]
  seen.add(key)
  x=life(x)
 }
 return ['timeout',128]
}
assert.deepEqual(trial(target),['return',3])
assert.deepEqual([trial(a),trial(b)],hit.alone)
// LifeWiki Ship catalyst example in the same orientation and origin.
let ref=new Set([...target,'5,-3','5,-2','5,-1','4,-1'])
let state=add(target)
const frames=[]
for(let i=0;i<5;i++)ref=life(ref)
for(let i=0;i<=3;i++){
 frames.push([...state].map(p=>p.split(',').map(Number)))
 if(i>0){
  assert.deepEqual(state,ref)
  ref=life(ref)
 }
 state=life(state)
}
for(const c of [a,b])assert([...c].some(p=>!frames[2].some(q=>q.join(',')===p)))
console.log(JSON.stringify(frames))
