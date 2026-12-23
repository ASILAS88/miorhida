# сквозная проверка игры в браузере
import sys
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[]
    g.on('pageerror',lambda e:errs.append(str(e)[:300]));g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto('http://localhost:8123/index.html');g.wait_for_function('!document.getElementById("load")',timeout=90000);g.wait_for_timeout(1500)
    E=g.evaluate;T=lambda s:E(f'document.querySelector("{s}").innerText.replace(/\\n+/g," / ")')
    wait=lambda:(g.wait_for_timeout(250),g.wait_for_function('!__a.busy()',timeout=90000),g.wait_for_timeout(150))
    shot=lambda n:g.screenshot(path=f'l{n}.png')
    click=lambda k:E("k=>{const p=__a.W().P[k],[a,b]=__a.S2(p[0],p[1]);__a.click(a,b)}",k)
    print('владения',E('Object.entries(__a.own).filter(e=>e[1]==="yolt").map(e=>e[0]).join()'),'| ничьих',E('Object.values(__a.own).filter(v=>!v).length'))
    # путь: считаем цвета по достижимости до и во время езды
    click('m1');g.wait_for_timeout(500);d=E('[__a.P().length,__a.P().filter(p=>p.d<=__a.sel().mv+.01).length,__a.sel().mv]');print('путь: шагов, достижимо, ход',d);shot(0)
    click('m1');g.wait_for_timeout(1300);i=E('(u=>[u.go&&u.go.i,u.go&&u.go.m])(__a.sel())');print('в дороге пройдено',i);shot(1);assert i[1]==d[2] and i[0]>0
    wait();left=E('__a.P()&&__a.P().length');print('после остановки осталось',left);assert left==d[0]-d[1]
    E('(u=>{const d=__a.W().D.yolt;u.x=(d[0]|0)+.5;u.z=(d[1]|0)+.5;__a.visit("yolt")})(__a.sel())');print(T('#card'));shot(2)
    s0=E('({...__a.g})');g.click('[data-t=ar]');s1=E('({...__a.g})');assert s0['go']-s1['go']==4 and s0['br']-s1['br']==1
    g.click('#kr');s2=E('({...__a.g})');assert s1['ag']-s2['ag']==1;n=E('__a.sel().rag.length');assert n==3;print('рагваров',n)
    E('__a.bag(__a.sel())');g.wait_for_timeout(400);assert 'стоит' not in T('#inv');shot(3);E('document.querySelector("#inv").scrollTop=9e3');g.wait_for_timeout(200);shot(4)
    g.click('[data-r="2"]');g.wait_for_timeout(300);shot(5);g.click('#inv [data-i="0"]');assert E('__a.sel().rag[2].gear.legs')==1
    g.click('#up');g.wait_for_timeout(300);assert E('__a.units.filter(u=>u.lord==="yolt").length')==2 and E('__a.sel().rag.length')==2
    g.click('[data-m=bsp]');g.click('[data-m=bar]');g.click('[data-g=a0]');shot(6);print('новый командир',E('JSON.stringify(__a.units.at(-1).men)+__a.units.at(-1).rag.length'));g.click('#inv .x');g.wait_for_timeout(200);shot(7)
    for t in range(3):
        if E('__a.units.filter(u=>u.lord!=="yolt").length')==0:break
        E('__a.meet(__a.units.find(u=>u.lord!=="yolt"))');o=T('#card .odds');shot(8);g.click('#k1');g.wait_for_timeout(900);shot(9);wait();print('шанс',o,'→',T('#card'));shot(10)
        E('__a.sel().men={sp:12,ar:10,cv:6}')
    for k in range(5):g.click('#end');g.wait_for_timeout(300);wait()
    print('год',T('#sea'),T('#res'));print('ошибки',errs);assert not errs;b.close()
