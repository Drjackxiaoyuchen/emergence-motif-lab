"""Can a stationary neighbor replace the toad at contact 1965?"""
from train import z,a,g,incoming,rle
from heldout import shapes
from mine import key,step
from absorb import shift
from collections import Counter
from pathlib import Path
import json

def trace(base):
    s=z|base|g
    ref=z|base
    for i in range(5):
        yield (s-ref,ref-s)
        s,ref=step(s),step(ref)

def scan():
    stats=Counter()
    classes=set()
    candidates=set()
    rows=[]
    witness=list(trace(a))
    for s in shapes(6,4):
        stats['oriented']+=1
        classes.add(key(s))
        for x,y in s:
            if x!=0:continue
            for j in (2,3,4):
                stats['raw']+=1
                candidates.add(shift(s,0,j-y))
    for b in sorted(candidates,key=lambda v:(len(v),sorted(v))):
        target=z|b
        if step(target)!=target:
            stats['unstable']+=1
            continue
        s=target|g
        seen=set()
        result='limit'
        for t in range(1,65):
            seen.add(s)
            s=step(s)
            if s==target:
                result='same' if list(trace(b))==witness else 'other'
                break
            if not s or s in seen:
                result='repeat' if s else 'empty'
                break
        stats[result]+=1
        rows.append([sorted(b),result,t])
    examples=[]
    for endpoint in ("repeat","empty","limit"):
        i=next(i for i,row in enumerate(rows) if row[1]==endpoint)
        examples.append(f"#C Static trial {i} {endpoint}\n"+rle(z|g|frozenset(rows[i][0])))
    Path("results/support-rle.txt").write_text("".join(examples))
    stats.update(classes=len(classes),unique=len(candidates))
    print(stats)
    Path('results/support.json').write_text(json.dumps(dict(stats=stats,rows=rows),separators=(',',':'))+'\n')
if __name__=='__main__':scan()
