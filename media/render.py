"""Generate GitHub preview animations from the same board states as the atlas."""
import subprocess as sp, json
from pathlib import Path
from PIL import Image, ImageFont, ImageDraw, ImageFilter, ImageChops
import os
root=Path(__file__).resolve().parent
os.chdir(root.parent)
def font(n,i=0):
    return ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',n,index=i)
def movie(name,indices,color,delay,banner=False):
    data=json.loads(sp.check_output(['node','-e',f"""
    const {{cases,simulate}}=require('./atlas')
    const {{box,frames}}=simulate(cases.find(c=>c[0]==='{name}'))
    console.log(JSON.stringify([box,{indices}.map(i=>Array.from(frames[i].keys()).filter(k=>frames[i][k]).map(k=>[k%208,Math.floor(k/208)]))]))
    """]))
    (x,y,w,h),frames=data
    size=(1200,394) if banner else (400,216)
    bg=Image.new('RGB',size,'#090d1a')
    d=ImageDraw.Draw(bg)
    for i in range(10,size[0],17):
        for j in range(9,size[1],17):d.point((i,j),'#30415f')
    if banner:
        d.text((58,65),'E M E R G E N C E',font=font(23),fill='#79f4d4')
        d.text((54,116),'Pattern atlas',font=font(79),fill='#f3f7ff')
        d.text((60,231),'Twenty ways to explore the Game of Life.',font=font(24,5),fill='#c5cde7')
        d.text((60,302),'Open the interactive collection',font=font(22,2),fill='#79f4d4')
        d.line([(394,319),(420,319)],'#79f4d4',2)
        d.line([(411,310),(420,319),(411,328)],'#79f4d4',2)
    out=[]
    for k,b in enumerate(frames):
        layer=Image.new('RGB',size)
        d=ImageDraw.Draw(layer)
        if banner:
            for v in range(3):
                for u in range(4):
                    for i,j in frames[(k+u+v)%3]:
                        a=640+u*145+(i-x)*7
                        c=17+v*126+(j-y)*7
                        d.rectangle((a,c,a+5,c+5),['#78ffe2','#bfa6ff','#ffadbe'][(u+v)%3])
        else:
            scale=min(400/(w+3),216/(h+3))
            for i,j in b:
                a=200+(i-x-w/2)*scale
                c=108+(j-y-h/2)*scale
                d.rectangle((a,c,a+scale*.83,c+scale*.83),color)
        frame=ImageChops.add(bg,ImageChops.add(layer,layer.filter(ImageFilter.GaussianBlur(5))))
        out.append(frame.quantize(colors=96,dither=Image.Dither.NONE))
    out[0].save(root/('atlas.gif' if banner else name+'.gif'),save_all=True,append_images=out[1:],loop=0,duration=delay,disposal=2)
movie('pulsar',[0,1,2],'',500,True)
movie('citadel',list(range(140,230,2)),'#71efda',90)
movie('pentadecathlon',list(range(15)),'#b6a0ff',145)
movie('source',list(range(20,181,3)),'#80ceff',90)
movie('collision',list(range(49)),'#fadb83',90)
movie('diehard',list(range(0,137,2)),'#ffa26a',95)
movie('pair-b',list(range(5)),'#ff89a5',[1100,700,700,700,1500])
