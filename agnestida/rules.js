/* Правила месяца и поведение соперников. Без экрана: один и тот же код играет в index.html и в прогоне src/sim.js.
   S = {m: месяц 0..11, yr, turn, own:{место:дом}, ore:{рудник:руда}, units:[командиры], T:{дом:{ag,go,br,ho,store,job,bless,...}}, n} */
if (typeof module !== 'undefined') Object.assign(globalThis, require('./battle.js'), require('./ragvars.js'));
const RU = {
  /* доход за месяц */
  castle: { go: 5, br: 1, ho: 1 }, more: { khon: 7, montan: 10, berm: 3, veon: -2, yolt: 2 },   // Хонстан самый большой, Монтан живёт с дорог. Подобрано прогоном sim.js, чтобы дома были равны
  gift: ['b2', 'h2'],   // у Монтана, зажатого со всех сторон, копь и табун свои с начала
  /* ополчение: горожане на стенах, числом по величине города; увести его нельзя, растёт на 3 в месяц */
  town: { khon: 38, yolt: 34, berm: 34, montan: 42, veon: 30 }, grow: 3,
  inc: { v: ['go', 2], b: ['br', 2], h: ['ho', 1] }, ore: 1, hold: 14, // hold: сколько хода уходит, чтобы занять место
  /* жалованье: 1 золото на 10 человек, и чем больше войско, тем дороже его прокормить: 40 человек 5 золота, 80 человек 12 */
  wage: n => n / 10 + (n / 40) ** 2, desert: .1,
  hire: { sp: { br: 3, go: 2 }, ar: { go: 4, br: 1 }, cv: { ho: 3, br: 1, go: 2 } }, n: 5, up: 10, cmd: 4, rag: 6, heal: 6,
  item: { helm: 1, chest: 3, legs: 2, sword: 2, axe: 2, spear: 1, arr: 1 }, melt: .7,
  /* Сооружения города. Стены три уровня, остальные два; в одном городе одна стройка в месяц.
     Три двора прибавляют процент к тому, что даёт сам город и его округа. Прибавки не складываются между городами */
  build: {
    wall: [{ go: 14, br: 10 }, { go: 22, br: 18 }, { go: 30, br: 26, ag: 2 }],
    go: [{ br: 14, ho: 5 }, { br: 22, ho: 10 }], br: [{ go: 8, ho: 3 }, { go: 14, ho: 6 }], ho: [{ go: 8, br: 4 }, { go: 14, br: 8 }]
  },
  gain: { go: [0, .15, .3], br: [0, .4, .8], ho: [0, .4, .8] },
  /* опыт: командиру больше, рагвару в строю чуть меньше; за поражение по единице. До следующего уровня нужно 2 × уровень + 2 */
  xp: { cmd: 3, rag: 2, lost: 1 }, top: 7, need: l => 2 * l + 2,
  mv: 36, legs: 5, near: 2.6,
  road: [20, 45]   // обоз: до 20 хода один месяц в пути, до 45 два, дальше три
};
const HOUSES = ['yolt', 'montan', 'khon', 'berm', 'veon'], KIN = ['sp', 'ar', 'cv'], ARMS = ['sword', 'axe', 'spear'], WEAR = ['helm', 'chest', 'legs'];
const winter = m => m < 2 || m === 11;
const gear0 = (h = 0, c = 0, l = 0) => ({ helm: h, chest: c, legs: l });
/* рагвар по номеру в списке RAG */
const ragvar = (i, gear = gear0(), w = ['sword', 0], lvl = 1, xp = 0) => ({ i, n: RAG[i][0], gear, w, lvl, xp });
/* Рагваров всего 35, двух одинаковых не бывает. Кто пал в бою, тот тяжело ранен: снаряжение потеряно, а через полгода он снова ищет службу.
   S.pool: свободные, S.hurt: раненые */
const wounded = (S, L) => L.forEach(r => S.hurt.push({ i: r.i, lvl: r.lvl, xp: r.xp, back: S.turn + RU.heal }));
/* кто придёт наниматься в замок c: сперва свои, потом чужаки */
const seeker = (S, c) => S.pool.find(r => RAG[r.i][1] === c) || S.pool[0];
const men = u => u.men.sp + u.men.ar + u.men.cv, heads = u => men(u) + u.rag.length + 1;
const worn = r => WEAR.filter(k => r.gear[k]).concat(r.w[1] ? [r.w[0]] : []);
const maxMove = u => RU.mv + (u.gear.legs ? RU.legs : 0) + BT.rank.mv[u.lvl];
const can = (t, c) => Object.keys(c).every(k => t[k] >= c[k]), pay = (t, c) => { for (const k in c) t[k] -= c[k]; };
const castles = (S, h) => HOUSES.filter(c => S.own[c] === h);
/* свой замок, в котором стоит командир */
const homeAt = (S, W, u) => HOUSES.find(c => S.own[c] === u.lord && at(W, u, c));
/* ближайший свой замок к точке */
const base = (S, W, h, p) => castles(S, h).sort((a, b) => W.dist(a, p) - W.dist(b, p))[0];
const at = (W, u, k) => { const d = W.D[k]; return Math.hypot(u.x - d[0], u.z - d[1]) < RU.near; };
const forces = (S, h) => S.units.filter(u => u.lord === h);
const crew = (S, h) => forces(S, h).reduce((a, u) => a + heads(u), 0) + castles(S, h).reduce((a, c) => a + heads(S.gar[c]) - 1, 0);
const wage = (S, h) => Math.round(RU.wage(crew(S, h)));
/* округа: у каждого места свой город: исконный хозяин, а у ничьих ближайший по дороге. Заполняет world() */
const AREA = {};
/* что дают дому h города и их округи: {город: {go, br, ho, ore}} */
function areas(S, h) {
  const A = {}; for (const c of HOUSES) { A[c] = { go: 0, br: 0, ho: 0, ore: 0 }; if (S.own[c] === h && !S.siege[c]) { for (const k in RU.castle) A[c][k] += RU.castle[k]; A[c].go += RU.more[c]; } }
  for (const k in S.own) if (S.own[k] === h && k.length < 4) { const a = A[AREA[k]], i = RU.inc[k[0]]; if (i) a[i[0]] += i[1]; if (k[0] === 'm') a.ore += RU.ore; }
  return A;
}
/* доход дома за месяц; up: прибавка от сооружений, дробная, копится в T.acc */
function income(S, h) {
  const o = { go: 0, br: 0, ho: 0, ore: 0, up: { go: 0, br: 0, ho: 0 } }, A = areas(S, h);
  for (const c in A) for (const k in A[c]) { o[k] += A[c][k]; if (k !== 'ore' && S.own[c] === h && !S.siege[c]) o.up[k] += A[c][k] * RU.gain[k][S.gar[c].b[k]]; }
  return o;
}
/* дробная прибавка: целая часть идёт в казну, остаток ждёт следующего месяца */
const save = (t, k, v) => { const a = t.acc[k] + v, n = Math.floor(a + 1e-9); t.acc[k] = a - n; t[k] += n; return n; };
const nextUp = (S, c, b) => RU.build[b][S.gar[c].b[b]];
const canBuild = (S, c, b) => { const p = nextUp(S, c, b); return !!p && !S.siege[c] && S.gar[c].built !== S.turn && can(S.T[S.own[c]], p); };
function build(S, c, b) { if (!canBuild(S, c, b)) return false; pay(S.T[S.own[c]], nextUp(S, c, b)); S.gar[c].b[b]++; S.gar[c].built = S.turn; return true; }
const wallOf = (S, c) => BT.wall + BT.wallUp * S.gar[c].b.wall;
const forges = (S, h) => Object.keys(S.own).filter(k => k[0] === 'f' && S.own[k] === h);

