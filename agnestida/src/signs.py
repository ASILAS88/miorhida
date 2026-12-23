# Символы ui.webp: плоские формы ниже -> кованая бронза с фаской и тёмным контуром. Порядок строк = порядок в полосе (10 в ряд).
import os,cv2,numpy as np
from playwright.sync_api import sync_playwright as P
from PIL import Image
S=lambda d,w=7:f'<path d="{d}" fill="none" stroke="#fff" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
F=lambda d:f'<path d="{d}" fill="#fff" fill-rule="evenodd"/>'
sword='<path d="M29 4h6l1 34h-8zM20 38h24v6H20zM29 44h6v10h-6zM32 53a5 5 0 1 1 0 9 5 5 0 0 1 0-9z" fill="#fff"/>'
G=dict(
atk=f'<g transform="rotate(42 32 32)">{sword}</g><g transform="rotate(-42 32 32)">{sword}</g>',
df=F('M8 8c9 2 17 0 24-5 7 5 15 7 24 5 1 24-6 42-24 53C14 50 7 32 8 8zM16 16c1 17 6 28 16 36V13c-5 2-10 4-16 3z'),
mv=F('M14 58C4 40 6 8 32 6c26 2 28 34 18 52l-11-3c7-14 7-36-7-37-14 1-14 23-7 37z'),
time=F('M12 4h40v8h-4c0 10-5 15-11 20 6 5 11 10 11 20h4v8H12v-8h4c0-10 5-15 11-20-6-5-11-10-11-20h-4zM23 14c1 5 4 9 9 13 5-4 8-8 9-13zM22 52h20c-1-6-5-9-10-11-5 2-9 5-10 11z'),
castle=F('M5 60V20h5v6h5v-6h5v12h6V8h4v6h4V8h4v24h6V20h5v6h5v-6h5v40H38V50a6 6 0 0 0-12 0v10z'),
map=F('M5 14l17-7v43L5 57zM25 7l14 7v43l-14-7zM42 14l17-7v43l-17 7z'),
x=S('M15 15l34 34M49 15L15 49',10),
ok=S('M11 34l14 15 28-34',10),
min=S('M14 32h36',10),
add=S('M14 32h36M32 14v36',10),
lt=F('M44 8v48L12 32z'),
gt=F('M20 8v48l32-24z'),
eye=F('M3 32c14-24 44-24 58 0-14 24-44 24-58 0zM32 20a12 12 0 1 0 0 24 12 12 0 0 0 0-24zM32 27a5 5 0 1 1 0 10 5 5 0 0 1 0-10z'),
flag=F('M12 4h7v56h-7zM22 7c12-5 20 6 36 0l-7 14 7 14c-16 6-24-5-36 0z'),
ham=F('M8 14h34l12 10-8 8-8-6h-2v34h-9V26H8z'),
anv=F('M4 16h42c3 6 8 9 15 9-4 9-13 12-19 12l1 8 8 5v7H13v-7l8-5 1-8C11 34 5 26 4 16z'),
chest=F('M6 28c0-20 52-20 52 0v2H37v-4H27v4H6zM6 34h21v7h10v-7h21v22H6z'),
helm=F('M10 58V32c0-34 44-34 44 0v26H42V40h-6v14h-8V40h-6v18zM29 2h6v10h-6z'),
book=F('M4 12c10-5 19-4 26 1v43c-8-5-17-5-26-1zM60 12c-10-5-19-4-26 1v43c8-5 17-5 26-1z'),
quill=F('M58 4C34 6 18 20 15 42L7 58l5 2 8-14c20 2 34-14 38-42z'),
skull=F('M32 4c17 0 26 11 26 24 0 8-3 13-9 16v14H15V44C9 41 6 36 6 28 6 15 15 4 32 4zM21 23a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM43 23a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM32 37l-4 8h8z'),
blood=F('M32 3c10 17 19 27 19 39a19 19 0 0 1-38 0C13 30 22 20 32 3z'),
star=F('M32 3l8.500 19 20.500 2-15.500 14 4.500 20.500L32 48 14 58.500 18.500 38 3 24l20.500-2z'),
bag=F('M22 4h20l-4 11c14 8 20 20 20 31 0 10-10 14-26 14S6 56 6 46c0-11 6-23 20-31z'),
up=F('M32 4l24 25H42v30H22V29H8z'),
fire=F('M34 3c2 12 18 18 18 36 0 13-9 21-20 21s-20-8-20-20c0-9 5-14 9-21 2 5 4 7 7 9 3-8 1-16 6-25zM32 56c6 0 10-4 10-9 0-6-6-9-7-15-6 5-13 9-13 16 0 5 4 8 10 8z'),
crown=F('M5 16l13 14L32 8l14 22 13-14-5 38H10z'),
cart=F('M3 16h50v20H3zM55 22l8-4v5l-8 5zM17 38a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM41 38a10 10 0 1 0 0 20 10 10 0 0 0 0-20z'),
swap=F('M4 20L20 6v9h36v10H20v9zM60 44L44 58v-9H8V39h36v-9z'),
wall=F('M4 6h14v9h7V6h14v9h7V6h14v52H4zM8 26v7h22v-7zM34 26v7h22v-7zM8 38v7h10v-7zM22 38v7h20v-7zM46 38v7h10v-7z'),
)
if __name__=='__main__':
    N=192;out=[]
    with P() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':N,'height':N})
        for k,v in G.items():
            g.set_content(f'<body style="margin:0;background:#000"><svg width="{N}" height="{N}" viewBox="-5 -5 74 74">{v}</svg>');out.append((k,cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),0).astype(np.float32)/255))
        b.close()
    rng=np.random.default_rng(4);no=cv2.GaussianBlur(rng.random((N,N)).astype(np.float32),(0,0),2)
    M=80;W=10;sh=np.zeros(((len(out)+W-1)//W*M,W*M,4),np.uint8)
    for i,(k,m) in enumerate(out):
        d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);h=9*(1-np.exp(-d/6.5))+(no-.5)*5;h=cv2.GaussianBlur(h,(0,0),1.1);gy,gx=np.gradient(h);nz=1/np.sqrt(gx*gx+gy*gy+.5);lx,ly,lz=-.5,-.68,.54
        l=np.clip((-gx*lx-gy*ly+.7*lz)*nz,-1,1.6);t=np.clip(.42+.5*l,0,1.25)[...,None];yy=np.linspace(1.08,.86,N)[:,None,None]
        lo,mi,hi=np.array((62,34,16)),np.array((186,128,62)),np.array((255,230,170));c=np.where(t<.62,lo+(mi-lo)*(t/.62),mi+(hi-mi)*np.clip((t-.62)/.5,0,1))*yy
        o=np.clip(cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(2,(13,13))),(0,0),1.3),0,1);a=m[...,None];r=c*a+np.array((22,13,8))*(1-a);im=np.dstack([np.clip(r,0,255),np.maximum(o,m)*255]).astype(np.uint8)
        y,x=i//W*M,i%W*M;sh[y:y+M,x:x+M]=cv2.resize(im,(M,M),interpolation=cv2.INTER_AREA)
    Image.fromarray(sh).save(os.path.dirname(os.path.abspath(__file__))+'/../ui.webp',quality=92,method=6);print(' '.join(k for k,_ in out),sh.shape)
