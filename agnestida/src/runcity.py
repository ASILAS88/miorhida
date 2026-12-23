# Виды городов и дворов для экрана города: та же сцена, что у карты (map.js), но камера низко. python3 runcity.py [список]
import sys,json
from run import go
s=open('map.js').read()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
R("PX=48,TH=50*Math.PI/180","PX=48,TH=__A__*Math.PI/180")
R("const cv=await studio(1056,1056);","const cv=await studio(1440,810);")
R("for(const[tx,ty]of TL){const t0=Date.now(),cx=(tx+.5)*TS,yv=-2+(ty+.5)*TS,cz=yv/sT,cam=new T.OrthographicCamera(-TS/2,TS/2,TS/2,-TS/2,1,180);",
  "for(const[nm,cx,cz0,ww,se]of TL){const t0=Date.now(),cz=cz0,tx=nm,ty='',cam=new T.OrthographicCamera(-ww/2,ww/2,ww*.28125,-ww*.28125,1,180);")
R("cam.position.set(cx,sT*70,cz+cT*70);","cam.position.set(cx,sT*70+1.2,cz+cT*70);");R("cam.lookAt(cx,0,cz);","cam.lookAt(cx,1.2,cz);")
R("for(const s of[1,0,2,3]){","for(const s of se){");R("`out2/s${s}_${tx}_${ty}.png`","`city/${nm}_${s}.png`")
i=s.index("if(__M__){");j=s.index("sc.children.filter(o=>o.isInstancedMesh)",i);s=s[:i]+s[j:]
P=json.load(open('world.json'))['P']
L=[]
for w in sys.argv[2:]:
    n,k,ww,dx,dz,se=(w.split(':')+['1'])[:6];L.append([n,P[k][0]+float(dx),P[k][1]+float(dz),float(ww),[int(q) for q in se.split(',')]])
import os;os.makedirs('city',exist_ok=True);go(s.replace('__T__',json.dumps(L)).replace('__A__',sys.argv[1]),None)
