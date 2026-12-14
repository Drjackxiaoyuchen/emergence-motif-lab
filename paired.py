"""Symmetric two-catalyst search, unbounded Conway Life."""
from mine import key, step, normalized
from collections import Counter
from pathlib import Path
import json

def variants(b):
    return {normalized((a*x,c*y) for x,y in v) for v in (b,[(y,x) for x,y in b])
            for a in (1,-1) for c in (1,-1)}

def parse(rows):
    return frozenset((x,y) for y,r in enumerate(rows.split('/')) for x,v in enumerate(r) if v=='o')

def scan():
    seeds=['ooo','.oo/oo./.o.','ooo/o.o/o.o','.o./ooo/o.o','o../ooo/.oo','oo/o.']
    cats=['oo/oo','.oo./o..o/.oo.','oo./o.o/.o.','oo../o.o./..o./..oo','.o./o.o/.o.']
    placements=set()
    for cat in cats:
        b=parse(cat)
        assert step(b)==b
        for v in variants(b):
            for x in range(-7,7):
                for y in range(-7,7):
                    a=frozenset((i+x,j+y) for i,j in v)
                    if all(max(abs(i),abs(j))<=7 for i,j in a):placements.add(a)
    counted=Counter()
    starts=set()
    for a in placements:
        for reflect in (lambda x,y:(-x,y),lambda x,y:(x,-y),lambda x,y:(-x,-y),lambda x,y:(y,x)):
            c=frozenset(reflect(*p) for p in a)
            if a&c or step(a|c)!=a|c:continue
            for rows in seeds:
                b=frozenset((i-1,j-1) for i,j in parse(rows))
                if b&(a|c):continue
                counted['raw']+=1
                starts.add(key(a|c|b))
    counted['starts']=len(starts)
    hits={}
    trials=[]
    for start in sorted(starts):
        b=frozenset(start)
        history={}
        for t in range(49):
            if not b:
                counted['empty']+=1
                break
            if b in history:
                p=t-history[b]
                counted['period '+str(p)]+=1
                if p>=3:
                    phases=list(history)[-p:]
                    obj=min(map(key,phases))
                    trials.append(dict(seed=start,period=p,delay=t-p))
                    hits.setdefault(obj,dict(seed=start,object=obj,period=p,delay=t-p))
                break
            history[b]=t
            if t<48:b=step(b)
        else:counted['timeout']+=1
    result=dict(counts=counted,trials=trials,orbits=list(hits.values()))
    print(counted,len(hits))
    if trials:
        b=set(trials[0]['seed'])
        w,h=[max(axis)+1 for axis in zip(*b)]
        body='$'.join(''.join('o' if (x,y) in b else 'b' for x in range(w)).rstrip('b') for y in range(h))+'!'
        Path('results/paired.rle').write_text(f'x = {w}, y = {h}, rule = B3/S23\n'+'\n'.join(body[i:i+65] for i in range(0,len(body),65))+'\n')
    Path('results/paired.json').write_text(json.dumps(result)+'\n')
if __name__=='__main__':scan()
