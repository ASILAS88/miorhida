# Экран города: виды city/N_S.webp (N город по порядку, S время года) и картинки сооружений b.webp (4 в ряд, 4 ряда, клетка 320x240).
# Ряд 1: стены 0..3 уровня. Ряды 2-4: рынок, медный двор, конюшни на уровне 0, 1, 2 и печь кузницы (пусто, стоит, работает).
# Листы от художника: art/walls.jpg (2x2: уровни 0, 1 / 2, 3) и art/yards.jpg (4 столбца, 3 ряда).
# python3 town.py [папка с рендером runcity.py]: без папки пересобирает только b.webp из листов
import os,sys
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));A=D+'/art/';OUT=D+'/../';R=sys.argv[1] if len(sys.argv)>1 else None
CW,CH=320,240
def fit(im):                                   # середина клетки в пропорции 4:3
    w,h=im.size;k=min(w/CW,h/CH);a,b=CW*k,CH*k;return im.convert('RGB').crop((int((w-a)/2),int((h-b)/2),int((w+a)/2),int((h+b)/2))).resize((CW,CH),Image.LANCZOS)
def grid(f,c,r):
    im=Image.open(f);W,H=im.size;w,h=W/c,H/r;m=.02*min(w,h);return[fit(im.crop((int(x*w+m),int(y*h+m),int((x+1)*w-m),int((y+1)*h-m)))) for y in range(r) for x in range(c)]
if R:
    os.makedirs(OUT+'city',exist_ok=True)
    for i,k in enumerate(('yolt','montan','khon','berm','veon')):
        for s in range(4):Image.open(f'{R}/{k}_{s}.png').convert('RGB').resize((1200,675),Image.LANCZOS).save(f'{OUT}city/{i}_{s}.webp',quality=78,method=6)
W=grid(A+'walls.jpg',2,2);Y=grid(A+'yards.jpg',4,3)
S=Image.new('RGB',(4*CW,4*CH))
for i,c in enumerate(W+Y):S.paste(c,(i%4*CW,i//4*CH))
S.save(OUT+'b.webp',quality=82,method=6)
