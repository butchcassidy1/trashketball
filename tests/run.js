// Run with: node tests/run.js
const assert = require('assert');
require('../js/math.js'); require('../js/trivia.js'); require('../js/game.js');
const { TBMath: M, TBTrivia: T, TBGame: G } = globalThis;
const num = t => { t = t.replace(/\u2212/g, '-').replace(/ or .*/, '').replace(/ \(.*/, '').replace(/[$%°].*$|[a-z ]+$/gi, m => ''); const f = t.match(/^(-?)\{(\d+)\/(\d+)\}$/); return f ? (f[1] ? -1 : 1) * f[2] / f[3] : +t; };
// independently turn a printed expression back into arithmetic
const calc = t => { let e = t.replace(/\u2212/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\{(\d+)\/(\d+)\}/g, '($1/$2)').replace(/\|([^|]+)\|/g, (m, i) => `Math.abs(${i})`).replace(/(\d)Math/g, '$1*Math').replace(/(\d)\(/g, '$1*(').replace(/(\([^()]*\)|\d+)\^(\d)/g, 'Math.pow($1,$2)').replace(/\(\((-?)\((\d+)\/(\d+)\)\)\)/g, '($1$2/$3)'); return eval(e.replace(/- -/g, '-(-1)*').replace(/--/g, '- -')); };
const near = (a, b, m) => assert(Math.abs(a - b) < 1e-3, `${m}: ${a} vs ${b}`);
let checked = {};
for (const t of M.topics) for (const d of [1, 2, 3]) for (let i = 0; i < 1500; i++) {
  const r = M.make(t.id, d), m = `${t.id}/${d}: ${r.q} => ${r.a}`;
  assert(!/NaN|undefined|Infinity|null|\u2212\u2212|\d\.\d{5}/.test(r.q + r.a + JSON.stringify(r.fig || '')), m); assert(r.a && r.q, m);
  let x; const hit = () => checked[t.id + d] = 1;
  if ((x = r.q.match(/^(.*) = \?$/))) { near(calc(x[1]), num(r.a), m); hit(); }
  else if ((x = r.q.match(/^Evaluate ([^x]*)$/)) ) { near(calc(x[1]), num(r.a), m); hit(); }
  else if ((x = r.q.match(/What is (.*\^\d)\?/)) && !/\u2212\d+\^/.test(x[1].replace(/\(.*?\)/g, ''))) { const y = x[1].match(/^\((\u2212?)\{(\d+)\/(\d+)\}\)\^(\d)$/); near(y ? ((y[1] ? -1 : 1) * y[2] / y[3]) ** y[4] : calc(x[1]), num(r.a), m); hit(); }
  else if ((x = r.q.match(/^Solve: +(.*) (=|<|>|≤|≥) (\S+)$/))) {
    const f = v => { let e = x[1].replace(/\{x\/(\d+)\}/, `(${v})/$1`).replace(/\u2212x/, `-1*(${v})`).replace(/(\d)x/, `$1*(${v})`).replace(/x/, `(${v})`).replace(/\u2212/g, '-').replace(/(\d)\(\(/, '$1*(('); return eval(e); };
    const s = r.a.match(/x (\S+) (\S+)/), v = num(s[2]), R = num(x[3]);
    near(f(v), R, m);
    if (x[2] !== '=') { const c = { '<': (a, b) => a < b, '>': (a, b) => a > b, '≤': (a, b) => a <= b, '≥': (a, b) => a >= b }; for (const w of [v - 1, v, v + 1]) assert.strictEqual(c[x[2]](f(w), R), c[s[1]](w, v), m); }
    hit();
  }
}
console.log('math: ok,', M.topics.length, 'topics; re-solved independently:', Object.keys(checked).join(' '));

assert.strictEqual(new Set(T.all.map(q => q.q)).size, T.all.length); for (const q of T.all) assert(q.q && q.a && [1, 2, 3].includes(q.d) && q.q.length < 130, q.q);
for (const c of T.cats) for (const d of [1, 2, 3]) assert.strictEqual(T.all.filter(q => q.topic === c && q.d === d).length, 10, c + d);
console.log('trivia: ok,', T.all.length);

const pool = { math: ['equations'], trivia: ['Food'], mine: ['U1'], diffs: [2, 3] }, bank = [{ id: 'a', q: 'Q', a: 'SECRET', d: 2, unit: 'U1' }];
const Q = d => ({ q: 'Q', a: 'SECRET', d, label: 'x' });
const mk = o => G.deal(G.create({ solo: false, sides: [{ name: 'A', members: ['m1', 'm2'] }, { name: 'B', members: ['m3'] }], timer: 0, end: { type: 'none' }, pool, ...o }), Q(3), Q(1));
let g = mk(); const sc = () => g.sides.map(s => s.score).join();
assert(!JSON.stringify(G.publicView(g)).includes('SECRET'));
G.call(g, 's0'); G.right(g); assert.strictEqual(sc(), '3,0'); G.shoot(g, 5, true); assert.strictEqual(sc(), '8,0'); assert.strictEqual(g.phase, 'done');
G.deal(g, Q(2), Q(1)); G.call(g, 's0'); G.wrong(g); assert.strictEqual(sc(), '6,0'); assert.strictEqual(g.phase, 'steal');
assert(!JSON.stringify(G.publicView(g)).includes('SECRET'), 'answer hidden during steal');
G.call(g, 's0'); assert.strictEqual(g.phase, 'steal', 'cannot steal own miss'); G.call(g, 's1'); G.wrong(g); assert.strictEqual(sc(), '6,0', 'wrong steal is free'); assert.strictEqual(g.phase, 'done');
G.deal(g, Q(3), null); G.call(g, 's1'); G.wrong(g); assert.strictEqual(sc(), '6,0', 'never below 0'); G.call(g, 's0'); G.right(g); G.shoot(g, 2, false); assert.strictEqual(sc(), '9,0', 'steal pays, miss free');
g = mk({ end: { type: 'questions', val: 1 } }); assert(!G.endReached(g)); G.pass(g); assert(G.endReached(g));
g = mk({ end: { type: 'score', val: 5 } }); G.call(g, 's0'); G.right(g); assert(!G.endReached(g)); G.shoot(g, 2, true); assert(G.endReached(g));
g = mk({ end: { type: 'time', val: 5 } }); assert(!G.endReached(g, 3)); assert(G.endReached(g, 0));
g = mk(); const seenP = new Set(); for (let i = 0; i < 3; i++) { G.random(g); seenP.add(g.who); G.uncall(g); } assert.strictEqual(seenP.size, 3, 'picker has no early repeats');
const seen = new Set(), kinds = {}; for (let i = 0; i < 3000; i++) { const q = G.draw(pool, bank, seen); assert(pool.diffs.includes(q.d)); kinds[q.src] = 1; } assert.strictEqual(Object.keys(kinds).length, 3);
const s2 = new Set(), got = new Set(); for (let i = 0; i < 20; i++) got.add(G.draw({ ...pool, math: [], mine: [] }, [], s2).q); assert.strictEqual(got.size, 20, 'trivia does not repeat');
assert.strictEqual(G.draw({ math: [], trivia: [], mine: [], diffs: [1] }, [], seen), null);
console.log('rules: ok');
if (process.argv[2]) for (const t of M.topics) for (const d of [1, 2, 3]) for (let i = 0; i < 2; i++) { const r = M.make(t.id, d); console.log(`${t.id}/${d}: ${r.q}  =>  ${r.a} ${r.fig ? JSON.stringify(r.fig) : ''}`); }
