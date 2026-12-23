import numpy as np,json,cv2,heapq
from scipy import ndimage as nd
from PIL import Image
rng=np.random.default_rng(5)
c0,r0,W,H=42,7,22,28; U=7; K=6            # 1 зона = 7 единиц; K отсчётов на единицу
q=np.array(Image.open('base.png').convert('RGBA').crop((c0*8+3,r0*8+6,(c0+W)*8+3,(r0+H)*8+6))).astype(float)
Wu,Hu=W*U,H*U; nx,nz=Wu*K,Hu*K
r,g,b,a=[q[...,i] for i in range(4)]
sea=(a<10)|((b>110)&(r<90)); lum=(r+g+b)/3
mount=(a>10)&(np.abs(r-g)<16)&(np.abs(g-b)<16)&(lum<75)
mount=nd.binary_opening(mount,np.ones((2,2)))
# тёмная зона на юго-востоке гряды — просто взгорье
up=lambda m,s:nd.gaussian_filter(cv2.resize(m.astype(np.float32),(nx,nz),interpolation=cv2.INTER_NEAREST),s)
def noise(f,seed,o=4):
    R=np.random.default_rng(seed);t=np.zeros((nz,nx),np.float32);A=1;S=0
    for i in range(o):
        gw,gh=int(Wu*f)+3,int(Hu*f)+3
        t+=A*cv2.resize(R.random((gh,gw)).astype(np.float32),(nx,nz),interpolation=cv2.INTER_CUBIC);S+=A;A*=.5;f*=2.1
    return t/S
land=1-up(sea,5); L=land+(noise(.5,1)-.5)*.22>.5
lab,n=nd.label(L);sz=nd.sum(L,lab,range(1,n+1));L=lab==1+int(np.argmax(sz)) if False else lab==lab[int(66*U/4*K*1.0),int(58*U/4*K)]  # только материк Пентии, северная земля убрана
di=nd.distance_transform_edt(L)/K; do=nd.distance_transform_edt(~L)/K
dark=up((a>10)&(lum<82)&~mount,14); M=up(mount,7)
n1=noise(.09,2);n2=noise(.3,3);rg=1-np.abs(noise(.22,4)*2-1);rg2=1-np.abs(noise(.6,9,3)*2-1)
h=np.where(L,.25+.9*(1-np.exp(-di/2.2))+np.clip(di/9,0,1)*((n1-.42)*3.2+dark*.8),-np.minimum(2.4,do*.55))
h+=np.clip(di/3,0,1)*M*(2.2+rg**2*6.5+rg2*1.6)
F=U/4
P={k:(x*F,z*F,5.2) for k,x,z in(('yolt',47,25),('montan',61.5,45),('khon',58,66.5),('berm',27,62),('veon',18.5,87))}
P['shrine']=(43.5*F,50*F,3.2)
RAD=dict(m=2.8,f=2.6,b=2.6,h=3.4,v=3.3)
# своя земля по карте 629
D0=json.load(open('../../data.json'));s={x['year']:x for x in D0['snapshots']}[629];v=[]
for i in range(0,len(s['owner']),2):v+=[s['owner'][i]]*s['owner'][i+1]
own=np.array(v).reshape(64,64)==[z['id'] for z in s['states'] if 'Пентия' in z['name']][0]
own=own[r0:r0+H,c0:c0+W].astype(np.float32);ow=nd.gaussian_filter(cv2.resize(own,(nx,nz),interpolation=cv2.INTER_NEAREST),12)
# каждому феодалу равный набор: 2 рудника? нет - 1 рудник, кузница, копь, табун, 3 села; плюс ничьи земли между ними
LS=['yolt','montan','khon','berm','veon'];OWN={}
pr=np.random.default_rng(12)
def ok(x,z,rr,gap):
    i,j=int(z*K),int(x*K)
    if not(4<x<Wu-4 and 6<z<Hu-6):return 0
    if ow[i,j]<.97 or di[i,j]<rr+1.6 or M[i,j]>.05:return 0
    return all(np.hypot(x-a,z-b)>rr+c+gap for a,b,c in P.values())
