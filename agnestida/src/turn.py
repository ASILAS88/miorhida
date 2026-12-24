# ход: путь живёт до следующего месяца, войска и города видно издалека, часы закрывают карту, камера едет за врагом. Сервер на порту 8123
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);er=[]
    g.on('pageerror',lambda e:er.append((e.stack or str(e))[:400]));g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto('http://localhost:8123/index.html');g.wait_for_function('!document.getElementById("load")',timeout=90000);g.wait_for_timeout(2000);E=g.evaluate
    def rest():
        for _ in range(600):
            g.wait_for_timeout(60)
            if E('!!document.querySelector("#ok")&&!document.querySelector("#card").hidden'):g.click('#ok')
            elif E('!__a.busy()'):return
        raise SystemExit(f'завис {er}')
    vis=lambda s:E(f'!document.querySelector("{s}").hidden')
    at=lambda k:E("k=>{const p=__a.W().P[k],[a,b]=__a.S2(p[0],p[1]);__a.click(a,b)}",k)
    # путь: остаток серого доживает до следующего месяца, становится доступным, и у каждого командира он свой
    at('m3');assert vis('#rd');n=E('__a.P().length');g.click('#rd');rest();left=E('__a.P().length');assert 0<left<n and E('__a.P()[0].d>__a.sel().mv');E('__a.S().units.forEach(u=>{if(u.lord!=="yolt"){u.men={sp:0,ar:0,cv:0};u.rag=[]}})')
    g.click('#end');g.wait_for_timeout(150);assert vis('#wait') and not vis('#rd')
    m=E('__a.S().m');x=E('__a.sel().x');g.mouse.click(200,400);g.keyboard.press('Escape');assert E('__a.sel().x')==x and E('__a.busy()') and vis('#wait');rest();assert not vis('#wait') and E('__a.S().m')==m
    assert vis('#rd') and abs(E('__a.P().length')-left)<2 and E('__a.sel().to.k')=='m3' and E('__a.P()[0].d<=__a.sel().mv');assert not E('document.querySelector("#tip").innerText')
    E('(()=>{const S=__a.S(),v=JSON.parse(JSON.stringify(__a.sel()));v.id="c9";delete v.to;v.go=null;[v.x,v.z]=__a.free(v.x,v.z,1);S.units.push(v);__a.hud()})()')
    g.click('[data-u=c9]');assert E('__a.sel().id')=='c9' and not E('__a.P()') and not vis('#rd');g.click('[data-u=ky]');assert abs(E('__a.P().length')-left)<2,'путь первого командира пропал'
    g.wait_for_timeout(500);assert E('(t=>t&&t.sel||JSON.parse(localStorage["agnestida-0"]).units.find(u=>u.id==="ky").to.k)(0)')=='m3'
    # промах мимо врага на 32 точки экрана всё равно попадает во врага, а рядом со своим командиром нет
    E('(()=>{const e=__a.units.find(u=>u.lord==="khon"),s=__a.sel(),d=__a.W().D.v7;e.men={sp:9,ar:9,cv:9};e.x=(d[0]|0)+.5;e.z=(d[1]|0)+.5;const[a,b]=__a.S2(e.x,e.z);__a.set(a,b,.5)})()');E('document.querySelector("#card").hidden=true')
    for dx,dy in((0,-20),(32,-20),(-32,-25),(0,24)):assert E(f'__a.under(__a.V.x+{dx}/__a.V.s,__a.V.y+{dy}/__a.V.s,1)?.u?.lord')=='khon',(dx,dy)
    E('__a.click(__a.V.x+32/__a.V.s,__a.V.y-20/__a.V.s)');assert vis('#card') and E('!!document.querySelector("#k3")&&!!document.querySelector("#k2")&&!document.querySelector("#k1")')
    g.click('#k3');assert vis('#inv');g.click('#inv .x');g.click('#card .x')
    # чужой город: защитники и шанс видны издалека, приступа нет, есть «Ехать»
    at('berm');assert vis('#card') and E('!!document.querySelector("#card .vs")&&!!document.querySelector("#k2")&&!document.querySelector("#k1")');g.click('#card .x')
    # враг идёт на моё село: камера всё время держит его в кадре
    E('(()=>{const S=__a.S();for(const e of S.units)if(e.lord!=="yolt"&&e.lord!=="khon"){e.men={sp:0,ar:0,cv:0}}const e=S.units.find(u=>u.lord==="khon"),d=__a.W().D.v1;[e.x,e.z]=__a.free(d[0]+12,d[1]+9);e.men={sp:30,ar:30,cv:30};window.SE=[];(function f(){const c=__a.chase();if(c){const[a,b]=__a.S2(c.x,c.z),V=__a.V;SE.push(Math.hypot((a-V.x)*V.s,(b-V.y)*V.s))}requestAnimationFrame(f)})()})()')
    for _ in range(4):
        g.click('#end');rest()
        if E('SE.length>10'):break
    s=E('SE');print('кадров за врагом',len(s),'дальше всего от середины, точек',round(max(s)));assert len(s)>10 and max(s)<330
    # поражение с проложенным путём карту не роняет
    at('m3');E('(()=>{const S=__a.S();S.units=S.units.filter(u=>u.lord!=="yolt");for(const k in S.own)if(S.own[k]==="yolt")S.own[k]="khon";__a.units.splice(0,99,...S.units);__a.over()})()');g.wait_for_timeout(400);assert 'пал' in E('document.querySelector("#card").innerText')
    print('ошибки',er);assert not er;b.close()
