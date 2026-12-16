"""Generate aligned RLE seeds and a synchronized backward-counting replay."""
import json, subprocess
from pathlib import Path
from PIL import Image, ImageDraw
from mine import step

rows=[[set(map(tuple,b)) for b in row] for row in json.loads(subprocess.check_output(['node','verify-double.js']))]
x,y=map(min,zip(*set.union(*(b for row in rows for b in row))))
for i,row in enumerate(rows):
    assert all(step(b)==c for b,c in zip(row,row[1:]))
    if i:
        seed=row[0]
        w,h=[max(axis)-lo+1 for axis,lo in zip(zip(*seed),(x,y))]
        body='$'.join(''.join('o' if (x+j,y+k) in seed else 'b' for j in range(w)).rstrip('b') for k in range(h))
        Path(f'results/double-{i}.rle').write_text(f'x = {w}, y = {h}, rule = B3/S23\n{body}!\n')
imgs=[]
for left in range(4,-1,-1):
    im=Image.new('RGB',(744,302),'#101024')
    d=ImageDraw.Draw(im)
    d.text((20,10),f'Steps until exact return    {left}',fill='white',font_size=18)
    for i,row in enumerate(rows):
        ox=18+244*i
        d.text((ox,50),['One toggle','Two toggles A','Two toggles B'][i],fill='#c8c0ee',font_size=16)
        if left>=len(row):continue
        for u in range(10):
            for v in range(9):
                p=(x+u,y+v)
                col='#22203a'
                if p in row[-1-left]:col='#63efcb' if p in row[-1] else '#ffc052'
                elif p in row[-1]:col='#ad3564'
                a,c=ox+22*u,86+22*v
                d.rectangle((a,c,a+19,c+19),col)
        assert all(0<=a-x<10 and 0<=c-y<9 for a,c in row[-1-left])
    imgs.append(im)
imgs[0].save('results/double.gif',save_all=True,append_images=imgs[1:],duration=[1100,1500,1300,1300,1800],loop=0)
