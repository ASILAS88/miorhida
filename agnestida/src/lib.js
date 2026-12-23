const T=THREE;let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const C=c=>new T.Color(c).convertSRGBToLinear();
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s));
/* id материалов: 0 гладкий 1 кладка 2 доски 3 черепица 4 солома 5 скала 6 листва 7 металл 8 светится 9 ткань 10 штукатурка 11 шерсть 12 агнестия */
const NOI=`
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.13+7.)*.27+vn(p*4.7+3.)*.15+vn(p*9.7)*.08;}
vec3 bump(vec3 V,vec3 N,float h){vec3 sx=dFdx(V),sy=dFdy(V);vec3 a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);d*=float(gl_FrontFacing)*2.-1.;vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g);}
`;
function mat(o={}){const m=new T.MeshPhongMaterial({vertexColors:true,shininess:o.sh||6,specular:C(o.sp||'#0c0c0c'),side:o.ds?T.DoubleSide:T.FrontSide});
 m.onBeforeCompile=s=>{
 s.vertexShader='attribute float mid;varying float vM;varying vec3 vP;varying vec3 vO;varying float vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=mid;vP=position;vO=normal;vR=0.;\n#ifdef USE_INSTANCING\nvR=fract(instanceMatrix[3].x*3.7+instanceMatrix[3].z*1.9);\n#endif');
 s.fragmentShader='uniform float GL;varying float vM;varying vec3 vP;varying vec3 vO;varying float vR;float gH=0.;float gS=1.;'+NOI+s.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 a=abs(vO);vec2 u=a.y>.75?vP.xz:(a.x>a.z?vP.zy:vP.xy);int m=int(vM+.5);float n=fb(u*3.+vP.y);vec3 c=diffuseColor.rgb;
 if(m==1){float r=floor(u.y/.17),x=u.x/.33+mod(r,2.)*.5+h1(vec2(r,3.))*.3;vec2 k=vec2(floor(x),r);vec2 f=vec2(fract(x),fract(u.y/.17));float e=smoothstep(0.,.1,f.x)*smoothstep(1.,.9,f.x)*smoothstep(0.,.2,f.y)*smoothstep(1.,.8,f.y);float q=h1(k);c*=mix(.42,.72+q*.5,e);c=mix(c,c*vec3(.82,.95,.72),smoothstep(.5,.8,fb(u*1.3))*.6);c*=.7+n*.6;gH=e*.03+n*.02;c*=mix(.62,1.,smoothstep(-.1,1.1,vP.y));}
 else if(m==2){float x=u.x/.13,k=floor(x);float f=fract(x);float e=smoothstep(0.,.12,f)*smoothstep(1.,.88,f);float g=vn(vec2(u.x*26.,u.y*2.6+k*7.));c*=(.62+h1(vec2(k,1.))*.45)*(.75+g*.5)*mix(.35,1.,e);gH=e*.02+g*.012;}
 else if(m==3){float r=floor(vP.y/.115),x=(a.x>a.z?vP.z:vP.x)/.15+mod(r,2.)*.5;float fy=fract(vP.y/.115),fx=fract(x);float q=h1(vec2(floor(x),r));float e=smoothstep(0.,.14,fx)*smoothstep(1.,.86,fx);c*=(.6+q*.62)*mix(.4,1.08,smoothstep(0.,.45,1.-fy))*mix(.5,1.,e);c=mix(c,c*vec3(.75,.95,.7),smoothstep(.55,.8,fb(u*1.1+4.))*.7);gH=(1.-fy)*.035*e;}
 else if(m==13){float r=floor(vP.y/.036),x=(a.x>a.z?vP.z:vP.x)/.04+mod(r,2.)*.5;float fy=fract(vP.y/.036),fx=fract(x)-.5;float q=h1(vec2(floor(x),r)),e=smoothstep(.0,.35,fy-abs(fx)*abs(fx)*2.2);c*=(.6+q*.6)*mix(.3,1.1,e);gH=e*.012;gS=5.;}
 else if(m==4){float g=vn(vec2(u.x*30.,vP.y*3.5)),r=fract(vP.y/.32);c*=(.55+g*.75)*mix(.65,1.05,1.-r);gH=g*.03+(1.-r)*.03;}
 else if(m==5){float g=fb(u*2.2),k=abs(vn(u*vec2(2.6,1.4)+g*2.)*2.-1.);c*=(.5+g*.95)*mix(.45,1.,smoothstep(.0,.22,k));c=mix(c,vec3(.13,.15,.06),smoothstep(.55,.85,vO.y)*smoothstep(.4,.6,fb(u*1.7+9.))*.8);gH=g*.16+smoothstep(0.,.22,k)*.05;}
 else if(m==6){c*=.72+vR*.5;c*=.8+n*.45;}
 else if(m==7){float g=vn(u*vec2(40.,9.));c*=.72+g*.3+n*.25;gH=n*.02;gS=7.;}
 else if(m==9){float g=vn(vec2(u.x*3.,u.y*14.));c*=.7+n*.45+g*.15;gH=n*.02;}
 else if(m==10){c*=.72+fb(u*2.)*.5;c*=mix(.7,1.,smoothstep(-.05,.5,vP.y));gH=n*.02;}
 else if(m==11){c*=.7+vn(u*vec2(28.,8.))*.35+n*.25;}
 else if(m==12){float k=abs(fb(u*3.1+vP.z)*2.-1.);c*=.6+n*.9;float v=smoothstep(.055,.0,k)*smoothstep(.42,.6,vn(u*1.9+5.));c=mix(c,vec3(.75,.035,.015),v);gH=n*.03-v*.01;gS=9.;}
 diffuseColor.rgb=c;}`)
 .replace('#include <normal_fragment_maps>','if(vM>5.5&&vM<6.5)normal=normalize(vNormal);\nif(gH!=0.)normal=bump(-vViewPosition,normal,gH*'+(o.b||1).toFixed(2)+');')
 .replace('#include <specularmap_fragment>','float specularStrength=gS;')
 .replace('#include <emissivemap_fragment>','if(vM>7.5&&vM<8.5){totalEmissiveRadiance+=diffuseColor.rgb*GL;diffuseColor.rgb*=0.;}');
 s.uniforms.GL=GL};return m}
const GL={value:1};
class B{constructor(){this.p=[];this.n=[];this.c=[];this.m=[]}
 add(geo,col,m,id=0,sm){let g=geo.index&&!sm?geo.toNonIndexed():(geo.index?geo.toNonIndexed():geo.clone());if(m)g.applyMatrix4(m);if(!sm)g.computeVertexNormals();const c=C(col),p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i+=3){this.p.push(p[i],p[i+1],p[i+2]);this.n.push(n[i],n[i+1],n[i+2]);this.c.push(c.r,c.g,c.b);this.m.push(id)}return this}
 merge(b,m){const g=b.geo();g.applyMatrix4(m);const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){this.p.push(p[i]);this.n.push(n[i]);this.c.push(b.c[i])}this.m.push(...b.m);return this}
 box(w,h,d,c,x,y,z,id=0,ry=0,rx=0,rz=0){return this.add(new T.BoxGeometry(w,h,d),c,M4(x,y,z,rx,ry,rz),id)}
 cyl(a,b,h,c,x,y,z,id=0,n=16,rx=0,ry=0,rz=0){return this.add(new T.CylinderGeometry(a,b,h,n,1),c,M4(x,y,z,rx,ry,rz),id,1)}
 cone(r,h,c,x,y,z,id=0,n=18){return this.add(new T.ConeGeometry(r,h,n,1),c,M4(x,y,z),id,n>8)}
 ball(r,c,x,y,z,s=1,id=0,rx=0,ry=0,rz=0){return this.add(new T.SphereGeometry(r,18,14),c,M4(x,y,z,rx,ry,rz,s),id,1)}
 rock(r,c,x,y,z,s=1){const g=new T.IcosahedronGeometry(r,2),p=g.attributes.position,q=rnd()*50;for(let i=0;i<p.count;i++){const a=p.getX(i)/r,b=p.getY(i)/r,d=p.getZ(i)/r,k=1+.28*Math.sin(a*3.1+q)*Math.cos(b*2.7+q*1.3)+.2*Math.sin(d*4.3+a*2+q)+.1*Math.sin(b*9+q);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}return this.add(g,c,M4(x,y,z,0,rnd()*6,0,s),5)}
 roof(w,h,d,c,x,y,z,ry=0,id=3,gc,gi=10){const o=.12,L=Math.hypot(w/2+o,h),a=Math.atan2(h,w/2+o);const m=M4(x,y,z,0,ry,0);[-1,1].forEach(s=>{const g=new T.BoxGeometry(L,.07,d+.24,1,1,1);g.applyMatrix4(M4(s*(w/4+o/2),h/2,0,0,0,-s*a));this.add(g,c,m,id)});if(gc){const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h-.05);const g=new T.ExtrudeGeometry(s,{depth:d-.1,bevelEnabled:false});g.translate(0,0,-(d-.1)/2);this.add(g,gc,m,gi)}return this}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('mid',new T.Float32BufferAttribute(this.m,1));return g}
 mesh(m){const o=new T.Mesh(this.geo(),m||MAT);o.castShadow=o.receiveShadow=true;return o}}
const MAT=mat({ds:1});
const ST='#8f8779',ST2='#7a7267',WD='#6a4c33',WD2='#4a3324',AG='#17141a',BZ='#a87a3c';
/* рендер с накоплением: солнце с разбросом + небосвод */
function studio(w,h){const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});R.setSize(w,h,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.autoClear=false;
 const rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType}),ac=new T.WebGLRenderTarget(w,h,{type:T.FloatType});
 const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);const um={t:{value:null},k:{value:1}};
 const add=new T.ShaderMaterial({uniforms:um,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;uniform float k;varying vec2 v;void main(){gl_FragColor=texture2D(t,v)*k;}',blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,depthTest:false,depthWrite:false,transparent:true});
 const out=new T.ShaderMaterial({uniforms:um,vertexShader:add.vertexShader,fragmentShader:'uniform sampler2D t;varying vec2 v;void main(){vec4 c=texture2D(t,v);vec3 x=c.a>0.?c.rgb/max(c.a,.001):vec3(0.);x=x*(1.+x*.12)/(1.+x*.55);x=mix(x*12.92,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,x));gl_FragColor=vec4(x*min(c.a,1.),min(c.a,1.));}',depthTest:false,transparent:false,blending:T.NoBlending});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),add);q.frustumCulled=false;qs.add(q);
 const L=new T.DirectionalLight(0xffffff,1);L.castShadow=true;L.shadow.mapSize.set(2048,2048);
 const amb=new T.AmbientLight(0xffffff,1),mkA=()=>new T.WebGLRenderTarget(w,h,{type:T.FloatType});
 const cmp=new T.ShaderMaterial({uniforms:{t:um.t,a:{value:null},b:{value:null},tint:{value:new T.Color(1,1,1)}},vertexShader:add.vertexShader,fragmentShader:out.fragmentShader.replace('uniform sampler2D t;','uniform sampler2D t,a,b;uniform vec3 tint;').replace('vec4 c=texture2D(t,v);','vec4 c=texture2D(t,v);c.rgb*=clamp((texture2D(b,v).rgb+.004)/(texture2D(a,v).rgb+.004),0.,12.)*tint;'),depthTest:false,transparent:false,blending:T.NoBlending});
 return{R,L,mkA,albedo(sc,cam,to){const I=L.intensity,e=R.shadowMap.enabled;sc.add(amb);L.intensity=0;L.castShadow=false;GL.value=0;R.setRenderTarget(to);R.setClearColor(0,0);R.clear();const n=8;for(let i=0;i<n;i++){cam.setViewOffset(w,h,((i*.618034)%1)-.5,((i*.754877)%1)-.5,w,h);R.setRenderTarget(rt);R.clear();R.render(sc,cam);R.setRenderTarget(to);add.blendSrcAlpha=T.OneFactor;q.material=add;um.t.value=rt.texture;um.k.value=1/n;R.render(qs,qc)}cam.clearViewOffset();L.intensity=I;L.castShadow=true;sc.remove(amb)},
 compose(a,b,tint){R.setRenderTarget(null);R.setClearColor(0,0);R.clear();q.material=cmp;um.t.value=ac.texture;cmp.uniforms.a.value=a.texture;cmp.uniforms.b.value=b.texture;cmp.uniforms.tint.value.copy(tint);R.render(qs,qc);return R.domElement},shot(sc,cam,o){const c=o.c||new T.Vector3(),r=o.r||10;sc.add(L,L.target);const s=L.shadow.camera;s.left=s.bottom=-r;s.right=s.top=r;s.near=1;s.far=o.far||120;s.updateProjectionMatrix();L.shadow.bias=-.0009;L.shadow.normalBias=o.nb??.03;
  R.setClearColor(0,0);R.setRenderTarget(ac);R.clear();const n1=o.n1||18,n2=o.n2||34;
  for(let i=0;i<n1+n2;i++){const D=new T.Vector3();if(i<n1){const a=i*2.4,q=Math.sqrt((i+.5)/n1)*(o.soft||.07);D.copy(o.sun).normalize().add(new T.Vector3(Math.cos(a)*q,Math.sin(a*1.7)*q*.5,Math.sin(a)*q));L.color.copy(o.sc);L.intensity=o.si}else{const k=i-n1,y=.12+.88*(k+.5)/n2,a=k*2.39996,q=Math.sqrt(1-y*y);D.set(Math.cos(a)*q,y,Math.sin(a)*q);L.color.copy(o.sky).lerp(o.gnd,Math.pow(1-y,3)*.6);L.intensity=o.ki*(.55+y*.7)*(n1/n2)}
   D.normalize();L.position.copy(c).addScaledVector(D,(o.far||120)*.5);L.target.position.copy(c);GL.value=i<n1?o.gl||1.6:0;
   cam.setViewOffset(w,h,((i*.618034)%1)-.5,((i*.754877)%1)-.5,w,h);R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(sc,cam);
   R.setRenderTarget(ac);q.material=add;um.t.value=rt.texture;um.k.value=1/n1;if(i>=n1){/* альфа только из первого прохода */add.blendDstAlpha=T.OneFactor;add.blendSrcAlpha=T.ZeroFactor}else add.blendSrcAlpha=T.OneFactor;R.render(qs,qc)}
  if(o.only){cam.clearViewOffset();return}R.setRenderTarget(null);R.setClearColor(0,0);R.clear();cam.clearViewOffset();q.material=out;um.t.value=ac.texture;um.k.value=1;R.render(qs,qc);return R.domElement}}}
