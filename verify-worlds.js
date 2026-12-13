const assert = require('node:assert/strict')
const {W,H,shape,seed,step,empty,stamp} = require('./worlds')
function evolve(board,n,wrap=false){
 for(let i=0;i<n;i++)board=step(board,wrap)
 return board
}
for(const [name,period,dx,dy] of [
 ['pulsar',3,0,0],['toad',2,0,0],['beacon',2,0,0],
 ['glider',4,1,1],['ship',4,-2,0]
]){
 const start=empty(),end=empty()
 stamp(start,name,50,50)
 stamp(end,name,50+dx,50+dy)
 assert.deepEqual(evolve(start,period),end,name)
}
const fleet=seed(1)
let current=fleet
for(let i=1;i<=156;i++){
 current=step(current,true)
 assert.equal(current.every((v,k)=>v===fleet[k]),i===156)
}
assert.deepEqual(step(seed(3)),seed(3))
const city=seed(0),later=evolve(city,180)
for(const [x,y] of shape('source',25.5,13))assert.equal(later[y*W+x],1)
for(const wrap of [true,false]){
 const board=seed(2)
 for(let x=0;x<W;x+=2)board[x]=board[x+W*(H-1)]=1
 const next=step(board,wrap)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let n=0
  for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
   if(i===x&&j===y)continue
   if(wrap||i>=0&&j>=0&&i<W&&j<H)n+=board[(i+W)%W+W*((j+H)%H)]
  }
  assert.equal(next[x+y*W],n===3?1:n===2?board[x+y*W]:0)
 }
}
console.log('World checks passed')
