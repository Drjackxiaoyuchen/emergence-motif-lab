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
function check(a,g,b,osc=true,phase=0,n=64){
 const blink=[b,step(new Set(b))]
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
for(const [id,[a,b,g,status,t]] of rows.entries()){
 const v=check(enc(a),enc(g),enc(b))
 assert.deepEqual(v.slice(0,2),[status,t])
 if(v[2]){
  const alone=check(enc(a),enc(g),enc(b),false)
  const alt=check(enc(a),enc(g),enc(b),true,1,256).slice(0,2)
  hits.push({id,status,t,alt,same:JSON.stringify(alone)===JSON.stringify(v)})
 }
}
console.log(JSON.stringify(hits,null,2))
const [boat,toad,glider]=rows[1965].slice(0,3).map(enc)
const origin=new Set(enc([[-11,-9],[-10,-8],[-12,-7],[-11,-7],[-10,-7]]))
function incoming(t){
 let s=origin
 const d=Math.floor(t/4)
 for(let i=0;i<t-4*d;i++)s=step(s)
 return [...s].map(x=>x+1025*d)
}
assert.equal(key(incoming(30)),key(glider))
for(const b of [toad,[...step(new Set(toad))],[]]){
 let s=new Set([...boat,...b,...origin])
 for(let i=0;i<30;i++)s=step(s)
 assert.equal(key(s),key([...boat,...b,...glider]))
}
for(const part of [boat,toad]){
 let s=new Set([...part,...glider])
 for(let t=1;t<=256;t++){
  s=step(s)
  assert.notEqual(key(s),key(t%2?step(new Set(part)):part))
 }
}
for(const {n,start,free,exact,final} of require('./results/train.json')){
 let s=new Set(enc(start)),ok=true
 const checks=[]
 for(let t=0;t<=7*n+34;t++){
  if(t<=30||t>=34&&(t-34)%n===0){
   const ref=new Set([...boat,...(t%2?step(new Set(toad)):toad)])
   for(let k=t<=30?0:1+(t-34)/n;k<8;k++)for(const x of incoming(t-k*n))ref.add(x)
   if(t<=30)ok=ok&&key(s)===key(ref)
   else checks.push(key(s)===key(ref))
  }
  if(t<7*n+34)s=step(s)
 }
 assert.deepEqual([ok,checks,key(s)],[free,exact,key(enc(final))])
}
