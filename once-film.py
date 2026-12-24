"""Compare the first and second hit of trial 3407 on the same local grid."""
from once import replay,z,incoming,step
from PIL import Image,ImageDraw,ImageFont
frames=replay(3407)
s=z|incoming(27)
images=[]
for t in range(17):
    assert frames[40+t]==s
    im=Image.new('RGB',(900,522),'#07121c')
    d=ImageDraw.Draw(im)
    def label(x,y,text,size=19,c='#dbecf5'):
        d.text((x,y),text,fill=c,font=ImageFont.load_default(size))
    label(22,16,'A boat survives one hit',26)
    label(755,22,f'STEP   {t:02d}')
    for j,c in enumerate(['#54e6c6','#ffaf79']):
        left=22+440*j
        board=frames[40*j+t]
        if not j:board=board-incoming(t-13)
        assert all(-9<=x<=6 and -4<=y<=10 for x,y in board)
        label(left,62,['First hit   /   with support','Second hit   /   40 steps later'][j],20,c)
        for x in range(-9,7):
            for y in range(-4,11):
                u,v=left+25*(x+9),96+25*(y+4)
                p=x,y
                d.rounded_rectangle((u,v,u+21,v+21),4,fill=c if p in board else '#122634',outline='white' if p in z else None,width=2)
        label(left,482,'Boat restored' if board==z else f'{len(board&z)} of 5 boat sites occupied',17)
    images.append(im)
    s=step(s)
images[8].save('/tmp/once25.png')
images[0].save('results/once.gif',save_all=True,append_images=images[1:],duration=[1150 if i in (0,4,8,16) else 280 for i in range(17)],loop=0)
