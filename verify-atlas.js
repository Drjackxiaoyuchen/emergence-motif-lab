const assert=require('node:assert/strict')
const fs=require('node:fs')
const {cases,simulate}=require('./atlas')
const {W,H,step}=require('./worlds')
const readme=fs.readFileSync('README.md','utf8')
assert.equal(new Set(cases.map(c=>c[0])).size,20)
const last={}
for(const entry of cases){
 const [id,,,n]=entry
 assert(readme.includes('/#'+id+')'))
 const {frames,box:[x,y,w,h]}=simulate(entry)
 assert.equal(frames.length,n+1)
 if(typeof entry[6]!=='number')assert(x>0&&y>0&&x+w<W&&y+h<H,id)
 const p={trade:156,pulsar:3,pentadecathlon:15,toad:2,beacon:2}[id]
 if(p)assert.equal(frames.findIndex((b,i)=>i>0&&b.every((v,j)=>v===frames[0][j])),p)
 const extinction={collision:44,diehard:130,hive:3}[id]
 if(extinction)assert.equal(frames.findIndex(b=>!b.includes(1)),extinction)
 if(['joint','pair-a','pair-b','block'].includes(id)){
  const fixed=frames.at(-1)
  assert.deepEqual(step(fixed),fixed)
  assert.equal(frames.findIndex(b=>b.every((v,j)=>v===fixed[j])),{joint:3,'pair-a':3,'pair-b':4,block:1}[id])
  assert.equal(fixed.reduce((a,b)=>a+b),id==='block'?4:13)
 }
 last[id]=n
}
console.log('Verified',Object.keys(last).length,'atlas cases')
