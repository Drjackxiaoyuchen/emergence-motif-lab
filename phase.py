"""Phase-aware absorption test for a blinker beside a still life."""
from paired import parse,variants,step
from absorb import shift
from collections import Counter
from itertools import product
from pathlib import Path
import json

def flip(s):
    return frozenset((y,x) for x,y in s)

horizontal=frozenset([(-1,0),(0,0),(1,0)])
blink=[horizontal,flip(horizontal)]
def targets():
    for shape in ['oo/oo','.oo./o..o/.oo.','oo./o.o/.o.','oo../o.o./..o./..oo','.o./o.o/.o.','.oo./o..o/.o.o/..o.','oo./o.o/.oo']:
        for v in sorted(variants(parse(shape))):
            for i,j in product(range(-6,7),repeat=2):
                z=shift(v,i,j)
                if min(max(abs(x-u),abs(y-w)) for x,y in z for u,w in horizontal|blink[1])!=2:continue
                if all(step(z|blink[p])==z|blink[1-p] for p in range(2)):yield z

def launch(lane):
    g=shift(parse('.o./..o/ooo'),-12,-12+lane)
    for t in range(84):
        ng=step(g)
        yield g,ng,t
        g=ng

def test(z,p,g):
    s=z|blink[p]|g
    seen=set()
    for t in range(1,65):
        seen.add(s)
        s=step(s)
        q=(p+t)%2
        if s==z|blink[q]:return 'return',t
        if s==z|blink[1-q]:return 'shift',t
        if not s:return 'empty',t
        if s in seen:return 'repeat',t
    return 'limit',64

def scan():
    lanes=[list(launch(i)) for i in range(-6,7)]
    seen=set()
    counts=Counter()
    data=[]
    for z in targets():
        counts['placements']+=1
        for p,frames in product(range(2),lanes):
            for g,ng,t in frames:
                if max(x for x,y in g)<-8:continue
                q=(p+t)%2
                if step(g|z|blink[q])!=ng|z|blink[1-q]:break
            else:
                counts['miss']+=1
                continue
            counts['contact']+=1
            # The blinker center fixes translation. Reflect to horizontal at contact.
            a,b=(flip(z),flip(g)) if q else (z,g)
            if (a,b) in seen:continue
            seen.add((a,b))
            result,n=test(a,0,b)
            counts[result]+=1
            data.append([sorted(a),sorted(b),result,n])
    print(len(data),counts,flush=True)
    Path('results/phase.json').write_text(json.dumps(dict(counts=counts,rows=data),separators=(',',':'))+'\n')
if __name__=='__main__':scan()