const SAVE = 3;   // номер вида сохранений: увеличить, если старые партии с новыми правилами не дружат
/* партии прежних видов. С третьего вида плавильни нет: за построенную возвращаем цену */
function lift(t) {
  if (t?.v === 1) lift1(t); if (t?.v !== 2) return t; t.v = 3;
  for (const c of HOUSES) { const b = t.gar[c].b, T = t.T[t.own[c]]; for (let l = b.ag || 0; l > 0; l--) { const p = [{ go: 18, br: 12 }, { go: 28, br: 20 }][l - 1]; T.go += p.go; T.br += p.br; } delete b.ag; }
  for (const h of HOUSES) delete t.T[h].acc.ag; return t;
}
/* первый вид: общий склад уходит в город, начатая работа в кузницу */
function lift1(t) {
  t.v = 2; t.jobs = {};
  for (const c of HOUSES) Object.assign(t.gar[c], { store: [], b: { wall: 0, go: 0, br: 0, ho: 0, ag: 0 }, built: -1 });
  for (const h of HOUSES) { const T = t.T[h], c = castles(t, h)[0], f = forges(t, h)[0]; T.acc = { go: 0, br: 0, ho: 0, ag: 0 }; if (c) t.gar[c].store.push(...T.store); if (T.job && f) t.jobs[f] = T.job; delete T.store; delete T.job; }
  t.units.forEach(u => u.bag = []); for (const r of [...t.units, ...t.units.flatMap(u => u.rag), ...HOUSES.flatMap(c => t.gar[c].rag), ...t.pool, ...t.hurt]) r.lvl = Math.min(RU.top, r.lvl);
  return t;
}
function newGame(W) {
  const S = { v: SAVE, m: 2, yr: 629, turn: 0, own: {}, ore: {}, units: [], T: {}, n: 0, gar: {}, siege: {}, carts: [], fallen: [], pool: [], hurt: [], jobs: {} };
  /* свои сёла, рудник и кузница с первого дня, остальное ничьё */
  for (const k in W.OWN) S.own[k] = W.OWN[k] && ('mfv'.includes(k[0]) || RU.gift.includes(k)) ? W.OWN[k] : null;
  for (const h of HOUSES) { S.own[h] = h; S.gar[h] = { n: 'Гарнизон', none: 1, castle: h, mil: RU.town[h], lvl: 1, gear: gear0(), w: ['sword', 0], arr: 0, men: { sp: 3, ar: 3, cv: 0 }, rag: [], store: [], b: { wall: 0, go: 0, br: 0, ho: 0 }, built: -1 }; S.T[h] = { ag: 3, go: 16, br: 8, ho: 6, acc: { go: 0, br: 0, ho: 0 }, bless: 0, idle: 0, sore: {} }; }
  for (const k in S.own) if (k[0] === 'm' && k.length < 4) S.ore[k] = S.own[k] ? 1 : 0;
  const U = (id, i, lord, gear, w, sp, ar, cv, rag) => { const d = W.D[lord]; S.units.push({ ...ragvar(i, gear, w, 2), id, lord, men: { sp, ar, cv }, rag, bag: [], arr: 0, x: (d[0] | 0) + .5, z: (d[1] | 0) + .5, mv: RU.mv, a: 0, ph: -1, rest: -1 }); };
  /* у каждого 26 воинов, 2 рагвара и снаряжения на 4 агнестии */
  const id = n => RAG.findIndex(r => r[0] === n), R = (n, ...a) => ragvar(id(n), ...a);
  U('ky', id('Кьяргир'), 'yolt', gear0(1), ['sword', 1], 11, 11, 4, [R('Аскел', gear0(1)), R('Торвин')]);
  U('ve', id('Веден'), 'montan', gear0(1), ['axe', 1], 10, 12, 4, [R('Дагмар', gear0(1)), R('Хольт')]);
  U('sg', id('Сигрен'), 'khon', gear0(1, 0, 1), ['spear', 1], 8, 7, 11, [R('Арвент'), R('Вилен')]);
  U('ar', id('Арвис'), 'berm', gear0(1), ['sword', 1], 10, 9, 7, [R('Мерис', gear0(1)), R('Каллен')]);
  U('to', id('Торсен'), 'veon', gear0(0, 1), ['spear', 1], 14, 7, 5, [R('Гейрен'), R('Ротар')]);
  const busy = new Set(S.units.flatMap(u => [u.i, ...u.rag.map(r => r.i)])); S.pool = RAG.map((r, i) => ({ i, lvl: 1, xp: 0 })).filter(r => !busy.has(r.i)).sort(() => (S.rnd || Math.random)() - .5);
  return S;
}

/* ---- месяц ---- */
function tick(S, W) {
  for (const c of HOUSES) if (!siegeOf(S, W, c)) S.gar[c].mil = Math.min(RU.town[c], S.gar[c].mil + RU.grow);
  S.m = (S.m + 1) % 12; if (!S.m) S.yr++; S.turn++; const rep = {};
  S.hurt = S.hurt.filter(r => r.back > S.turn || !S.pool.push({ i: r.i, lvl: r.lvl, xp: r.xp }));
  for (const h of HOUSES) {
    const t = S.T[h], i = income(S, h), w = wage(S, h), r = rep[h] = { wage: w, left: 0, made: [], melt: 0 };
    for (const k of ['go', 'br', 'ho']) { t[k] += i[k]; r[k] = i[k] + save(t, k, i.up[k]); } t.go -= w;
    if (t.go < 0) { t.go = 0; for (const u of [...forces(S, h), ...castles(S, h).map(c => S.gar[c])]) for (const k of KIN) { const q = Math.ceil(u.men[k] * RU.desert); u.men[k] -= q; r.left += q; } }
    /* кузницы: готовую вещь заберёт повозка (carts), металл от переплавки сразу в казне. Захвативший кузницу получает и начатую работу */
    for (const f of forges(S, h)) { const J = S.jobs[f]; if (!J || --J[2] > 0) continue; const [k, m] = J; if (!m) { r.made.push(k); continue; } delete S.jobs[f]; if (S.rnd() < RU.melt) { t.ag += RU.item[k]; r.melt += RU.item[k]; } else r.lost = k; }
  }
  if (!winter(S.m)) for (const k in S.ore) S.ore[k] += RU.ore;
  for (const u of S.units) { u.mv = maxMove(u); }
  return rep;
}
/* Обозы. С рудника руда идёт в кузницу, из кузницы готовая вещь (c.item) в город: 1, 2 или 3 месяца пути, и в это время их можно перехватить.
   В осаждённый город повозка не едет, ждёт на дороге. Возвращает, кто дошёл */
