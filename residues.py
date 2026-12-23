"""Classify isolated period-two and higher-period endpoints independently of launch."""
from offset import classify,z,g,step,Path,Counter,json,key,rle
from rotating import decode
from joint import near

def parts(s):
    while s:
        v={min(s)}
        while True:
            w=near(v)&s
            if v==w:break
            v=w
        yield v
        s=s-v

def audit():
    lookup={}
    for line in Path('results/catagolue.csv').read_text().splitlines():
        if line.startswith('xp2_'):
            code=line.split(',')[0]
            s=decode(code)
            lookup[min(key(s),key(step(s)))]=code
    extended={i:(r,t) for i,r,t in json.loads(Path('results/extended.json').read_text())}
    periods=Counter()
    codes=Counter()
    other=[]
    for i,(b,status,t,_) in enumerate(json.loads(Path('results/offset.json').read_text())['rows']):
        if status=='limit':
            status,t=extended[i]
            assert classify(frozenset(map(tuple,b)),256)[:2]==[status,t]
        if status!='cycle':continue
        s=z|g|frozenset(map(tuple,b))
        states=[]
        while s not in states:
            states.append(s)
            s=step(s)
        assert len(states)==t
        cycle=states[states.index(s):]
        periods[len(cycle)]+=1
        for v in parts(frozenset().union(*cycle)):
            seq=[v&f for f in cycle]
            if all(x==seq[0] for x in seq):continue
            k=min(key(x) for x in seq if x)
            if all(step(x)==seq[(j+1)%len(seq)] for j,x in enumerate(seq)) and step(step(seq[0]))==seq[0] and k in lookup:
                codes[lookup[k]]+=1
            else:other.append([i,len(v)])
    print(periods,codes,other[:15])
    Path('results/residues.json').write_text(json.dumps(dict(periods=periods,codes=codes,other=other))+'\n')
if __name__=='__main__':audit()
