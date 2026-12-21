"""Two unedited trajectories at the same scale."""
from train import z,a,g,step
from PIL import Image,ImageDraw,ImageFont
images=[]
fields=[z|a|g,z|step(a)|g]
for t in range(19):
    im=Image.new('RGB',(880,492),'#07121c')
    d=ImageDraw.Draw(im)
    def label(x,y,s,c,size):
        d.text((x,y),s,fill=c,font=ImageFont.load_default(size))
    label(20,12,'One glider, two phases of a toad','#f3f7fd',24)
    label(734,17,f'STEP   {t:02d}','#acc1dc',17)
    for p,color in enumerate(['#55ebce','#ffad73']):
        left=20+430*p
        s=fields[p]
        label(left,60,('Phase A','Phase B')[p]+f'    /    {len(s)} cells',color,18)
        for x in range(-9,9):
            for y in range(-6,10):
                u,v=left+(x+9)*22,90+(y+6)*22
                d.rounded_rectangle((u,v,u+18,v+18),3,fill=color if (x,y) in s else '#0e2030')
        assert all(-9<=x<9 and -6<=y<10 for x,y in s)
        if t==2:
            x,y=left+8*22,90+9*22
            d.rectangle((x-2,y-2,x+20,y+20),outline='white',width=2)
        msg=('4 neighbors prevent birth','3 neighbors trigger birth')[p] if t==2 else ('Cycle restored' if not p and t>=4 else 'Empty field' if not s else 'Glider contact' if t==0 else 'Reaction in progress')
        label(left,453,msg,'#bdd0de',16)
        fields[p]=step(s)
    images.append(im)
assert not fields[1] and fields[0]==z|step(a)
images[2].save('/tmp/boat22.png')
images[0].save('results/toad.gif',save_all=True,append_images=images[1:],duration=[1200 if i in (0,4,18) else 1900 if i==2 else 330 for i in range(19)],loop=0)
