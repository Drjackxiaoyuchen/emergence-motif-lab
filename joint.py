"""Unbounded Life. A single-site insult to two unlike still lifes."""
from collections import Counter
from itertools import product
import json
from paired import parse, variants, step

def signature(a,b,p):
    def encode(c,s,t,flip):
        return tuple(sorted((s*(x-p[0]),t*(y-p[1])) if not flip else
                            (s*(y-p[1]),t*(x-p[0])) for x,y in c))
    return min(
        tuple(encode(c,s,t,f) for c in (a,b))
        for s,t,f in product((-1,1),(-1,1),(False,True)))

def near(c):
    return {(x+i,y+j) for x,y in c for i,j in product(range(-1,2),repeat=2)}

def test(target,initial,a,b):
    board=initial
    seen=set()
    loss=[False,False]
    for t in range(129):
        if board==target:return 'return',t,loss
        if not board:return 'empty',t,loss
        if board in seen:return 'other',t,loss
        seen.add(board)
        for i,c in enumerate((a,b)):
            loss[i]|=not c<=board
        if t<128:board=step(board)
    return 'timeout',128,loss

def scan():
    shapes=list(map(parse,['oo/oo','.oo./o..o/.oo.','oo./o.o/.o.','oo../o.o./..o./..oo','.o./o.o/.o.','.oo./o..o/.o.o/..o.','oo./o.o/.oo']))
    assert all(step(a)==a for a in shapes)
    cases=set()
    counts=Counter()
    for i,a in enumerate(shapes):
        for other in shapes[i+1:]:
            for v in variants(other):
                for x,y in product(range(-5,6),repeat=2):
                    b=frozenset((u+x,w+y) for u,w in v)
                    if a&b or step(a|b)!=a|b:continue
                    if not near(a)&near(b):continue
                    for p in near(a)|near(b):
                        counts['raw']+=1
                        cases.add(signature(a,b,p))
    results=[]
    delta=frozenset([(0,0)])
    for aa,bb in sorted(cases):
        a,b=frozenset(aa),frozenset(bb)
        target=a|b
        outcome,t,loss=test(target,target^delta,a,b)
        counts[outcome]+=1
        if outcome!='return' or t==1:continue
        alone=[test(c,c^delta,c,c)[:2] for c in (a,b)]
        results.append(dict(a=aa,b=bb,t=t,loss=loss,alone=alone))
    print(counts,len(cases),len(results))
    print(Counter(tuple(x[0] for x in r['alone']) for r in results))
    with open('results/joint.json','w') as out:
        json.dump(dict(counts=counts,unique=len(cases),results=results),out)
        out.write('\n')
if __name__=='__main__':scan()
