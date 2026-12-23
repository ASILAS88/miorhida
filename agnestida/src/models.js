const V3=(x,y,z)=>new T.Vector3(x,y,z);
B.prototype.limb=function(a,b,r1,r2,c,id=0){const A=V3(...a),D=V3(...b),d=D.clone().sub(A),L=d.length(),q=new T.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize()),m=new T.Matrix4().compose(A.clone().add(D).multiplyScalar(.5),q,V3(1,1,1));this.add(new T.CylinderGeometry(r2,r1,L,14,1),c,m,id,1);this.ball(r1,c,...a,1,id);this.ball(r2,c,...b,1,id);return this};
B.prototype.lathe=function(pts,c,x,y,z,id=0,s=1,rx=0,ry=0){return this.add(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),28),c,M4(x,y,z,rx,ry,0,s),id,1)};
B.prototype.sheet=function(f,nu,nv,c,id=9){const g=new T.PlaneGeometry(1,1,nu,nv),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=f(p.getX(i)+.5,.5-p.getY(i));p.setXYZ(i,...v)}g.computeVertexNormals();return this.add(g,c,null,id,1)};
const SKN='#b98a68',LEA='#4b3526',STL='#6e6c70';
/* воин. o: cl цвет плаща, helm/chest/legs: 1 агнестия 0 бронза, w оружие, wa агнестия, sit верхом */
function man(o){const b=new B(),hr=o.hr||'#5a3a22',cl=o.cl,cd=o.cd,A=(k)=>o[k]?[AG,12]:[BZ,7],sit=o.sit;
 const hip=[[-.11,.96,0],[.11,.96,0]],kn=sit?[[-.27,.74,.26],[.27,.74,.26]]:[[-.14,.52,.05],[.15,.52,.02]],an=sit?[[-.29,.32,.14],[.29,.32,.14]]:[[-.16,.1,0],[.19,.1,-.02]];
 [0,1].forEach(i=>{b.limb(hip[i],kn[i],.105,.078,'#3a3230',9).limb(kn[i],an[i],.074,.052,'#3a3230',9);const f=an[i];b.ball(.075,LEA,f[0],f[1]-.035,f[2]+.06,[.8,.72,1.75],0).limb([f[0],f[1]+.12,f[2]],f,.068,.06,LEA,0);
  const[c,id]=A('legs'),k=kn[i],m=[lerp3(k,f,.12),lerp3(k,f,.9)];b.limb(m[0],m[1],.092,.066,c,id);b.ball(.088,c,k[0],k[1]+.01,k[2]+.035,[1,1.1,.85],id);if(o.legs)b.cone(.05,.13,c,k[0],k[1]+.1,k[2]+.07,id,10);b.limb(lerp3(k,f,.3),lerp3(k,f,.36),.098,.096,LEA,0)});
 if(!sit)b.sheet((u,v)=>{const a=u*6.283,r=.185+v*.13+Math.sin(a*9)*.014*v;return[Math.sin(a)*r,1.02-v*.42+Math.sin(a*3)*.012*v,Math.cos(a)*r*.78]},90,8,cd,9);else b.sheet((u,v)=>{const a=(u-.5)*4.6+3.14159,r=.19+v*.2;return[Math.sin(a)*r,1.02-v*.24,Math.cos(a)*r*.9]},60,6,cd,9);
 b.lathe([[.17,0],[.19,.12],[.225,.3],[.235,.42],[.2,.53],[.09,.6],[.07,.62]],'#6b5a40',0,.95,0,13,[1,1,.74]);
 {const[c,id]=A('chest');if(o.chest){b.lathe([[.185,.02],[.2,.1],[.238,.26],[.252,.38],[.225,.5],[.14,.57],[.115,.63]],c,0,.95,.005,id,[1,1,.78]);b.box(.012,.44,.03,c,0,1.25,.19,id);[-1,1].forEach(s=>{b.ball(.128,c,s*.255,1.485,0,[1,.8,1.05],id).ball(.118,c,s*.295,1.42,.005,[.92,.62,1.05],id).ball(.105,c,s*.32,1.355,.01,[.86,.55,1],id);b.cone(.035,.13,c,s*.27,1.62,0,id,9)});for(let i=0;i<3;i++)b.lathe([[.186+i*.014,-.02-i*.065],[.2+i*.014,-.09-i*.065],[.194+i*.014,-.095-i*.065]],c,0,.99,0,id,[1,1,.8])}else{b.lathe([[.18,.05],[.2,.12],[.238,.28],[.246,.4],[.21,.52],[.12,.58]],c,0,.95,.004,13,[1,1,.77]);[-1,1].forEach(s=>b.ball(.112,LEA,s*.25,1.48,0,[1,.75,1.05],0))}}
 b.lathe([[.2,0],[.206,.03],[.2,.06]],LEA,0,.985,0,0,[1,1,.8]);b.box(.075,.075,.02,BZ,0,1.015,.165,7);
 const hR=sit?[.33,1.12,.27]:(o.w==='spear'?[.45,1.18,.2]:[.42,1.04,.24]),hL=sit?[-.2,1.06,.3]:[-.36,1.05,.17],eR=sit?[.37,1.2,-.02]:[.4,1.2,-.02],eL=sit?[-.36,1.2,.02]:[-.4,1.21,-.03];
 [[1,eR,hR],[-1,eL,hL]].forEach(([s,e,h])=>{b.limb([s*.25,1.46,0],e,.078,.062,'#6b5a40',13).limb(e,h,.06,.046,'#3a3230',9);const[c,id]=A('chest');b.limb(lerp3(e,h,.15),lerp3(e,h,.85),.07,.056,o.chest?c:LEA,o.chest?id:0);b.ball(.055,LEA,...h,[1,1.05,1.1],0)});
 /* голова */
 b.limb([0,1.5,0],[0,1.62,.01],.062,.058,SKN).ball(.1,SKN,0,1.715,.012,[.86,1.12,.98]).ball(.05,SKN,0,1.665,.072,[.9,.7,.7]).ball(.018,SKN,0,1.708,.112,[.9,1.6,1]);
 b.ball(.074,hr,0,1.632,.052,[1,1.05,.86],11).cone(.055,.15,hr,0,1.555,.075,11,12);const bb=new B().cone(.05,.14,hr,0,0,0,11,10);b.merge(bb,M4(0,1.555,.075,3.05,0,0));[-1,1].forEach(s=>{b.ball(.011,'#15110f',s*.034,1.724,.1,[1.5,.8,.6]);b.ball(.02,hr,s*.036,1.744,.1,[1.5,.4,.5],11).ball(.03,hr,s*.036,1.672,.092,[1.2,.5,.6],11)});
 {const[c,id]=A('helm');if(o.helm){b.lathe([[.112,0],[.12,.04],[.116,.1],[.098,.165],[.066,.22],[.028,.27],[.008,.33],[.0,.34]],c,0,1.735,0,id,[.94,1,1.06]);b.box(.016,.2,.21,c,0,1.95,-.02,id,0,.16);b.box(.024,.13,.02,c,0,1.72,.122,id,0,-.08);[-1,1].forEach(s=>{b.box(.03,.15,.085,c,s*.094,1.665,.05,id,s*.32);b.limb([s*.07,1.79,.095],[s*.125,1.86,.075],.013,.004,c,id)});b.lathe([[.122,0],[.126,.012],[.122,.024]],BZ,0,1.738,0,7,[.95,1,1.07])}else{b.lathe([[.108,0],[.115,.05],[.105,.11],[.078,.165],[.036,.2],[.006,.225],[0,.228]],c,0,1.745,0,id,[.94,1,1.06]);b.box(.022,.1,.016,c,0,1.735,.118,id);b.ball(.018,c,0,1.975,0,1,id)}
 b.sheet((u,v)=>{const a=(u-.5)*4.4+3.14159,r=.112+v*.07;return[Math.sin(a)*r,1.745-v*.2,Math.cos(a)*r*1.02]},40,6,o.helm?'#3a353c':'#7a6440',13)}
 /* плащ и мех */
 const len=sit?.72:1.32;b.sheet((u,v)=>{const a=(u-.5)*(2.7-v*.3),r=.25+v*(sit?.32:.2)+Math.sin(u*31)*.028*v+Math.sin(u*13+1)*.03*v;return[Math.sin(a)*r*1.12,1.55-v*len*(.97+.03*Math.sin(u*17)),-Math.cos(a)*r*.86-(sit?v*v*.28:v*.05)]},110,24,cl,9);
 for(let i=0;i<90;i++){const a=(i/90-.5)*4.5,r=.215+rnd()*.045,k=new B().cone(.03,.12,rnd()<.5?'#3f342c':'#5b4b3d',0,0,0,11,6);b.merge(k,M4(Math.sin(a)*r*1.08,1.545+rnd()*.045,-Math.cos(a)*r*.8,2.6*Math.cos(a)*-1,0,-Math.sin(a)*2.2,1))}
 b.ball(.028,BZ,-.13,1.52,.16,[1,1,.5],7);
 /* оружие */
 const w=weapon(o.w,o.wa);const wm=o.w==='spear'?M4(hR[0],0,hR[2],0,0,-.02):sit?M4(hR[0],hR[1],hR[2],.5,0,-.25):o.w==='axe'?M4(hR[0],hR[1]-.42,hR[2],.12,.2,-.1):M4(hR[0],hR[1],hR[2],2.75,0,.12);b.merge(w,wm);
 if(!sit&&!o.nosh){const s=new B();s.cyl(.3,.3,.03,cd,0,0,0,2,40,Math.PI/2).lathe([[.3,-.022],[.315,0],[.3,.022]],BZ,0,0,0,7,1,Math.PI/2);s.ball(.075,o.chest?AG:BZ,0,0,.012,[1,1,.75],o.chest?12:7);for(let i=0;i<8;i++)s.ball(.012,BZ,Math.cos(i*.785)*.25,Math.sin(i*.785)*.25,.018,1,7);b.merge(s,M4(-.47,1,.13,.05,-.75,.06,.92))}
 return b}
