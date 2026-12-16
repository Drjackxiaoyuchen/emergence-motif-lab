(function(root){
const w=typeof module==='object'?require('./worlds'):root.Worlds
const {W,H,step,shape,seed}=w
const joint=typeof module==='object'?require('./results/joint.json'):/*JOINT*/null
const double=typeof module==='object'?require('./results/double.json'):/*DOUBLE*/null
const parse=s=>s.split('/').flatMap((r,y)=>[...r].flatMap((v,x)=>v==='o'?[[x,y]]:[]))
const pieces=id=>shape(id,0,0)
const g=parse('.o./..o/ooo')
const repair=h=>[...h.a,...h.b].filter(([x,y])=>!h.toggle.some(([i,j])=>x===i&&y===j)).concat(h.toggle.filter(([x,y])=>![...h.a,...h.b].some(([i,j])=>x===i&&y===j)))
const cases=[
 ['citadel','The Citadel','Systems',360,21,'Four sources send gliders toward the middle. Follow the first pair until they collide.',0],
 ['trade','Trade Winds','Systems',156,15,'Watch three lanes of spaceships pass fifteen pulsars. Every cell returns to its starting state at step 156.',1],
 ['frontier','The Frontier','Systems',480,24,'Four R-pentominoes surround an Acorn. See which pulsars survive as the five regions expand.',2],
 ['pulsar','Pulsar','Rhythm',12,3,'Watch the four quadrants contract and expand together. The whole pattern repeats every three steps.',pieces('pulsar')],
 ['pentadecathlon','Pentadecathlon','Rhythm',30,6,'Two gaps in a long spine open and close. Count fifteen steps between identical shapes.',parse('..o....o../oo.oooo.oo/..o....o..')],
 ['toad','Toad','Rhythm',8,2,'Six live cells switch between two staggered rows and an open ring.',pieces('toad')],
 ['beacon','Beacon','Rhythm',8,2,'Two blocks touch at a corner. Only the two cells closest to each other blink.',pieces('beacon')],
 ['glider','Glider','Motion',64,8,'After four steps the same five-cell shape appears one square farther along the diagonal.',g],
 ['lwss','Lightweight spaceship','Motion',80,12,'Follow the leading edge. This ship travels two squares horizontally every four steps.',pieces('ship')],
 ['source','Gosper glider gun','Motion',180,15,'The central regions return to their original state every thirty steps and release another glider.',pieces('source')],
 ['collision','Mutual annihilation','Collision',50,8,'Two reflected gliders approach head-on. At step 44 the last live cells disappear.',g.concat(g.map(([x,y])=>[22-x,22-y]))],
 ['cross','Crossing paths','Collision',72,8,'Change the angle of approach. What remains after two diagonal paths intersect?',g.concat(g.map(([x,y])=>[22-x,y]))],
 ['acorn','Acorn','Growth',320,18,'Seven cells start a cascade. Scrub backward to see where the first distant cluster came from.',pieces('acorn')],
 ['diehard','Diehard','Growth',138,10,'A long burst of activity ends with an empty field at generation 130.',parse('......o./oo....../.o...ooo')],
 ['r','R-pentomino','Growth',180,14,'Five cells unfold into shifting clusters. Look for gliders leaving the active region.',pieces('spark')],
 ['block','Missing corner','Repair',4,1,'Three neighbors restore the missing corner of a block in a single update.',parse('.o/oo')],
 ['hive','Broken beehive','Repair',5,1,'Delete one cell from this beehive and every cell disappears in three steps.',parse('.o/..o/o.o/.o')],
 ['joint','Joint recovery','Repair',6,1,'An extra cell disturbs a ship beside an eater. Both lose cells and recover together at step three.',repair({...joint.results[0],toggle:[[0,0]]})],
 ['pair-a','Two changes A','Repair',6,1,'One cell moves. At step two this field joins the known recovery sequence, then returns at step three.',repair(double.hits[0])],
 ['pair-b','Two changes B','Repair',7,1,'A different move reaches the single-site disturbance after one step. The pair is restored at step four.',repair(double.hits[1])]
]
function simulate(entry){
 const [id,,,limit,,,p]=entry
 const system=typeof p==='number'
 const initial=system?seed(p):w.empty()
 if(!system)for(const [x,y] of p)initial[x+98+(y+54)*W]=1
 const frames=[initial]
 let x0=W,y0=H,x1=0,y1=0
 for(let t=0;t<=limit;t++){
  const b=frames[t]
  for(let i=0;i<b.length;i++)if(b[i]){
   const x=i%W,y=Math.floor(i/W)
   x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
  }
  if(t<limit)frames.push(step(b,id==='trade'))
 }
 return {frames,box:system?[0,0,W,H]:[x0,y0,x1-x0+1,y1-y0+1]}
}
const api={cases,simulate}
if(typeof module==='object')module.exports=api
else root.Atlas=api
})(globalThis)