function carts(S, W) {
  const nearest = (h, p, item) => (item ? castles(S, h) : forges(S, h)).sort((a, b) => W.dist(a, p) - W.dist(b, p))[0], done = [];
  const go = c => { const L = c.p.at(-1).d, lim = L * (c.k + 1) / (c.months + 1); c.k++; c.from = c.i; while (c.i < c.p.length - 1 && c.p[c.i + 1].d <= lim + .01) c.i++; if (c.k > c.months) c.i = c.p.length - 1; c.x = c.p[c.i].x; c.z = c.p[c.i].z; };
  const plan = (c, x, z) => { c.p = [{ x, z, d: 0 }, ...W.path(W.road(c.to), x, z)]; const g = q => W.G[W.cell(q.x, q.z)] || 1; c.p.forEach((q, i) => { const o = c.p[i - 1]; if (o) q.d = o.d + (g(q) + g(o)) / 2 * Math.hypot(q.x - o.x, q.z - o.z); });   // дорогу выбирает по колее, а длину считает как пеший
    const d = c.p.at(-1).d; c.months = d <= RU.road[0] ? 1 : d <= RU.road[1] ? 2 : 3; c.k = c.i = 0; };
  const unload = c => { const t = S.T[c.h]; if (c.item) S.gar[c.to].store.push(c.item); else t.ag += c.n; done.push(c); };
  const send = (c, from) => { plan(c, ...W.D[from]); if (c.p.length < 2) return unload(c); go(c); S.carts.push(c); };
  for (const c of S.carts) { if (S.own[c.to] !== c.h) { const f = nearest(c.h, [c.x, c.z], c.item); if (!f) { c.from = c.i; continue; } c.to = f; plan(c, c.x, c.z); } if (c.item && S.siege[c.to]) { c.from = c.i; continue; } go(c); if (c.k > c.months) unload(c); }
  S.carts = S.carts.filter(c => !done.includes(c));
  for (const k in S.ore) { const h = S.own[k]; if (!h || !S.ore[k] || S.carts.some(c => c.mine === k && c.h === h)) continue; const f = nearest(h, W.D[k]); if (!f) continue; send({ id: 'o' + (++S.n), h, mine: k, to: f, n: S.ore[k] }, k); S.ore[k] = 0; }
  for (const f in S.jobs) { const h = S.own[f], [k, m, left] = S.jobs[f], c = h && !m && left <= 0 && nearest(h, W.D[f], 1); if (!c) continue; delete S.jobs[f]; send({ id: 'o' + (++S.n), h, item: k, to: c, n: RU.item[k] }, f); }
  return done;
}
/* работа кузницы f: сковать вещь или переплавить одну со склада своего города c */
function forge(S, f, k) { const t = S.T[S.own[f]]; if (S.jobs[f] || t.ag < RU.item[k]) return false; t.ag -= RU.item[k]; S.jobs[f] = [k, 0, RU.item[k]]; return true; }
function melt(S, f, c, i) { if (S.jobs[f]) return false; S.jobs[f] = [S.gar[c].store.splice(i, 1)[0], 1, 1]; return true; }
const escort = (S, c, u) => S.units.find(e => e.lord === c.h && Math.hypot(e.x - c.x, e.z - c.z) < 3.2);
function rob(S, u, c) { S.carts.splice(S.carts.indexOf(c), 1); if (c.item) u.bag.push(c.item); else S.T[u.lord].ag += c.n; const s = S.T[c.h].sore; s[u.lord] = Math.min(6, (s[u.lord] || 0) + 2); }
/* u: командир или гарнизон замка */
const lordOf = (S, u) => u.none ? S.own[u.castle] : u.lord;
function hire(S, u, k) { const t = S.T[lordOf(S, u)]; if (!can(t, RU.hire[k])) return false; pay(t, RU.hire[k]); u.men[k] += RU.n; return true; }
function hireRag(S, u, c) { const t = S.T[lordOf(S, u)], q = seeker(S, c); if (t.ag < 1 || u.rag.length >= RU.rag || !q) return null; t.ag--; S.pool.splice(S.pool.indexOf(q), 1); const r = ragvar(q.i, gear0(), ['sword', 0], q.lvl, q.xp); u.rag.push(r); return r; }
function promote(S, W, u, i) { S.T[u.lord].go -= RU.up; const r = u.rag.splice(i, 1)[0], c = W.free(S, u.x, u.z, 1), v = { ...r, id: 'c' + (++S.n), lord: u.lord, men: { sp: 0, ar: 0, cv: 0 }, rag: [], bag: [], arr: 0, x: c[0], z: c[1], mv: 0, a: 0, ph: -1, rest: -1 }; S.units.push(v); return v; }
/* надеть вещь i из списка L (сумка командира или склад города), снятая ложится туда же */
function wear(L, r, i, cmd) { const k = L[i]; if (k === 'arr' && !cmd) return; L.splice(i, 1); if (k === 'arr') { if (r.arr) L.push('arr'); r.arr = 1; } else if (ARMS.includes(k)) { if (r.w[1]) L.push(r.w[0]); r.w = [k, 1]; } else { if (r.gear[k]) L.push(k); r.gear[k] = 1; } }
const grow = (r, n) => { if (r.lvl >= RU.top) return 0; r.xp += n; if (r.xp < RU.need(r.lvl)) return 0; r.xp -= RU.need(r.lvl); r.lvl++; if (r.lvl >= RU.top) r.xp = 0; return 1; };
/* опыт после боя: ведёт u, в строю rag */
const learn = (u, rag, won) => (u && !u.none && grow(u, won ? RU.xp.cmd : RU.xp.lost) ? [u] : []).concat(rag.filter(r => grow(r, won ? RU.xp.rag : RU.xp.lost)));   // кто поднялся в уровне
const force = (S, W, u) => ({ men: { ...u.men }, lvl: u.lvl, gear: u.gear, w: u.w, rag: u.rag, arr: u.arr, bless: S.T[u.lord].bless });
/* все, кто защищает замок c: гарнизон и командиры внутри; ведёт лучший из них */
const inside = (S, W, c) => S.units.filter(u => u.lord === S.own[c] && at(W, u, c)).sort((a, b) => b.lvl + metal(b) / 6 - a.lvl - metal(a) / 6);
function keepers(S, W, c) { const G = S.gar[c], U = inside(S, W, c), a = U[0] || G, f = force(S, W, { ...a, lord: S.own[c] }); f.men = Object.fromEntries(KIN.map(k => [k, G.men[k] + U.reduce((s, u) => s + u.men[k], 0)])); f.men.sp += G.mil >> 1; f.men.ar += G.mil + 1 >> 1; f.rag = [...G.rag, ...U.flatMap((u, i) => i ? [u, ...u.rag] : u.rag)]; f.none = !U.length; f.wall = wallOf(S, c); return f; }
const empty = f => f.none && !f.rag.length && men(f) === 0;
const storm = (S, W, u, c, n) => { const f = keepers(S, W, c); return empty(f) ? 97 : odds(force(S, W, u), f, n); };
const chance = (S, W, u, e, n) => { const c = homeAt(S, W, e); return c ? storm(S, W, u, c, n) : odds(force(S, W, u), force(S, W, e), n); };
/* осада жива, пока войско осаждающих стоит у замка */
function siegeOf(S, W, c) { const q = S.siege[c]; if (q && !S.units.some(u => u.lord === q.by && u.rest !== S.turn && Math.hypot(u.x - W.D[c][0], u.z - W.D[c][1]) < RU.near + 2)) delete S.siege[c]; return S.siege[c]; }
/* отступить в ближайший свой замок */
function retreat(S, W, l) { if (homeAt(S, W, l)) return; const c = base(S, W, l.lord, [l.x, l.z]); if (!c) return; const p = W.free(S, ...W.D[c], 1, l); l.x = p[0]; l.z = p[1]; }
/* Приступ. Первая победа: у защитников остаётся ровно половина. Вторая, не раньше следующего месяца: гибнут все, замок взят. */
function assault(S, W, u, c) {
  const log = [], F = keepers(S, W, c), U = inside(S, W, c), G = S.gar[c], all = [G, ...U], o0 = S.own[c], tw = S.T[u.lord], q = siegeOf(S, W, c), second = q && q.by === u.lord;
  const e = U[0] || { ...G, lord: o0 }, b = [{ ...u.men }, F.men], R = empty(F) ? { win: true, a: { men: { ...u.men }, rag: u.rag.map(() => true) }, d: { men: F.men, rag: [] } } : battle(force(S, W, u), F, S.rnd, log);
  if (!log.length) log.push(['end', 1, 0]);
  const o = { win: R.win, log, u, e, castle: c, was: o0, stage: R.win ? second ? 2 : 1 : 0, got: [], scrap: [], lvl: [[], []], dead: [u.rag.filter((r, j) => !R.a.rag[j]), []], lost: [] };
  const spoil = (t, L, k, a, z) => { const r = S.rnd(); if (r < a) { o.got.push(k); L.push(k); return 1; } if (r < z) { o.scrap.push(k); t.ag += Math.max(1, RU.item[k] - 1); return 1; } };
  u.rag = u.rag.filter((r, j) => R.a.rag[j]); u.men = R.a.men; u.arr = 0; tw.bless = 0; S.T[o0].bless = 0; U.forEach(x => x.arr = 0);
  const mil0 = G.mil, keepMen = f => all.forEach(x => { for (const k of KIN) x.men[k] = f(x.men[k], k); }), keepRag = f => { let i = 0; const gone = []; all.forEach((x, n) => { if (n > 1) i++; x.rag = x.rag.filter(r => { const ok = f(i++); if (!ok) gone.push(r); return ok; }); }); o.dead[1] = gone; };
  if (!R.win) {
    keepMen((v, k) => F.men[k] ? Math.round(v * R.d.men[k] / F.men[k]) : 0); G.mil = Math.round(G.mil * (R.d.men.sp + R.d.men.ar) / Math.max(1, F.men.sp + F.men.ar)); keepRag(i => R.d.rag[i] !== false);
    for (const r of o.dead[0]) worn(r).forEach(k => spoil(S.T[o0], G.store, k, .5, .8)); for (const k of KIN) u.men[k] = Math.floor(u.men[k] * .9);
    if (S.siege[c]?.by === u.lord) delete S.siege[c]; retreat(S, W, u); u.mv = 0; u.rest = S.turn; 
  } else {
    for (const r of o.dead[0]) u.bag.push(...worn(r)); u.mv = 0;
    if (!second) { let i = 0; keepMen(v => i++ % 2 ? Math.ceil(v / 2) : Math.floor(v / 2)); keepRag(i => i % 2 === 0); G.mil >>= 1; S.siege[c] = { by: u.lord, turn: S.turn }; }
    else { keepMen(() => 0); keepRag(() => false); G.mil = 0; }
    for (const r of o.dead[1]) worn(r).forEach(k => spoil(tw, u.bag, k, .5, .8));
    if (second) { o.lvl[0] = learn(u, u.rag, 1); fall(S, W, u, c, o, spoil); }
  }
  if (o.stage < 2 && men(F) >= 8) o.lvl = [learn(u, u.rag, R.win), learn(U[0], all.flatMap((x, n) => n > 1 ? [x, ...x.rag] : x.rag), !R.win)];
  [0, 1].forEach(i => o.lost[i] = Object.fromEntries(KIN.map(k => [k, b[i][k] - (i ? all.reduce((a, x) => a + x.men[k], k === 'sp' ? G.mil >> 1 : k === 'ar' ? G.mil + 1 >> 1 : 0) : u.men[k])])));
  wounded(S, o.dead.flat()); S.T[o0].sore[u.lord] = Math.min(6, (S.T[o0].sore[u.lord] || 0) + 3); return o;
}
/* замок пал: командиры уходят в другой свой замок, а без последнего замка дом выбывает */
function fall(S, W, u, c, o, spoil) {
  const h = S.own[c], t = S.T[h], tw = S.T[u.lord], U = inside(S, W, c); delete S.siege[c]; S.own[c] = u.lord;
  if (castles(S, h).length) { U.forEach(x => { retreat(S, W, x); x.mv = 0; x.rest = S.turn; }); return; }
  o.out = h; t.dead = true; S.fallen.push(h); for (const x of U) worn(x).concat(x.bag).forEach(k => spoil(tw, u.bag, k, .5, .8));
  for (const x of S.units) if (x.lord === h) wounded(S, [x, ...x.rag]);   // люди павшего дома через полгода пойдут служить другим
  S.units = S.units.filter(x => x.lord !== h); S.carts = S.carts.filter(x => x.h !== h); for (const k in S.own) if (S.own[k] === h) S.own[k] = null;
  for (const k of ['ag', 'go', 'br', 'ho']) { tw[k] += t[k] >> 1; t[k] = 0; }
}
/* место держит войско хозяина, пока стоит на нём */
const guard = (S, W, k, h) => S.units.find(u => u.lord !== h && u.lord === S.own[k] && at(W, u, k));
/* бой со всеми последствиями; одинаково для игрока и соперников */
function clash(S, W, u, e) {
  const c = homeAt(S, W, e); if (c) return assault(S, W, u, c);
  const log = [], b = [{ ...u.men }, { ...e.men }], R = battle(force(S, W, u), force(S, W, e), S.rnd, log), o = { win: R.win, log, u, e, got: [], scrap: [], lvl: [[], []], dead: [], lost: [] };
  [[u, R.a, 0], [e, R.d, 1]].forEach(([x, r, i]) => { o.dead[i] = x.rag.filter((q, j) => !r.rag[j]); x.rag = x.rag.filter((q, j) => r.rag[j]); x.men = r.men; x.arr = 0; S.T[x.lord].bless = 0; });
  wounded(S, o.dead.flat()); const [w, l] = R.win ? [u, e] : [e, u], tw = S.T[w.lord], tl = S.T[l.lord];
  for (const k of KIN) l.men[k] = Math.floor(l.men[k] * .9);           // погоня
  const spoil = (k, a, b) => { const r = S.rnd(); if (r < a) { o.got.push(k); w.bag.push(k); return true; } if (r < b) { o.scrap.push(k); tw.ag += Math.max(1, RU.item[k] - 1); return true; } };
  for (const r of o.dead[R.win ? 1 : 0]) worn(r).forEach(k => spoil(k, .5, .8));
  for (const r of o.dead[R.win ? 0 : 1]) w.bag.push(...worn(r));  // своих павших победитель подбирает
  for (const k of worn(l)) if (spoil(k, .2, .3)) { if (ARMS.includes(k)) l.w = ['sword', 0]; else l.gear[k] = 0; }
  l.bag = l.bag.filter(k => !spoil(k, .2, .3));
  [0, 1].forEach(i => o.lost[i] = Object.fromEntries(KIN.map(k => [k, b[i][k] - (i ? e : u).men[k]])));
  if (b[R.win ? 1 : 0].sp + b[R.win ? 1 : 0].ar + b[R.win ? 1 : 0].cv >= 8) o.lvl = [learn(u, u.rag, R.win), learn(e, e.rag, !R.win)];
  retreat(S, W, l); l.mv = 0; l.rest = S.turn;   // разбитый до следующего месяца сидит за стенами
  if (w === u) u.mv = Math.max(0, u.mv - 8);
  tl.sore[w.lord] = Math.min(6, (tl.sore[w.lord] || 0) + 2); if (l === u) tw.sore[u.lord] = Math.min(6, (tw.sore[u.lord] || 0) + 2);
  return o;
}
function seize(S, u, k) { const o = S.own[k]; if (o) S.T[o].sore[u.lord] = Math.min(6, (S.T[o].sore[u.lord] || 0) + 1); S.own[k] = u.lord; if (k[0] === 'm') S.ore[k] = 0; u.mv = Math.max(0, u.mv - RU.hold); }

