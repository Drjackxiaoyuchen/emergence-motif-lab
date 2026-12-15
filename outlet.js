// Same closed three-stock ring, B deviation acts on B -> C instead.
const {metrics,run}=require('./cycle')
const assert=require('node:assert/strict')
function outlet(g,d,k,dt,cut=false){
 let a=1,b=1,c=1
 const rows=[]
 for(let i=0;i<=16/dt;i++){
  const t=i*dt
  if(i===2/dt){a-=k;b+=k}
  const v=Math.min(3*b,Math.max(0,(t>=2?d:1)*b+g*(b-1)))
  const w=cut?0:c
  rows.push({t,x:[a,b,c],f:[a,v,w]})
  ;[a,b,c]=[a+dt*(w-a),b+dt*(a-v),c+dt*(v-w)]
 }
 return rows
}
function check(g,mode,extra=false){
 const cases=[]
 for(const d of extra?[.65,.8,1,1.2,1.35]:[.65,1.35]){
  for(const k of extra?[-.3,0,.3]:[0]){
   const dt=extra?.025:.05
   const rows=mode==='inlet'?run(3,[g,0,0],d,k,false,dt):outlet(g,d,k,dt,mode==='cut')
   if(mode==='outlet'){
    const expected=(3+2*g)/(1+2*d+2*g)
    assert(Math.abs(rows.at(-1).x[1]-expected)<1e-6)
    if(!g)assert.deepEqual(rows,run(3,[0,0,0],d,k,false,dt))
   }
   cases.push(metrics(rows))
  }
 }
 return {mode,g,pass:cases.every(x=>x.pass),error:Math.max(...cases.map(x=>x.error)),flow:Math.min(...cases.map(x=>x.flow))}
}
const grid=Array.from({length:13},(_,g)=>check(g,'outlet'))
const win=grid.find(r=>r.pass).g
const cut=check(win,'cut')
const validation=check(win,'outlet',true)
const previous=check(12,'inlet')
assert(!grid[0].pass&&!cut.pass&&validation.pass&&previous.pass)
console.log(JSON.stringify({grid,cut,validation,previous},null,2))
