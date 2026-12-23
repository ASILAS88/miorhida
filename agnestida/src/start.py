# первые шаги, кольца шанса, партия файлом, второй запуск без сети: сервер на порту 8123
from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,accept_downloads=True);er=[];n=[0];g=c.new_page()
    g.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));c.route('**/fonts.g*/**',lambda r:r.abort());g.goto('http://localhost:8123/index.html');ready='!document.getElementById("load")';g.wait_for_function(ready,timeout=90000);g.wait_for_timeout(2500);E=g.evaluate
    def shot(t=400):g.wait_for_timeout(t);g.screenshot(path=f'/tmp/h{n[0]}.png');n[0]+=1
    def wait():
        for _ in range(900):
            g.wait_for_timeout(100)
            if E('!!document.querySelector("#ok")&&!document.querySelector("#card").hidden'):g.click('#ok')
            elif E('!__a.busy()'):return
        raise SystemExit(f'завис {er}')
    hint=lambda:E('document.querySelector("#guide").hidden?"":document.querySelector("#guide").innerText.trim()');glow=lambda i:E(f'document.querySelector("{i}").classList.contains("glow")')
    print(hint());assert 'город' in hint() and glow('#tw');shot()
    g.click('#tw');g.click('[data-tab=w]');g.click('[data-t=sp]');assert glow('[data-tab=f]');shot();g.click('[data-tab=f]');g.click('[data-m=helm]');g.click('#town .x');print(hint());assert 'копи' in hint()
    q=E('(()=>{const p=__a.W().P.b1,[a,b]=__a.S2(p[0],p[1]);__a.set(a,b+300,.5);return[a,b]})()');shot(1500);E('q=>__a.click(...q)',q);g.wait_for_timeout(300);E('q=>__a.click(...q)',q);wait();print(hint());assert 'флаж' in hint()
    g.click('#k1');assert E('__a.own.b1')=='yolt';print(hint());assert glow('#end');shot();g.click('#card .x');g.click('#end');wait();print(hint());assert 'Кольцо' in hint()
    # кольца шанса и конец подсказок
    E('(()=>{const u=__a.sel(),L=__a.units.filter(e=>e.lord!=="yolt").slice(0,3);L.forEach((e,i)=>{[e.x,e.z]=__a.free(u.x+5,u.z+3*i);const k=[4,11,30][i];e.men={sp:k,ar:k,cv:k>>1};e.rag=[]});__a.hud();__a.set(...__a.S2(u.x+2,u.z+3),.5)})()');shot(1500)
    print('кольца',E('__a.risk()'));assert set(E('__a.risk()'))>={'#a9cf63','#e2573c'}
    E('__a.meet(__a.units.find(e=>e.lord!=="yolt"))');assert hint()=='' and not E('"tut" in __a.S()');g.click('#card .x')
    # файл: сохранить, сыграть месяц, вернуть; чужой файл не ломает партию
    snap=lambda:E('JSON.stringify([__a.S().turn,__a.own,__a.S().T,__a.units.map(u=>[u.n,u.men,u.x,u.z])])');a=snap();g.click('#sea');shot()
    with g.expect_download() as d:g.click('#fo')
    d.value.save_as('/tmp/party.txt');print('файл',d.value.suggested_filename,os.path.getsize('/tmp/party.txt')//1024,'КБ');g.click('#card .x');g.click('#end');wait();assert snap()!=a
    if not E('document.querySelector("#card").hidden'):g.click('#card .x')
    g.click('#sea');g.set_input_files('#ff','/tmp/party.txt');g.wait_for_timeout(500);assert snap()==a
    for bad in('{"v":3}','не партия','{"v":3,"T":{"yolt":{}},"units":[{"n":"<img src=x onerror=alert(1)>"}]}','{"v":3,"T":{"yolt":{}},"units":[{}]}'):
        open('/tmp/bad.txt','w').write(bad);g.click('#sea');g.set_input_files('#ff','/tmp/bad.txt');g.wait_for_timeout(400);assert snap()==a,bad
    # без сети
    g.wait_for_function("navigator.serviceWorker.controller",timeout=30000);g.wait_for_timeout(1500);c.set_offline(True);g.reload();g.wait_for_selector('#s1',timeout=20000);g.click('#s1');g.wait_for_function(ready);g.wait_for_timeout(1500);g.click('#tw');shot();print('без сети запускается');print('ошибки',er);assert not er;b.close()