/* ---- карта для расчётов: клетки, расстояния ---- */
function world(J) {
  const W = { ...J, G: J.G.map(v => v / 10) }, w = J.W, N = W.G.length, F = {};
  const cell = (x, z) => (z | 0) * w + (x | 0);
  /* соседи каждой клетки заранее, одним списком: [клетка, цена шага]. По диагонали нельзя срезать угол стены */
  const links = G => { const at = new Int32Array(N + 1), to = [], cost = []; for (let c = 0; c < N; c++) { at[c] = to.length; const X = c % w, Z = c / w | 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const n = (Z + j) * w + X + i; if (!i && !j || X + i < 0 || Z + j < 0 || X + i >= w || Z + j >= W.H || !W.G[n] || i && j && (!W.G[Z * w + X + i] || !W.G[(Z + j) * w + X])) continue; to.push(n); cost.push((G[n] + G[c]) / 2 * (i && j ? 1.414 : 1)); } } at[N] = to.length; return { at, to: Int32Array.from(to), cost: Float32Array.from(cost) }; };
  const foot = links(W.G), cart = links(W.G.map(v => v > 1 ? v * 5 : v));   // обоз без дороги не поедет: бездорожье для него впятеро дороже
  /* расстояния от точки до всех клеток не дальше far. Шаг стоит не меньше 1, поэтому хватает корзин шириной 1 вместо очереди */
  function field(x, z, far = 1e9, L = foot) {
    const d = new Float32Array(N).fill(1e9), fr = new Int32Array(N).fill(-1), s = cell(x, z), B = [[s]]; d[s] = 0;
    for (let b = 0; b < B.length && b <= far; b++) for (const c of B[b] || []) { const f = d[c]; if ((f | 0) !== b) continue; for (let k = L.at[c], e = L.at[c + 1]; k < e; k++) { const n = L.to[k], v = Math.fround(f + L.cost[k]); if (v < d[n] - 1e-4) { d[n] = v; fr[n] = c; const q = v | 0; (B[q] || (B[q] = [])).push(n); } } }
    return { d, fr };
  }
  /* поле зависит только от клетки, а войска подолгу стоят на месте: последние держим в памяти */
  const near = new Map(); W.near = (x, z) => { const s = cell(x, z); let f = near.get(s); if (f) near.delete(s); else { f = field(x, z, 95); if (near.size > 23) near.delete(near.keys().next().value); } near.set(s, f); return f; };
  W.cell = cell; W.site = k => F[k] || (F[k] = field(...W.D[k]));
  W.road = k => F['r' + k] || (F['r' + k] = field(...W.D[k], 1e9, cart));
  for (const k in W.D) if (k.length < 4) AREA[k] = W.OWN[k] || HOUSES.reduce((a, c) => W.site(c).d[cell(...W.D[k])] < W.site(a).d[cell(...W.D[k])] ? c : a);
  W.dist = (k, p) => W.site(k).d[cell(p[0], p[1])];
  /* дорога от войска к началу поля f */
  W.path = (f, x, z) => { const o = [], d0 = f.d[cell(x, z)]; if (d0 > 1e8) return o; for (let c = f.fr[cell(x, z)]; c >= 0; c = f.fr[c]) o.push({ x: c % w + .5, z: (c / w | 0) + .5, d: d0 - f.d[c] }); return o; };
  W.free = (S, x, z, r = 3, me) => { for (let d = r; d < 12; d++) for (let j = d; j >= -d; j--) for (let i = -d; i <= d; i++) { const X = (x | 0) + i, Z = (z | 0) + j; if (W.G[Z * w + X] && !S.units.some(u => u !== me && (u.x | 0) === X && (u.z | 0) === Z)) return [X + .5, Z + .5]; } return [x, z]; };
  return W;
}