const lerp3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function blade(b,L,w,c,id){const s=new T.Shape();s.moveTo(-w,0);s.lineTo(-w*.82,L*.82);s.lineTo(0,L);s.lineTo(w*.82,L*.82);s.lineTo(w,0);const g=new T.ExtrudeGeometry(s,{depth:.004,bevelEnabled:true,bevelThickness:.011,bevelSize:w*.55,bevelSegments:1,steps:1});g.translate(0,0,-.002);return b.add(g,c,M4(0,.06,0),id)}
function weapon(k,ag){const b=new B(),c=ag?AG:BZ,id=ag?12:7;
 if(k==='sword'){blade(b,.86,.026,c,id);b.box(.21,.032,.045,BZ,0,.05,0,7).cyl(.017,.017,.15,LEA,0,-.03,0,0,10).ball(.034,BZ,0,-.12,0,[1,.85,.7],7);[-.1,.1].forEach(x=>b.ball(.02,BZ,x,.05,0,1,7))}
 if(k==='axe'){b.cyl(.017,.02,1.05,WD,0,.42,0,2,10);const s=new T.Shape();s.moveTo(.0,.06);s.quadraticCurveTo(.1,.07,.21,.17);s.quadraticCurveTo(.27,0,.21,-.19);s.quadraticCurveTo(.1,-.06,0,-.055);const g=new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelThickness:.014,bevelSize:.008,bevelSegments:1});g.translate(0,0,-.006);b.add(g,c,M4(0,.82,0),id).box(.1,.085,.055,c,-.035,.82,0,id);for(let i=0;i<4;i++)b.cyl(.021,.021,.02,BZ,0,.2+i*.05,0,7,10)}
 if(k==='spear'){b.cyl(.016,.018,2.15,WD,0,1.08,0,2,10);const q=new B();blade(q,.3,.03,c,id);b.merge(q,M4(0,2.1,0));b.cyl(.024,.02,.1,BZ,0,2.12,0,7,10)}
 if(k==='bow'){b.add(new T.TorusGeometry(.5,.014,8,30,2.2),WD,M4(-.2,.6,0,0,0,-1.1),2,1)}
 return b}
