"""Compare changing sites in the entire field with the isolated eater."""
import json
from pathlib import Path
from paired import parse,step,key
from mine import normalized
from collections import Counter

def trace(board,g):
    s=board|g
    rows=[]
    for i in range(5):
        rows.append((s-board,board-s))
        s=step(s)
    return rows

def canonical(rows):
    def transform(f):
        def encode(s):
            return tuple(sorted((y,x) if f else (x,y) for x,y in s))
        x,y=map(min,zip(*encode(rows[0][0])))
        return tuple(tuple((i-x,j-y) for i,j in encode(s)) for row in rows for s in row)
    return min(transform(0),transform(1))

def rle(s):
    p=set(normalized(s))
    w,h=[max(r)+1 for r in zip(*p)]
    body='$'.join(''.join('o' if (x,y) in p else 'b' for x in range(w)).rstrip('b') for y in range(h))
    return f'x = {w}, y = {h}, rule = B3/S23\n{body}!\n'

traces=Counter()
eater=key(parse('oo../o.o./..o./..oo'))
with open('results/absorb-rle.txt','w') as out:
    for i,(a,b,g,r,t) in enumerate(json.load(open('results/absorb.json'))):
        if r!='single':continue
        u,v,g=[frozenset(map(tuple,s)) for s in (a,b,g)]
        rows=trace(u|v,g)
        assert t==4 and rows[-1]==(set(),set())
        assert any(key(z)==eater and trace(z,g)==rows for z in (u,v))
        traces[canonical(rows)]+=1
        if out.tell():out.write('\n')
        out.write(f'#C Trial {i}, zero based\n'+rle(u|v|g))
print(list(traces.values()))
assert list(traces.values())==[166]
