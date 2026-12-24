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
let free=origin
for(let i=0;i<27;i++)free=step(free)
const inputs=require('node:fs').readFileSync('results/once-rle.txt','utf8').trim().split('\n')
for(const {i,clean,secondPopulation} of require('./results/once.json')){
 const [b,l]=trials[i]
 assert.equal(l,27)
 const points=[]
 for(const [y,line] of inputs.splice(0,3)[2].split('!')[0].split('$').entries())
  for(const [x,ch] of [...line].entries())if(ch==='o')points.push([x,y])
 const first=new Set([...boat,...free,...enc(b)])
 const both=[...first,...[...free].map(p=>p-10250)]
 const shift=Math.min(...both)-Math.min(...enc(points))
 let s=new Set(enc(points).map(p=>p+shift)),single=first,alone=new Set([...boat,...free])
 assert.equal(key(s),key(both))
 for(let j=0;j<=296;j++){
  if(j<=clean){
   assert.equal(key(single)===key(boat),j===clean)
   assert.deepEqual(boat.filter(p=>!single.has(p)),j===4?[3069]:[])
  }
  if(j>=40){
   assert.equal(key(s),key(alone))
   assert.notEqual(key(s),key(boat))
   alone=step(alone)
  }
  if(j===56)assert.equal(s.size,secondPopulation)
  s=step(s)
  single=step(single)
 }
}
assert.equal(inputs.length,0)
