"""Two-site recovery around the ship, with an eater facing it at matched distances."""
from itertools import combinations, product
from collections import Counter
from joint import step, near, test, variants
import json

def gap(a,b):
    return min(max(abs(x-u),abs(y-v)) for x,y in a for u,v in b)

def key(a,b,d):
    def transform(s,i,j,k):
        return tuple(sorted((i*(x-1),j*(y-1)) if k else (i*(y-1),j*(x-1)) for x,y in s))
    return min(tuple(transform(c,*r) for c in (a,b,d)) for r in product([-1,1],[-1,1],[0,1]))

def scan():
    ref=json.load(open('results/joint.json'))['results'][0]
    eater,b=[frozenset(map(tuple,ref[k])) for k in ('a','b')]
    assert gap(eater,b)==2
    cases={}
    raw=0
    for v in sorted(variants(eater)):
        for x,y in product(range(-5,5),repeat=2):
            a=frozenset((i+x,j+y) for i,j in v)
            if gap(a,b)!=2 or step(a|b)!=a|b:continue
            for p,q in combinations(sorted(near(b)),2):
                d=frozenset((p,q))
                raw+=1
                cases.setdefault(key(a,b,d),(a,d))
    counts=Counter()
    strata=Counter()
    hits=[]
    for a,d in cases.values():
        target=a|b
        outcome,t,loss=test(target,target^d,a,b)
        counts[outcome]+=1
        if len(d&b)==1:
            removed=d&b
            added=d-b
            distances=(gap(removed,a),gap(added,a),gap(removed,added))
            strata[distances]+=1
        if outcome=='return' and t>1:
            hits.append(dict(a=sorted(a),b=sorted(b),toggle=sorted(d),t=t,loss=loss,
                             alone=[test(c,c^d,c,c)[:2] for c in (a,b)]))
    for h in hits:
        a,b,d=[frozenset(map(tuple,h[k])) for k in ('a','b','toggle')]
        removed,added=d&b,d-b
        distances=(gap(removed,a),gap(added,a),gap(removed,added))
        h.update(distances=distances,matched=strata[distances])
    print(raw,len(cases),counts,len(hits),Counter(h['t'] for h in hits))
    with open('results/double.json','w') as f:
        json.dump(dict(raw=raw,unique=len(cases),counts=counts,hits=hits),f)
        f.write('\n')
if __name__=='__main__':scan()
