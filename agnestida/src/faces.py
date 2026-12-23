# Портреты: src/art -> t.webp (войска) и rag.webp (35 рагваров, 7 в ряд, порядок как в ragvars.js) и faces/N.webp крупно.
# Листы ragvars1.jpg, ragvars2.jpg, ragvars3.jpg: 5 на 2 портрета, номера 5-14, 15-24, 25-34. Пока листа нет, лицо временное, из troops.jpg.
import os
from PIL import Image,ImageEnhance,ImageOps
os.chdir(os.path.dirname(os.path.abspath(__file__)));N=200
fit=lambda im:im.convert('RGB').resize((400,400),Image.LANCZOS)
T=Image.open('art/troops.jpg');L=Image.open('art/lords.jpg')
def grid(im,c,r):                       # клетки листа без тёмных полос между ними
    W,H=im.size;w,h=W/c,H/r;m=.022*min(w,h);return[im.crop((int(x*w+m),int(y*h+m),int((x+1)*w-m),int((y+1)*h-m))) for y in range(r) for x in range(c)]
t=grid(T,2,2);out=Image.new('RGB',(3*240,240))
for i,(q,b) in enumerate(((0,(60,20,480,440)),(1,(40,40,480,480)),(2,(20,20,480,480)))):out.paste(t[q].crop(b).resize((240,240),Image.LANCZOS),(i*240,0))
out.save('../t.webp',quality=84)
cells=[None]*35
for i,im in enumerate(grid(L,5,1)):cells[i]=fit(im)
heads=[(596,520,936,860),(130,30,390,290),(640,65,880,305),(110,535,340,765)]   # знатный, копейщик, лучник, всадник
for i in range(30):
    f='art/ragvars%d.jpg'%(i//10+1)
    if os.path.exists(f):cells[5+i]=fit(grid(Image.open(f),5,2)[i%10]);continue
    im=T.crop(heads[i%4]);k=i//4
    if k%2:im=ImageOps.mirror(im)
    im=ImageEnhance.Color(im).enhance((1,.55,1.25,.8)[k%4]);im=ImageEnhance.Brightness(im).enhance((1,1.12,.86)[k%3])
    r,g,b=im.split();w=(1,.93,1.06,.97)[(k+i)%4];im=Image.merge('RGB',(r.point(lambda v:min(255,v*w)),g,b.point(lambda v:min(255,v/w))));cells[5+i]=fit(im)
S=Image.new('RGB',(7*N,5*N));os.makedirs('../faces',exist_ok=True)
for i,c in enumerate(cells):c.save(f'../faces/{i}.webp',quality=82);S.paste(c.resize((N,N),Image.LANCZOS),(i%7*N,i//7*N))
S.save('../rag.webp',quality=82)
print('рагваров с временным лицом:',sum(not os.path.exists('art/ragvars%d.jpg'%(i//10+1)) for i in range(30)))
