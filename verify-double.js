const assert=require('node:assert/strict')
const {life}=require('./model')
const {hits}=require('./results/double.json')
const ref=require('./results/joint.json').results[0]
const cells=points=>new Set(points.map(p=>p.join(',')))
const base=cells([...ref.a,...ref.b])
const previous=[new Set([...base,'0,0'])]
while(previous.length<4) previous.push(life(previous.at(-1)))
assert.deepEqual(previous[3],base)
assert.deepEqual(hits.map(h=>h.t),[3,4])
function replay(c,h){
 const target=cells(c), start=new Set(target)
 for(const p of h.toggle.map(p=>p.join(','))){
  if(!start.delete(p))start.add(p)
 }
 const frames=[],seen=new Set()
 let board=start
 for(let i=0;i<=128;i++){
  frames.push(board)
  if(board.size===target.size&&[...board].every(x=>target.has(x)))return [frames,['return',i]]
  const id=[...board].sort().join(';')
  if(seen.has(id))return [frames,['other',i]]
  seen.add(id)
  board=life(board)
 }
 return [frames,['timeout',128]]
}
const output=hits.map(h=>{
 const [frames,result]=replay([...h.a,...h.b],h)
 assert.deepEqual(result,['return',h.t])
 assert.deepEqual([h.a,h.b].map(c=>replay(c,h)[1]),h.alone)
 for(const c of [h.a,h.b])assert(frames.some(b=>c.some(p=>!b.has(p.join(',')))))
 let last=frames.at(-1)
 for(let k=0;k<8;k++){last=life(last);assert.deepEqual(last,frames.at(-1))}
 const aligned=frames.map(b=>cells([...b].map(k=>{
  const [x,y]=k.split(',').map(Number)
  return [2-y,2-x]
 })))
 const match=h.t===3?2:1
 for(let i=0;i<=h.t;i++){
  const j=i+3-h.t
  if(i>=match)assert.deepEqual(aligned[i],previous[j])
  else if(j>=0)assert.notDeepEqual(aligned[i],previous[j])
 }
 return aligned
})
console.log(JSON.stringify([previous,...output].map(row=>row.map(b=>[...b].map(k=>k.split(',').map(Number))))))
