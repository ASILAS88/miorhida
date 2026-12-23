# сохранения, лист рагвара и скорость отрисовки: сервер на порту 8123
from playwright.sync_api import sync_playwright as P
import json
with P() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2);er=[];n=[0]
    def page():
        g=c.new_page();g.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));g.route('**/fonts.g*/**',lambda r:r.abort());g.goto('http://localhost:8123/index.html');return g
    def shot(g):g.screenshot(path=f'/tmp/l{n[0]}.png');n[0]+=1
    g=page();ready='!document.getElementById("load")';g.wait_for_function(ready,timeout=90000);g.wait_for_timeout(3500);shot(g);E=g.evaluate
    def wait():
        for _ in range(900):
            g.wait_for_timeout(100)
            if E('!!document.querySelector("#ok")&&!document.querySelector("#card").hidden'):g.click('#ok')
            elif E('!__a.busy()'):return
        raise SystemExit(f'завис {er}')
    E('__a.town("yolt","w")');g.wait_for_timeout(500);shot(g);E('document.querySelector("#town").scrollTop=900');g.wait_for_timeout(200);shot(g)
    who=E('document.querySelector(".hero b").innerText');g.click('#kr');assert E('__a.sel().rag.at(-1).n')==who;g.click('#town .x')
    E('__a.bag(__a.sel())');g.wait_for_timeout(700);shot(g);g.click('[data-r="1"]');g.wait_for_timeout(300);shot(g);g.click('#inv .x')
    E('__a.bag(__a.units.find(u=>u.lord==="khon"))');g.wait_for_timeout(300);g.click('[data-r="0"]');g.wait_for_timeout(300);shot(g);assert g.query_selector('#up') is None;g.click('#inv .x')
    for i in range(3):g.click('#end');wait()
    g.wait_for_timeout(500);snap='JSON.stringify([__a.S().m,__a.S().turn,__a.own,__a.units.map(u=>[u.id,u.men,u.x,u.z,u.mv,u.gear,u.rag.map(r=>r.n+r.lvl)]),__a.S().T,__a.S().gar,__a.S().carts.map(c=>[c.h,c.k,c.i,c.n,c.x,c.z]),__a.S().pool,__a.S().hurt])';a=E(snap)
    if not E('document.querySelector("#card").hidden'):g.click('#card .x')
    g.click('#sea');g.click('[data-w="2"]');g.wait_for_timeout(300);shot(g);g.click('#card .x');print('размер партии, КБ',E('localStorage.getItem("agnestida-0").length')//1024)
    g.close();g=page();E=g.evaluate;g.wait_for_selector('#s1',timeout=90000);g.wait_for_timeout(400);shot(g);g.click('#s1');g.wait_for_function(ready);g.wait_for_timeout(1500);x=E(snap);k=next((i for i in range(len(a)) if a[i]!=x[i:i+1]),None);assert x==a,('партия изменилась после загрузки',a[k-120:k+60],x[k-120:k+60]);print('после перезагрузки всё совпало')
    for i in range(3):g.click('#end');wait()
    if not E('document.querySelector("#card").hidden'):g.click('#card .x')
    assert E(snap)!=a;g.click('#sea');g.click('[data-l="2"]');g.wait_for_timeout(300);assert E(snap)==a;print('ячейка загрузилась')
    g.click('#sea');g.click('#ng');g.click('#ng');g.wait_for_timeout(500);assert E('__a.S().turn')==0;shot(g)
    # скорость кадра: всадник едет, карта едет за ним
    print('кадр, мс:',E('''async()=>{const q=[];const u=__a.sel();for(let i=0;i<60;i++){u.x+=.05;u.ph=i/60;__a.V.x+=1;const t=performance.now();__a.draw();q.push(performance.now()-t)}q.sort((a,b)=>a-b);return[q[30].toFixed(2),q[57].toFixed(2)]}'''),er);assert not er;b.close()
