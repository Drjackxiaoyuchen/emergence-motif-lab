"""Screen alternative stationary partners for the ship in unbounded B3/S23."""
import sys, hashlib, json
from pathlib import Path
from collections import Counter
from double import variants, step, gap, test

def scan(path):
    raw=Path(path).read_bytes()
    assert hashlib.sha256(raw).hexdigest()=='01165b75d6d64366bcedd733d5d46524d5ee9a23ec2e99aabb942485e19ac5e2'
    shapes=[]
    for group in raw.decode().strip().split('\n\n'):
        if '#' not in group:continue
        a=frozenset((x,y) for y,r in enumerate(group.splitlines()) for x,v in enumerate(r) if v=='#')
        assert step(a)==a
        shapes.append(a)
    assert len(shapes)==183
    ref=json.loads(Path('results/joint.json').read_text())['results'][0]
    ship=frozenset(map(tuple,ref['b']))
    counts=Counter()
    seen=set()
    placements=set()
    hits=[]
    for i,s in enumerate(shapes):
        for v in sorted(variants(s)):
            for x,y in v:
                # Pin the exposed tip in yesterday's restored constellation.
                a=frozenset((u-x-2,w-y-1) for u,w in v)
                target=a|ship
                if gap(a,ship)!=2 or step(target)!=target or (0,0) in a:continue
                placements.add(a)
                for delta in [[(0,0)],[(0,0),(1,2)],[(2,0),(1,-1)]]:
                    d=frozenset(delta)
                    if a&d:continue
                    counts['raw']+=1
                    # Ship permits four symmetries about (1,1).
                    def transform(c,swap,neg):
                        return tuple(sorted((1+neg*(u-1),1+neg*(w-1)) if not swap else
                                            (1+neg*(w-1),1+neg*(u-1)) for u,w in c))
                    key=min((transform(a,j,k),transform(d,j,k)) for j in (0,1) for k in (-1,1))
                    if key in seen:continue
                    seen.add(key)
                    outcome,t,loss=test(target,target^d,a,ship)
                    counts[outcome]+=1
                    if outcome=='return':
                        hits.append(dict(index=i,a=sorted(a),d=sorted(d),t=t,loss=loss))
    core=set.intersection(*(set(map(tuple,h['a'])) for h in hits))
    matched=[a for a in placements if core<=a]
    print(len(placements),len(matched),len(core))
    print(counts,len(seen),Counter(h['t'] for h in hits),Counter(len(h['a']) for h in hits))
    Path('results/substitute.json').write_text(json.dumps(dict(core=sorted(core),placements=len(placements),matched=len(matched),counts=counts,unique=len(seen),ship=sorted(ship),hits=hits))+'\n')
if __name__=='__main__':scan(sys.argv[1])
