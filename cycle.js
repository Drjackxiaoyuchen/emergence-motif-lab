// Conserved, driven ring. State units are normalized stocks, time is dimensionless.
function run(n, gains, load, kick=0, cut=false, dt=0.05){
  const x=Array(n).fill(1), frames=[]
  for(let k=0;k<=Math.round(16/dt);k++){
    const t=k*dt, active=t>=2
    if(k===Math.round(2/dt)){x[0]-=kick;x[1]+=kick}
    const f=x.map((v,i)=>{
      if(cut && i===n-1)return 0
      const wanted=v*(active&&i===1?load:1)+gains[i]*(1-x[(i+1)%n])
      return Math.max(0,Math.min(3*v,wanted))
    })
    frames.push({t,x:[...x],f})
    x.forEach((v,i)=>x[i]=v+dt*(f[(i+n-1)%n]-f[i]))
  }
  return frames
}
function metrics(rows){
  const tail=rows.filter(r=>r.t>=12)
  const error=Math.max(...tail.map(r=>Math.abs(1-r.x[1])))
  const flow=Math.min(...tail.flatMap(r=>r.f))
  const spread=Math.max(...tail.map(r=>Math.max(...r.f)-Math.min(...r.f)))
  const drift=Math.max(...rows.map(r=>Math.abs(r.x.reduce((a,b)=>a+b,0)-r.x.length)))
  const floor=Math.min(...rows.flatMap(r=>r.x))
  return {error,flow,spread,drift,floor,pass:error<=.05+1e-10&&flow>=.25&&spread<.001&&drift<1e-10&&floor>=0}
}
if(typeof module==='object')module.exports={run,metrics}
