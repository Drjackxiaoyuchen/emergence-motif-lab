"""Encode supports with a maximum span of six using apgcode stripes."""
from once import rows,json,Path,z
from paired import variants
import re

def code(v):
    def stripe(w,y):
        digits=''.join('0123456789abcdefghijklmnopqrstuv'[sum(1<<(j-y) for i,j in w if i==x and y<=j<y+5)] for x in range(6))
        return re.sub('00+',lambda m:{2:'w',3:'x',4:'y0',5:'y1'}[len(m[0])],digits.rstrip('0'))
    def encode(w):
        return 'z'.join(stripe(w,y) for y in [0,5]).rstrip('z')
    return f'xs{len(v)}_'+min((encode(w) for w in variants(v)),key=lambda x:(len(x),x))

assert code(z)=='xs5_253'
for r in json.loads(Path('results/once.json').read_text()):
    print(r['i'],code(frozenset(map(tuple,rows[r['i']][0]))))
