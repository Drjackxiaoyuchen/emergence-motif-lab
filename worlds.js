(function(root){
const W=208,H=128
const pieces={
 glider:['.O.','..O','OOO'],
 block:['OO','OO'],
 beacon:['OO..','OO..','..OO','..OO'],
 toad:['.OOO','OOO.'],
 hive:['.OO.','O..O','.OO.'],
 ship:['.O..O','O....','O...O','OOOO.'],
 acorn:['.O.....','...O...','OO..OOO'],
 spark:['.OO','OO.','.O.'],
 bridge:['OO..','O.O.','.O.O','..OO'],
 pulsar:['..OOO...OOO..','.............','O....O.O....O','O....O.O....O','O....O.O....O','..OOO...OOO..','.............','..OOO...OOO..','O....O.O....O','O....O.O....O','O....O.O....O','.............','..OOO...OOO..'],
 source:['........................O...........','......................O.O...........','............OO......OO............OO','...........O...O....OO............OO','OO........O.....O...OO..............','OO........O...O.OO....O.O...........','..........O.....O.......O...........','...........O...O....................','............OO......................']
}
function shape(id,x,y,r=0){
 const rows=pieces[id],cells=[]
 rows.forEach((row,j)=>[...row].forEach((v,i)=>{
  if(v!== 'O')return
  let a=i-(rows[0].length-1)/2,b=j-(rows.length-1)/2
  for(let k=0;k<r;k++) [a,b]=[-b,a]
  cells.push([Math.round(x+a),Math.round(y+b)])
 }))
 return cells
}
function empty(){return new Uint8Array(W*H)}
function stamp(b,id,x,y,r=0,value=1){
 for(const [a,d] of shape(id,x,y,r))if(a>=0&&a<W&&d>=0&&d<H)b[a+d*W]=value
}
function seed(id){
 const b=empty()
 const add=(name,x,y,r=0)=>stamp(b,name,103.5+x,63.5+y,r)
 function reflect(name,x,y){
  for(const [a,d] of shape(name,x,y))for(const i of [a,W-1-a])for(const j of [d,H-1-d])b[i+W*j]=1
 }
 function town(x,y){
  add('pulsar',x,y)
  for(const u of [-1,1])for(const v of [-1,1])add('bridge',x+u*10,y+v*10)
 }
 if(id===0){
  reflect('source',25.5,13)
  reflect('pulsar',27,51)
  reflect('pulsar',64,16)
  reflect('bridge',13,38)
  reflect('toad',14,30)
  reflect('beacon',27,38)
  reflect('hive',53,11)
  reflect('beacon',52,23)
  reflect('bridge',72,31)
  reflect('hive',86,17)
  reflect('block',16,60)
  reflect('block',39,58)
  reflect('toad',95,35)
  reflect('bridge',96,10)
  reflect('beacon',12,53)
  reflect('block',83,24)
  reflect('hive',34,29)
  reflect('bridge',45,45)
  reflect('beacon',52,54)
  town(0,0)
  add('pulsar',0,-42);add('pulsar',0,42)
  for(const d of [-1,1]){add('beacon',0,d*23);add('toad',d*16,0)}
 }else if(id===1){
  for(let row=-1;row<=1;row++){
   const y=row*42
   for(let col=-2;col<=2;col++){
    const x=col*40
    town(x,y)
    add('beacon',x-17,y,1);add('hive',x+16,y-6);add('toad',x+16,y+6)
   }
  }
  for(const y of [-61,-21,21]){
   for(let k=0;k<8;k++)add('ship',-96+k*26,y,y===-21?2:0)
  }
 }else if(id===2){
  for(const x of [-80,-40,0,40,80])for(const y of [-44,0,44]){
   if(x||y)town(x,y)
  }
  add('acorn',0,0)
  for(let r=0;r<4;r++)add('spark',Math.round(23*Math.cos(r*Math.PI/2)),Math.round(23*Math.sin(r*Math.PI/2)),r)
 }else{
  for(let x=9;x<W-5;x+=10)for(let y=9;y<H-5;y+=10){
   const tile=(x+y)%40===18?'block':'bridge'
   stamp(b,tile,x,y)
  }
 }
 return b
}
function step(b,wrap=false){
 const next=empty()
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x
  let n=0
  if(x&&x<W-1&&y&&y<H-1){
   n=b[i-1]+b[i+1]+b[i-W-1]+b[i-W]+b[i-W+1]+b[i+W-1]+b[i+W]+b[i+W+1]
  }else{
   for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++){
    if(!a&&!d)continue
    if(wrap)n+=b[(x+a+W)%W+((y+d+H)%H)*W]
    else n+=b[x+a>=0&&x+a<W?i+a+d*W:-1]||0
   }
  }
  next[i]=+(n===3||n===2&&b[i])
 }
 return next
}
const api={W,H,pieces,shape,stamp,step,seed,empty}
if(typeof module==='object')module.exports=api
else root.Worlds=api
})(globalThis)