function horse(c,cm,cl,ph){const b=new B(),g=11;const S=(i)=>ph<0?0:Math.sin(ph*6.283+[0,2.6,3.6,.6][i]);
 b.ball(.3,c,0,1.0,0,[.86,.95,1.5],g).ball(.27,c,0,1.04,.38,[.88,1.05,1],g).ball(.29,c,0,1.05,-.4,[.92,1,1.02],g);
 b.limb([0,1.18,.52],[0,1.62,.86],.18,.1,c,g).limb([0,1.62,.86],[0,1.4,1.16],.105,.058,c,g).ball(.075,c,0,1.6,.93,[.9,1.2,1.3],g).ball(.055,'#2b201b',0,1.39,1.17,[1,.9,1]);[-1,1].forEach(s=>{b.cone(.03,.12,c,s*.05,1.76,.84,g,8);b.ball(.014,'#0c0908',s*.072,1.59,.96)});
 for(let i=0;i<16;i++){const t=i/15;b.ball(.06,cm,Math.sin(i*2)*.015,1.32+t*.42,.48+t*.33,[.45,1.3,.9],g)}b.limb([0,1.2,-.66],[0,.72,-.86-(ph<0?0:.14)],.05,.075,cm,g).limb([0,.72,-.86-(ph<0?0:.14)],[0,.5,-.87-(ph<0?0:.25)],.075,.02,cm,g);
 [[-.13,.42],[.13,.42],[-.14,-.46],[.14,-.46]].forEach(([x,z],i)=>{const s=S(i),f=i<2,k=[x,.6+Math.max(0,s)*.12,z+s*.24],h=[x,.08+Math.max(0,s)*.22,z+s*.36-(s>0&&!f?.1:0)-(s>0&&f?.16:0)];b.limb([x,.95,z],k,.115,.065,c,g).limb(k,h,.055,.04,c,g).cyl(.045,.06,.09,'#1f1713',h[0],h[1]-.03,h[2],0,10)});
 b.sheet((u,v)=>{const a=(u-.5)*3.5,r=.3;return[Math.sin(a)*r*1.02,1.0+Math.cos(a)*r*.98-(Math.abs(a)>1.4?(Math.abs(a)-1.4)*.3:0),-.42+v*.72]},40,8,cl,9);b.ball(.2,LEA,0,1.3,-.06,[.95,.35,1.1]);b.limb([-.09,1.44,1.05],[-.16,1.3,.3],.01,.01,LEA).limb([.09,1.44,1.05],[.16,1.3,.3],.01,.01,LEA);b.box(.17,.03,.05,LEA,0,1.55,1.0);return b}
function rider(o,ph){const b=horse(o.hc,o.hm,o.cd,ph);const m=man({...o,sit:1,w:o.w||'sword'});const y=ph<0?0:Math.abs(Math.sin(ph*6.283))*.05;b.merge(m,M4(0,.39+y,-.06));
 b.cyl(.016,.018,2.3,WD,-.34,2.05+y,-.2,2,8);b.sheet((u,v)=>[-.34-Math.sin(u*7+(ph<0?0:ph*6.28))*.07*u,3.15+y-v*.5-u*.06,-.22-u*.82],24,8,o.cl,9).sheet((u,v)=>[-.342-Math.sin(u*7+(ph<0?0:ph*6.28))*.07*u,2.98+y-v*.12-u*.06,-.22-u*.82],24,3,o.em||'#d8c9a4',9);return b}
