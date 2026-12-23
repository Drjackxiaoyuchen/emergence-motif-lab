"""Move the support past the old boundary and check for alternate stable states."""
from support import shapes,z,g,incoming,shift,step,Path,Counter,json,key,rle
from double import gap

def classify(b,limit=96):
    s=b|z|g
    seen={}
    disturbed=False
    for t in range(limit+1):
        if s==b|z:return ['return',t,disturbed]
        if not s:return ['empty',t,disturbed]
        if s in seen:
            if t-seen[s]==1 and b<=s and len(s)==len(b)+5 and key(s-b)==key(z):
                return ['move',t-1,disturbed,sorted(s-b)]
            return ['fixed' if t-seen[s]==1 else 'cycle',t,disturbed]
        seen[s]=t
        disturbed |= not b<=s
        if t<limit:s=step(s)
    return ['limit',limit,disturbed]

def run():
    counts=Counter()
    rows=[]
    seen=set()
    for v in shapes(6,4):
        for x,y in v:
            if x:continue
            for left in (-2,-1):
                for height in range(-1,8):
                    counts['raw']+=1
                    b=shift(v,left,height-y)
                    if b in seen:continue
                    seen.add(b)
                    if gap(b,z)<2 or step(b|z)!=b|z:
                        counts['invalid']+=1
                        continue
                    s=b|z|incoming(0)
                    for t in range(1,31):
                        s=step(s)
                        if s!=b|z|incoming(t):break
                    if s!=b|z|g or t!=30:
                        counts['early']+=1
                        continue
                    result=classify(b)
                    counts[result[0]]+=1
                    rows.append([sorted(b),*result])
    counts['unique']=len(seen)
    print(counts,len(rows))
    Path('results/offset.json').write_text(json.dumps(dict(counts=counts,rows=rows),separators=(',',':'))+'\n')
    with open('results/offset-rle.txt','w') as out:
        exported=set()
        for i,(coords,status,*_) in enumerate(rows):
            if status in exported and status not in ('return','move'):continue
            exported.add(status)
            out.write(f'#C Trial {i} {status}, 30 steps before contact\n'+rle(z|frozenset(coords)|incoming(0)))
if __name__=='__main__':run()
