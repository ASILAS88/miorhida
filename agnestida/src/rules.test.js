// node src/rules.test.js: кузница на расстоянии, склад города, стройка, округа, уровни
const assert = require('assert'), R = require('../rules.js'), W = R.world(require('../world.json')), { RU } = R;
const start = () => { const S = R.newGame(W); S.rnd = () => .5; return S; }, month = S => { const r = R.tick(S, W); r.done = R.carts(S, W); return r; };
/* заказ издалека: ковка 2 месяца, потом повозка в город, командир не нужен */
let S = start(), G = S.gar.yolt, u = S.units.find(u => u.lord === 'yolt'), n = 0; R.carts(S, W); u.x += 30;
assert(R.forge(S, 'f1', 'sword')); assert.equal(S.T.yolt.ag, 1); assert(!R.forge(S, 'f1', 'helm'), 'одно дело за раз');
month(S); assert(!S.carts.some(c => c.item)); let r = month(S).yolt; assert.deepEqual(r.made, ['sword']); assert(S.carts.some(c => c.item === 'sword' && c.to === 'yolt')); assert(!S.jobs.f1);
while (!G.store.length) { month(S); assert(++n < 4); } assert.deepEqual(G.store, ['sword']); console.log('меч в городе через месяцев:', 2 + n);
u.bag.push(...G.store.splice(0)); u.w = ['axe', 1]; R.wear(u.bag, u, 0, true); assert.deepEqual([u.w, u.bag], [['sword', 1], ['axe']]);
/* перехват: вещь попадает в сумку того, кто ограбил */
S.T.yolt.ag = 5; R.forge(S, 'f1', 'helm'); month(S); const c = S.carts.find(c => c.item), foe = S.units.find(u => u.lord === 'khon'); R.rob(S, foe, c); assert.deepEqual(foe.bag, ['helm']); assert(!S.carts.includes(c));
/* рудник сменил хозяина: повозка нового не ждёт, пока доедет чужая */
{ const s = start(); month(s); s.ore.m1 = 2; assert(s.carts.some(c => c.mine === 'm1')); s.own.m1 = 'montan'; R.carts(s, W); assert(s.carts.some(c => c.mine === 'm1' && c.h === 'montan')); }
/* новый командир появляется у ворот и сразу числится в замке */
{ const s = start(); s.T.yolt.go = 99; const u = s.units[0], v = R.promote(s, W, u, 0); assert.equal(R.homeAt(s, W, v), 'yolt'); }
/* в осаждённый город повозка не въезжает */
R.forge(S, 'f1', 'helm'); month(S); S.siege.yolt = { by: 'khon', turn: S.turn }; const k = S.carts.find(c => c.item); [1, 2, 3].forEach(() => R.carts(S, W)); assert(S.carts.includes(k)); delete S.siege.yolt;
/* стройка: одна в месяц, стены до 3, остальное до 2, плата сразу */
S = start(); Object.assign(S.T.yolt, { go: 500, br: 500, ho: 500, ag: 50 }); assert(R.build(S, 'yolt', 'go')); assert.equal(S.T.yolt.br, 500 - RU.build.go[0].br); assert(!R.build(S, 'yolt', 'wall'), 'вторая стройка в тот же месяц');
for (const b in RU.build) for (let i = 0; i < 5; i++) { S.turn++; R.build(S, 'yolt', b); } assert.deepEqual(S.gar.yolt.b, { wall: 3, go: 2, br: 2, ho: 2 });
/* прибавка второго уровня: за 10 месяцев ровно её доля от того, что даёт округа */
const base = R.income(S, 'yolt'); assert(Math.abs(base.up.br - base.br * R.RU.gain.br[2]) < 1e-9); const b0 = S.T.yolt.br; for (let i = 0; i < 10; i++) R.tick(S, W); assert(Math.abs(S.T.yolt.br - b0 - base.br * 10 * (1 + R.RU.gain.br[2])) <= 1);
/* чужой город прибавки округе не даёт */
S.own.v2 = 'yolt'; const up0 = R.income(S, 'yolt').up.go; S.gar.montan.b.go = 2; assert.equal(R.income(S, 'yolt').up.go, up0);
/* уровни: командир растёт быстрее, выше седьмого нельзя */
const a = { lvl: 1, xp: 0, n: 'к' }, q = { lvl: 1, xp: 0, n: 'р' }; for (let i = 0; i < 10; i++) R.learn(a, [q], true); console.log('после 10 побед: командир', a.lvl, 'рагвар', q.lvl); assert(a.lvl > q.lvl); let w = 10; while (a.lvl < 7) { R.learn(a, [q], true); w++; } for (let i = 0; i < 99; i++) R.learn(a, [q], true); assert.deepEqual([a.lvl, a.xp, q.lvl], [7, 0, 7]); console.log('до седьмого уровня командиру побед:', w);
/* партия прежнего вида (v1) поднимается до нового и играется дальше */
const o = start(); o.v = 1; for (const h of R.HOUSES) { Object.assign(o.T[h], { store: [], job: null }); delete o.T[h].acc; for (const k of ['store', 'b', 'built']) delete o.gar[h][k]; } delete o.jobs; o.units.forEach(u => { delete u.bag; u.lvl = 9; }); o.T.yolt.store = ['helm']; o.T.yolt.job = ['sword', 0, 2];
const L = R.lift(JSON.parse(JSON.stringify(o))); L.rnd = () => .5; assert.deepEqual([L.v, L.gar.yolt.store, L.jobs.f1, L.units[0].lvl], [R.SAVE, ['helm'], ['sword', 0, 2], 7]); for (let i = 0; i < 12; i++) { month(L); for (const h of R.HOUSES) for (const e of R.aiMonth(L, W, h)); }
/* второй вид: построенная плавильня исчезает, цена обоих уровней возвращается */
const o2 = start(), c0 = { ...o2.T.yolt }; o2.v = 2; for (const h of R.HOUSES) { o2.gar[h].b.ag = h === 'yolt' ? 2 : 0; o2.T[h].acc.ag = 0; } R.lift(o2); assert.deepEqual([o2.v, o2.T.yolt.go - c0.go, o2.T.yolt.br - c0.br, 'ag' in o2.gar.yolt.b, 'ag' in o2.T.yolt.acc], [R.SAVE, 46, 32, false, false]);
console.log('округа Йольта:', Object.keys(R.AREA).filter(k => R.AREA[k] === 'yolt').join(' ')); for (const h of R.HOUSES) { const i = R.income(start(), h); console.log(h.padEnd(7), 'золото', i.go, 'бронза', i.br, 'лошади', i.ho, 'руда', i.ore, 'округа', Object.keys(R.AREA).filter(k => R.AREA[k] === h).join(' ')); }
console.log('всё сходится');
