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
const trials=require('./results/early.json').rows
const origin=new Set(enc([[-11,-9],[-10,-8],[-12,-7],[-11,-7],[-10,-7]]))
function verify(b,a,launch){
 const target=new Set([...a,...b])
 assert.equal(key(step(target)),key(target))
 let s=new Set([...target,...origin]),v=origin
 for(let i=0;i<launch;i++){
  s=step(s)
  v=step(v)
  if(a.length)assert.equal(key(s),key([...target,...v]))
 }
 if(a.length)assert.notEqual(key(step(s)),key([...target,...step(v)]))
 const seen=new Map()
 let mask=0
 for(let i=0;i<=96;i++){
  const k=key(s)
  const p=i-seen.get(k)
  const r=k===key(target)?'return':!s.size?'empty':p===1?'fixed':p>1?'cycle':'limit'
  if(r!=='limit'||i===96){
   if(p>1){
    for(let j=0;j<p;j++)s=step(s)
    assert.equal(key(s),k)
   }
   return [r,i,mask,p||0]
  }
  if(b.some(x=>!s.has(x)))mask|=1
  if(a.some(x=>!s.has(x)))mask|=2
  seen.set(k,i)
  s=step(s)
 }
}
const control=[]
for(const [coords,launch,status,t,mask] of trials){
 const b=enc(coords)
 assert.deepEqual(verify(b,boat,launch).slice(0,3),[status,t,mask])
 control.push(verify(b,[],launch))
}
console.log(JSON.stringify(control))
