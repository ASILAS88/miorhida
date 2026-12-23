# Схематическая карта atlas.webp: чернила по пергаменту. Нужен world.bin от world.py. python3 atlas.py папка_с_world.bin
import sys,os,json,numpy as np,cv2
from PIL import Image
D=sys.argv[1];OUT=os.path.dirname(os.path.abspath(__file__))+'/../atlas.webp'
J=json.load(open(D+'/world.json'));nx,nz,K,P=J['nx'],J['nz'],J['K'],J['P'];F=np.fromfile(D+'/world.bin',np.float32).reshape(4,nz,nx);h,rd,fo,ow=F
X0,Y0,X1,Y1=8,8,146,188;U=20                                   # окно карты в единицах и чернильный масштаб; в конце сжимаем вдвое
W,H=(X1-X0)*U,(Y1-Y0)*U;rng=np.random.default_rng(3)
up=lambda a,i=cv2.INTER_CUBIC:cv2.resize(a[Y0*K:Y1*K,X0*K:X1*K],(W,H),interpolation=i)
def noise(f,seed,o=4):
    r=np.random.default_rng(seed);t=np.zeros((H,W),np.float32);A=1;s=0
    for i in range(o):t+=A*cv2.resize(r.random((int(180*f)+3,int(138*f)+3)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);s+=A;A*=.5;f*=2.1
    return t/s
land=cv2.GaussianBlur(up((h>.05).astype(np.float32)),(0,0),7)>.5
n,n2=noise(.05,1),noise(.5,2);fib=cv2.GaussianBlur(rng.random((H,W)).astype(np.float32),(0,0),1.3)
paper=np.array([222,201,158],np.float32);sea=np.array([176,178,156],np.float32)
v=np.where(land[...,None],paper,sea)*(.86+.2*n+.10*n2+.5*(fib-.5))[...,None]
far=1-np.clip(cv2.GaussianBlur(up(ow),(0,0),30)*1.6-.3,0,1);v=np.where(land[...,None],v*(1-.17*far[...,None]),v)
def ink(m,a,c=(62,42,26)):
    global v;m=np.clip(m,0,1)[...,None]*a;v=v*(1-m)+np.array(c,np.float32)*m
do=cv2.distanceTransform((~land).astype(np.uint8),cv2.DIST_L2,5)/U;di=cv2.distanceTransform(land.astype(np.uint8),cv2.DIST_L2,5)/U
w=.12*(n2-.5)*4
for d,a in((.75,.5),(1.55,.34),(2.6,.22),(3.9,.13)):ink(1-np.abs(do+w-d)/.10,a,(70,74,70))
ink((do>0)*np.clip(1-do/6,0,1)*.5,.35,(120,128,116));ink((di>0)*np.clip(1-di/2.2,0,1),.30,(150,112,66))
ink(np.clip(1.6-np.maximum(do,di)/.13,0,1),.95)
px=lambda x,z:(int((x-X0)*U),int((z-Y0)*U))
def line(p,c,t,a=1):
    m=np.zeros((H,W),np.uint8);cv2.polylines(m,[np.array(p,np.int32)],False,255,t,cv2.LINE_AA);ink(m/255.,a,c)
# дороги: светлая полоса с двумя чернильными краями
R=np.zeros((H,W),np.uint8)
for o in J['roads']:cv2.polylines(R,[np.array([px(x,z) for x,z in o],np.int32)],False,255,17,cv2.LINE_AA)
ink(R/255.,.85);R[:]=0
for o in J['roads']:cv2.polylines(R,[np.array([px(x,z) for x,z in o],np.int32)],False,255,10,cv2.LINE_AA)
ink(R/255.,1,(236,218,176))
# леса и горы: значки с севера на юг, чтобы ближние закрывали дальние
S=[];sm=lambda a,x,z:a[min(nz-1,int(z*K)),min(nx-1,int(x*K))]
rw=cv2.distanceTransform((rd>.3).astype(np.uint8),cv2.DIST_L2,5)/K;hb=cv2.GaussianBlur(h,(0,0),K*1.1);fb=cv2.GaussianBlur(fo,(0,0),K*.8)
gap=lambda x,z,m:all(np.hypot(x-a,z-b)>r+m for a,b,r in P.values())
for z in np.arange(Y0+1,Y1-1,3.6):
    for x in np.arange(X0+1,X1-1,4.2):
        x_,z_=x+rng.random()*2.2,z+rng.random()*1.6
        if sm(hb,x_,z_)>2.55 and gap(x_,z_,-.2) and sm(rw,x_,z_)>2:S.append((z_,x_,'m',.8+.12*min(6,sm(hb,x_,z_))+rng.random()*.3))
for z in np.arange(Y0+1,Y1-1,1.75):
    for x in np.arange(X0+1,X1-1,1.9):
        x_,z_=x+rng.random()*1.2,z+rng.random()*.9
        if sm(fb,x_,z_)>.42 and sm(h,x_,z_)>.3 and gap(x_,z_,.7) and sm(rw,x_,z_)>1.25 and not any(k=='m' and abs(x_-b)<2.3 and -3.2<z_-a<.7 for a,b,k,_ in S):S.append((z_,x_,'t' if np.sin(x_*.13)+np.cos(z_*.11+1)>.1 else 'l',.85+rng.random()*.35))
v=np.clip(v,0,255).astype(np.uint8);I=(62,42,26)
def poly(p,c):cv2.fillPoly(v,[np.array(p,np.int32)],c,cv2.LINE_AA)
def pl(p,t=3,c=I):cv2.polylines(v,[np.array(p,np.int32)],False,c,t,cv2.LINE_AA)
for z,x,k,s in sorted(S):
    a,b=px(x,z);u=U*s;f=sm(ow,x,z);wh=lambda c:tuple(int(q*(.78+.22*min(1,f*1.4))) for q in c)
    if k=='m':
        j=[(rng.random()-.5)*.35*u for _ in range(6)];T=(a+j[0],b-3.1*u);l=(a-2*u,b);r=(a+2.1*u,b);m1=(a-1.05*u+j[1],b-1.5*u);m2=(a+.95*u+j[2],b-1.7*u);mid=(a+.35*u+j[3],b-1.4*u);ft=(a+.1*u,b)
        poly([l,m1,T,m2,r],wh((206,186,146)));poly([T,m2,r,ft,mid],wh((158,134,100)));pl([l,m1,T,m2,r],4);pl([T,mid,ft],2)
        for i in range(4):
            t=.25+i*.18;p=(T[0]+(r[0]-T[0])*t+.15*u,T[1]+(r[1]-T[1])*t);pl([p,(p[0]-.55*u,p[1]+.62*u)],2)
    elif k=='t':poly([(a-.52*u,b),(a,b-1.75*u),(a+.52*u,b)],wh((136,140,92)));poly([(a,b),(a,b-1.75*u),(a+.52*u,b)],wh((104,108,70)));pl([(a-.52*u,b),(a,b-1.75*u),(a+.52*u,b),(a-.52*u,b)],2)
    else:
        c=(int(a),int(b-.85*u));q=int(.62*u);pl([(a,b),(a,b-.5*u)],3);cv2.circle(v,c,q,wh((150,148,94)),-1,cv2.LINE_AA);cv2.ellipse(v,c,(q,q),0,-60,95,wh((116,114,72)),max(3,q//2),cv2.LINE_AA);cv2.circle(v,c,q,I,2,cv2.LINE_AA)
v=v.astype(np.float32);yy,xx=np.mgrid[0:H,0:W].astype(np.float32);e=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy))/U+(n2-.5)*5
v*=(1-.42*np.clip(1-e/9,0,1)**1.6)[...,None]
im=Image.fromarray(np.clip(v,0,255).astype(np.uint8)).resize((W//2,H//2),Image.LANCZOS);im.save(OUT,quality=80,method=6);im.save('/tmp/atlas.png');print(im.size,os.path.getsize(OUT)//1024,'КБ',len(S))
