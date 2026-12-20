const assert=require('node:assert/strict')
const {rows}=require('./results/phase.json')
const enc=a=>a.map(([x,y])=>x+y*1024)
const key=s=>[...s].sort((x,y)=>x-y).join(',')
const blink=[[-1,0,1],[-1024,0,1024]]
function step(s){
 const counts=new Map(),out=new Set()
 for(const p of s)for(const d of [-1025,-1024,-1023,-1,1,1023,1024,1025])
  counts.set(p+d,1+(counts.get(p+d)||0))
 for(const [p,n] of counts)if(n===3||n===2&&s.has(p))out.add(p)
 return out
}
function check(a,g,osc=true,phase=0,n=64){
 const ref=[blink[phase],blink[1-phase]].map(x=>new Set([...a,...(osc?x:[])]))
 for(let p=0;p<2;p++)assert.equal(key(step(ref[p])),key(ref[1-p]))
 let s=new Set([...ref[0],...g])
 assert.equal(s.size,ref[0].size+5)
 if(osc&&!phase)assert.notEqual(key(step(s)),key(new Set([...ref[1],...step(new Set(g))])))
 const past=new Set(),trace=[]
 for(let i=1;i<=n;i++){
  past.add(key(s))
  s=step(s)
  const r=ref[i%2]
  trace.push([key([...s].filter(x=>!r.has(x))),key([...r].filter(x=>!s.has(x)))])
  const offset=key(s)===key(r)?0:key(s)===key(ref[1-i%2])?1:-1
  if(offset!==-1){
   for(let j=1;j<=8;j++){
    s=step(s)
    assert.equal(key(s),key(ref[(i+j+offset)%2]))
   }
   return [offset?'shift':'return',i,trace]
  }
  if(!s.size||past.has(key(s)))return [s.size?'repeat':'empty',i]
 }
 return ['limit',n]
}
const hits=[]
for(const [id,[a,g,status,t]] of rows.entries()){
 const v=check(enc(a),enc(g))
 assert.deepEqual(v.slice(0,2),[status,t])
 if(v[2]){
  const alone=check(enc(a),enc(g),false)
  const alt=check(enc(a),enc(g),true,1,256).slice(0,2)
  hits.push({id,status,t,alt,same:JSON.stringify(alone)===JSON.stringify(v)})
 }
}
console.log(JSON.stringify(hits,null,2))
