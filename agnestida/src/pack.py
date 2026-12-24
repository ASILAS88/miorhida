# Мелкие картинки для запуска: start.webp (фон начала на телефоне из src/art/start_v.jpg), start_h.webp (на компьютере), mask.webp из src/art/mask.png (глубина карты без потерь), icon-*.png (значок на экране телефона). python3 pack.py
import os,numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/../'
Image.open(D+'src/art/start_v.jpg').save(D+'start.webp',quality=62,method=6);Image.open(D+'src/art/start_h.jpg').save(D+'start_h.webp',quality=74,method=6)
if os.path.exists(D+'src/art/mask.png'):
    m=Image.open(D+'src/art/mask.png').convert('L');m.convert('RGB').save(D+'mask.webp',lossless=True,quality=100,method=6);assert (np.array(Image.open(D+'mask.webp').convert('L'))==np.array(m)).all()
def tile(f,n):t=Image.open(D+f).convert('RGB');o=Image.new('RGB',(n,n));[o.paste(t,(x,y)) for x in range(0,n,t.width) for y in range(0,n,t.height)];return o
N=512;o=tile('skin/hide.webp',N).convert('RGBA');y,x=np.mgrid[0:N,0:N];r=np.hypot(x-N/2,y-N*.52)/N;g=np.clip(1-r*2.1,0,1)[...,None]**1.5;o=Image.fromarray(np.clip(np.array(o)[...,:3]*1.15+g*np.array((150,60,26)),0,255).astype(np.uint8)).convert('RGBA')
s=Image.open(D+'res.webp').crop((0,0,112,112)).resize((330,330),Image.LANCZOS);o.alpha_composite(s,((N-330)//2,(N-330)//2+4))
f=Image.open(D+'skin/frame.webp').convert('RGBA');q=40;Z=52      # рама из девяти частей
for a,b,c,d,X,Y,W,H in((0,0,q,q,0,0,Z,Z),(120-q,0,120,q,N-Z,0,Z,Z),(0,120-q,q,120,0,N-Z,Z,Z),(120-q,120-q,120,120,N-Z,N-Z,Z,Z),(q,0,120-q,q,Z,0,N-2*Z,Z),(q,120-q,120-q,120,Z,N-Z,N-2*Z,Z),(0,q,q,120-q,0,Z,Z,N-2*Z),(120-q,q,120,120-q,N-Z,Z,Z,N-2*Z)):o.alpha_composite(f.crop((a,b,c,d)).resize((W,H),Image.LANCZOS),(X,Y))
o=o.convert('RGB')
for n in(192,512):o.resize((n,n),Image.LANCZOS).quantize(200,dither=Image.Dither.FLOYDSTEINBERG).save(f'{D}icon-{n}.png',optimize=True)
