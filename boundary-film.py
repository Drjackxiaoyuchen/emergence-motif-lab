"""Show the two empty sites that rule out static support for this trace."""
from support import z,a,g,step
from PIL import Image,ImageDraw,ImageFont

s=z|a|g
frames=[]
white='#e8f1f5'
mint='#67e8c6'
gold='#ffbb6a'
for t in range(4):
    im=Image.new('RGB',(900,442),'#07121c')
    d=ImageDraw.Draw(im)
    def label(x,y,text,size=20,c=white):
        d.text((x,y),text,font=ImageFont.load_default(size),fill=c)
    label(24,18,'Two sites stay empty',27)
    label(750,24,f'STEP   {t} / 3',18)
    for x in range(-6,5):
        for y in range(-2,7):
            i,j=24+38*(x+6),76+38*(y+2)
            c=mint if x<0 else gold
            d.rounded_rectangle((i,j,i+32,j+32),5,fill=c if (x,y) in s else '#132737')
            if x==-1 and y in (2,3):
                d.rounded_rectangle((i,j,i+32,j+32),5,outline=white,width=2)
                label(i+10,j+6,'A' if y==2 else 'B')
    d.line((249,70,249,422),fill='#92a7b7',width=1)
    label(480,84,'Live neighbors',23)
    label(542,142,'Left',18,mint)
    label(635,142,'Right',18,gold)
    label(748,142,'Total',18)
    for y in (2,3):
        j=192+(y-2)*56
        label(482,j,'A' if y==2 else 'B',23)
        left=sum(x in (-2,-1) and abs(r-y)<=1 for x,r in s)
        right=sum(x==0 and abs(r-y)<=1 for x,r in s)
        assert (-1,y) not in s and left+right!=3
        for i,v,c in [(546,left,mint),(648,right,gold),(760,left+right,white)]:
            label(i,j,str(v),24,c)
    label(480,334,'A birth takes exactly three neighbors.',19)
    label(480,368,'The toad changes the count on the right.',18,gold)
    frames.append(im)
    s=step(s)
frames[2].save('/tmp/count23.png')
frames[0].save('results/boundary.gif',save_all=True,append_images=frames[1:],duration=1550,loop=0)
