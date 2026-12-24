# Экран города: виды city/N_S.webp (N город по порядку, S: 1 весна и лето, 2 осень, 3 зима), гербы crest.webp места p.webp, итог боя e.webp, вещи i.webp, ресурсы res.webp и картинки сооружений b.webp (4 в ряд, 4 ряда, клетка 320x240).
# Ряд 1: стены 0..3 уровня. Ряды 2-4: рынок, медный двор, конюшни на уровне 0, 1, 2 и печь кузницы (пусто, стоит, работает).
# Листы от художника: art/walls.jpg (2x2: уровни 0, 1 / 2, 3), art/yards.jpg (4 столбца, 3 ряда), art/crests.jpg (3x2: дома по порядку, шестой без хозяина), art/city_ДОМ.jpg (лето).
# Осень и зима получены перекраской лета. Есть рисованные art/city_ДОМ_autumn.jpg или art/city_ДОМ_winter.jpg: берутся они. python3 town.py
import os,cv2,numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));A=D+'/art/';OUT=D+'/../'
CW,CH=320,240
def fit(im):                                   # середина клетки в пропорции 4:3
    w,h=im.size;k=min(w/CW,h/CH);a,b=CW*k,CH*k;return im.convert('RGB').crop((int((w-a)/2),int((h-b)/2),int((w+a)/2),int((h+b)/2))).resize((CW,CH),Image.LANCZOS)
def grid(f,c,r):
    im=Image.open(f);W,H=im.size;w,h=W/c,H/r;m=.02*min(w,h);return[fit(im.crop((int(x*w+m),int(y*h+m),int((x+1)*w-m),int((y+1)*h-m)))) for y in range(r) for x in range(c)]
# замок внутри контура: осенью крыши, флаги и стены не красим
HULL=dict(yolt=[(300,250),(430,250),(740,170),(1100,250),(1100,460),(960,530),(700,600),(590,590),(300,440)],
 montan=[(360,220),(540,180),(780,150),(1070,220),(1070,440),(940,540),(600,560),(470,520),(360,440)],
 khon=[(185,310),(450,240),(690,150),(890,240),(1180,310),(1180,450),(840,600),(460,600),(185,450)],
 berm=[(250,220),(430,150),(640,135),(910,180),(1200,270),(1200,430),(1050,540),(700,560),(360,450),(250,360)],
 veon=[(350,240),(590,155),(730,155),(990,240),(990,400),(840,520),(470,510),(350,440)])
FIR=dict(yolt=.12,veon=.6)                     # доля желтеющих деревьев там, где много елей
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
soft=lambda a,r:cv2.GaussianBlur(a.astype(np.float32),(0,0),r)
def season(k,s):
    own=A+f"city_{k}_{ {2:'autumn',3:'winter'}.get(s)}.jpg"
    if s>1 and os.path.exists(own):return cv2.imread(own)
    im=cv2.imread(A+f'city_{k}.jpg')
    if s==1:return im
    h,w=im.shape[:2];f=im.astype(np.float32)/255;H,S,V=cv2.split(cv2.cvtColor(f,cv2.COLOR_BGR2HSV));L=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY);lo=soft(L,7)
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array(HULL[k])],1);inn=soft(m,5)
    if s==2:
        nz=cv2.resize(np.random.default_rng(3).random((22,38)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);tree=1-ss(.30,.40,lo)
        a=ss(48,62,H)*(1-ss(150,175,H))*ss(.12,.24,S)*(1-inn)*(1-tree*np.where(nz<.42,.75,1-FIR.get(k,1)))
        o=cv2.cvtColor(cv2.merge([soft(np.where(tree>.5,18+26*np.clip(nz,0,1),43),2),np.clip(S*1.15+.05,0,.72).astype(np.float32),np.clip(V*(1+.12*tree),0,1).astype(np.float32)]),cv2.COLOR_HSV2BGR);a=soft(a,1.2)[...,None]
        return np.clip((f*(1-a)+o*a)*255,0,255).astype(np.uint8)
    far=0 if k=='berm' else ss(.03,.09,S)*ss(44,56,H)*(1-inn)      # у Бермид так белеет море
    veg=ss(34,42,H)*(1-ss(150,178,H))*np.maximum(ss(.10,.22,S),far);dirt=ss(18,24,H)*(1-ss(40,46,H))*ss(.12,.2,S)*ss(.30,.45,lo)*(1-inn);op=ss(.27,.42,lo)
    v=np.clip(.68+(L-lo)*1.6+(lo-.42)*.7,0,.93)*op+np.clip(L*.95+ss(.02,.10,L-lo)*.42+.03,0,.9)*(1-op)
    a=soft(veg*(1-(.35 if k=='yolt' else .1)*inn)*.92+dirt*.5*(1-veg),1)[...,None];o=(f*.75+L[...,None]*.25)*np.array([1.03,1,.97])
    return np.clip((o*(1-a)+np.stack([v*1.02,v*.985,v*.955],-1)*a)*255,0,255).astype(np.uint8)
os.makedirs(OUT+'city',exist_ok=True)
for i,k in enumerate(HULL):
    for s in(1,2,3):Image.fromarray(cv2.cvtColor(season(k,s),cv2.COLOR_BGR2RGB)).save(f'{OUT}city/{i}_{s}.webp',quality=74,method=6)
# гербы: у всех шести один контур, фон листа убираем по нему
C=cv2.imread(A+'crests.jpg');cells=[C[y*416:(y+1)*416,x*416:(x+1)*416] for y in(0,1) for x in(0,1,2)]
def edge(c):
    hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV).astype(int);b=np.median(c[8:404,16:44].reshape(-1,3),0);m=((np.abs(c-b).max(2)>34)|(hsv[...,1]<70)).astype(np.uint8);m[:14]=m[-14:]=0;m[:,:14]=m[:,-14:]=0
    m=cv2.morphologyEx(cv2.medianBlur(m*255,5),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));q=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea);o=np.zeros_like(m);cv2.drawContours(o,[q],-1,1,-1);return o
