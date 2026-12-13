"""Exhaustive 4 x 4 Life clock search. No third-party dependencies."""
from collections import Counter
from pathlib import Path
import json

OFFSETS = [(x,y) for x in (-1,0,1) for y in (-1,0,1) if x or y]


def step(cells):
    counts = Counter((x+i,y+j) for x,y in cells for i,j in OFFSETS)
    return frozenset(p for p,n in counts.items() if n == 3 or (n == 2 and p in cells))


def normalized(points):
    pts = list(points)
    lo = min(x for x,y in pts)
    top = min(y for x,y in pts)
    return tuple(sorted((x-lo,y-top) for x,y in pts))


def key(cells):
    return min(normalized((a*x,b*y) for x,y in shape)
               for shape in (cells,[(y,x) for x,y in cells])
               for a in (1,-1) for b in (1,-1))


def census():
    return {key([(j%4,j//4) for j in range(16) if mask & (1 << j)])
            for mask in range(1,65536)}


def classify(seed, horizon=48):
    seen, frames = {}, []
    cells = frozenset(seed)
    for t in range(horizon+1):
        if not cells:
            return 'extinct', None
        if cells in seen:
            start = seen[cells]
            cycle = frames[start:]
            if len(cycle) == 1:
                return 'fixed', None
            readouts = {}
            for sensor in sorted(set.union(*(set(f) for f in cycle))):
                bits = ''.join('1' if sensor in f else '0' for f in cycle)
                if '0' in bits and '1' in bits:
                    readouts.setdefault(bits,sensor)
            return 'clock', dict(seed=seed, delay=start, period=len(cycle),
                                 readouts=readouts, footprint=len(set().union(*frames)))
        seen[cells] = t
        frames.append(cells)
        cells = step(cells)
    return 'unresolved', None


def rle(points):
    w,h = (max(p[k] for p in points)+1 for k in (0,1))
    rows = [''.join('o' if (x,y) in points else 'b' for x in range(w)).rstrip('b') for y in range(h)]
    return f'x = {w}, y = {h}, rule = B3/S23\n' + '$'.join(rows) + '!\n'


def run():
    seeds = census()
    histogram, clocks = Counter(), []
    for seed in sorted(seeds):
        label, match = classify(seed)
        histogram[label] += 1
        if match:
            clocks.append(match)
    clocks.sort(key=lambda m:(-m['period'],-m['delay'],len(m['seed']),m['seed']))
    summary = dict(rule='B3/S23', nonempty_masks=65535, symmetry_classes=len(seeds),
                   horizon=48, outcomes=histogram, periods=Counter(m['period'] for m in clocks))
    output = Path(__file__).parent/'results'
    output.mkdir(exist_ok=True)
    for file,data in [('summary',summary),('clocks',clocks)]:
        (output/(file+'.json')).write_text(json.dumps(data,sort_keys=True,indent=2)+'\n')
    for i,m in enumerate(clocks[:5],1):
        (output/f'clock-{i}.rle').write_text(rle(m['seed']))
    print(summary)
    print(clocks[:2])


if __name__=='__main__':
    run()
