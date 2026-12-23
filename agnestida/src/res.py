# Картинки ресурсов res.webp (агнестия, золото, бронза, лошади): рендер res.js -> живописная обработка и тёмный контур. python3 res.py папка_out
import sys,os,cv2,numpy as np
D=sys.argv[1];N=112;out=np.zeros((N,4*N,4),np.uint8);rng=np.random.default_rng(1)
for n,(k,gain,sat) in enumerate((('ag',1.0,1.1),('go',.93,.92),('br',.9,.92),('ho',1.12,.95))):
    im=cv2.imread(f'{D}/r_{k}.png',-1);a=im[...,3];ys,xs=np.where(a>20);im=im[ys.min():ys.max()+1,xs.min():xs.max()+1];h,w=im.shape[:2];S=300;q=(S-34)/max(h,w);im=cv2.resize(im,(int(w*q),int(h*q)),interpolation=cv2.INTER_AREA)
    c=np.zeros((S,S,4),np.uint8);y=(S-im.shape[0])//2;x=(S-im.shape[1])//2;c[y:y+im.shape[0],x:x+im.shape[1]]=im;al=c[...,3:].astype(np.float32)/255;rgb=c[...,:3].astype(np.float32)
    rgb=np.where(al>.02,rgb/np.maximum(al,.02),rgb);rgb=cv2.edgePreservingFilter(np.clip(rgb,0,255).astype(np.uint8),flags=1,sigma_s=9,sigma_r=.28).astype(np.float32)
    g=rgb.mean(2,keepdims=True);rgb=(g+(rgb-g)*sat)*gain;rgb=255*np.clip(rgb/255,0,1)**1.12;rgb*=.93+.14*cv2.GaussianBlur(rng.random((S,S)).astype(np.float32),(0,0),2.2)[...,None]*1.6-.05
    m=(al[...,0]>.5).astype(np.uint8);rim=m-cv2.erode(m,np.ones((3,3),np.uint8),iterations=3);rgb=rgb*(1-.45*cv2.GaussianBlur(rim.astype(np.float32),(0,0),1.6)[...,None])
    o=cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(2,(17,17))).astype(np.float32),(0,0),1.6);A=np.maximum(o,al[...,0]);R=rgb*al+np.array((10,16,24))*(1-al);t=np.dstack([np.clip(R,0,255),A*255]).astype(np.uint8);out[:,n*N:(n+1)*N]=cv2.resize(t,(N,N),interpolation=cv2.INTER_AREA)
from PIL import Image
Image.fromarray(cv2.cvtColor(out,cv2.COLOR_BGRA2RGBA)).save(os.path.dirname(os.path.abspath(__file__))+'/../res.webp',quality=90,method=6)
