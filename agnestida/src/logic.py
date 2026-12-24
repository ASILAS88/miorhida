# сквозная проверка игры в браузере: сервер в папке agnestida на порту 8123
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[]
    g.on('pageerror',lambda e:errs.append(str(e)[:400]));g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto('http://localhost:8123/index.html');g.wait_for_function('!document.getElementById("load")',timeout=90000);g.wait_for_timeout(1500)
    E=g.evaluate;T=lambda s:E(f'document.querySelector("{s}").innerText.replace(/\\n+/g," / ")');n=[0]
    def shot():g.screenshot(path=f'/tmp/l{n[0]}.png');n[0]+=1
    def wait():
        for _ in range(400):
            g.wait_for_timeout(200)
            if E('!!document.querySelector("#ok:not([hidden])")&&!document.querySelector("#card").hidden'):shot();print('  >',T('#card'));g.click('#ok')
            elif E('!__a.busy()'):return
        raise SystemExit(f'завис {errs}')
    click=lambda k:E("k=>{const p=__a.W().P[k],[a,b]=__a.S2(p[0],p[1]);__a.click(a,b)}",k)
    print('владения',E('Object.entries(__a.own).filter(e=>e[1]==="yolt").map(e=>e[0]).join()'))
    click('m1');g.wait_for_timeout(500);d=E('[__a.P().length,__a.P().filter(p=>p.d<=__a.sel().mv+.01).length,__a.sel().mv]');click('m1');g.wait_for_timeout(900);i=E('(u=>[u.go&&u.go.i,u.go&&u.go.m])(__a.sel())');assert i[1]==d[2] and i[0]>0
    while E('!!__a.sel().go'):g.wait_for_timeout(200)
    left=E('__a.P()&&__a.P().length');assert left==d[0]-d[1],(left,d)
    E('(u=>{const d=__a.W().D.yolt;u.x=(d[0]|0)+.5;u.z=(d[1]|0)+.5;__a.town("yolt","w")})(__a.sel())');g.wait_for_timeout(400);shot();print(T('#town'))
    s0=E('({...__a.g})');g.click('[data-t=ar]');s1=E('({...__a.g})');assert s0['go']-s1['go']==4 and s0['br']-s1['br']==1
    g.click('#kr');assert s1['ag']-E('__a.g.ag')==1 and E('__a.sel().rag.length')==3
    g.click('#town .x');E('__a.bag(__a.sel())');g.click('[data-r="1"]');E('__a.g.go=20');E('__a.bag(__a.sel(),1)');g.click('#up');g.wait_for_timeout(300);assert E('__a.units.filter(u=>u.lord==="yolt").length')==2
    # обмен: по одному, числом, ползунком
    M=lambda:E('__a.units.filter(u=>u.lord==="yolt").map(u=>u.men)');a=M();g.click('[data-d="+1sp"]');b1=M();assert b1[1]['sp']==1 and b1[0]['sp']==a[0]['sp']-1
    g.fill('[data-n=bar]','7');assert M()[1]['ar']==7;g.fill('[data-n=bar]','999');g.press('[data-n=bar]','Tab');assert M()[0]['ar']==0;g.fill('[data-n=aar]','9');assert M()[0]['ar']==9
    E('(e=>{e.value=2;e.dispatchEvent(new Event("input"))})(document.querySelector("[data-n=rcv]"))');assert M()[1]['cv']==2;shot();print('обмен',M());g.click('#inv .x')
    E('(()=>{const e=__a.units.find(u=>u.lord!=="yolt");[e.x,e.z]=__a.free(e.x+9,e.z);__a.meet(e)})()');assert E('!!document.querySelector("#k3")&&!document.querySelector("#k1")'),'издалека не напасть';E('(()=>{const e=__a.units.find(u=>u.lord!=="yolt"),u=__a.sel();[u.x,u.z]=__a.free(e.x,e.z,1);__a.meet(e)})()');g.wait_for_timeout(200);shot();print('шанс',T('#card .odds'));g.click('#k1');g.wait_for_timeout(300);wait();shot();print(T('#card'))
    for k in range(14):
        g.click('#end');wait();c=E('document.querySelector("#card").hidden')or T('#card');print(T('#sea'),T('#res'),'|',T('#tip'),'|',c)
        if k in(0,3,6,8):shot()
    print('ошибки',errs);assert not errs;b.close()
