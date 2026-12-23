# out2/ -> game/map: шесть на шесть кусков на сезон плюс обзорная карта
import cv2,numpy as np,json,os,sys
N,T=6,1056;SZ=N*T
def kuw(a,r=2):
    f=a.astype(np.float32);k=r+1;best=None;g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32)
    for ax in(0,r):
        for ay in(0,r):
            m=cv2.boxFilter(f,-1,(k,k),anchor=(ax,ay));u=cv2.boxFilter(g,-1,(k,k),anchor=(ax,ay));v=cv2.boxFilter(g*g,-1,(k,k),anchor=(ax,ay))-u*u
            if best is None:best=m;bv=v
            else:
                t=v<bv;best[t]=m[t];bv=np.minimum(bv,v)
    return best
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
wob=cv2.resize(np.random.default_rng(3).random((12,12)).astype(np.float32),(SZ,SZ),interpolation=cv2.INTER_CUBIC)*120-60
yy=np.arange(SZ,dtype=np.float32)[:,None];xx=yy.T
F=(ss(60,420,yy+wob)*(1-ss(5560,5980,yy+wob))*ss(60,420,xx+wob)*(1-ss(SZ-420,SZ-60,xx+wob))).astype(np.float32);del wob
os.makedirs('game/map',exist_ok=True)
for s in range(4):
    A=np.vstack([np.hstack([cv2.imread(f'out2/s{s}_{x}_{y}.png')[...,:3] for x in range(N)]) for y in range(N)]);O=np.empty_like(A)
    for y in range(0,SZ,T):
        y0=max(0,y-8);a=A[y0:y+T+8];k=kuw(a)[y-y0:][:T];o=A[y:y+T].astype(np.float32);q=k*.6+o*.4;q+=(q-cv2.GaussianBlur(q,(0,0),1.6))*.35
        q=np.clip(q/255*1.05,0,1);q=q*q*(3-2*q)*.35+q*.65;l=q.mean(2,keepdims=True);q=(l+(q-l)*.92)*255
        f=F[y:y+T,:,None];O[y:y+T]=np.clip(q*f+np.array((30,27,21),np.float32)*(1-f),0,255)
    for y in range(N):
        for x in range(N):cv2.imwrite(f'game/map/s{s}_{x}{y}.webp',O[y*T:(y+1)*T,x*T:(x+1)*T],[cv2.IMWRITE_WEBP_QUALITY,74])
    cv2.imwrite(f'game/map/s{s}.webp',cv2.resize(O,(1600,1600),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,78])
M=np.vstack([np.hstack([cv2.imread(f'out2/m_{x}_{y}.png') for x in range(N)]) for y in range(N)])[1::3,1::3]
cv2.imwrite('game/mask.png',np.where(M[...,1]>127,np.maximum(M[...,2],1),0).astype(np.uint8),[16,9])
J=json.load(open('world.json'));json.dump({k:J[k] for k in('W','H','P','D','G','h','OWN','roads')},open('game/world.json','w'),separators=(',',':'))
