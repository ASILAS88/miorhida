async()=>{const sT=Math.sin(50*Math.PI/180),cT=Math.cos(50*Math.PI/180),base={si:1.5,ki:1.5,sun:V3(-1,1.15,.62),sc:C('#ffdfae'),sky:C('#adc0d2'),gnd:C('#77684f'),n1:10,n2:22,soft:.1,nb:.01};
const LD={yolt:['#4c6b3a','#33482a','#5a4030','#1f1713'],montan:['#b06a26','#6e3f1c','#3a2c24','#15100d'],khon:['#4a5f9a','#303d64','#8a7f72','#4a4038'],berm:['#2f8078','#1f5350','#6b4a32','#241a14'],veon:['#96404c','#5f2830','#2c2624','#0f0c0b']};
/* ячейка 132x132, 60px на единицу, 8 сторон x 9 фаз: стоит и 8 кадров шага */
const Z=150,U=Z/62,st=studio(Z*9,Z*8);
for(const k in LD){const[c,d,hc,hm]=LD[k],o={cl:c,cd:d,hc,hm,helm:1,chest:1,legs:k==='montan'||k==='khon'?1:0,w:k==='montan'?'axe':'sword',wa:1};const sc=new T.Scene(),G=[-1,0,.125,.25,.375,.5,.625,.75,.875].map(p=>rider(o,p).geo());
 const W=Z*9/62,Hh=Z*8/62;G.forEach((g,f)=>{for(let a=0;a<8;a++){const m=new T.Mesh(g,MAT);m.castShadow=m.receiveShadow=true;const yv=(a+.5)*U-Hh/2+.5;/* экранный сдвиг вниз */m.position.set((f+.5)*U-W/2,0,yv/sT);m.rotation.y=a*Math.PI/4;m.scale.setScalar(.74);sc.add(m)}});
 const cam=new T.OrthographicCamera(-W/2,W/2,Hh/2,-Hh/2,1,120);cam.position.set(0,sT*50,cT*50);cam.up.set(0,cT,-sT);cam.lookAt(0,0,0);
 const s=st.shot(sc,cam,{...base,c:V3(0,0,0),r:13,far:80});await save(`out/r_${k}.png`,s.toDataURL())}
/* обоз: лошадь шагает, колёса со спицами катятся, кузов покачивается */
{const s2=studio(Z*9,Z*8),sc=new T.Scene(),W=Z*9/62,Hh=Z*8/62;
[-1,0,.125,.25,.375,.5,.625,.75,.875].forEach((ph,f)=>{const b=new B(),t=ph<0?0:ph*6.283,y=ph<0?0:Math.abs(Math.sin(t))*.03,q=new B();
 q.box(.85,.1,1.4,WD,0,.45,-.1,2).box(.07,.34,1.4,WD2,-.42,.62,-.1,2).box(.07,.34,1.4,WD2,.42,.62,-.1,2).box(.85,.34,.07,WD2,0,.62,-.8,2);for(let i=0;i<14;i++)q.add(new T.DodecahedronGeometry(.17,0),AG,M4((i%3-1)*.24,.66+(i%2)*.1,-.62+(i/3|0)*.25,i,i*2,0),12);q.merge(man({cl:'#5a5040',cd:'#4a3d2c',sit:1,w:'none'}),M4(0,.12,.35,0,0,0,.8));
 b.merge(q,M4(0,y,0,ph<0?0:Math.sin(t)*.02,0,ph<0?0:Math.cos(t)*.018));
 [-.52,.52].forEach(x=>[-.55,.35].forEach(z=>{const w=new B();w.add(new T.TorusGeometry(.3,.045,8,22),WD2,M4(0,0,0,0,Math.PI/2,0),2);const r=ph<0?0:-ph*6.283/3;for(let i=0;i<6;i++){const A=r+i*Math.PI/3;w.limb([0,0,0],[0,Math.sin(A)*.29,Math.cos(A)*.29],.028,.024,'#a07a4c',2)}w.cyl(.08,.08,.14,BZ,0,0,0,7,10,0,0,Math.PI/2);b.merge(w,M4(x,.33,z))}));
 [-.2,.2].forEach(x=>b.limb([x,.5,.6],[x,.85,1.9],.028,.022,WD));
 b.merge(horse('#6e5a48','#2c211a','#5b4630',ph),M4(0,0,1.75,0,0,0,.92));const g=b.geo();
 for(let a=0;a<8;a++){const m=new T.Mesh(g,MAT);m.castShadow=m.receiveShadow=true;const A=a*Math.PI/4,yv=(a+.5)*U-Hh/2+.35;m.position.set((f+.5)*U-W/2-Math.sin(A)*.5,0,yv/sT-Math.cos(A)*.5);m.rotation.y=A;m.scale.setScalar(.57);sc.add(m)}});
const cam=new T.OrthographicCamera(-W/2,W/2,Hh/2,-Hh/2,1,120);cam.position.set(0,sT*50,cT*50);cam.up.set(0,cT,-sT);cam.lookAt(0,0,0);await save('out/cart.png',s2.shot(sc,cam,{...base,c:V3(0,0,0),r:13,far:80}).toDataURL())}
console.log('sprites')}