/* ================= соперники =================
   Каждый месяц: 1) хозяйство, 2) для каждого командира перебор дел (занять, напасть, набрать людей, укрыться, стоять)
   с общей ценой в «золоте»: польза минус ожидаемые потери минус опасность места, где он окажется. */
const MIND = {
  /* любимое войско и храбрость: при каком шансе (в %) дом готов напасть */
  yolt: { like: { sp: .36, ar: .42, cv: .22 }, dare: 62 }, montan: { like: { sp: .34, ar: .44, cv: .22 }, dare: 60 },
  khon: { like: { sp: .27, ar: .25, cv: .48 }, dare: 57 }, berm: { like: { sp: .36, ar: .34, cv: .3 }, dare: 65 }, veon: { like: { sp: .5, ar: .28, cv: .22 }, dare: 61 }
};
const GNEAR = .45, SIEGE = 40, WEAK = .15, DAN = .7, SPLIT = 48, GAIN = 1.1, NEAR = 1.5, EDGE = 5;   // доля гарнизона, цена замка, насколько щадят слабых, осторожность, размер войска для второго командира, цена разгрома врага, во сколько раз охотнее бьют того, кто рядом, и насколько тогда ниже порог шанса; то же для замка в пределах месяца
/* доля войска, которую теряет победитель при шансе P: измерено прогоном боёв */
const toll = P => .42 - (P - .5) * .4;
const worth = u => men(u) * 1.1 + u.rag.length * 7 + 6, metal = u => worn(u).reduce((a, k) => a + RU.item[k], 0) * 6;
const might = (S, h) => forces(S, h).reduce((a, u) => a + worth(u), 0) + Object.keys(S.own).filter(k => S.own[k] === h).length * 4;
const VAL = { v: 24, b: 22, h: 20, m: 46, f: 12 };