M=(sum(edge(c).astype(int) for c in cells)>=3).astype(np.uint8)
M=np.maximum(M,M[:,::-1]);pt=cv2.findNonZero(M).reshape(-1,2);pt=pt[pt[:,1]>=int(M.any(1).argmax())+46];h=np.zeros_like(M);cv2.fillConvexPoly(h,cv2.convexHull(pt),1);M=np.maximum(M,h)      # бока ровные
ys,xs=np.where(M);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;print('щит',x0,x1,y0,y1);al=(soft(cv2.erode(M,np.ones((3,3),np.uint8)),1)*255).astype(np.uint8)
T=Image.new('RGBA',(6*120,144))
for i,c in enumerate(cells):T.paste(Image.fromarray(np.dstack([cv2.cvtColor(np.clip(c.astype(float)*1.18,0,255).astype(np.uint8),cv2.COLOR_BGR2RGB),al])[y0:y1,x0:x1]).resize((120,144),Image.LANCZOS),(i*120,0))
T.save(OUT+'crest.webp',quality=84,method=6)
# места на карте p.webp: рудник, кузница, село / табун, копь, святилище. Из квадрата берём полосу 8:5 чуть ниже верха
P=Image.open(A+'places.jpg').convert('RGB');T=Image.new('RGB',(3*384,2*240))
for i in range(6):x=17+i%3*411;y=17+i//3*408;T.paste(P.crop((x,y+75,x+392,y+75+245)).resize((384,240),Image.LANCZOS),(i%3*384,i//3*240))
T.save(OUT+'p.webp',quality=82,method=6)
# итог боя e.webp (2 на 2): победа, отступление, приступ, взятый замок
P=Image.open(A+'events.jpg').convert('RGB');w,h=P.size[0]//2,P.size[1]//2;T=Image.new('RGB',(2*640,2*360))
for i in range(4):x=i%2*w;y=i//2*h;T.paste(P.crop((x+4,y+3,x+w-4,y+h-3)).resize((640,360),Image.LANCZOS),(i%2*640,i//2*360))
T.save(OUT+'e.webp',quality=80,method=6)
# вещи i.webp (13 в ряд по 160) и ресурсы res.webp (4 по 112) с листа items.jpg (4 на 4) и horse.jpg: ровный фон листа убираем
def cut(f):
    C=cv2.imread(A+f).astype(np.float32);bg=np.median(C[:12].reshape(-1,3),0);d=np.sqrt(((C-bg)**2).sum(2))
    n,lab,st,_=cv2.connectedComponentsWithStats((d<20).astype(np.uint8),connectivity=4);out=np.isin(lab,[i for i in range(1,n) if st[i,4]>90])
    al=np.where(cv2.dilate(out.astype(np.uint8),np.ones((5,5),np.uint8))>0,np.clip((d-14)/46,0,1),1)*(~out);al=soft(al,.5)
    C=np.clip((C-bg*(1-al[...,None]))/np.maximum(al[...,None],.25),0,255);return np.dstack([np.where(al[...,None]>.02,C,0),al*255])
SH=cut('items.jpg')
def item(i,n,m,g=1,red=1,c=None):
    c=SH[i//4*256:(i//4+1)*256,i%4*256:(i%4+1)*256].copy() if c is None else c;ys,xs=np.where(c[...,3]>60);c=c[ys.min():ys.max()+1,xs.min():xs.max()+1]
    r=c[...,2]-c[...,1]-1.6*np.maximum(c[...,1]-c[...,0],0)      # прожилки красные, дерево рыжее: его не трогаем
    if red!=1:v=np.clip((r-14)/26,0,1)[...,None];v=soft(v[...,0],1.1)[...,None]*red;c[...,:3]=np.clip(c[...,:3]*(1-np.clip(v,0,1))+np.array((38,52,232))*np.clip(v,0,1),0,255)
    c[...,:3]=np.clip(c[...,:3]*g,0,255);k=(n-2*m)/max(c.shape[:2]);p=Image.fromarray(cv2.cvtColor(c.astype(np.uint8),cv2.COLOR_BGRA2RGBA));p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS);o=Image.new('RGBA',(n,n));o.paste(p,((n-p.width)//2,(n-p.height)//2));return o
T=Image.new('RGBA',(13*160,160))
for i in range(13):T.paste(item(i,160,6,*((1.35,.55) if i in(1,3,5,7,9,11) else (1.08,1))),(i*160,0))
T.save(OUT+'i.webp',quality=86,method=6)
T=Image.new('RGBA',(4*112,112))
for i,(k,g,r) in enumerate(((13,1.25,1.6),(14,1.12,1),(15,1.12,1))):T.paste(item(k,112,3,g,r),(i*112,0))
T.paste(item(0,112,3,1.15,1,cut('horse.jpg')),(336,0));T.save(OUT+'res.webp',quality=90,method=6)
W=grid(A+'walls.jpg',2,2);Y=grid(A+'yards.jpg',4,3)
S=Image.new('RGB',(4*CW,4*CH))
for i,c in enumerate(W+Y):S.paste(c,(i%4*CW,i//4*CH))
S.save(OUT+'b.webp',quality=82,method=6)
