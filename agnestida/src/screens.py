# экран города, кузница издалека, склад, стройка и схематическая карта: сервер на порту 8123. python3 src/screens.py [ширина] [высота]
from playwright.sync_api import sync_playwright as P
import sys
W,Hh=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,844)
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W,'height':Hh},device_scale_factor=2);er=[];n=[0]
    g.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto('http://localhost:8123/index.html');g.wait_for_function('!document.getElementById("load")',timeout=90000);g.wait_for_timeout(2500);E=g.evaluate
    def shot(t=500):g.wait_for_timeout(t);g.screenshot(path=f'/tmp/k{n[0]}.png');n[0]+=1
    def wait():
        for _ in range(900):
            g.wait_for_timeout(100)
            if E('!!document.querySelector("#ok")&&!document.querySelector("#card").hidden'):g.click('#ok')
            elif E('!__a.busy()'):return
        raise SystemExit(f'завис {er}')
    vis=lambda s:E(f'!document.querySelector("{s}").hidden')
    def shut():
        for s in('#inv','#town','#atl','#card'):
            if vis(s):g.click(s+' .x')
    E('Object.assign(__a.g,{ag:9,go:60,br:60,ho:30})');shot()
    # город: стройка одна в месяц
    g.click('#tw');shot(900);assert vis('#town');g0=E('({...__a.g})');g.click('[data-b=go]');assert E('__a.S().gar.yolt.b.go')==1 and E('__a.g.br')==g0['br']-14;assert g.query_selector('[data-b=wall]').is_disabled();shot()
    g.click('[data-tab=w]');shot();s0=E('__a.sel().men.sp');g.click('[data-t=sp]');assert E('__a.sel().men.sp')==s0+5
    g.click('[data-h=""]');g.click('[data-t=ar]');assert E('__a.S().gar.yolt.men.ar')==8;g.click('#kr');assert E('__a.S().gar.yolt.rag.length')==1
    # командир уехал, а кузница работает
    g.click('#town .x');E('(u=>{u.x+=0;const d=__a.W().D.h1;u.x=(d[0]|0)+.5;u.z=(d[1]|0)+.5})(__a.sel())');g.click('#tw');g.click('[data-tab=f]');shot();g.click('[data-m=helm]');assert E('__a.S().jobs.f1.join()')=='helm,0,1';shot();g.click('[data-tab=w]');shot();g.click('[data-tab=s]');shot();shut()
    seen=0
    for i in range(6):
        g.click('#end');wait();seen+=E('__a.S().carts.some(c=>c.item==="helm"&&c.h==="yolt")')
        if i==0:shot(200);print('подсказка',E('document.querySelector("#tip").innerText'))
        if E('__a.S().gar.yolt.store.length'):break
        assert E('__a.S().carts.some(c=>c.item==="helm")') or not i,'повозка пропала'
    assert seen and E('__a.S().gar.yolt.store.join()')=='helm';print('шлем в городе через месяцев',i+1,'|',E('document.querySelector("#tip").innerText'))
    shut();assert 'dot' in E('document.querySelector("#tw").className');E('(u=>{const d=__a.W().D.yolt;u.x=(d[0]|0)+.5;u.z=(d[1]|0)+.5})(__a.sel())');E('__a.town("yolt","s")');shot()
    g.click('[data-s="0"]');assert E('__a.sel().bag.join()')=='helm';g.click('[data-y="0"]');assert E('__a.S().gar.yolt.store.length')==1;g.click('#ts');shot();g.click('#inv [data-r="1"]');g.click('#inv [data-j="0"]');assert E('__a.sel().rag[1].gear.helm')==1;E('document.querySelector("#inv").scrollTop=700');shot();g.click('#inv [data-s=helm]');assert E('__a.sel().bag.join()')=='helm';g.click('#inv .x');assert vis('#town');shut()
    # карта
    g.click('#mp');shot(900);assert vis('#atl');g.click('.pm[data-k=montan]');shot();g.click('.pm[data-k=f1]');shot(200);g.click('#a2');shot(300);assert vis('#card') and not vis('#atl');shut();g.click('#mp');g.click('.pm[data-k=m7]');g.click('#a5');g.wait_for_timeout(600);assert E('__a.P().length')>3;shot()
    g.click('#mp');g.click('.pm[data-k=yolt]');g.click('#a1');assert vis('#town') and not vis('#atl');g.keyboard.press('Escape');assert not vis('#town')
    # осаждённый город и два города
    E('(()=>{const S=__a.S(),e=S.units.find(u=>u.lord==="khon"),d=__a.W().D.yolt;[e.x,e.z]=__a.free(d[0],d[1]);S.siege.yolt={by:"khon",turn:S.turn};S.own.montan="yolt"})()');E('__a.town("yolt","w")');shot();g.click('#tx');shot();shut();g.click('#mp');shot();print('ошибки',er);assert not er;b.close()
