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
  army: { helm: { def: .05 }, chest: { def: .19 }, legs: { def: .09 }, sword: { atk: .10 }, axe: { sp: .25 }, spear: { cv: .2 }, arr: { ar: .2 } },
  luck: .4, wall: .65, wallUp: .12, flee: .35, rounds: 12,
  /* что даёт командир войску с уровня 1 по 7 (индекс: уровень). Сам рагвар с каждым уровнем дерётся сильнее (см. hero) */
  rank: { atk: [0, 0, .05, .05, .05, .05, .05, .1], def: [0, 0, 0, 0, .06, .06, .06, .11], mv: [0, 0, 0, 4, 4, 4, 4, 4], tend: [0, 0, 0, 0, 0, .15, .15, .15], siege: [0, 0, 0, 0, 0, 0, .15, .15] }
};
function side(u) {
  const b = { atk: 1 + BT.rank.atk[u.lvl] + (u.bless ? .1 : 0), def: 1 + BT.rank.def[u.lvl] + (u.wall || 0), vs: { sp: 1, ar: 1, cv: 1, rg: 1 }, ar: u.arr ? 1 + BT.army.arr.ar : 1 };
  const on = Object.keys(u.gear).filter(k => u.gear[k]).concat(u.w[1] ? [u.w[0]] : []);
  for (const k of on) { const a = BT.army[k]; if (a.def) b.def += a.def; if (a.atk) b.atk += a.atk; for (const t of ['sp', 'cv']) if (a[t]) b.vs[t] += a[t]; }
  const hero = r => { const it = Object.keys(r.gear).filter(k => r.gear[k]).concat(r.w[1] ? [r.w[0]] : []); let a = BT.rag.atk + r.lvl * .25, h = BT.rag.hp + r.lvl * 1.2; for (const k of it) { a += BT.own[k][0]; h += BT.own[k][1]; } return { a, h, h0: h }; };
  const s = { b, men: {}, rg: (u.none ? [] : [u]).concat(u.rag).map(hero), skip: u.none ? 0 : 1 };
  for (const t of ['sp', 'ar', 'cv']) s.men[t] = u.men[t] * BT.hp[t];
  s.start = mass(s); return s;
}
const cnt = (s, t) => s.men[t] / BT.hp[t];
const mass = s => { let m = s.men.sp + s.men.ar + s.men.cv; for (const r of s.rg) if (r.h > 0) m += r.h; return m; };
/* удар стороны a по стороне d: сколько здоровья снимается с каждого рода. Считается тысячи раз за месяц, поэтому без лишних объектов */
const T3 = ['sp', 'ar', 'cv'];
function strike(a, d, only, f, rnd) {
  const M = mass(d); if (M <= 0) return { sp: 0, ar: 0, cv: 0, rg: 0 };
  let all = 0; const pow = { sp: 0, ar: 0, cv: 0 };
  for (const t of T3) if (!only || only === t) all += pow[t] = cnt(a, t) * BT.atk[t] * (t === 'ar' ? a.b.ar : 1);
  if (!only) for (const r of a.rg) if (r.h > 0) all += r.a;
  /* урон делится по доле цели в войске; по «своей добыче» он выше в K раз */
  const k = a.b.atk / d.b.def * f * (.8 + rnd() * .4), X = BT.K - 1, m = d.men, v = a.b.vs;
  return { sp: m.sp / M * (all + pow.ar * X) * v.sp * k, ar: m.ar / M * (all + pow.cv * X) * v.ar * k, cv: m.cv / M * (all + pow.sp * X) * v.cv * k, rg: (1 - (m.sp + m.ar + m.cv) / M) * all * v.rg * k };
}
function take(s, h) {
  for (const t of T3) s.men[t] = Math.max(0, s.men[t] - h[t]);
  let x = h.rg, n = 0; for (const r of s.rg) if (r.h > 0) n++;
  for (let i = s.rg.length - 1; i >= 0 && x > 0; i--) { const r = s.rg[i]; if (r.h <= 0) continue; const p = Math.min(r.h, Math.max(x / n, x * .5)); r.h -= p; x -= p; if (r.h <= 0) n--; }
}
/* Этапы: залп лучников, удар конницы, рубка до бегства одной из сторон */
function battle(u, e, rnd = Math.random, log) {
  const A = side(u), D = side(e); if (e.wall) D.b.def -= BT.rank.siege[u.lvl]; A.b.atk *= 1 + (rnd() * 2 - 1) * BT.luck; D.b.atk *= 1 + (rnd() * 2 - 1) * BT.luck;  // удача дня
  const note = n => log && log.push([n, mass(A) / A.start, mass(D) / D.start]);
  const step = (only, f) => { const x = strike(A, D, only, f, rnd), y = strike(D, A, only, f, rnd); take(D, x); take(A, y); };
  step("ar", .5); note('Залп лучников'); step("cv", .5); note('Удар конницы');
  let a = 1, d = 1, n = 0; do { step(null, .8); a = mass(A) / A.start; d = mass(D) / D.start; n++; if (n % 2) note('Рубка'); } while (a > BT.flee && d > BT.flee && n < BT.rounds);
  const win = a - d > 0, res = (s, f) => ({ men: Object.fromEntries(['sp', 'ar', 'cv'].map(t => { const n = Math.ceil(cnt(s, t) - 1e-9); return [t, n + Math.round((f.men[t] - n) * BT.rank.tend[f.lvl])]; })), rag: s.rg.slice(s.skip).map(r => r.h > r.h0 * .12) });
  note(win ? 'Враг бежит' : 'Твои бегут'); return { win, a: res(A, u), d: res(D, e) };
}
/* шанс победы u в процентах. Если первые бои все кончились одинаково, исход ясен и дальше не считаем */
function odds(u, e, n = 240) { let s = 7, w = 0, i = 0; const r = () => (s = s * 16807 % 2147483647) / 2147483647, sure = Math.max(12, n >> 2); while (i < n) { w += battle(u, e, r).win; if (++i === sure && (!w || w === i)) break; } return Math.min(97, Math.max(3, Math.round(w / i * 100))); }
if (typeof module !== 'undefined') module.exports = { BT, battle, odds, side, mass };
