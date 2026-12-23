/* Бой. Один и тот же расчёт считает шансы, проводит бой и проверяется тестом battle.test.js.
   Войско: {men:{sp,ar,cv}, lvl, gear:{helm,chest,legs}, w:[вид,агнестия], rag:[{lvl,gear,w}], arr, bless, wall, none}  wall: прибавка к обороне за стенами, none: без командира, один гарнизон */
const BT = {
  K: 1.478,                                  // урон по «своей добыче»
  prey: { sp: 'cv', cv: 'ar', ar: 'sp' },   // копейщики > конница > лучники > копейщики
  atk: { sp: 1.129, ar: .885, cv: .914 },
  hp: { sp: 5, ar: 5, cv: 5 },
  rag: { atk: 2.6, hp: 15 },
  /* личная прибавка рагвару: [урон, живучесть] за вещь из агнестии */
  own: { helm: [0, 4], chest: [0, 12], legs: [0, 8], sword: [1.7, 0], axe: [1.7, 0], spear: [.85, 0] },
  /* прибавка всему войску от вещи командира */
  army: { helm: { def: .05 }, chest: { def: .19 }, legs: { def: .09 }, sword: { atk: .10 }, axe: { sp: .25 }, spear: { cv: .3 }, arr: { ar: .4 } },
  /* Плавность шанса. luck: удача дня, разброс силы каждой стороны; front: тесный фронт, лишние люди стоят сзади и бьют вполсилы.
     Перевес в 1,2 раза даёт около 60%, в полтора 71-77%, вдвое 85-89% (меньше, когда в обоих войсках есть рагвары), 90% и больше только при перевесе сильнее двойного */
  luck: 1, front: .6, wall: .6, wallUp: .2, flee: .35, rounds: 12,
  /* что даёт командир войску с уровня 1 по 7 (индекс: уровень). Сам рагвар с каждым уровнем дерётся сильнее (см. hero) */
  rank: { atk: [0, 0, .05, .05, .05, .05, .05, .1], def: [0, 0, 0, 0, .06, .06, .06, .11], mv: [0, 0, 0, 4, 4, 4, 4, 4], tend: [0, 0, 0, 0, 0, .15, .15, .15], siege: [0, 0, 0, 0, 0, 0, .15, .15] }
};
/* Сторона боя числами. m: живучесть копейщиков, лучников, конницы; a и h: урон и живучесть каждого рагвара.
   Бой считается тысячи раз за месяц, поэтому внутри только числа, без объектов */
