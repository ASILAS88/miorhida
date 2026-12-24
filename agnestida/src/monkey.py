# случайный игрок: жмёт всё подряд и следит, чтобы партия не портилась. python3 src/monkey.py [зерно] [секунд] [1: без движения]
from playwright.sync_api import sync_playwright as P
import sys
seed,sec,still=[int(v) for v in (sys.argv[1:]+['1','60','1'][len(sys.argv)-1:])]
JS='''([seed,sec])=>new Promise(async end=>{let s=seed*7919+13;const R=()=>(s=s*16807%2147483647)/2147483647,pick=a=>a[R()*a.length|0],nap=t=>new Promise(r=>setTimeout(r,t)),log=[],t0=performance.now();let n=0,months=0,stuck=0,fights=0,over=0,cnt={};
 const W=__a.W(),bad=()=>{const S=__a.S(),e=[];for(const h in S.T)for(const k of['ag','go','br','ho'])if(!(S.T[h][k]>=0)||S.T[h][k]%1)e.push('казна '+h+k+S.T[h][k]);
  const seen=new Set(),all=[...S.units,...S.units.flatMap(u=>u.rag),...Object.values(S.gar).flatMap(q=>q.rag),...S.pool,...S.hurt].map(r=>r.i);if(new Set(all).size!==all.length)e.push('рагвар раздвоился');if(all.length!==monkeyN)e.push('рагвар пропал '+all.length+'/'+monkeyN);
  for(const u of S.units){for(const k in u.men)if(!(u.men[k]>=0)||u.men[k]%1)e.push('люди '+u.id+k+u.men[k]);if(u.rag.length>6)e.push('рагваров больше шести');if(!u.go){const c=(u.z|0)*W.W+(u.x|0);if(!W.G[c])e.push('стоит в скале '+u.id);if(seen.has(c))e.push('двое в одной клетке '+u.id);seen.add(c)}if(!(u.mv>=0))e.push('ход '+u.mv)}
  for(const c of S.carts)if(!(c.x>=0))e.push('обоз без места');if(!S.units.some(u=>u.id===__a.g.sel&&u.lord==='yolt')&&S.units.some(u=>u.lord==='yolt'))e.push('выбран никто');return e};
 const S0=__a.S();window.monkeyN=[...S0.units,...S0.units.flatMap(u=>u.rag),...Object.values(S0.gar).flatMap(q=>q.rag),...S0.pool,...S0.hurt].length;
 while(performance.now()-t0<sec*1000){n++;const vis=e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed'&&!e.closest('[hidden]'),win=['inv','town','atl'].map(i=>document.getElementById(i)).filter(e=>!e.hidden),card=document.getElementById('card'),top=win.sort((a,b)=>getComputedStyle(b).zIndex-getComputedStyle(a).zIndex)[0];
  const wait=!document.getElementById('wait').hidden,root=top||document.body;let L=[...root.querySelectorAll('button:not([disabled]),input,[data-k]')].filter(vis).filter(b=>(top||!b.closest('#inv,#town,#atl'))&&!b.closest('[hidden]')&&!/файл|Файл/.test(b.title+b.getAttribute('aria-label')+b.textContent)&&b.type!=='file');
  if(!card.hidden&&!top&&card.querySelector('button')&&R()<.8)L=[...card.querySelectorAll('button:not([disabled]),input:not([type=file])')].filter(b=>!/файл/i.test(b.title+b.textContent));
  if(wait)L=L.filter(b=>b.closest('#card'));const r=R();let did='';
  if(__a.busy()&&!L.length){await nap(30);stuck+=30;if(stuck>90000){log.push('завис');break}continue}stuck=0;
  if(!top&&r<.45&&!wait){const o=R();let x,y;if(o<.35){const u=pick(__a.units);[x,y]=__a.S2(u.x,u.z);did='войско '+u.id}else if(o<.8){const k=pick(Object.keys(W.P));[x,y]=__a.S2(W.P[k][0],W.P[k][1]);did='место '+k}else{x=R()*6336;y=R()*6336;did='карта'}__a.click(x+(R()-.5)*40,y+(R()-.5)*40)}
  else if(r<.5){const k=pick(['Escape','ArrowLeft','ArrowRight','ArrowUp']);did=k;dispatchEvent(new KeyboardEvent('keydown',{key:k}))}
  else if(!top&&r<.62&&!wait&&!document.getElementById('end').disabled){did='месяц';months++;document.getElementById('end').click()}
  else if(L.length){const b=pick(L);did='кнопка '+(b.title||b.getAttribute('aria-label')||b.textContent).slice(0,40);if(b.tagName==='INPUT'){b.value=String(R()*120|0);b.dispatchEvent(new Event('input'));b.dispatchEvent(new Event('change'))}else{if(b.id==='ag'){over++}b.click()}}
  cnt[did.split(' ')[0]]=(cnt[did.split(' ')[0]]||0)+1;log.push(did);if(R()<.02){const g=__a.g;g.go+=60;g.br+=40;g.ho+=30;g.ag+=6}
  await nap(R()<.3?25:0);if(!__a.busy()){const e=bad();if(e.length){log.push('ПЛОХО '+e.join('; '));break}}if(window.ERR&&ERR.length)break}
 end({n,months,over,cnt,tail:log.slice(-14),bad:log.at(-1)?.startsWith('ПЛОХО')||log.at(-1)==='завис',err:window.ERR||[],when:__a.S().yr+' '+__a.S().m})})'''
with P() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce' if still else 'no-preference',service_workers='block');g=c.new_page()
    g.add_init_script("window.ERR=[];addEventListener('error',e=>ERR.push(e.message+' '+(e.error&&e.error.stack||'').slice(0,400)));addEventListener('unhandledrejection',e=>ERR.push('промис '+(e.reason&&e.reason.stack||e.reason+'').slice(0,400)))")
    g.route('**/fonts.g*/**',lambda r:r.abort());g.goto('http://localhost:8123/index.html');g.wait_for_function('!document.getElementById("load")',timeout=90000);g.wait_for_timeout(1500)
    r=g.evaluate(JS,[seed,sec]);print('зерно',seed,'действий',r['n'],'месяцев',r['months'],'новых партий',r['over'],r['when'],r['cnt'])
    if r['bad'] or r['err']:print('ХВОСТ',*r['tail'],sep='\n  ');print(*r['err'][:3],sep='\n');raise SystemExit(1)
    b.close()
