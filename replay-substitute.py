"""Aligned replay and RLE sheet, one case per row of the text file."""
from pathlib import Path
import json
from mine import step
from PIL import Image, ImageDraw

data=json.loads(Path('results/substitute.json').read_text())
ship=set(map(tuple,data['ship']))
rows=[]
examples={}
for h in data['hits']:
    a=set(map(tuple,h['a']))
    d=set(map(tuple,h['d']))
    seed=(a|ship)^d
    x,y=map(min,zip(*seed))
    w,k=[max(axis)-lo+1 for axis,lo in zip(zip(*seed),(x,y))]
    body='$'.join(''.join('o' if (x+i,y+j) in seed else 'b' for i in range(w)).rstrip('b') for j in range(k))
    rows.append(f'#C Partner {h["index"]}, step {h["t"]}\nx = {w}, y = {k}, rule = B3/S23\n{body}!')
    if len(d)==1:examples.setdefault(len(a),a)
Path('results/substitute-rle.txt').write_text('\n\n'.join(rows)+'\n')
imgs=[]
for t in range(4):
    im=Image.new('RGB',(840,266),'#0b101f')
    draw=ImageDraw.Draw(im)
    draw.text((18,12),f'One added cell     /     Generation {t}',font_size=19)
    for i,n in enumerate([7,9,10,11,12]):
        a=examples[n]
        target=a|ship
        b=target|{(0,0)}
        for _ in range(t):b=step(b)
        draw.text((18+i*166,232),f'{n} cells + ship',font_size=15)
        for x,y in target|b:
            assert -8<=x<=2 and -9<=y<=3
            u=10+i*166+(x+8)*14
            v=44+(y+9)*14
            col='#ffaf60' if (x,y) not in target else '#ff5081' if (x,y) not in b else '#76f4d9'
            draw.rectangle((u,v,u+11,v+11),col)
    imgs.append(im)
imgs[0].save('results/substitute.gif',save_all=True,append_images=imgs[1:],duration=[1200,900,900,1500],loop=0)
