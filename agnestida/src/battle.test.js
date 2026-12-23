// node battle.test.js: проверка баланса боя
const assert = require('assert'), { BT, battle, odds } = require('../battle.js');
const mk = (sp, ar, cv, o = {}) => ({ men: { sp, ar, cv }, lvl: 1, gear: { helm: 0, chest: 0, legs: 0 }, w: ['sword', 0], rag: [], ...o });
const g = o => ({ helm: 0, chest: 0, legs: 0, ...o }), rg = (gear = {}, w = ['sword', 0], lvl = 1) => ({ lvl, gear: g(gear), w });
const show = (n, v) => console.log(n.padEnd(46), v + '%');
let bad = 0;
const N = 600, mix = o => mk(12, 12, 6, o);
const P = (n, a, b, lo, hi) => { const v = odds(a, b, N); show(n, v); if (!(v >= lo && v <= hi)) { bad++; console.log(`   ^ вне ${lo}..${hi}`); } return v; };
P('равные войска', mix(), mix(), 42, 58);
P('30 копейщиков против 30 конных', mk(30, 0, 0), mk(0, 0, 30), 58, 74);
P('30 конных против 30 лучников', mk(0, 0, 30), mk(0, 30, 0), 58, 74);
P('30 лучников против 30 копейщиков', mk(0, 30, 0), mk(30, 0, 0), 58, 74);
P('20 копейщиков против 30 конных', mk(20, 0, 0), mk(0, 0, 30), 15, 45);
for (const [n, e] of [['копейщиков', mk(30, 0, 0)], ['лучников', mk(0, 30, 0)], ['конных', mk(0, 0, 30)]]) P('10+10+10 против 30 ' + n, mk(10, 10, 10), e, 43, 60);
P('защита у стен замка', mix(), mix({ wall: BT.wall }), 15, 35);
P('на 20% больше людей', mk(14, 14, 8), mix(), 54, 66);
/* перевес плавный: 90% и больше только при двух с половиной раз */
const big = k => mk(12 * k, 12 * k, 6 * k); let was = 50; for (const [k, lo, hi] of [[1.5, 64, 78], [2, 78, 90], [2.5, 86, 95], [3, 91, 97]]) { const v = P(`войско больше в ${k} раза`, big(k), mix(), lo, hi); assert(v > was, 'шанс не растёт с перевесом'); was = v; }
P('полуторный перевес против стен замка', big(1.5), mix({ wall: BT.wall }), 36, 56);
P('тройной перевес против лучших стен', big(3), mix({ wall: BT.wall + 3 * BT.wallUp }), 62, 84);
console.log('\nвещь командира против смешанного войска (металл):');
const it = [['шлем 1', { gear: g({ helm: 1 }) }, 1], ['поножи 2 (ещё и ход)', { gear: g({ legs: 1 }) }, 2], ['нагрудник 3', { gear: g({ chest: 1 }) }, 3], ['меч 2', { w: ['sword', 1] }, 2], ['секира 2', { w: ['axe', 1] }, 2], ['копьё 1', { w: ['spear', 1] }, 1], ['стрелы 1, один бой', { arr: 1 }, 1]];
const V = it.map(([n, o, m]) => [n, P(n, mix(o), mix(), 50.5, 66), m]);
console.log('прибавка на 1 металл:', V.map(([n, v, m]) => `${n.split(' ')[0]} ${((v - 50) / m).toFixed(1)}`).join(', '));
P('секира против копейного войска', mk(18, 8, 4, { w: ['axe', 1] }), mk(20, 6, 4), 54, 75);
console.log('\nрагвары:');
P('рагвар без агнестии против +4 воинов', mix({ rag: [rg()] }), mk(14, 14, 6), 30, 70);
P('рагвар в полном доспехе против рагвара без него', mix({ rag: [rg({ helm: 1, chest: 1, legs: 1 }, ['sword', 1])] }), mix({ rag: [rg()] }), 52, 80);
P('полный доспех на командире против пустого', mix({ gear: g({ helm: 1, chest: 1, legs: 1 }), w: ['sword', 1] }), mix(), 66, 82);
P('полный доспех против войска в полтора раза больше', mix({ gear: g({ helm: 1, chest: 1, legs: 1 }), w: ['sword', 1] }), mk(18, 18, 9), 3, 60);
const r = battle(mix(), mix()); for (const s of [r.a, r.d]) for (const t in s.men) assert(s.men[t] >= 0 && s.men[t] <= 12);
let L = 0, n = 400; for (let i = 0; i < n; i++) { const r = battle(mix(), mix()), w = r.win ? r.a : r.d; L += (30 - w.men.sp - w.men.ar - w.men.cv) / 30; } console.log('потери победителя в равном бою', Math.round(L / n * 100) + '%'); assert(L / n > .28 && L / n < .65);
assert(!bad, bad + " проверок не прошло");
console.log('\nвсё сходится');