def near_lord(x,z):return min(LS,key=lambda k:np.hypot(x-P[k][0],z-P[k][1]))
for t,lo,hi in(('m',13,24),('f',10,17),('b',14,27),('h',12,25),('v',10,18),('v',14,26),('v',16,30)):
    for n,k in enumerate(LS):
        best=None
        for _ in range(6000):
            a=pr.random()*6.283;q=lo+pr.random()*(hi-lo);x,z=P[k][0]+np.cos(a)*q,P[k][1]+np.sin(a)*q
            if ok(x,z,RAD[t],3.4) and near_lord(x,z)==k:
                sc=min(np.hypot(x-a_,z-b_) for a_,b_,_ in P.values())+pr.random()*3
                if best is None or sc>best[0]:best=(sc,x,z)
                if best[0]>12:break
        assert best,(t,k)
        c=t+str(1+sum(1 for w in P if w[0]==t and w not in LS));P[c]=(round(best[1],1),round(best[2],1),RAD[t]);OWN[c]=k
for t in 'mmvvhb':
    best=None
    for _ in range(20000):
        x,z=pr.random()*Wu,pr.random()*Hu
        if ok(x,z,RAD[t],4):
            q=sorted(np.hypot(x-P[k][0],z-P[k][1]) for k in LS);sc=min(np.hypot(x-a_,z-b_) for a_,b_,_ in P.values())-(q[1]-q[0])*.35
            if best is None or sc>best[0]:best=(sc,x,z)
    c=t+str(1+sum(1 for w in P if w[0]==t and w not in LS));P[c]=(round(best[1],1),round(best[2],1),RAD[t]);OWN[c]=None
# скальные останцы за рудниками и копями
X,Z=np.meshgrid((np.arange(nx)+.5)/K,(np.arange(nz)+.5)/K)
for k in[w for w in P if w[0] in'mb' and w not in LS]:
    x,z,_=P[k];s=1 if k[0]=='m' else .62
    for ax,az,rr,hh in((x,z-3.4,3.1,4.6),(x-2.9,z-2.6,2,2.7),(x+2.9,z-2.8,2.1,3)):
        h+=np.where(L,hh*s*np.exp(-((X-ax)**2+(Z-az)**2)/rr**2*1.3)*(.55+rg2*.8),0)
for k,(x,z,rr) in P.items():
    d=np.hypot(X-x,Z-z-.6);t=np.clip((d-rr*.8)/2.2,0,1);t=t*t*(3-2*t)
    if k[0] in'mb' and k not in LS:t=np.maximum(t,np.clip((z-1.2-Z)/1.2,0,1))
    lv=1.5 if k in('yolt','montan','khon','berm','veon') else 1.1
    h=np.where(L|(d<rr),h*t+lv*(1-t),h)
L=h>.02
def door(k):
    x,z,_=P[k];return (x,z+(5.1 if k in LS else 3.4 if k[0] in'mbf' else 3.8))
D={k:door(k) for k in P}
# дороги ищем по местности
st=4;hh=h[::st,::st];gz,gx=np.gradient(hh);sl=np.hypot(gx,gz)*K/st;nn=noise(.35,21)[::st,::st]
cost=1+sl*5+nn*2.2+np.where(hh<.45,60,0)+np.clip(hh-2.6,0,9)*4
for k,(x,z,rr) in P.items():
    d=np.hypot(X[::st,::st]-x,Z[::st,::st]-z);cost+=np.where(d<rr*.72,45,0)
def way(p,q):
    s=(int(p[1]*K/st),int(p[0]*K/st));e=(int(q[1]*K/st),int(q[0]*K/st));D_={s:0};F={};Q=[(0,s)]
    while Q:
        c,u=heapq.heappop(Q)
        if u==e:break
        if c>D_[u]:continue
        for a_ in(-1,0,1):
            for b_ in(-1,0,1):
                v=(u[0]+a_,u[1]+b_)
                if u==v or not(0<=v[0]<cost.shape[0] and 0<=v[1]<cost.shape[1]):continue
                w=c+cost[v]*(1.414 if a_ and b_ else 1)
                if w<D_.get(v,1e9):D_[v]=w;F[v]=u;heapq.heappush(Q,(w,v))
    o=[e]
    while o[-1]!=s:o.append(F[o[-1]])
    for y_,x_ in o:cost[max(0,y_-1):y_+2,max(0,x_-1):x_+2]*=.55
    o=np.array(o[::-1],float)*st/K;o=nd.gaussian_filter1d(o,3,axis=0,mode='nearest');return [(float(x_),float(z_)) for z_,x_ in o]
