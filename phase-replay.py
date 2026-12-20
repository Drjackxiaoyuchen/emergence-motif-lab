"""Export restored contacts and change only the blinker phase at contact."""
import json
from pathlib import Path
from phase import blink,test
from paired import key,parse
from mine import normalized
from collections import Counter

def rle(s):
    p=set(normalized(s))
    w,h=[max(r)+1 for r in zip(*p)]
    body='$'.join(''.join('o' if (x,y) in p else 'b' for x in range(w)).rstrip('b') for y in range(h))
    return f'x = {w}, y = {h}, rule = B3/S23\n{body}!\n'

data=json.loads(Path('results/phase.json').read_text())['rows']
hits=json.loads(Path('results/phase-check.json').read_text())
counts=Counter()
with open('results/phase-rle.txt','w') as out:
    for h in hits:
        i=h['id']
        a,b,r,t=data[i]
        z,g=[frozenset(map(tuple,s)) for s in (a,b)]
        if h['same']:assert key(z)==key(parse('oo../o.o./..o./..oo'))
        if blink[1]&g:
            alt='overlap'
        else:
            alt,n=test(z,1,g)
            alt+=f' {n}'
        counts[alt]+=1
        if out.tell():out.write('\n')
        out.write(f'#C Trial {i}, zero based. Alternate phase: {alt}\n'+rle(z|g|blink[0]))
print(counts)
