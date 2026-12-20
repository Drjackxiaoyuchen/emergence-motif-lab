"""Diagonal glider absorption by pairs of still lifes, unbounded B3/S23."""
from paired import parse,variants,step,key
from itertools import product
from collections import Counter
import json
from pathlib import Path

def shift(s,i,j):
    return frozenset((x+i,y+j) for x,y in s)

def targets():
    shapes=list(map(parse,['oo/oo','.oo./o..o/.oo.','oo./o.o/.o.','oo../o.o./..o./..oo','.o./o.o/.o.','.oo./o..o/.o.o/..o.','oo./o.o/.oo']))
    out={}
    for i,a in enumerate(shapes):
        for z in shapes[i:]:
            for v in variants(z):
                for x,y in product(range(-5,6),repeat=2):
                    b=shift(v,x,y)
                    if min(max(abs(u-r),abs(w-s)) for u,w in a for r,s in b)!=2:continue
                    if step(a|b)!=a|b:continue
                    out.setdefault(key(a|b),(a,b))
    return out

def scan():
    gl=parse('.o./..o/ooo')
    counts=Counter()
    pairs=targets()
    for shape in sorted(pairs):
        a,b=pairs[shape]
        for sign,h,swap in product((-1,1),(-1,1),(0,1)):
            def orient(s):
                return frozenset((sign*y,h*x) if swap else (sign*x,h*y) for x,y in s)
            u,v=orient(a),orient(b)
            target=u|v
            for lane in range(-5,6):
                g=shift(gl,-12,-12+lane)
                for t in range(84):
                    ng=step(g)
                    if step(target|g)!=target|ng:break
                    g=ng
                else:
                    counts['miss']+=1
                    continue
                counts['contact']+=1
                yield u,v,g
    print(len(pairs),counts)

def run():
    seen=set()
    counts=Counter()
    data=[]
    for u,v,g in scan():
        def sig(f):
            x0,y0=map(min,zip(*g))
            return tuple(sorted((y-y0,x-x0) if f else (x-x0,y-y0) for x,y in u|v))+tuple(sorted((y-y0,x-x0) if f else (x-x0,y-y0) for x,y in g))
        k=min(sig(False),sig(True))
        if k in seen:continue
        seen.add(k)
        target=u|v
        s=target|g
        past=set()
        lost=set()
        result='limit'
        for t in range(1,49):
            past.add(s)
            s=step(s)
            lost.update(target-s)
            if s==target:
                result='both' if lost&u and lost&v else 'single' if lost else 'intact'
                break
            if not s or s in past:
                result='repeat' if s else 'empty'
                break
        counts[result]+=1
        data.append([sorted(u),sorted(v),sorted(g),result,t])
    print(len(seen),counts)
    Path('results/absorb.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
if __name__=='__main__':run()
