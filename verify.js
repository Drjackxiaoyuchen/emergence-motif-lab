const assert=require('node:assert/strict')
const {life,initial,transport}=require('./model')
const clocks=require('./results/clocks.json')
const summary=require('./results/summary.json')
const sig=b=>[...b].sort().join(';')
assert.equal(summary.outcomes.clock,clocks.length)
assert.equal(Object.values(summary.outcomes).reduce((a,b)=>a+b),summary.symmetry_classes)
assert.equal(new Set(clocks.map(m=>JSON.stringify(m.seed))).size,clocks.length)
const pulsar = new Set()
for(const i of [2,3,4,8,9,10])for(const j of [0,5,7,12]){
  pulsar.add(i+','+j)
  pulsar.add(j+','+i)
}
const glider=new Set(['1,0','2,1','0,2','1,2','2,2'])
assert.deepEqual(life(life(life(life(glider)))),new Set(['2,1','3,2','1,3','2,3','3,3']))
let matched=0
for(const m of clocks){
  const states=[],seen=new Set()
  let board=new Set(m.seed.map(p=>p.join(',')))
  for(let i=0;i<m.delay+m.period;i++){
    assert(!seen.has(sig(board)))
    seen.add(sig(board))
    states.push(board)
    board=life(board)
  }
  assert.deepEqual(board,states[m.delay])
  for(const [bits,p] of Object.entries(m.readouts)){
    assert.equal(bits,states.slice(m.delay).map(b=>Number(b.has(p.join(',')))).join(''))
  }
  if(m.period===3){
    const ps=[...board].map(k=>k.split(',').map(Number))
    const x=Math.min(...ps.map(p=>p[0])),y=Math.min(...ps.map(p=>p[1]))
    assert.deepEqual(new Set(ps.map(([a,b])=>(a-x)+','+(b-y))),pulsar)
    matched++
  }
}
console.log('Independently replayed',clocks.length,'seeds. Exact period-3 Pulsar matches:',matched)
for(const gate of ['closed','pulse','open']){
  let s=initial()
  for(let t=0;t<90;t++){
    s=transport(s,gate==='open'||(gate==='pulse'&&t%3===1))
    assert.equal(s.outside+s.inside+s.spent,90)
    assert.equal(s.inside,s.imported+s.recycled-s.converted)
    assert.equal(s.spent,s.converted-s.recycled-s.exported)
    assert.equal(s.outside,90-s.imported+s.exported)
    assert(Object.values(s).every(v=>v>=0))
  }
  if(gate==='closed')assert.deepEqual(s,initial())
  console.log(gate,s)
}
// Replay the actual nine-cell seed, including its initial silent interval.
const m=clocks[0],sensor=m.readouts['010'].join(',')
let b=new Set(m.seed.map(p=>p.join(','))),s=initial(),first=-1
for(let t=0;t<90;t++){
  if(first===-1&&b.has(sensor))first=t
  s=transport(s,b.has(sensor))
  assert.equal(s.outside+s.inside+s.spent,90)
  b=life(b)
}
assert.equal(first,35)
assert.deepEqual(s,{outside:29,inside:58,spent:3,imported:114,converted:161,exported:53,recycled:105})
console.log('Integrated gate at tick 90:',s)
