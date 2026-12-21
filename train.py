"""Replay the boat and toad hit and launch finite trains without injection."""
from toad import launch,shift,step,Path,json
from mine import normalized,key
from paired import parse

rows=json.loads(Path('results/toad.json').read_text())['rows']
hits=json.loads(Path('results/toad-check.json').read_text())
z,a,g=[frozenset(map(tuple,s)) for s in rows[1965][:3]]
assert key(z)==key(parse('oo./o.o/.o.'))
assert [v['id'] for v in hits if not v['same']]==[1965]
phases=[s for s,_,t in launch(3) if t<4]
def incoming(t):
    d,p=divmod(t,4)
    return shift(phases[p],d,d)

def rle(s):
    p=set(normalized(s))
    w,h=[max(r)+1 for r in zip(*p)]
    body='$'.join(''.join('o' if (x,y) in p else 'b' for x in range(w)).rstrip('b') for y in range(h))
    return f'x = {w}, y = {h}, rule = B3/S23\n{body}!\n'

def train(n):
    s=z|a
    for k in range(8):s|=incoming(-k*n)
    assert len(s)==51
    start=s
    exact=[]
    free=True
    for t in range(7*n+35):
        p=a if t%2==0 else step(a)
        if t<=30:
            free &= s==p|z|frozenset().union(*(incoming(t-j*n) for j in range(8)))
        if t>=34 and (t-34)%n==0:
            exact.append(s==p|z|frozenset().union(*(incoming(t-j*n) for j in range((t-34)//n+1,8))))
        if t<7*n+34:s=step(s)
    return dict(n=n,start=sorted(start),free=free,exact=exact,final=sorted(s))

if __name__=='__main__':
    trains=[train(i) for i in range(12,33)]
    print([(r['n'],r['free'],sum(r['exact']),r['exact'][-1]) for r in trains])
    Path('results/train.json').write_text(json.dumps(trains)+'\n')
    with open('results/toad-rle.txt','w') as f:
        for h in hits:
            v,b,c=[frozenset(map(tuple,s)) for s in rows[h['id']][:3]]
            if h['same']:assert key(v)==key(parse('oo../o.o./..o./..oo'))
            f.write(f"#C Contact {h['id']}\n"+rle(v|b|c))
        for r in trains:
            f.write(f"#C Eight gliders, spacing {r['n']}\n"+rle(map(tuple,r['start'])))

    for p,component in enumerate([a,step(a),frozenset()]):
        s=z|component|incoming(0)
        for i in range(30):s=step(s)
        assert s==z|component|g
        for t in range(1,257):
            s=step(s)
            if t==2:
                assert (-1,3) not in s
                assert sum(abs(x+1)<=1 and abs(y-3)<=1 for x,y in s)==(4 if p==0 else 3)
            if t==3:assert ((-1,3) in s)==(p!=0)
            if p==0 and t>=4:assert s==z|(step(a) if t%2 else a)
            if p==1:assert bool(s)==(t<18)
            if p==2:assert s!=z
