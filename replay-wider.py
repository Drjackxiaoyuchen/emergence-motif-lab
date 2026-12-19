"""Double-check manual interventions and export the full set of inputs."""
from wider import *
from PIL import Image,ImageDraw

cases=json.loads(Path('results/wider.json').read_text())['cases']
corrected=json.loads(Path('results/wider-flips.json').read_text())
rles=[]
for i,h in enumerate(cases):
    target=ship|frozenset(map(tuple,h['a']))
    b=target|{(0,0)}
    x,y=map(min,zip(*b))
    w,k=[max(axis)-lo+1 for axis,lo in zip(zip(*b),(x,y))]
    body='$'.join(''.join('o' if (x+i,y+j) in b else 'b' for i in range(w)).rstrip('b') for j in range(k))
    rles.append(f'#C Index {i}, added site {-x},{-y}\nx = {w}, y = {k}, rule = B3/S23\n{body}!')
    if not h['flag']:continue
    t,u,v,n=h['flag']
    for _ in range(t):b=step(b)
    assert (b^target=={(u,v)})==any(r['id']==i for r in corrected)
    b=b^{(u,v)}
    for j in range(t,129):
        if b==target:
            assert dict(id=i,step=j) in corrected
            break
        if j<128:b=step(b)
    else:assert not any(r['id']==i for r in corrected)
Path('results/wider-rle.txt').write_text('\n\n'.join(rles)+'\n')
imgs=[]
for t in range(6):
    im=Image.new('RGB',(740,400),'#0b1022')
    d=ImageDraw.Draw(im)
    for col,i in enumerate([next(j for j,h in enumerate(cases) if h['known']),3]):
        target=ship|frozenset(map(tuple,cases[i]['a']))
        b=target|{(0,0)}
        for _ in range(t):b=step(b)
        ox=20+col*370
        d.text((ox,12),f'Index {i}    /    Step {t}',font_size=19)
        for x,y in target|b:
            px=ox+(x+9)*25
            py=48+(y+9)*25
            assert ox<=px<ox+330 and 48<=py<340
            color='#7deacf' if (x,y) in target&b else '#ffaf55' if (x,y) in b else '#ec4d89'
            d.rectangle((px,py,px+21,py+21),color)
        d.text((ox,362),f'{len(b^target)} differences',font_size=17)
    imgs.append(im)
imgs[0].save('results/wider.gif',save_all=True,append_images=imgs[1:],duration=[950,850,850,2200,900,1100],loop=0)
