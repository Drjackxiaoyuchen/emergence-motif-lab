// Independent sparse replay. Integer packing is local to this bounded scan.
// Each case begins near the origin and expands by at most 32 sites per axis.
const point=(x,y)=>x+512*y
const delta=[-513,-512,-511,-1,1,511,512,513]
function advance(b){
 const counts=new Map(),out=new Set()
 for(const k of b)for(const d of delta)counts.set(k+d,(counts.get(k+d)||0)+1)
 for(const [k,n] of counts)if(n===3||n===2&&b.has(k))out.add(k)
 return out
}
const same=(a,b)=>a.size===b.size&&[...a].every(k=>b.has(k))
function cycle(m){
 const frames=[new Set(m.shape.map(([x,y])=>point(x,y)))]
 for(let j=1;j<m.period;j++)frames.push(advance(frames[j-1]))
 if(!same(advance(frames.at(-1)),frames[0]))throw Error('Invalid orbit')
 return frames
}
function replay(frames,[phase,x,y]){
 const site=point(x,y),original=frames[phase],b=new Set(original)
 if(!b.delete(site))throw Error('Invalid deletion')
 const square=[-1,1].some(a=>[-512,512].some(d=>[a,d,a+d].every(o=>original.has(site+o))))
 const damaged=[b]
 let outcome='miss',time=0
 for(;time<=32;time++){
  const current=damaged[time]
  if(!current.size){outcome='empty';break}
  if(same(current,frames[(phase+time)%frames.length])){outcome='exact';break}
  if(frames.some(f=>same(current,f))){outcome='shift';break}
  if(time===32)break
  damaged.push(advance(current))
 }
 return {damaged,outcome,time,square}
}
function check(m){
 const frames=cycle(m),stats=[0,0,0,0]
 if(new Set(m.tests.map(t=>t.slice(0,3).join())).size!==frames.reduce((s,b)=>s+b.size,0))throw Error('Missing case')
 for(const t of m.tests){
  const r=replay(frames,t)
  if(r.outcome!==t[3]||r.time!==t[4])throw Error('Replay mismatch')
  stats[(r.square?0:2)+(r.outcome==='exact'?0:1)]++
 }
 return stats
}
if(typeof module==='object'){
 const data=require('./results/damage.json')
 const totals=data.map(check).reduce((a,b)=>a.map((v,i)=>v+b[i]))
 require('node:assert/strict').deepEqual(totals,[360,24,2,1619])
 console.log('All deletion trajectories matched at first recurrence, extinction or cutoff.',totals)
}
