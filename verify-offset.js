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
const trials=require('./results/offset.json').rows
const origin=new Set(enc([[-11,-9],[-10,-8],[-12,-7],[-11,-7],[-10,-7]]))
const totals={},extended=[]
for(const [id,[coords,status,t,loss]] of trials.entries()){
 const b=enc(coords),target=new Set([...boat,...b])
 assert.equal(key(step(target)),key(target))
 let s=new Set([...target,...origin]),v=origin
 for(let i=0;i<30;i++){
  s=step(s)
  v=step(v)
  assert.equal(key(s),key([...target,...v]))
 }
 assert.equal(key(v),key(glider))
 const seen=new Map()
 let touched=false
 for(let i=0;i<=256;i++){
  const k=key(s)
  const p=i-seen.get(k)
  const endpoint=k===key(target)?'return':!s.size?'empty':p===1?'fixed':p>1?'cycle':'limit'
  if(i>96&&(endpoint!=='limit'||i===256)){
   assert.notEqual(endpoint,'return')
   extended.push([id,endpoint,i])
   break
  }
  if(endpoint!=='limit'||i===96){
   assert.deepEqual([endpoint,i,touched],[status,t,loss])
   if(endpoint==='cycle'){
    assert.equal(p,2)
    for(let j=0;j<8;j++)s=step(s)
    assert.equal(key(s),k)
   }
   if(endpoint!=='limit')break
  }
  if(i<96)touched ||= b.some(q=>!s.has(q))
  seen.set(k,i)
  s=step(s)
 }
 totals[status]=(totals[status]||0)+1
}
console.error(totals)
console.log(JSON.stringify(extended))
