// Sparse, unbounded replay of each complete trajectory and matched interventions.
const assert=require('node:assert/strict')
const {cases}=require('./results/wider.json')
const {ship,hits}=require('./results/substitute.json')
const point=([x,y])=>x+1024*y
const offsets=[-1025,-1024,-1023,-1,1,1023,1024,1025]
function step(b){
 const n=new Map(),out=new Set()
 for(const p of b)for(const d of offsets)n.set(p+d,(n.get(p+d)||0)+1)
 for(const [p,count] of n)if(count===3||count===2&&b.has(p))out.add(p)
 return out
}
function diff(a,b){return [...new Set([...a,...b])].filter(k=>a.has(k)!==b.has(k)).sort((x,y)=>x-y)}
const base=new Set(ship.concat(hits[0].a).map(point))
let old=new Set([...base,0])
const trace=[]
for(let t=0;t<=3;t++){trace.push(diff(old,base));old=step(old)}
const repairs=[]
for(const [id,h] of cases.entries()){
 const target=new Set(ship.concat(h.a).map(point))
 assert.deepEqual(step(target),target)
 let b=new Set([...target,0]),outcome='timeout',t=0
 const seen=new Set()
 for(;t<=128;t++){
  const delta=diff(b,target)
  if(h.known)assert.deepEqual(delta,trace[t])
  if(h.flag[0]===t){
   const p=point(h.flag.slice(1))
   assert.notEqual(delta.includes(p),trace[t].includes(p))
   let changed=new Set(b)
   if(!changed.delete(p))changed.add(p)
   for(let j=t;j<=128;j++){
    if(!diff(changed,target).length){repairs.push({id,step:j});break}
    if(!changed.size)break
    changed=step(changed)
   }
  }
  if(!delta.length){
   outcome='return'
   for(let k=0;k<8;k++){b=step(b);assert.deepEqual(b,target)}
   break
  }
  const sig=delta.join(',')
  if(!b.size||seen.has(sig)){outcome=b.size?'repeat':'empty';break}
  seen.add(sig)
  if(t<128)b=step(b)
 }
 assert.equal(outcome,h.outcome)
 assert.equal(Math.min(t,128),h.t)
 assert.equal(!h.flag.length,h.known)
}
console.log(JSON.stringify(repairs))