const T3 = ['sp', 'ar', 'cv'], PREY = T3.map(t => T3.indexOf(BT.prey[t])), ATK = T3.map(t => BT.atk[t]), HP = T3.map(t => BT.hp[t]);
function side(u) {
  const s = { atk: 1 + BT.rank.atk[u.lvl] + (u.bless ? .1 : 0), def: 1 + BT.rank.def[u.lvl] + (u.wall || 0), vs: [1, 1, 1], ar: u.arr ? 1 + BT.army.arr.ar : 1 };
  const on = r => Object.keys(r.gear).filter(k => r.gear[k]).concat(r.w[1] ? [r.w[0]] : []);
  for (const k of on(u)) { const a = BT.army[k]; if (a.def) s.def += a.def; if (a.atk) s.atk += a.atk; T3.forEach((t, i) => { if (t !== 'ar' && a[t]) s.vs[i] += a[t]; }); }
  s.skip = u.none ? 0 : 1; s.a = []; s.h0 = [];   // первый в списке сам командир
  for (const r of (u.none ? [] : [u]).concat(u.rag)) { let a = BT.rag.atk + r.lvl * .25, h = BT.rag.hp + r.lvl * 1.2; for (const k of on(r)) { a += BT.own[k][0]; h += BT.own[k][1]; } s.a.push(a); s.h0.push(h); }
  s.m0 = T3.map((t, i) => u.men[t] * HP[i]); s.m = s.m0.slice(); s.h = s.h0.slice(); s.start = mass(s); return s;
}
const mass = s => { const h = s.h; let m = s.m[0] + s.m[1] + s.m[2]; for (let i = 0; i < h.length; i++) if (h[i] > 0) m += h[i]; return m; };
const now = s => s.m.map((v, i) => Math.ceil(v / HP[i] - 1e-9));   // люди по родам
/* удар стороны a по стороне d: сколько живучести снимается с каждого рода и с рагваров, в o. only: бьёт один род, -1 все */
const pow = [0, 0, 0];
function strike(a, d, only, f, rnd, o) {
  const M = mass(d); if (M <= 0) { o[0] = o[1] = o[2] = o[3] = 0; return; } const Q = mass(a); f *= Math.pow(2 * Q / (Q + M), -BT.front);
  let all = 0; for (let t = 0; t < 3; t++) { pow[t] = 0; if (only < 0 || only === t) all += pow[t] = a.m[t] / HP[t] * ATK[t] * (t === 1 ? a.ar : 1); }
  if (only < 0) for (let i = 0; i < a.h.length; i++) if (a.h[i] > 0) all += a.a[i];
  /* урон делится по доле цели в войске; по «своей добыче» он выше в K раз */
  const k = a.atk * a.day / d.def * f * (.8 + rnd() * .4), X = BT.K - 1, m = d.m;
  for (let t = 0; t < 3; t++) o[t] = 0; for (let t = 0; t < 3; t++) { const p = PREY[t]; o[p] = m[p] / M * (all + pow[t] * X) * a.vs[p] * k; }
  o[3] = (1 - (m[0] + m[1] + m[2]) / M) * all * k;
}
function take(s, o) {
  const m = s.m, h = s.h; for (let t = 0; t < 3; t++) m[t] = Math.max(0, m[t] - o[t]);
  let x = o[3], n = 0; for (let i = 0; i < h.length; i++) if (h[i] > 0) n++;
  for (let i = h.length - 1; i >= 0 && x > 0; i--) { if (h[i] <= 0) continue; const p = Math.min(h[i], Math.max(x / n, x * .5)); h[i] -= p; x -= p; if (h[i] <= 0) n--; }
}
/* Этапы: залп лучников, удар конницы, рубка до бегства одной из сторон */
const oA = [0, 0, 0, 0], oD = [0, 0, 0, 0], day = rnd => Math.exp((rnd() + rnd() + rnd() - 1.5) * BT.luck);   // удача дня
function run(A, D, rnd, log) {
  A.day = day(rnd); D.day = day(rnd);
  const note = n => log.push([n, mass(A) / A.start, mass(D) / D.start, now(A), now(D)]);   // для показа: этап, доли сил, люди по родам
  const step = (only, f) => { strike(A, D, only, f, rnd, oD); strike(D, A, only, f, rnd, oA); take(D, oD); take(A, oA); };
  if (log) note(''); step(1, .5); if (log) note('ar'); step(2, .5); if (log) note('cv');
  let a = 1, d = 1, n = 0; do { step(-1, .8); a = mass(A) / A.start; d = mass(D) / D.start; n++; if (log && n % 2) note('cut'); } while (a > BT.flee && d > BT.flee && n < BT.rounds);
  if (log) note('end'); return a > d;
}
const sides = (u, e) => { const A = side(u), D = side(e); if (e.wall) D.def -= BT.rank.siege[u.lvl]; return [A, D]; };
function battle(u, e, rnd = Math.random, log) {
  const [A, D] = sides(u, e), win = run(A, D, rnd, log);
  const res = (s, f) => { const n = now(s); return { men: Object.fromEntries(T3.map((t, i) => [t, n[i] + Math.round((f.men[t] - n[i]) * BT.rank.tend[f.lvl])])), rag: s.h.slice(s.skip).map((h, i) => h > s.h0[i + s.skip] * .12) }; };
  return { win, a: res(A, u), d: res(D, e) };
}
/* шанс победы u в процентах. Если первые бои все кончились одинаково, исход ясен и дальше не считаем */
function odds(u, e, n = 240) {
  let s = 7, w = 0, i = 0; const r = () => (s = s * 16807 % 2147483647) / 2147483647, sure = Math.max(12, n >> 2), [A, D] = sides(u, e), back = s => { for (let i = 0; i < 3; i++) s.m[i] = s.m0[i]; for (let i = 0; i < s.h.length; i++) s.h[i] = s.h0[i]; };
  while (i < n) { back(A); back(D); w += run(A, D, r); if (++i === sure && (!w || w === i)) break; } return Math.min(97, Math.max(3, Math.round(w / i * 100)));
}
if (typeof module !== 'undefined') module.exports = { BT, battle, odds, side, mass };
