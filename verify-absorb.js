const assert=require('node:assert/strict')
const trials=require('./results/absorb.json')
const encode=a=>a.map(([x,y])=>x+1024*y)
const ids=s=>[...s].sort((x,y)=>x-y).join(',')
function step(s){
 const c=new Map()
 for(const p of s)for(const d of [-1025,-1024,-1023,-1,1,1023,1024,1025]){
  c.set(p+d,(c.get(p+d)||0)+1)
 }
 const out=new Set()
 for(const [p,n] of c)if(n===3||n===2&&s.has(p))out.add(p)
 return out
}
function run(a,b,g,n){
 const target=new Set([...a,...b])
 assert.equal(ids(step(target)),ids(target))
 let s=new Set([...target,...g])
 assert.equal(s.size,target.size+5)
 const past=new Set(),lost=new Set()
 for(let i=1;i<=n;i++){
  past.add(ids(s))
  s=step(s)
  for(const p of target)if(!s.has(p))lost.add(p)
  if(ids(s)===ids(target)){
   for(let j=0;j<8;j++){s=step(s);assert.equal(ids(s),ids(target))}
   return [a.some(p=>lost.has(p))&&b.some(p=>lost.has(p))?'both':lost.size?'single':'intact',i]
  }
  if(!s.size||past.has(ids(s)))return [s.size?'repeat':'empty',i]
 }
 return ['limit',n]
}
let joint=[], ablations=[]
for(const [i,[u,v,w,status,t]] of trials.entries()){
 const [a,b,g]=[u,v,w].map(encode)
 assert.deepEqual(run(a,b,g,48),[status,t])
 if(['both','single','intact'].includes(status)){
  const alone=[a,b].map(z=>run(z,[],g,128))
  ablations.push({i,alone})
  if(alone.every(([r])=>['repeat','empty','limit'].includes(r)))joint.push({i,status,t,alone})
 }
}
console.log(JSON.stringify({joint,ablations},null,2))
