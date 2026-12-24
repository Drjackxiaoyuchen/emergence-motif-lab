"""Check for exact boat-only endpoints and challenge them a second time."""
from early import z,incoming,step,Path,json,rle
rows=json.loads(Path('results/early.json').read_text())['rows']

def replay(i):
    v,l,*_=rows[i]
    s=z|frozenset(map(tuple,v))|incoming(l)|incoming(l-40)
    frames=[s]
    for t in range(56):frames.append(step(frames[-1]))
    return frames

def scan():
    found=[]
    for i,(v,l,r,t,m) in enumerate(rows):
        if r!='fixed' or m!=3:continue
        s=z|frozenset(map(tuple,v))|incoming(l)
        frames=[s]
        for j in range(t-1):frames.append(step(frames[-1]))
        if frames[-1]!=z:continue
        lost=[(k,sorted(z-f)) for k,f in enumerate(frames) if z-f]
        assert l==27 and lost==[(4,[(-3,3)])]
        pair=replay(i)
        assert all(pair[k]==f|incoming(l-40+k) for k,f in enumerate(frames))
        assert pair[40]==z|incoming(l)
        assert pair[43]==z|incoming(30)
        assert pair[47]!=z
        found.append(dict(i=i,clean=t-1,cells=len(v),secondPopulation=len(pair[56])))
    print(found)
    Path('results/once.json').write_text(json.dumps(found,indent=2)+'\n')
    with open('results/once-rle.txt','w') as out:
        for row in found:
            i=row['i']
            out.write(f'#C Trial {i} with two gliders, spacing 40\n'+rle(replay(i)[0]))
if __name__=='__main__':scan()
