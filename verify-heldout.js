const assert=require('node:assert/strict')
const {life}=require('./model')
const {core,ship,hits:ref}=require('./results/substitute.json')
const {hits,controls}=require('./results/heldout.json')
const cells=a=>new Set(a.map(p=>p.join(',')))
const diff=(a,b)=>[...new Set([...a,...b])].filter(p=>a.has(p)!==b.has(p)).sort()
function replay(a){
 if(!core.every(p=>cells(a).has(p.join(','))))a=a.map(([x,y])=>[y,x])
 assert(core.every(p=>cells(a).has(p.join(','))))
 const target=cells(a.concat(ship))
 assert.deepEqual(life(target),target)
 let b=new Set([...target,'0,0'])
 const trace=[]
 for(let t=0;t<=128;t++){
  if(t<=3)trace.push(diff(target,b))
  if(!diff(target,b).length){
   for(let i=0;i<8;i++){b=life(b);assert.deepEqual(b,target)}
   return {trace,t}
  }
  b=life(b)
 }
 return {trace,t:null}
}
const known=replay(ref[0].a)
assert.equal(known.t,3)
assert.equal(hits.length,6)
for(const h of hits)assert.deepEqual(replay(h.partner),known)
const counts={}
for(const a of controls){
 const {trace,t}=replay(a)
 assert.equal(t,null)
 const i=trace.findIndex((row,i)=>row.join(';')!==known.trace[i].join(';'))
 const sites=diff(new Set(trace[i]),new Set(known.trace[i]))
 const label=i+' '+sites.join(' ')
 counts[label]=(counts[label]||0)+1
}
console.log(counts)
assert.deepEqual(counts,{'3 -2,-3':12,'3 -1,-3 -2,-3':4,'2 -1,-2 -2,-2':2})
