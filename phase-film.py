"""Replay both launch phases of contact 1604. Pillow 11.3."""
from PIL import Image,ImageDraw,ImageFont
from phase import blink,launch,step
from pathlib import Path
import json

a,b,*_=json.loads(Path('results/phase.json').read_text())['rows'][1604]
z,g=[frozenset(map(tuple,s)) for s in (a,b)]
history=[]
for p in (0,1):
    s=z|blink[p]|next(launch(-6))[0]
    for t in range(42):s=step(s)
    assert s==z|blink[p]|g
    frames=[s]
    for t in range(157):frames.append(step(frames[-1]))
    history.append(frames)
assert history[0][4]==z|blink[0]
assert history[1][156]==history[1][157] and len(history[1][156])==32
assert len(set(history[1]))==157
images=[]
for t in list(range(17))+list(range(18,156,2))+[156,157]:
    im=Image.new('RGB',(880,476),'#07121c')
    d=ImageDraw.Draw(im)
    def label(x,y,s,c,size):
        d.text((x,y),s,fill=c,font=ImageFont.load_default(size))
    label(22,14,'One glider, two blinker phases','#f3f7fd',23)
    label(716,18,f'GEN    {t:03d}','#acc1dc',17)
    for p,color in enumerate(['#55ebce','#ffad73']):
        x0=20+430*p
        s=history[p][t]
        label(x0,58,('Horizontal','Vertical')[p]+f'    /    {len(s)} cells',color,17)
        size=max(9,21-max(0,t-6))
        cx,cy=3,-5
        for j in range(-22,23):
            for k in range(-19,20):
                x=x0+205+j*size
                y=260+k*size
                if not(x0+size//2<=x<x0+410-size//2 and 86+size//2<=y<434-size//2):
                    assert (j+cx,k+cy) not in s
                    continue
                if (j+cx,k+cy) in s:
                    d.rectangle((x-size//2+1,y-size//2+1,x+size//2-1,y+size//2-1),fill=color)
                else:d.point((x,y),fill='#35516b')
        assert all(abs(u-cx)<=22 and abs(v-cy)<=19 for u,v in s)
        label(x0,443,('Original cycle restored' if t>=4 else 'Glider contact') if not p else ('Stable debris' if t>=156 else 'Glider contact' if t<4 else 'Reaction in progress'),'#a1b5ce',15)
    images.append(im)
images[4].save('/tmp/phase21.png')
images[0].save('results/phase.gif',save_all=True,append_images=images[1:],duration=[900 if i in (0,4,len(images)-1) else 180 if i<16 else 80 for i in range(len(images))],loop=0)
