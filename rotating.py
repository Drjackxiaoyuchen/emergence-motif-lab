"""Try both impact phases of every local period-two census entry."""
from support import z,g,a,trace,step,shift,Path,json,Counter,rle
from paired import variants
from toad import outcome

def decode(code):
    cells=set()
    for j,row in enumerate(code.split('_')[1].split('z')):
        for x,c in enumerate(row.replace('y0','0000').replace('w','00')):
            for i in range(5):
                if int(c,32)>>i&1:cells.add((x,5*j+i))
    b=frozenset(cells)
    assert step(b)!=b and step(step(b))==b
    return b

def scan():
    rows=[]
    stats=Counter()
    records=[]
    for line in Path('results/catagolue.csv').read_text().splitlines():
        if not line.startswith('xp2_'):continue
        code=line.split(',')[0]
        s=decode(code)
        choices=set()
        for phase in [s,step(s)]:
            for v in variants(phase):
                u=frozenset(v)
                envelope=u|step(u)
                left=min(x for x,y in envelope)
                for x,y in envelope:
                    if x!=left:continue
                    for j in (2,3,4):
                        stats['raw']+=1
                        choices.add(shift(u,-x,j-y))
        stats['unique']+=len(choices)
        for b in sorted(choices,key=sorted):
            if step(z|b)!=z|step(b) or step(z|step(b))!=z|b:
                stats['unstable']+=1
                continue
            result,t=outcome(z,b,g)
            stats[result]+=1
            if result in ('return','shift'):
                same=list(trace(b))==list(trace(a))
                records.append(f'#C {code} row {len(rows)} same trace {same}\n'+rle(z|b|g))
                print(code,len(rows),result,t,same)
            rows.append([code,sorted(b),result,t])
    print(stats)
    Path('results/rotating.json').write_text(json.dumps(dict(stats=stats,rows=rows),separators=(',',':'))+'\n')
    Path('results/rotating-rle.txt').write_text(''.join(records))
if __name__=='__main__':scan()
