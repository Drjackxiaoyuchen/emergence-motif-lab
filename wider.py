"""Predict failure from the known activity sequence before simulating a new partner."""
from heldout import shapes
from mine import key,step
from double import gap
from pathlib import Path
from collections import Counter
import json

source=json.loads(Path('results/substitute.json').read_text())
ship,core=[frozenset(map(tuple,source[k])) for k in ('ship','core')]
reference=ship|frozenset(map(tuple,source['hits'][0]['a']))
changes=[]
board=reference|{(0,0)}
for i in range(4):
    changes.append(board^reference)
    board=step(board)
assert not changes[-1]

def predict(target):
    # Test selected sites under the hypothesis that the earlier changes match.
    for t,sites in [(2,[(-2,-2),(-1,-2)]),(3,[(-2,-3),(-1,-3)])]:
        expected=target^changes[t-1]
        for x,y in sites:
            n=sum((x+i,y+j) in expected for i in (-1,0,1) for j in (-1,0,1) if i or j)
            alive=n==3 or (n==2 and (x,y) in expected)
            if alive!=((x,y) in (target^changes[t])):
                return [t,x,y,n]
    return []

def scan():
    counts=Counter()
    classes=set()
    results=[]
    for v in shapes(7):
        if max(max(p) for p in v)!=6:continue
        counts['orientations']+=1
        classes.add(key(v))
        for i,j in v:
            # Align to the core corner. Transpose-equivalent placements have the other orientation.
            a=frozenset((x-i-4,y-j-4) for x,y in v)
            if not core<=a:continue
            counts['aligned']+=1
            target=a|ship
            if gap(a,ship)!=2 or (0,0) in target or step(target)!=target:continue
            counts['eligible']+=1
            if core<={(y,x) for x,y in a} and sorted(a)>sorted((y,x) for x,y in a):continue
            flag=predict(target)
            board=target|{(0,0)}
            seen=set()
            same=True
            outcome='timeout'
            for t in range(129):
                if t<=3:same &= board^target==changes[t]
                if board==target:
                    outcome='return'
                    break
                if not board or board in seen:
                    outcome='empty' if not board else 'repeat'
                    break
                seen.add(board)
                if t<128:board=step(board)
            counts[outcome]+=1
            results.append(dict(a=sorted(a),flag=flag,outcome=outcome,t=t,known=same and t==3))
    print(counts,len(classes),Counter((bool(h['flag']),h['outcome'],h['known']) for h in results))
    Path('results/wider.json').write_text(json.dumps(dict(counts=counts,classes=len(classes),cases=results))+'\n')
if __name__=='__main__':scan()
