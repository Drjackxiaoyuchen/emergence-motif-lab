"""Exact row search for held-out partners. No torus."""
from functools import lru_cache
from itertools import product
from collections import Counter
from pathlib import Path
import json
from joint import step,near
from mine import key
from double import gap

def shapes(n=6,minimum=13):
    @lru_cache(None)
    def valid(a,b,c):
        for x in range(-1,n+1):
            m=(7<<(x-1)) if x>=1 else (3 if x==0 else 1)
            live=x>=0 and bool(b&(1<<x))
            count=sum((r&m).bit_count() for r in (a,b,c))-live
            if live!=(count==3 or live and count==2):return False
        return True
    @lru_cache(None)
    def options(a,b):
        return [c for c in range(1,1<<n) if valid(a,b,c)]
    def extend(rows):
        a,b=rows[-2:]
        size=sum(r.bit_count() for r in rows)
        if size>16:return
        if size>=minimum and valid(a,b,0) and valid(b,0,0) and any(r&1 for r in rows):
            cells=frozenset((x,y) for y,r in enumerate(rows[2:]) for x in range(n) if r>>x&1)
            assert step(cells)==cells
            reached={min(cells)}
            while True:
                expanded=near(reached)&cells
                if expanded==reached:break
                reached=expanded
            if reached==cells:yield cells
        if len(rows)<n+2:
            for c in options(a,b):yield from extend(rows+[c])
    yield from extend([0,0])

def run():
    # Bits for column x occupy position x. Validate center with a symmetric mask.
    source=json.loads(Path('results/substitute.json').read_text())
    b=frozenset(map(tuple,source['ship']))
    core=frozenset(map(tuple,source['core']))
    flip=lambda a:frozenset((y,x) for x,y in a)
    d={(0,0)}
    stats=Counter()
    hits=[]
    controls=[]
    distinct=set()
    for v in shapes():
        stats['oriented']+=1
        distinct.add(key(v))
        for x,y in product(range(-7,5),repeat=2):
            a=frozenset((i+x,j+y) for i,j in v)
            if a&d or gap(a,b)!=2:continue
            target=a|b
            if step(target)!=target:continue
            stats['raw']+=1
            if sorted(a)>sorted(flip(a)):continue
            stats['unique']+=1
            predicted=core<=a or flip(core)<=a
            stats['core']+=predicted
            c=target|d
            seen=set()
            for t in range(1,129):
                seen.add(c)
                c=step(c)
                if c==target:
                    stats['return']+=1
                    hits.append(dict(partner=sorted(a),time=t,core=predicted))
                    break
                if not c or c in seen:
                    stats['empty' if not c else 'other']+=1
                    break
            else:stats['unresolved']+=1
            if predicted and c!=target:controls.append(sorted(a))
    print(stats,len(distinct),Counter((h['time'],h['core']) for h in hits))
    Path('results/heldout.json').write_text(json.dumps(dict(stats=stats,classes=len(distinct),hits=hits,controls=controls))+'\n')
if __name__=='__main__':run()
