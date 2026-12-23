# проверка найма числом, гарнизона, обозов, осады и конца партии: сервер на порту 8123
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);er=[];n=[0]
    g.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto('http://localhost:8123/index.html');g.wait_for_function('!document.getElementById("load")',timeout=90000)
    E=g.evaluate;T=lambda:E('document.querySelector("#card").hidden?"":document.querySelector("#card").innerText.replace(/\\n+/g," / ")')
    def shot():g.screenshot(path=f'/tmp/l{n[0]}.png');n[0]+=1
    def wait(fast=0):
        for _ in range(900):
            g.wait_for_timeout(100)
            if E('!!document.querySelector("#ok")&&!document.querySelector("#card").hidden'):shot();print('  >',T());g.click('#ok')
            elif E('!__a.busy()'):return
        raise SystemExit(f"завис {er}")
    put=lambda k:E("k=>{const u=__a.sel(),d=__a.W().D[k];u.x=(d[0]|0)+.5;u.z=(d[1]|0)+.5;__a.set(...__a.S2(u.x,u.z),.5)}",k)
    g.wait_for_timeout(2200);C=lambda:E('__a.S().carts.map(c=>[c.h,c.k,c.months,c.n,c.x|0,c.z|0])');c0=C();print('обозы',c0);assert len(c0)==6 and all(c[1]==1 for c in c0);shot()
    E('Object.assign(__a.g,{go:100,br:50,ho:20})');put('yolt');E('__a.town("yolt","w")');g.click('[data-q=msp]');assert g.input_value('[data-c=sp]')=='80';g.wait_for_timeout(400);shot()
    g.fill('[data-c=sp]','23');g.press('[data-c=sp]','Tab');assert g.input_value('[data-c=sp]')=='20';g.click('[data-t=sp]');assert E('__a.sel().men.sp')==31 and E('__a.g.go')==92
    g.click('[data-g=ky]');g.fill('[data-n=bsp]','10');g.wait_for_timeout(200);shot();g.click('#inv .x');g.click('#town .x');assert E('__a.S().gar.yolt.men.sp')==10
    # чужой обоз
    E('(()=>{const c=__a.S().carts.find(c=>c.h!=="yolt"),u=__a.sel();__a.S().units=__a.S().units;[u.x,u.z]=__a.free(c.x,c.z);u.x=c.x+1;u.z=c.z;__a.set(...__a.S2(c.x,c.z),.6);const[a,b]=__a.S2(c.x,c.z);__a.S().units.filter(e=>e!==u).forEach(e=>{if(Math.hypot(e.x-c.x,e.z-c.z)<6)e.x+=12});__a.click(a,b)})()');g.wait_for_timeout(300);shot();print(T());a0=E('__a.g.ag');g.click('#k1');assert E('__a.g.ag')>a0 and len(C())==5
    # осада берёт два месяца
    E('__a.S().units.filter(u=>u.lord!=="yolt").forEach(u=>{u.men={sp:0,ar:0,cv:0};u.rag=[]});Object.assign(__a.sel().men,{sp:150,ar:150,cv:100})')
    put('montan');E('__a.visit("montan")');g.wait_for_timeout(300);shot();print(T());f0=E('__a.def("montan")');g.click('#k1');wait();f1=E('__a.def("montan")');print('защитников',f0,'→',f1);assert abs(f1-f0/2)<=2
    E('__a.visit("montan")');assert 'следующем' in T();g.click('#end');wait();shot();print(T())
    put('montan');E('__a.visit("montan")');print(T());g.click('#k1');wait();shot();assert E('__a.own.montan')=='yolt' and E('__a.S().T.montan.dead');print('выбыли',E('__a.S().fallen'))
    E('__a.visit("montan")');assert E('!document.querySelector("#town").hidden&&__a.S().gar.montan.b.wall>=0');shot();g.click('#town .x')
    # потеря последнего замка
    E('(()=>{const S=__a.S();S.own.montan="khon";S.gar.yolt.mil=0;S.gar.yolt.men={sp:0,ar:0,cv:0};__a.units.filter(u=>u.lord==="yolt").forEach(u=>{u.men={sp:1,ar:0,cv:0};u.rag=[]});const e=S.units.find(u=>u.lord==="berm");e.men={sp:60,ar:60,cv:40};[e.x,e.z]=__a.free(...__a.W().D.yolt);})()');put('yolt')
    for k in range(6):
        g.click('#end');wait()
        if 'Новая партия' in T():break
        print(E('document.querySelector("#sea").innerText'),T())
    shot();print(T(),er);assert 'Новая партия' in T() and not er;b.close()
