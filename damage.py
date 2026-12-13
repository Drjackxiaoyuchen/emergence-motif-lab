"""Exhaustively perturb bounded attractors from the 4x4 census."""
import json
from collections import Counter
from pathlib import Path
from mine import census, step, key

def attractor(seed):
    b = frozenset(seed)
    seen = {}
    for t in range(49):
        if not b:
            return
        if b in seen:
            phases = list(seen)[seen[b]:]
            return min(map(key, phases)), len(phases)
        seen[b] = t
        b = step(b)

def damage(shape, period, count):
    phases = [frozenset(shape)]
    for _ in range(period-1):
        phases.append(step(phases[-1]))
    assert step(phases[-1]) == phases[0]
    tests = []
    for i, phase in enumerate(phases):
        for cell in sorted(phase):
            b = phase - {cell}
            outcome = 'miss'
            for t in range(33):
                if b in phases:
                    outcome = 'exact' if b == phases[(i+t)%period] else 'shift'
                    break
                if not b:
                    outcome = 'empty'
                    break
                if t < 32:
                    b = step(b)
            tests.append([i,*cell,outcome,t])
    return dict(shape=shape,period=period,seeds=count,tests=tests)

if __name__=='__main__':
    counts=Counter(a for s in census() if (a:=attractor(s)))
    data=[damage(*a,n) for a,n in sorted(counts.items(),key=lambda p:(-p[0][1],-p[1],p[0][0]))]
    print(len(data),sum(counts.values()))
    for period in (1,2,3):
        group=[m for m in data if m['period']==period]
        print(period,len(group),Counter(t[3] for m in group for t in m['tests']))
    Path(__file__).with_name('results').joinpath('damage.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
