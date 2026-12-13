// Independent Life implementation. Sweep a padded bounding rectangle.
function life(board) {
  const points = [...board].map(k => k.split(',').map(Number))
  const xs = points.map(p=>p[0]), ys = points.map(p=>p[1])
  const next = new Set()
  const x1=Math.max(...xs)+1, y1=Math.max(...ys)+1
  for(let y=Math.min(...ys)-1; y<=y1; y++){
    for(let x=Math.min(...xs)-1; x<=x1; x++){
      let n=0
      for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++){
        if((i!==x||j!==y)&&board.has(i+','+j))n++
      }
      const k=x+','+y
      if(n===3||(n===2&&board.has(k)))next.add(k)
    }
  }
  return next
}
function initial(){
  return {outside:90,inside:0,spent:0,imported:0,converted:0,exported:0,recycled:0}
}
// Disjoint pools, each transition uses stocks at the beginning of the tick.
// Counts represent conserved abstract cargo units. No AFK values enter this model.
function transport(s,open){
  const a=open?Math.min(s.outside,6):0
  const b=Math.min(s.inside,3), c=Math.min(s.spent,1), d=Math.min(s.spent-c,2)
  return {outside:s.outside-a+c,inside:s.inside+a-b+d,spent:s.spent+b-c-d,
          imported:s.imported+a,converted:s.converted+b,exported:s.exported+c,recycled:s.recycled+d}
}
if(typeof module==='object')module.exports={life,initial,transport}