/* какой род войск нужнее: любимый состав, поправка против соседа, остаток ресурсов */
function pickHire(S, h, u, foe) {
  const t = S.T[h], n = men(u) + 5, L = MIND[h].like, e = foe && men(foe) ? KIN.map(k => foe.men[k] / men(foe)) : [.33, .33, .33];
  const need = { sp: L.sp + (e[2] - .33) * .5, ar: L.ar + (e[0] - .33) * .5, cv: L.cv + (e[1] - .33) * .5 };
  const rich = { sp: t.br, ar: Math.max(8, t.go / 3), cv: t.ho }, sc = k => need[k] - u.men[k] / n + Math.min(.3, rich[k] / 120);   // залежавшийся запас тоже пускаем в дело
  return KIN.filter(k => can(t, RU.hire[k])).sort((a, b) => sc(b) - sc(a))[0];
}
/* сколько людей дом прокормит: жалованье не больше 85% дохода, запас казны разрешает больше */
const keep = (S, h) => { const i = income(S, h), g = (i.go + i.up.go) * .85 + Math.max(0, S.T[h].go - 10) / 10; return 80 * (Math.sqrt(1 + g / 4) - 1); };
/* надеть лучшее из списка L: сперва командиру, потом рагварам */
function dress(u, L) { for (const r of [u, ...u.rag]) for (let i = L.length - 1; i >= 0; i--) { const k = L[i], cmd = r === u; if (k === 'arr' ? cmd && !r.arr && r.men.ar >= 6 : ARMS.includes(k) ? !r.w[1] : !r.gear[k]) wear(L, r, i, cmd); } }
/* что строить: рынок, дворы, стены вперемешку; стены раньше, если дом в обиде с соседями */
const PLAN = { go: 5, br: 2.6, ho: 2.4, wall: 3 };
function household(S, W, h, foe) {
  const t = S.T[h], us = forces(S, h).sort((a, b) => men(b) - men(a)), u = us[0]; if (!u) return;
  for (const v of us) dress(v, v.bag);
  const angry = Math.max(0, ...Object.values(t.sore)) / 6;
  for (const c of castles(S, h)) { const b = Object.keys(PLAN).filter(b => canBuild(S, c, b) && t.go - (nextUp(S, c, b).go || 0) >= 4 && t.ag - (nextUp(S, c, b).ag || 0) >= 2).sort((x, y) => { const v = b => (PLAN[b] + (b === 'wall' ? angry * 2 : 0)) / (1 + S.gar[c].b[b]); return v(y) - v(x); })[0]; if (b) build(S, c, b); }
  for (const f of forges(S, h)) {
    if (S.jobs[f]) continue;
    const e = foe && men(foe) ? foe.men : { sp: 1, ar: 1, cv: 1 }, m = e.sp + e.ar + e.cv, arm = e.sp / m > .42 ? 'axe' : e.cv / m > .4 ? 'spear' : 'sword', want = [];
    for (const r of us) { if (!r.w[1]) want.push(arm); for (const k of ['chest', 'helm', 'legs']) if (!r.gear[k]) want.push(k); }
    const all = us.reduce((a, v) => a + v.rag.length, 0), few = all < Math.min(5, Math.ceil(men(u) / 10));
    if (!want.length && !few) for (const r of us.flatMap(v => v.rag)) for (const k of ['chest', 'legs', 'helm']) if (!r.gear[k]) want.push(k);
    /* что уже куётся, едет или лежит в городе, второй раз не заказывать */
    for (const k of [...forges(S, h).map(f => S.jobs[f]).filter(j => j && !j[1]).map(j => j[0]), ...S.carts.filter(c => c.h === h && c.item).map(c => c.item), ...castles(S, h).flatMap(c => S.gar[c].store)]) { const i = want.findIndex(q => q === k || ARMS.includes(q) && ARMS.includes(k)); if (i >= 0) want.splice(i, 1); }
    const k = want.find(k => RU.item[k] <= t.ag - (few ? 1 : 0)) || (!want.length && u.men.ar >= 8 && !u.arr && t.ag > 3 && !castles(S, h).some(c => S.gar[c].store.includes('arr')) ? 'arr' : 0), full = castles(S, h).find(c => S.gar[c].store.length > 2);
    if (k) forge(S, f, k); else if (!want.length && full && t.ag < 2) melt(S, f, full, 0);
  }
}
/* в замке: люди, рагвары, второй командир */
function muster(S, W, h, u, foe) {
  const t = S.T[h], c = homeAt(S, W, u), G = S.gar[c]; let all = crew(S, h), cap = keep(S, h), k, did = 0; if (siegeOf(S, W, c)) return 0;
  G.store.push(...u.bag.splice(0)); dress(u, G.store);
  for (const k of KIN) { u.men[k] += G.men[k]; G.men[k] = 0; }   // собрать всех, а перед уходом снова оставить гарнизон
  while (all + 5 <= cap && (k = pickHire(S, h, u, foe))) { if (t.go - RU.hire[k].go < 0) break; hire(S, u, k); all += 5; did += 5; }
  while (t.ag >= 1 && u.rag.length < Math.min(5, Math.ceil(men(u) / 8)) && hireRag(S, u, c)) did += 4;
  const us = forces(S, h), mate = us.find(v => v !== u && at(W, v, c));
  let v = mate;
  if (!v && us.length < 3 && men(u) >= SPLIT * us.length && u.rag.length > 2 && t.go >= RU.up + 4) v = promote(S, W, u, u.rag.reduce((b, r, i) => worn(r).length + r.lvl > worn(u.rag[b]).length + u.rag[b].lvl ? i : b, 0));
  if (v) { /* у главного две трети людей; ослабевшие сливаются в один кулак */
    const [a, b] = men(u) + metal(u) >= men(v) + metal(v) ? [u, v] : [v, u], s = men(a) + men(b) < SPLIT - 6 ? 1 : .62;
    for (const k of KIN) { const n = a.men[k] + b.men[k]; a.men[k] = Math.round(n * s); b.men[k] = n - a.men[k]; }
    const R = [...a.rag, ...b.rag]; b.rag = R.splice(Math.ceil(R.length * s)); a.rag = R; while (a.rag.length > RU.rag) b.rag.push(a.rag.pop());
  }
  /* гарнизон тем больше, чем ближе чужое войско; внутрь идут копейщики и лучники */
  const near = S.units.some(e => e.lord !== h && men(e) > 15 && W.dist(c, [e.x, e.z]) < 50); let g = Math.min(30, Math.round(men(u) * (near ? GNEAR : GNEAR * .6)));
  for (const k of ['ar', 'sp', 'ar', 'sp', 'ar', 'cv']) { const n = Math.min(u.men[k] >> 1, Math.ceil(g / 2)); u.men[k] -= n; G.men[k] += n; g -= n; if (g <= 0) break; }
  return did;
}
/* опасность стоять в точке: кто может дойти за месяц и насколько вероятно побьёт */
function danger(S, W, u, f, home, memo) {   // home: замок, если точка внутри него
  let d = 0; for (const e of S.units) {
    if (e.lord === u.lord || e.rest === S.turn || men(e) < 6) continue; const r = f.d[W.cell(e.x, e.z)]; if (r > maxMove(e) + 4) continue;
    const key = e.id + home, p = memo[key] ?? (memo[key] = odds(force(S, W, e), home ? { ...force(S, W, u), men: Object.fromEntries(KIN.map(k => [k, u.men[k] + S.gar[home].men[k] + (k === 'cv' ? 0 : S.gar[home].mil >> 1)])), wall: wallOf(S, home) } : force(S, W, u), 30) / 100), sore = Math.max(S.T[e.lord].sore[u.lord] || 0, S.T[u.lord].sore[e.lord] || 0);
    if (p > .5) d = Math.max(d, (p - .4) * worth(u) * (DAN + sore * .06));
  } return d;
}
/* один шаг командира: выбрать дело */
function choose(S, W, u, busy) {
  const h = u.lord, t = S.T[h], M = MIND[h], me = W.near(u.x, u.z), opt = [], memo = {}, sizes = HOUSES.map(q => might(S, q)), avg = sizes.reduce((a, b) => a + b, 0) / HOUSES.filter(q => !S.T[q].dead).length, mv = Math.max(u.mv, 0);
  const months = d => d <= mv ? 1 : 1 + Math.ceil((d - mv) / maxMove(u)), strong = q => sizes[HOUSES.indexOf(q)] / avg;
  const dare = Math.max(50, M.dare - t.idle * 1.5), H = base(S, W, h, [u.x, u.z]), inn = homeAt(S, W, u), here = danger(S, W, u, me, inn, memo), mySiege = HOUSES.find(c => siegeOf(S, W, c)?.by === h && Math.hypot(u.x - W.D[c][0], u.z - W.D[c][1]) < 6);
  const low = (k, n) => t[k] < n && t.go + t.br + t.ho > 40 ? 1.6 : 1, short = { v: low('go', 10), b: low('br', 8), h: low('ho', 6) };   // чего в казне нет, когда остального вдоволь, то и ищут
  opt.push({ v: (mySiege ? 45 : 0) - here, do: 'stay' });
  /* домой: набор и укрытие */
  for (const c of castles(S, h)) { const d = W.dist(c, [u.x, u.z]); if (at(W, u, c) || c !== H && !S.siege[c]) continue;
    const n = S.siege[c] ? 0 : Math.min(keep(S, h) - crew(S, h), t.go / 2.6 * 5, (t.br + t.ho) / 3 * 5), foes = S.units.filter(e => e.lord !== h && W.dist(c, [e.x, e.z]) < 60), big = Math.max(0, ...foes.map(men)), hunger = Math.min(2.5, Math.max(.7, (big + 8) / (men(u) + 8)));
    const alarm = S.siege[c] ? 45 : foes.some(e => W.dist(c, [e.x, e.z]) < 32 && men(e) > (men(S.gar[c]) + S.gar[c].mil) * 1.3) ? 14 : 0;   // замок в беде: свои спешат на помощь
    opt.push({ v: (Math.max(0, n) * 1.1 * hunger + Math.max(0, 24 - men(u)) * (n > 4 ? 1.3 : .4) + alarm + (t.ag >= 1 && u.rag.length < men(u) / 8 ? 4 : 0) + Math.min(3, S.gar[c].store.length) * 4 + 1) / months(d) ** .7 - danger(S, W, u, W.site(c), c, memo) * (months(d) === 1 ? 1 : .5), do: 'home', k: c, f: W.site(c) }); }
  /* места */
  if (men(u) >= 6) for (const k in S.own) {
    const o = S.own[k]; if (o === h || k.length > 3 || busy.has(k)) continue; const f = W.site(k), d = f.d[W.cell(u.x, u.z)]; if (d > maxMove(u) * 3) continue;
    const g = guard(S, W, k, h); if (g) continue; const mine = Object.keys(S.own).filter(q => q[0] === k[0] && S.own[q] === h).length;
    let v = VAL[k[0]] * (mine ? k[0] === 'f' ? .6 : 1 : 1.5) ; { const a = W.dist(H, W.D[k]), b = Math.min(200, ...HOUSES.filter(q => o ? S.own[q] === o : S.own[q] !== h).map(q => W.dist(q, W.D[k]))); v *= .25 + 1.5 * b / (a + b); }  // своё ближнее удержать легче, чем чужое дальнее
    v *= short[k[0]] || 1; if (o) { v *= 1.15 + .12 * (t.sore[o] || 0) + Math.max(-WEAK, strong(o) - 1) * .9; const e = forces(S, o).sort((a, b) => men(b) - men(a))[0]; if (e && !(t.sore[o] > 1) && men(e) > men(u) * 1.3) v *= .55; }
    const n = months(d); opt.push({ v: v / n ** .9 - danger(S, W, u, f, false, memo) * (n === 1 ? 1 : .6), do: 'take', k, f });
  }
  /* чужой обоз в пределах месяца */
  if (men(u) >= 6) for (const c of S.carts) { if (c.h === h || busy.has(c.id) || escort(S, c)) continue; const d = me.d[W.cell(c.x, c.z)]; if (d > mv) continue; const f = W.near(c.x, c.z); opt.push({ v: c.n * 17 + (t.sore[c.h] || 0) - danger(S, W, u, f, null, memo) - 4, do: 'rob', c, f }); }
  /* замки: два приступа в разные месяцы, нужны и шанс, и запас сил */
  if (men(u) >= 16) for (const c of HOUSES) {
    const o = S.own[c]; if (o === h || busy.has(c)) continue; const f = W.site(c), d = f.d[W.cell(u.x, u.z)], n = months(d); if (n > 3) continue; const q = siegeOf(S, W, c), mine = q && q.by === h; if (q && (!mine || q.turn === S.turn)) continue;
    const p = storm(S, W, u, c, 60); if (p < (mine ? dare - 10 : dare) - (n === 1 ? EDGE : 0)) continue; const P = p / 100, D = keepers(S, W, c), lw = toll(P);
    const near = S.units.some(e => e.lord === o && !at(W, e, c) && men(e) > men(u) * .7 && W.dist(c, [e.x, e.z]) < 40);   // хозяин рядом и ударит в спину
    let v = P * (SIEGE + worth(D) * .4 + (castles(S, o).length === 1 ? 20 : 0) + (t.sore[o] || 0) * 3 + Math.max(-WEAK, strong(o) - 1) * 25) * (mine ? 1.5 : 1) - P * lw * worth(u) * .7 - (1 - P) * (.6 * worth(u) + metal(u) * .2) - (near ? 25 : 0) + t.idle * 1.5;
    opt.push({ v: v * (n === 1 && v > 0 ? NEAR : 1) / n ** .8, do: 'storm', k: c, f });
  }
  /* нападения: сперва шанс, потом цена победы и поражения, потом кто добьёт после боя */
  if (men(u) >= 8) for (const e of S.units) {
    if (e.lord === h || e.rest === S.turn || busy.has(e.id) || homeAt(S, W, e)) continue; const d = me.d[W.cell(e.x, e.z)], n = months(d); if (n > 2) continue;
    const p = chance(S, W, u, e, 60), near = Math.min(...Object.keys(S.own).filter(k => S.own[k] === h && 1).map(k => W.dist(k, [e.x, e.z]))) < 14, siege = HOUSES.some(c => S.siege[c]?.by === e.lord && S.own[c] === h && Math.hypot(e.x - W.D[c][0], e.z - W.D[c][1]) < 6);
    const by = d <= mv; if (p < (siege ? dare - 14 : near ? dare - 8 : dare) - (by ? EDGE : 0)) continue; const P = p / 100, lw = toll(P);
    let gain = worth(e) * GAIN + metal(e) * .25 + (near ? 12 : 0) + (siege ? 40 : 0) + (t.sore[e.lord] || 0) * 2.5 + Math.max(-WEAK, strong(e.lord) - 1) * 22; if (men(e) < 6) gain *= .3;
    let v = P * gain - P * lw * worth(u) * .7 - (1 - P) * (.6 * worth(u) + metal(u) * .2) + t.idle * 1.5;
    const third = S.units.some(q => q.lord !== h && q.lord !== e.lord && men(q) > men(u) * (1 - lw) * 1.2 && Math.hypot(q.x - e.x, q.z - e.z) < 24); if (third) v -= worth(u) * .12;
    opt.push({ v: v * (by && v > 0 ? NEAR : 1) / n ** .8, do: 'fight', e, d });
  }
  return opt.sort((a, b) => b.v - a.v)[0];
}
/* ход дома. Генератор отдаёт события {move|fight|seize}, экран их показывает, прогон просто идёт дальше */
function* aiMonth(S, W, h) {
  const t = S.T[h], busy = new Set(); let gained = 0; if (t.dead) return;
  const foeOf = () => S.units.filter(e => e.lord !== h && men(e) > 5).sort((a, b) => W.dist(base(S, W, h, W.D[h]), [a.x, a.z]) - 6 * (t.sore[a.lord] || 0) - W.dist(base(S, W, h, W.D[h]), [b.x, b.z]) + 6 * (t.sore[b.lord] || 0))[0];
  household(S, W, h, foeOf());
  for (const u of forces(S, h).sort((a, b) => men(b) - men(a))) {
    if (!S.units.includes(u)) continue; if (homeAt(S, W, u)) muster(S, W, h, u, foeOf());
    for (let i = 0; i < 6; i++) {
      const c = choose(S, W, u, busy); u.plan = c.do; if (c.do === 'stay') break; const f = c.e ? W.near(c.e.x, c.e.z) : c.f; let p = W.path(f, u.x, u.z); if (c.e) p.pop();
      p = p.filter(q => q.d <= u.mv + .01); if (c.do === 'rob') p.pop(); const taken = q => S.units.some(v => v !== u && (v.x | 0) === (q.x | 0) && (v.z | 0) === (q.z | 0)); while (p.length && taken(p.at(-1))) p.pop();
      if (p.length) { const q = p.at(-1); yield { t: 'move', u, p, c }; u.x = q.x; u.z = q.z; u.mv = Math.max(0, u.mv - q.d); }
      if (c.k) busy.add(c.k);
      if (c.do === 'take' && at(W, u, c.k) && !guard(S, W, c.k, h)) { const was = S.own[c.k]; seize(S, u, c.k); gained = 1; yield { t: 'seize', u, k: c.k, was }; continue; }
      if (c.do === 'rob' && Math.hypot(u.x - c.c.x, u.z - c.c.z) < 2.9 && S.carts.includes(c.c)) { rob(S, u, c.c); gained = 1; busy.add(c.c.id); yield { t: 'rob', u, c: c.c }; continue; }
      if (c.do === 'storm' && at(W, u, c.k)) { if (siegeOf(S, W, c.k) && S.siege[c.k].by !== h) break; const pr = storm(S, W, u, c.k, 60); if (pr < 45) break; const n = men(keepers(S, W, c.k)), r = assault(S, W, u, c.k); gained = 1; yield { t: 'fight', r, p: pr, n }; break; }
      if (c.do === 'fight' && Math.hypot(u.x - c.e.x, u.z - c.e.z) < 1.9 && chance(S, W, u, c.e, 60) > 45) { const pr = chance(S, W, u, c.e, 60), n = men(c.e), r = clash(S, W, u, c.e); gained = 1; yield { t: 'fight', r, p: pr, n }; if (!r.win) break; continue; }
      if (c.do === 'home' && at(W, u, c.k)) { muster(S, W, h, u, foeOf()); if (u.mv < 8) break; continue; }
      break;
    }
  }
  t.idle = gained ? 0 : Math.min(8, t.idle + 1); if (S.turn % 6 === 0) for (const q in t.sore) t.sore[q] = Math.max(0, t.sore[q] - 1);
}
if (typeof module !== 'undefined') module.exports = { AREA, areas, lift, build, canBuild, nextUp, forge, melt, forges, wallOf, learn, SAVE, RAG, seeker, RU, HOUSES, KIN, MIND, newGame, tick, carts, world, aiMonth, clash, seize, men, heads, worn, income, wage, forces, chance, might, at, maxMove, choose, metal, guard, castles, crew, assault, storm, keepers, siegeOf, rob, escort, homeAt, hire, hireRag, promote, wear };
