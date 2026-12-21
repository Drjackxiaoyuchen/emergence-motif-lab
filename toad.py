"""Glider contacts with a toad and a stationary partner, B3/S23."""
from phase import launch, flip, shift, variants, parse, step, product, Counter, Path, json

def placements():
    for v in sorted(variants(parse('.ooo/ooo.'))):
        a=shift(v,int(max(x for x,y in v)==1),int(max(y for x,y in v)==1))
        b=step(a)
        assert step(b)==a and a!=b
        near={(x+i,y+j) for x,y in a|b for i,j in product(range(-1,2),repeat=2)}
        rim={(x+i,y+j) for x,y in near for i,j in product(range(-1,2),repeat=2)}-near
        for shape in ['oo/oo','.oo./o..o/.oo.','oo./o.o/.o.','oo../o.o./..o./..oo','.o./o.o/.o.','.oo./o..o/.o.o/..o.','oo./o.o/.oo']:
            for w in sorted(variants(parse(shape))):
                for i,j in product(range(-5,6),repeat=2):
                    z=shift(w,i,j)
                    if z&near or not z&rim:continue
                    if step(z|a)==z|b and step(z|b)==z|a:yield z,(a,b)

def outcome(z,a,g):
    ref=(z|a,z|step(a))
    s=z|a|g
    seen=set()
    for t in range(1,65):
        seen.add(s)
        s=step(s)
        if s==ref[t%2]:return 'return',t
        if s==ref[1-t%2]:return 'shift',t
        if not s:return 'empty',t
        if s in seen:return 'repeat',t
    return 'limit',64

def scan():
    lanes=[list(launch(i)) for i in range(-6,7)]
    counts=Counter()
    seen=set()
    rows=[]
    for z,phases in placements():
        counts['placements']+=1
        for p,frames in product(range(2),lanes):
            for g,ng,t in frames:
                if max(x for x,y in g)<-7:continue
                q=(p+t)%2
                a=phases[q]
                if step(z|a|g)!=z|phases[1-q]|ng:break
            else:
                counts['miss']+=1
                continue
            counts['contact']+=1
            coords=min(tuple(tuple(sorted(f(s))) for s in (z,a,g)) for f in (flip,lambda x:x))
            if coords in seen:continue
            seen.add(coords)
            status,n=outcome(z,a,g)
            counts[status]+=1
            rows.append([*coords,status,n])
    print(len(rows),counts)
    Path('results/toad.json').write_text(json.dumps(dict(counts=counts,rows=rows),separators=(',',':'))+'\n')
if __name__=='__main__':scan()