# дороги: минимальное дерево плюс несколько коротких перемычек
KS=list(P);E=sorted((np.hypot(D[a][0]-D[b][0],D[a][1]-D[b][1]),a,b) for i,a in enumerate(KS) for b in KS[i+1:]);par={k:k for k in KS}
def fd(k):
    while par[k]!=k:k=par[k]
    return k
R=[]
for d_,a_,b_ in E:
    if fd(a_)!=fd(b_):par[fd(a_)]=fd(b_);R.append((a_,b_))
import itertools
def hops(a,b):
    Q=[(a,0)];S={a}
    for k,n in Q:
        if k==b:return n
        for x,y in R:
            for u,v in((x,y),(y,x)):
                if u==k and v not in S:S.add(v);Q.append((v,n+1))
    return 99
for d_,a_,b_ in E:
    if d_<44 and hops(a_,b_)>5:R.append((a_,b_))
roads=[way(D[a_],D[b_]) for a_,b_ in R]
ri=np.zeros((nz,nx),np.uint8)
for o in roads:cv2.polylines(ri,[np.array([[x*K,z*K] for x,z in o],np.int32)],False,255,1)
rd=nd.distance_transform_edt(ri==0)/K
hs=nd.gaussian_filter(h,5);rw=np.clip(1.5-rd,0,1);h=np.where(h>0.1,h*(1-rw)+hs*rw,h)
gz,gx=np.gradient(h);sl=np.hypot(gx,gz)*K
fo=noise(.13,31);forest=np.clip((fo-.49)*9,0,1)*(sl<1.5)*(h>.5)*np.clip((rd-1.2)/.8,0,1)
for k,(x,z,rr) in P.items():forest*=np.clip((np.hypot(X-x,Z-z)-rr-.4)/1.2,0,1)
# клетки хода: 1 единица
cx=lambda m:m.reshape(Hu,K,Wu,K).mean((1,3))
G=np.where(cx(rd<.7)>.12,1,1.6);G=np.where((cx(h)<.45)|(cx(sl)>1.25)|(cx(h)>4),0,G);G=np.where(cx(forest)>.45,0,G);G=np.where(cx(ow)<.4,0,G)
xx,zz=np.meshgrid(np.arange(Wu)+.5,np.arange(Hu)+.5)
for k,(x,z,rr) in P.items():G=np.where(np.hypot(xx-x,zz-z)<rr*(.86 if rr>5 else .8),0,G)
for o in roads:
    for x,z in o:G[int(z),int(x)]=1
for k in D:G[int(D[k][1]),int(D[k][0])]=1
np.concatenate([h.ravel(),np.minimum(rd,9).ravel(),forest.ravel(),ow.ravel()]).astype(np.float32).tofile('world.bin')
OWN['v17'],OWN['v10'],OWN['m6']='khon',None,'montan'  # сёла по величине города: Хонстан 4, Веонис 2, остальные по 3; у Монтана, зажатого со всех сторон, второй рудник
json.dump(dict(OWN=OWN,nx=nx,nz=nz,W=Wu,H=Hu,K=K,P=P,D=D,roads=[[(round(x,2),round(z,2)) for x,z in o] for o in roads],G=(G*10).astype(int).ravel().tolist(),h=[round(float(t),2) for t in h[::K,::K].ravel()]),open('world.json','w'))
sh=np.clip(.6+(gx*-.6+gz*-.6)*K*.25,.2,1.2)
v=np.stack([90+h*16,110+h*10,70+h*12],-1)*sh[...,None];v[h<0]=(60,90,110);v[forest>.5]*=.6;v[rd<.5]=(210,180,120);v*=(.45+.55*ow[...,None])
v=np.clip(v,0,255).astype(np.uint8)
for k,(x,z,rr) in P.items():cv2.circle(v,(int(x*K),int(z*K)),int(rr*K),(255,60,40),1);cv2.putText(v,k,(int(x*K)-14,int(z*K)),0,.45,(255,255,255),1)
Image.fromarray(v).save('world.png')
lab,n=nd.label(G>0,np.ones((3,3)));print({k:int(lab[int(D[k][1]),int(D[k][0])]) for k in D},h.max())

print({k:round(float(ow[int(P[k][1]*K),int(P[k][0]*K)]),2) for k in P})
