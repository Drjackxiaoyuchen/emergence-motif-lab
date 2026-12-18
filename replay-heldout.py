"""Replays aligned to the original partner orientation."""
import json
from pathlib import Path
from PIL import Image, ImageDraw
from mine import step

s=json.loads(Path('results/heldout.json').read_text())
r=json.loads(Path('results/substitute.json').read_text())
core=set(map(tuple,r['core']))
ship=set(map(tuple,r['ship']))
rows=[]
rles=[]
for pts in [h['partner'] for h in s['hits']]+s['controls']:
    a=set(map(tuple,pts))
    if not core<=a:a={(y,x) for x,y in a}
    target=a|ship
    b=target|{(0,0)}
    x,y=map(min,zip(*b))
    w,k=[max(axis)-lo+1 for axis,lo in zip(zip(*b),(x,y))]
    body='$'.join(''.join('o' if (x+i,y+j) in b else 'b' for i in range(w)).rstrip('b') for j in range(k))
    rles.append(f'#C Case {len(rows)+1}, origin offset {-x},{-y}\nx = {w}, y = {k}, rule = B3/S23\n{body}!')
    row=[]
    for _ in range(4):
        row.append(b)
        b=step(b)
    rows.append((target,row))
Path('results/heldout-rle.txt').write_text('\n\n'.join(rles)+'\n')
imgs=[]
for t in range(4):
    im=Image.new('RGB',(680,410),'#0b101f')
    d=ImageDraw.Draw(im)
    for col,k in enumerate([0,6]):
        target,row=rows[k]
        ox=20+col*335
        d.text((ox,18),f'Case {k+1}   /   Step {t}',font_size=21)
        for x,y in target|row[t]:
            u,v=ox+29*(x+7),62+29*(y+6)
            color='#fc9467' if (x,y) not in target else '#ef4d8a' if (x,y) not in row[t] else '#72efd5' if (x,y) in core else '#a197e9'
            d.rectangle((u,v,u+25,v+25),color)
        d.text((ox,360),f'{len(target^row[t])} sites differ from target',font_size=18)
    imgs.append(im)
imgs[0].save('results/heldout.gif',save_all=True,append_images=imgs[1:],duration=[1350,950,1150,2200],loop=0)
