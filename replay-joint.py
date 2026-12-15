import json, subprocess
from pathlib import Path
from PIL import Image, ImageDraw
from mine import step

frames=[set(map(tuple,b)) for b in json.loads(subprocess.check_output(['node','verify-joint.js']))]
assert all(step(b)==c for b,c in zip(frames,frames[1:]))
body='$'.join(''.join('o' if (x,y) in frames[0] else 'b' for x in range(-5,3)).rstrip('b') for y in range(-4,3))
Path('results/joint.rle').write_text('x = 8, y = 7, rule = B3/S23\n'+body+'!\n')
imgs=[]
for label,b in zip(['Reference','Add one cell','Step 1','Step 2','Step 3  /  exact return'],[frames[-1]]+frames):
    im=Image.new('RGB',(324,336),'#101024')
    draw=ImageDraw.Draw(im)
    draw.text((24,16),label,fill='white',font_size=18)
    for x in range(-6,4):
        for y in range(-5,4):
            pt=x,y
            col='#20203a'
            if pt in b:col='#63efcb' if pt in frames[-1] else '#ffc052'
            elif pt in frames[-1]:col='#ad3564'
            i,j=12+30*(x+6),49+30*(y+5)
            draw.rectangle((i,j,i+26,j+26),col)
    imgs.append(im)
imgs[0].save('results/joint.gif',save_all=True,append_images=imgs[1:],duration=[1200,1100,850,850,1500],loop=0)
