/* Бой. Один и тот же расчёт считает шансы, проводит бой и проверяется тестом battle.test.js.
   Войско: {men:{sp,ar,cv}, lvl, gear:{helm,chest,legs}, w:[вид,агнестия], rag:[{lvl,gear,w}], arr, bless, wall, none}  wall: обороняется в замке, none: без командира, один гарнизон */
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
  lvl: .03, luck: .4, wall: .8, flee: .35, rounds: 12
};
function side(u) {
  const b = { atk: 1 + u.lvl * BT.lvl + (u.bless ? .1 : 0), def: 1 + u.lvl * BT.lvl + (u.wall ? BT.wall : 0), vs: { sp: 1, ar: 1, cv: 1, rg: 1 }, ar: u.arr ? 1 + BT.army.arr.ar : 1 };
  const on = Object.keys(u.gear).filter(k => u.gear[k]).concat(u.w[1] ? [u.w[0]] : []);
  for (const k of on) { const a = BT.army[k]; if (a.def) b.def += a.def; if (a.atk) b.atk += a.atk; for (const t of ['sp', 'cv']) if (a[t]) b.vs[t] += a[t]; }
  const hero = r => { const it = Object.keys(r.gear).filter(k => r.gear[k]).concat(r.w[1] ? [r.w[0]] : []); let a = BT.rag.atk + r.lvl * .25, h = BT.rag.hp + r.lvl * 1.2; for (const k of it) { a += BT.own[k][0]; h += BT.own[k][1]; } return { a, h, h0: h }; };
  const s = { b, men: {}, rg: (u.none ? [] : [u]).concat(u.rag).map(hero), skip: u.none ? 0 : 1 };
  for (const t of ['sp', 'ar', 'cv']) s.men[t] = u.men[t] * BT.hp[t];
  s.start = mass(s); return s;
}
const cnt = (s, t) => s.men[t] / BT.hp[t];
const mass = s => s.men.sp + s.men.ar + s.men.cv + s.rg.reduce((a, r) => a + Math.max(0, r.h), 0);
/* удар стороны a по стороне d: сколько здоровья снимается с каждого рода */
function strike(a, d, only, f, rnd) {
  const out = { sp: 0, ar: 0, cv: 0, rg: 0 }, M = mass(d); if (M <= 0) return out;
  const share = { sp: d.men.sp / M, ar: d.men.ar / M, cv: d.men.cv / M }; share.rg = 1 - share.sp - share.ar - share.cv;
  const hit = (pow, prey) => { for (const t in out) out[t] += pow * share[t] * (t === prey ? BT.K : 1) * a.b.vs[t]; };
  for (const t of ['sp', 'ar', 'cv']) if (!only || only === t) hit(cnt(a, t) * BT.atk[t] * (t === 'ar' ? a.b.ar : 1), BT.prey[t]);
  if (!only) hit(a.rg.reduce((s, r) => s + (r.h > 0 ? r.a : 0), 0));
  const k = a.b.atk / d.b.def * f * (.8 + rnd() * .4); for (const t in out) out[t] *= k; return out;
}
function take(s, h) {
  for (const t of ['sp', 'ar', 'cv']) s.men[t] = Math.max(0, s.men[t] - h[t]);
  let x = h.rg; for (const r of s.rg.slice().reverse()) if (r.h > 0 && x > 0) { const n = s.rg.filter(q => q.h > 0).length, p = Math.min(r.h, Math.max(x / n, x * .5)); r.h -= p; x -= p; }
}
/* Этапы: залп лучников, удар конницы, рубка до бегства одной из сторон */
function battle(u, e, rnd = Math.random, log) {
  const A = side(u), D = side(e); A.b.atk *= 1 + (rnd() * 2 - 1) * BT.luck; D.b.atk *= 1 + (rnd() * 2 - 1) * BT.luck;  // удача дня
  const note = n => log && log.push([n, mass(A) / A.start, mass(D) / D.start]);
  const step = (only, f) => { const x = strike(A, D, only, f, rnd), y = strike(D, A, only, f, rnd); take(D, x); take(A, y); };
  step("ar", .5); note('Залп лучников'); step("cv", .5); note('Удар конницы');
  let a = 1, d = 1, n = 0; do { step(null, .8); a = mass(A) / A.start; d = mass(D) / D.start; n++; if (n % 2) note('Рубка'); } while (a > BT.flee && d > BT.flee && n < BT.rounds);
  const win = a - d > 0, res = s => ({ men: Object.fromEntries(['sp', 'ar', 'cv'].map(t => [t, Math.min(Math.ceil(cnt(s, t) - 1e-9))])), rag: s.rg.slice(s.skip).map(r => r.h > r.h0 * .12) });
  note(win ? 'Враг бежит' : 'Твои бегут'); return { win, a: res(A), d: res(D) };
}
function odds(u, e, n = 240) { let s = 7, w = 0; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) w += battle(u, e, r).win; return Math.min(97, Math.max(3, Math.round(w / n * 100))); }
if (typeof module !== 'undefined') module.exports = { BT, battle, odds, side, mass };
