"""Optional Pillow animation of the first known-object control."""
import json
from PIL import Image, ImageDraw
from mine import step
trial=json.load(open('results/paired.json'))['trials'][0]
b=set(map(tuple,trial['seed']))
frames=[]
for i in range(trial['delay']+13):
    frames.append(b)
    b=step(b)
xs,ys=zip(*set.union(*frames))
imgs=[]
for b in frames:
    img=Image.new('RGB',((max(xs)-min(xs)+3)*13,(max(ys)-min(ys)+3)*13),'#100f25')
    d=ImageDraw.Draw(img)
    for x,y in b:
        a,c=(x-min(xs)+1)*13,(y-min(ys)+1)*13
        d.rectangle((a,c,a+10,c+10),'#77efde')
    imgs.append(img)
imgs[0].save('results/paired.gif',save_all=True,append_images=imgs[1:],duration=135,loop=0)
