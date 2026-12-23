# Материалы окон skin/*.webp: дуб, кожа, пергамент, бронзовая рама, кнопки, ячейки. Рисунок в двойном размере, края повторяются без шва.
import os,numpy as np,cv2
from PIL import Image
O=os.path.dirname(os.path.abspath(__file__))+'/../skin/';os.makedirs(O,exist_ok=True);R=np.random.default_rng(7);L=np.array((-.5,-.68,.54))
def noise(h,w,sy,sx):                          # гладкий шум, который повторяется по обеим осям
    f=np.fft.fft2(R.standard_normal((h,w)));y=np.fft.fftfreq(h)[:,None];x=np.fft.fftfreq(w)[None];n=np.fft.ifft2(f*np.exp(-2*np.pi**2*((y*sy)**2+(x*sx)**2))).real;return (n-n.mean())/n.std()
def light(h,k=1):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2;n=1/np.sqrt(gx*gx+gy*gy+1/k**2);return (-gx*L[0]-gy*L[1]+L[2]/k)*n/L[2]
col=lambda c:np.array(c,np.float32)
def save(n,rgb,a=None,q=88):
    im=np.clip(rgb,0,255).astype(np.uint8);im=im if a is None else np.dstack([im,np.clip(a*255,0,255).astype(np.uint8)]);Image.fromarray(im).save(O+n+'.webp',quality=q,method=6)
def ramp(l,lo,mi,hi):                          # свет -> металл: тень, тело, блик
    t=np.clip(.45*l+.02,0,1.2)[...,None];return np.where(t<.5,col(lo)+(col(mi)-col(lo))*t/.5,col(mi)+(col(hi)-col(mi))*np.clip((t-.5)/.45,0,1))
# дуб: доски вдоль, волокно, тёмные стыки
h,w=192,768;g=noise(h,w,1.1,38)*.9+noise(h,w,.6,14)*.5+noise(h,w,5,90)*.8;y=np.arange(h)%96;seam=np.exp(-((y-1)/1.6)**2)+np.exp(-((y-95)/1.6)**2);tone=np.where(np.arange(h)<96,1.0,.9)[:,None]
save('wood',(col((74,48,29))*(1+.1*g[...,None])*light(g*.3)[...,None]*tone[...,None])*(1-.62*np.clip(seam,0,1))[:,None,None]*(1+.16*np.exp(-((y-6)/3.)**2))[:,None,None],q=80)
# кожа: зерно и потёртости
s=384;g=noise(s,s,2.2,2.2);v=np.tanh(np.abs(g)*1.7)*2.4+noise(s,s,1,1)*.25;b=noise(s,s,34,34);save('hide',col((52,35,24))*(light(v,.2)*(1+.07*b))[...,None],q=80)
# пергамент
b=noise(s,s,30,30)*.5+noise(s,s,10,10)*.5;f=noise(s,s,.7,7)*.5+noise(s,s,.8,.8)*.5;save('parch',col((221,198,150))*(1+.028*b+.022*f)[...,None]+col((1,0,-3))*b[...,None],q=80)
def dist(n,cut=0):                             # расстояние до края квадрата, углы срезаны на cut
    a=np.minimum(np.arange(n),np.arange(n)[::-1])+.5;x,y=np.meshgrid(a,a);d=np.minimum(x,y);return np.minimum(d,(x+y-cut)/1.414) if cut else d
def bevel(h):
    gy,gx=np.gradient(h);n=1/np.sqrt(gx*gx+gy*gy+.5);return (-gx*L[0]-gy*L[1]+.7*L[2])*n
BR=((52,28,13),(168,112,52),(255,226,160))
# рама 120x120, край 40: тёмный кант, валик, жёлоб, внутренний кант; в углах кованые накладки с гранёной шляпкой
n=120;d=dist(n);p=np.interp(d,[0,2,4,11,18,21,25,28,31,34],[0,0,3,10,3,1,1,4.5,1,0]);a=np.minimum(np.arange(n),np.arange(n)[::-1])+.5;x,y=np.meshgrid(a,a);m=np.maximum(np.abs(x-19),np.abs(y-19));plate=np.interp(m,[0,2,11,12.5,15,17.5,19],[13,13,5,4,4,2,0]);h=np.where((m<19),plate,p)+noise(n,n,1.4,1.4)*.28;h=cv2.GaussianBlur(h.astype(np.float32),(0,0),.8)
c=ramp(bevel(h),*BR);dark=(d<2.5)|((d>19)&(d<26)&(m>19))|((m>17.2)&(m<20)&(d<33));c=np.where(dark[...,None],col((24,14,8)),c);A=np.where(d<33.5,1.,0.)
sh=np.clip((40-d)/7,0,1)*(d>=33.5)*.55;save('frame',np.where((d<33.5)[...,None],c,col((10,6,3))),np.where(d<33.5,1,sh),94)
# кнопки 96x96, край 24, углы срезаны
def plate(name,base,rim,n=96,cut=11,flat=0):
    d=dist(n,cut);h=np.interp(d,[0,1.5,4,8,11,13,20],[0,0,4,4,.5,.5,3.2]);h=cv2.GaussianBlur((h+noise(n,n,1.2,5)*.16).astype(np.float32),(0,0),.8);l=bevel(h);t=ramp(l,*rim);yy=np.linspace(1.12,.86,n)[:,None,None];f=col(base)*(np.clip(l*1.35+.1,.3,1.9)[...,None])*yy*(1+.035*noise(n,n,1.2,9))[...,None]
    c=np.where((d<11)[...,None],t,f);c=np.where(((d<2.6)|((d>10.4)&(d<13)))[...,None],col((20,12,7)),c);save(name,c,np.clip(d+.5,0,1),94)
plate('btn',(92,62,38),BR);plate('go',(214,182,122),BR);plate('war',(134,36,24),BR);plate('on',(130,94,50),((90,54,20),(226,172,84),(255,244,200)))
# ячейка: утоплена, край 16
def cell(name,inn,rim,n=72):
    d=dist(n);h=np.interp(d,[0,1,3,5,9],[0,0,3,3,-2]);t=ramp(bevel(cv2.GaussianBlur(h.astype(np.float32),(0,0),.7)),*rim);a=np.arange(n);x,y=np.meshgrid(a,a);s=np.exp(-np.minimum(x,y)/11)*.75;f=col(inn)*(1.08-s)[...,None]*(1+.04*noise(n,n,1.5,1.5))[...,None];c=np.where((d<5.5)[...,None],t*.8,f);c=np.where(((d<1.5)|((d>5)&(d<7.5)))[...,None],col((14,8,5)),c);save(name,c,None,94)
cell('cell',(44,30,21),BR);cell('lit',(138,110,76),BR);cell('ore',(70,24,16),((70,14,8),(196,62,36),(255,170,120)))
