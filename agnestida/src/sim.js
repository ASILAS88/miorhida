// node sim.js [партий] [месяцев] [дом, который ничего не делает]: партии соперников между собой
const R = require('../rules.js'), W = R.world(require('../world.json')), N = +process.argv[2] || 40, M = +process.argv[3] || 120, lazy = process.argv[4];
const H = R.HOUSES, sum = {}, add = (k, h, v) => { (sum[k] = sum[k] || Object.fromEntries(H.map(x => [x, 0])))[h] += v; };
let robs = 0, free = 0, hurt = 0, over = []; const storms = [0, 0, 0], out = [], alive = []; const hist = Array(10).fill(0), hw = Array(10).fill(0); let small = 0; let fights = 0, wins = 0, bold = 0, brave = {}, seizes = 0, months = 0, top = {}, stock = {}, idle = 0, sm = {}, plan = {}, yr = [], t0 = Date.now(), lead = 0, flip = 0;
for (let g = 0; g < N; g++) {
  let s = 1000 + g * 77 + (+process.env.SEED || 0); const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; const S = R.newGame(W); S.rnd = rnd; S.pool.sort((a, b) => a.i - b.i); let last = null;
  for (let m = 0; m < M; m++) {
    if (m) R.tick(S, W); R.carts(S, W);
    for (const h of [...H].sort(() => rnd() - .5)) { if (h === lazy) continue; for (const e of R.aiMonth(S, W, h)) { if (e.t === 'fight') { fights++; wins += e.r.win; bold += e.p; hist[Math.min(9, e.p / 10 | 0)]++; hw[Math.min(9, e.p / 10 | 0)] += e.r.win; small += e.n < 12;  add('напал', h, 1); add('победил', h, +e.r.win); } if (e.t === 'seize') { seizes++; } if (e.t === 'rob') robs++; if (e.r?.castle) { storms[e.r.stage]++; if (e.r.out) out.push(m); } } }
    for (const h of H) { const T = S.T[h], n = R.forces(S, h).reduce((a, u) => a + R.men(u), 0); add('люди', h, n); add('места', h, Object.values(S.own).filter(v => v === h).length); for (const k of ['ag', 'go', 'br', 'ho']) add('казна ' + k, h, T[k]); add('рагвары', h, R.forces(S, h).reduce((a, u) => a + u.rag.length, 0)); add('командиры', h, R.forces(S, h).length); add('металл на людях', h, R.forces(S, h).flatMap(u => [u, ...u.rag]).reduce((a, r) => a + R.metal(r) / 6, 0)); R.forces(S, h).forEach(u => plan[u.plan] = (plan[u.plan] || 0) + 1);
      for (const k of R.KIN) add('доля ' + k, h, R.forces(S, h).reduce((a, u) => a + u.men[k], 0)); }
    months++; { const all = [...S.pool, ...S.hurt, ...S.units, ...S.units.flatMap(u => u.rag), ...H.flatMap(c => S.gar[c].rag)].map(r => r.i); if (all.length !== R.RAG.length || new Set(all).size !== all.length) throw new Error('рагвары потерялись или раздвоились: ' + all.length + ' на месяце ' + m); free += S.pool.length; hurt += S.hurt.length; } if (m % 12 === 11) { const y = m / 12 | 0, z = H.map(h => R.might(S, h)); yr[y] = (yr[y] || 0) + Math.max(...z) / z.reduce((a, b) => a + b) / N; const l = H[z.indexOf(Math.max(...z))]; if (last && last !== l) flip++; last = l; }
  }
  alive.push(H.filter(h => !S.T[h].dead).length); { const f = H.filter(h => S.T[h].dead); f.forEach(h => add('выбыл', h, 1)); }
  const z = H.map(h => R.might(S, h)); top[H[z.indexOf(Math.max(...z))]] = (top[H[z.indexOf(Math.max(...z))]] || 0) + 1;
}
console.log(''.padEnd(18) + H.map(h => h.padStart(8)).join('')); for (const k in sum) console.log(k.padEnd(18) + H.map(h => (sum[k][h] / (k === 'выбыл' ? N : k === 'напал' || k === 'победил' ? N * M / 12 : months)).toFixed(1).padStart(8)).join(''));
console.log('сильнейший в конце:', H.map(h => h + ' ' + Math.round((top[h] || 0) / N * 100) + '%').join(', '));
console.log(`боёв в год ${(fights / N / M * 12).toFixed(1)}, нападавший побеждает ${Math.round(wins / fights * 100)}% при среднем расчёте ${Math.round(bold / fights)}%, захватов в год ${(seizes / N / M * 12).toFixed(1)}, смен лидера за партию ${(flip / N).toFixed(1)}`);
console.log('нападения по шансу:', hist.map((n, i) => n ? `${i * 10}%+: ${n} (победил в ${Math.round(hw[i] / n * 100)}%)` : 0).filter(Boolean).join(', '), '| добивание мелких войск', Math.round(small / fights * 100) + '%');
console.log(`рагваров свободно в среднем ${(free / months).toFixed(1)}, ранено ${(hurt / months).toFixed(1)}`);
const q = a => [...a].sort((x, y) => x - y);
console.log(`приступов: отбито ${storms[0]}, первых ${storms[1]}, замков взято ${storms[2]}; обозов ограблено в год ${(robs / N / M * 12).toFixed(1)}; домов осталось в среднем ${(alive.reduce((a, b) => a + b) / N).toFixed(1)}, первый выбывает (медиана всех) на ${q(out)[out.length >> 1] ?? '-'} месяце, самый ранний ${q(out)[0] ?? '-'}`);
console.log('доля лидера по годам:', yr.map(v => Math.round(v * 100) + '%').join(' '), '| дела:', JSON.stringify(plan), '|', Date.now() - t0, 'мс'); module.exports = { sum, top };
