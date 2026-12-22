// Math question generators, matched to the 2022 Oklahoma Academic Standards for grade 7.
// Every generator takes a difficulty (1-3) and works its answer out from the same numbers it asks about.
// Text markup: {3/4} is a stacked fraction, x^2 is an exponent.
(function (root) {
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[ri(0, a.length - 1)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nz = (a, b) => { let n; do n = ri(a, b); while (n === 0); return n; };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const M = '\u2212';
  // number to text: tidy decimals, true minus sign
  const s = n => { const v = +(+n).toFixed(4); return (v < 0 ? M : '') + Math.abs(v); };
  const p = n => n < 0 ? '(' + s(n) + ')' : s(n);
  const money = n => '$' + (Number.isInteger(+n.toFixed(2)) ? n.toFixed(0) : n.toFixed(2));
  const fr = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? s(n) : (n < 0 ? M : '') + '{' + Math.abs(n) + '/' + d + '}'; };
  const pfr = (n, d) => n * d < 0 ? '(' + fr(n, d) + ')' : fr(n, d);
  // a fraction answer, with the mixed number too when there is one
  const frAns = (n, d) => {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1; n /= g; d /= g;
    const a = Math.abs(n);
    return d > 1 && a > d ? fr(n, d) + ' or ' + (n < 0 ? M : '') + Math.floor(a / d) + ' {' + a % d + '/' + d + '}' : fr(n, d);
  };
  const lin = (a, v, b) => (a === 1 ? '' : a === -1 ? M : s(a)) + v + (b ? (b < 0 ? ' ' + M + ' ' : ' + ') + s(Math.abs(b)) : '');
  const NAMES = ['Ava', 'Leo', 'Maya', 'Eli', 'Zoe', 'Owen', 'Nia', 'Sam', 'Ruby', 'Max'];

  const T = [];
  const add = (id, strand, code, label, fn) => T.push({ id, strand, code, label, fn });
  const N = 'Numbers and operations', A = 'Algebra', G = 'Geometry and measurement', D = 'Data and probability';

  add('compare', N, '7.N.1.1', 'Compare and order rational numbers', d => {
    if (d === 1) {
      const w = ri(1, 9), a = ri(1, 8), b = ri(a + 1, 9);
      return { q: `Which is greater: ${shuffle([s(-(w + a / 10)), s(-(w + b / 10))]).join(' or ')}?`, a: s(-(w + a / 10)) };
    }
    if (d === 2) {
      const [n, m] = pick([[3, 4], [1, 4], [2, 5], [3, 5], [4, 5], [1, 2], [3, 8], [5, 8]]), v = n / m;
      const o = +(v + pick([-1, 1]) * pick([.05, .1])).toFixed(3), sg = pick([1, -1]);
      return { q: `Which is greater: ${shuffle([fr(sg * n, m), s(sg * o)]).join(' or ')}?`, a: (sg * v > sg * o) ? fr(sg * n, m) : s(sg * o) };
    }
    const fs = shuffle([[1, 2], [3, 4], [1, 4], [2, 5], [4, 5], [7, 10]]).slice(0, 2);
    const items = [[fr(-fs[0][0], fs[0][1]), -fs[0][0] / fs[0][1]], [fr(fs[1][0], fs[1][1]), fs[1][0] / fs[1][1]]];
    const used = items.map(i => i[1]);
    const other = (sg, f) => { let v; do v = sg * ri(11, 94) / 100; while (used.some(u => Math.abs(u - v) < .02)); used.push(v); items.push([f(v), v]); };
    other(-1, s); other(1, v => Math.round(v * 100) + '%');
    return { q: `Put these in order from least to greatest: ${shuffle(items).map(i => i[0]).join(',  ')}`, a: items.slice().sort((x, y) => x[1] - y[1]).map(i => i[0]).join(',  ') };
  });
  add('convert', N, '7.N.1.2', 'Fractions, decimals and percents', d => {
    if (d === 1) { const m = pick([2, 4, 5, 10]); let n; do n = ri(1, m - 1); while (gcd(n, m) > 1); return pick([{ q: `Write ${fr(n, m)} as a percent.`, a: s(100 * n / m) + '%' }, { q: `Write ${s(n / m)} as a fraction in simplest form.`, a: fr(n, m) }]); }
    if (d === 2) { const m = pick([8, 20, 25]); let n; do n = ri(1, m - 1); while (gcd(n, m) > 1); return m === 8 || Math.random() < .5 ? { q: `Write ${fr(n, m)} as a decimal.`, a: s(n / m) } : { q: `Write ${s(100 * n / m)}% as a fraction in simplest form.`, a: fr(n, m) }; }
    if (Math.random() < .5) { const n = pick([1, 2, 4, 5, 7, 8]); return { q: `Write ${fr(n, 9)} as a repeating decimal.`, a: `0.${n}${n}${n}… (the ${n} repeats)` }; }
    const n = ri(1, 10), r = String(9 * n).padStart(2, '0'); return { q: `Write ${fr(n, 11)} as a repeating decimal.`, a: `0.${r}${r}… (the ${r} repeats)` };
  });
  add('absolute', N, '7.N.1', 'Absolute value', d => {
    if (d === 1) { const n = ri(2, 60); return { q: `What is |${s(-n)}|?`, a: s(n) }; }
    if (d === 2) { const a = -ri(3, 20), b = nz(-15, 15); return pick([{ q: `Evaluate |${s(a)}| ${M} |${s(b)}|`, a: s(Math.abs(a) - Math.abs(b)) }, { q: `Evaluate |${s(a)}| + |${s(b)}|`, a: s(Math.abs(a) + Math.abs(b)) }]); }
    if (Math.random() < .5) { const a = -ri(3, 20), b = ri(3, 20); return { q: `How far apart are ${s(a)} and ${s(b)} on a number line?`, a: s(b - a) + ' units' }; }
    const a = ri(1, 9), b = ri(a + 1, 18), k = ri(2, 5); return { q: `Evaluate ${M}${k}|${a} ${M} ${b}|`, a: s(-k * (b - a)) };
  });
  add('intadd', N, '7.N.2', 'Add and subtract integers', d => {
    const L = [0, 12, 40, 30][d];
    if (d < 3) { const a = d === 1 ? nz(-L, L) : -ri(5, L), b = nz(-L, L), sub = Math.random() < .5; return { q: `${s(a)} ${sub ? M : '+'} ${p(b)} = ?`, a: s(sub ? a - b : a + b) }; }
    if (Math.random() < .4) { const a = -ri(5, 20), up = ri(10, 30), dn = ri(5, 25); return { q: `The temperature was ${s(a)}°F. It rose ${up}°, then dropped ${dn}°. What is the temperature now?`, a: s(a + up - dn) + '°F' }; }
    const a = -ri(5, L), b = -ri(2, L), c = nz(-L, L); return { q: `${s(a)} ${M} ${p(b)} + ${p(c)} = ?`, a: s(a - b + c) };
  });
  add('intmul', N, '7.N.2', 'Multiply and divide integers', d => {
    if (d < 3) { const L = d === 1 ? 9 : 15, a = pick([-1, 1]) * ri(2, L), b = pick([-1, 1]) * ri(2, d === 1 ? 9 : 12); return Math.random() < .5 ? { q: `${s(a)} × ${p(b)} = ?`, a: s(a * b) } : { q: `${s(a * b)} ÷ ${p(b)} = ?`, a: s(a) }; }
    const a = -ri(2, 9), b = nz(-6, 6), c = -ri(2, 5); return Math.random() < .5 ? { q: `${s(a)} × ${p(b)} × ${p(c)} = ?`, a: s(a * b * c) } : { q: `${s(a * b * c)} ÷ ${p(b)} ÷ ${p(c)} = ?`, a: s(a) };
  });
  add('rational', N, '7.N.2', 'Operations with fractions and decimals', d => {
    if (d === 1) { const a = nz(-90, 90) / 10, b = nz(-90, 90) / 10, sub = Math.random() < .5; return { q: `${s(a)} ${sub ? M : '+'} ${p(b)} = ?`, a: s(sub ? a - b : a + b) }; }
    const f = () => { let m = pick([2, 3, 4, 5, 6, 8]), n; do n = ri(1, m - 1); while (gcd(n, m) > 1); return [pick([1, -1]) * n, m]; };
    const [a, b] = f(), [c, e] = f();
    if (d === 2) return pick([{ q: `${fr(a, b)} × ${pfr(c, e)} = ?`, a: frAns(a * c, b * e) }, { q: `${fr(a, b)} + ${pfr(c, e)} = ?`, a: frAns(a * e + c * b, b * e) }]);
    return pick([{ q: `${fr(a, b)} ÷ ${pfr(c, e)} = ?`, a: frAns(a * e, b * c) }, { q: `${fr(a, b)} ${M} ${pfr(c, e)} = ?`, a: frAns(a * e - c * b, b * e) }]);
  });
  add('exponents', N, '7.N.2.4', 'Exponents', d => {
    if (d === 1) { const [b, e] = pick([[2, 3], [2, 4], [3, 3], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 3], [4, 3], [12, 2], [11, 2]]); return { q: `What is ${b}^${e}?`, a: s(b ** e) }; }
    if (d === 2) { const [b, e] = pick([[2, 3], [2, 4], [2, 5], [3, 3], [3, 4], [5, 3], [4, 3], [6, 2], [9, 2], [10, 3]]); return { q: `What is (${M}${b})^${e}?`, a: s((-b) ** e) }; }
    if (Math.random() < .5) { const b = ri(2, 12); return { q: `Careful! What is ${M}${b}^2?`, a: `${s(-(b * b))} (square first, then make it negative)` }; }
    const [n, m] = pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [1, 3], [4, 5]]), e = ri(2, 3), sg = pick([1, -1]);
    return { q: `What is (${fr(sg * n, m)})^${e}?`, a: fr((sg * n) ** e, m ** e) };
  });

  const story = [
    k => ({ q: `${pick(NAMES)} reads ${k.r * k.a} pages in ${k.a} hours. At that rate, how many pages in ${k.b} hours?`, u: ' pages' }),
    k => ({ q: `A car travels ${10 * k.r * k.a} miles in ${k.a} hours. At that speed, how far does it go in ${k.b} hours?`, u: ' miles', m: 10 }),
    k => ({ q: `${k.a} tickets cost $${k.r * k.a}. At that price, how much do ${k.b} tickets cost?`, u: '', pre: '$' })
  ];
  add('unitrate', A, '7.A.2.1', 'Unit rates and proportional relationships', d => {
    if (d === 1) { const a = ri(2, 9), r = ri(2, 12); return pick([{ q: `${a} notebooks cost $${a * r}. What is the price of one notebook?`, a: '$' + r }, { q: `${pick(NAMES)} types ${a * r * 5} words in ${a} minutes. How many words per minute is that?`, a: `${r * 5} words per minute` }]); }
    if (d === 2) { const k = ri(2, 9), xs = shuffle([2, 3, 4, 5, 6, 7]).slice(0, 3).sort((a, b) => a - b); return { q: `A table shows x = ${xs.join(', ')} and y = ${xs.map(x => x * k).join(', ')}. What is the constant of proportionality (y ÷ x)?`, a: s(k) }; }
    if (Math.random() < .5) { const k = ri(3, 9) + .5, x = 2 * ri(2, 6); return { q: `y is proportional to x. When x = ${x}, y = ${s(k * x)}. Write an equation for y.`, a: `y = ${s(k)}x` }; }
    const a = ri(3, 6), b = a + ri(1, 3), ca = ri(20, 45), cb = ca + pick([-10, 10, 5, -5]);
    return { q: `Store A sells ${a} pounds of grapes for ${money(ca * a / 10)}. Store B sells ${b} pounds for ${money(cb * b / 10)}. Which store has the lower price per pound, and what is it?`, a: ca < cb ? `Store A, ${money(ca / 10)} per pound` : `Store B, ${money(cb / 10)} per pound` };
  });
  add('proportion', A, '7.A.2.3', 'Solve proportions and ratios', d => {
    if (d === 1) { const a = ri(1, 7), b = ri(a + 1, 9), k = ri(2, 9); return { q: `Solve for x:  {${a}/${b}} = {x/${b * k}}`, a: `x = ${a * k}` }; }
    if (d === 2) { const k = { r: ri(3, 12), a: ri(2, 5), b: ri(6, 12) }, t = pick(story)(k); return { q: t.q, a: (t.pre || '') + k.r * k.b * (t.m || 1) + t.u }; }
    const a = ri(2, 5), b = pick([1, 3, 4, 7].filter(x => gcd(x, a) === 1 && x !== a)), k = ri(3, 12);
    return { q: `The ratio of cats to dogs at a shelter is ${a} to ${b}. There are ${(a + b) * k} cats and dogs in all. How many are cats?`, a: `${a * k} cats` };
  });
  add('percent', A, '7.A.2.2', 'Percents: discounts, tips and change', d => {
    if (d === 1) { const pc = pick([10, 20, 25, 50, 75]), n = 20 * ri(1, 12); return { q: `What is ${pc}% of ${n}?`, a: s(pc * n / 100) }; }
    if (d === 2) {
      const pc = pick([10, 15, 20, 25, 30, 40]), n = 20 * ri(1, 6);
      return pick([{ q: `A $${n} jacket is ${pc}% off. What is the sale price?`, a: money(n * (100 - pc) / 100) }, { q: `Dinner costs $${n}. You leave a ${pick([15, 20])}% tip. What is the total?`, tip: 1 }].map(o => { if (!o.tip) return o; const t = +o.q.match(/(\d+)% tip/)[1]; return { q: o.q, a: money(n * (100 + t) / 100) }; }));
    }
    const pc = pick([10, 20, 25, 40, 50]), n = 20 * ri(1, 10), up = Math.random() < .5;
    if (Math.random() < .5) return { q: `A price ${up ? 'goes up' : 'drops'} from $${n} to ${money(n * (100 + (up ? pc : -pc)) / 100)}. What is the percent ${up ? 'increase' : 'decrease'}?`, a: pc + '%' };
    return { q: `After a ${pc}% discount, a game costs ${money(n * (100 - pc) / 100)}. What was the original price?`, a: money(n) };
  });
  add('equations', A, '7.A.3.1', 'Solve equations', d => {
    if (d === 1) { const x = ri(2, 15), a = ri(2, 9), b = nz(-12, 20); return { q: `Solve:  ${lin(a, 'x', b)} = ${s(a * x + b)}`, a: `x = ${s(x)}` }; }
    if (d === 2) { const x = nz(-12, 12); if (Math.random() < .5) { const a = pick([-1, 1]) * ri(2, 9), b = nz(-20, 20); return { q: `Solve:  ${lin(a, 'x', b)} = ${s(a * x + b)}`, a: `x = ${s(x)}` }; } const a = ri(2, 9), b = nz(-9, 9); return { q: `Solve:  ${a}(${lin(1, 'x', b)}) = ${s(a * (x + b))}`, a: `x = ${s(x)}` }; }
    const k = ri(0, 2);
    if (k === 0) { const m = ri(2, 6), x = m * nz(-6, 6), b = nz(-12, 12); return { q: `Solve:  {x/${m}} ${b < 0 ? M : '+'} ${Math.abs(b)} = ${s(x / m + b)}`, a: `x = ${s(x)}` }; }
    if (k === 1) { const x = nz(-9, 9), a = -ri(2, 9), b = nz(-9, 9); return { q: `Solve:  ${s(a)}(${lin(1, 'x', b)}) = ${s(a * (x + b))}`, a: `x = ${s(x)}` }; }
    const w = ri(4, 15), f = ri(10, 40), r = ri(3, 12); return { q: `A gym charges a $${f} sign-up fee plus $${r} per visit. ${pick(NAMES)} paid $${f + r * w} in all. How many visits was that?`, a: `${w} visits` };
  });
  add('inequalities', A, '7.A.3', 'Solve inequalities', d => {
    const op = pick(['<', '>', '≤', '≥']), flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }, x = nz(-10, 12);
    if (d === 1) { const b = nz(-12, 12); return { q: `Solve:  ${lin(1, 'x', b)} ${op} ${s(x + b)}`, a: `x ${op} ${s(x)}` }; }
    const a = d === 2 ? ri(2, 9) : -ri(2, 9), b = nz(-15, 15);
    return { q: `Solve:  ${lin(a, 'x', b)} ${op} ${s(a * x + b)}`, a: `x ${d === 2 ? op : flip[op]} ${s(x)}` };
  });
  add('orderops', A, '7.A.4', 'Order of operations', d => {
    if (d === 1) { const a = ri(2, 20), b = ri(2, 9), c = ri(2, 9); return pick([{ q: `${a} + ${b} × ${c} = ?`, a: s(a + b * c) }, { q: `(${a} + ${b}) × ${c} = ?`, a: s((a + b) * c) }]); }
    if (d === 2) { const a = ri(10, 40), b = ri(2, 6), c = ri(2, 8), e = ri(1, 7); return pick([{ q: `${a} ${M} ${b} × (${c} + ${e}) = ?`, a: s(a - b * (c + e)) }, { q: `${b}^2 + ${c * e} ÷ ${c} = ?`, a: s(b * b + e) }]); }
    const a = ri(2, 5), b = ri(1, 6), c = ri(b + 1, 9), e = ri(2, 6), f = ri(1, 9);
    return pick([{ q: `${s(-e)} × (${b} ${M} ${c})^2 + ${f} = ?`, a: s(-e * (b - c) ** 2 + f) }, { q: `${a}^2 ${M} ${e * f} ÷ (${M}${e}) × ${b} = ?`, a: s(a * a + f * b) }]);
  });
  add('evaluate', A, '7.A.4', 'Evaluate expressions', d => {
    if (d === 1) { const a = ri(2, 9), b = nz(-12, 12), x = ri(2, 9); return { q: `Evaluate ${lin(a, 'x', b)} when x = ${x}.`, a: s(a * x + b) }; }
    if (d === 2) { const a = ri(2, 9), b = nz(-12, 12), x = -ri(2, 9); return { q: `Evaluate ${lin(a, 'x', b)} when x = ${s(x)}.`, a: s(a * x + b) }; }
    const a = ri(2, 5), b = ri(2, 6), x = -ri(2, 6), y = ri(2, 6); return { q: `Evaluate ${a}x^2 ${M} ${b}y when x = ${s(x)} and y = ${y}.`, a: s(a * x * x - b * y) };
  });
  add('simplify', A, '7.A.4', 'Equivalent expressions', d => {
    if (d === 1) { const a = ri(2, 9), b = ri(2, 9), c = ri(1, 9); return { q: `Simplify:  ${a}x + ${c} + ${b}x`, a: lin(a + b, 'x', c) }; }
    if (d === 2) { const a = pick([-1, 1]) * ri(2, 9), b = ri(2, 6), c = nz(-9, 9); return { q: `Use the distributive property:  ${s(a)}(${lin(b, 'x', c)})`, a: lin(a * b, 'x', a * c) }; }
    const a = ri(2, 6), b = nz(-7, 7), c = ri(2, 9); return { q: `Simplify:  ${a}(${lin(c, 'x', b)}) ${M} ${c}x`, a: lin(a * c - c, 'x', a * b) };
  });

  add('surface', G, '7.GM.1.1', 'Surface area and volume of prisms', d => {
    const big = d === 1 ? 6 : 10, l = ri(3, big), w = ri(2, big), h = ri(2, big), u = pick(['cm', 'in', 'ft']), fig = { t: 'prism', l, w, h, u };
    const SA = 2 * (l * w + l * h + w * h), V = l * w * h;
    if (d === 1) return { q: 'What is the volume of this rectangular prism?', a: `${V} ${u}^3`, fig };
    if (d === 2) return { q: 'What is the surface area of this rectangular prism?', a: `${SA} ${u}^2`, fig };
    const c = ri(2, 9); return pick([{ q: `A cube has a surface area of ${6 * c * c} ${u}^2. How long is each edge?`, a: `${c} ${u}` }, { q: `A rectangular prism has a volume of ${V} ${u}^3. It is ${l} ${u} long and ${w} ${u} wide. How tall is it?`, a: `${h} ${u}` }]);
  });
  add('trapezoid', G, '7.GM.2.1', 'Area of trapezoids', d => {
    let a = ri(2, 9), b = a + ri(2, 8), h = ri(3, 10); const u = pick(['cm', 'in', 'm']);
    if (d === 1) { h = 2 * ri(2, 5); return { q: 'What is the area of this trapezoid?', a: `${(a + b) * h / 2} ${u}^2`, fig: { t: 'trap', a, b, h, u } }; }
    if (d === 2) { a += .5; b += pick([0, .5]); h = 2 * ri(2, 6); return { q: 'What is the area of this trapezoid?', a: `${s((a + b) * h / 2)} ${u}^2`, fig: { t: 'trap', a, b, h, u } }; }
    h = 2 * ri(2, 5); return { q: `A trapezoid has an area of ${(a + b) * h / 2} ${u}^2. Its bases are ${a} ${u} and ${b} ${u}. What is its height?`, a: `${h} ${u}` };
  });
  add('composite', G, '7.GM.2.2', 'Composite figures', d => {
    const u = pick(['ft', 'm', 'cm']), W = ri(7, 12), H = ri(6, 10), w = ri(2, W - 3), h = ri(2, H - 3), fig = { t: 'ell', W, H, w, h, u };
    if (d === 1) { const a = ri(3, 9), b = ri(3, 9), c = ri(2, 6); return { q: `A figure is made of a ${a} by ${b} rectangle joined to a ${c} by ${c} square. What is its total area?`, a: `${a * b + c * c} square units` }; }
    if (d === 2) return { q: 'What is the area of this figure?', a: `${W * H - w * h} ${u}^2`, fig };
    return { q: 'What is the perimeter of this figure? (Find the missing sides first.)', a: `${2 * (W + H)} ${u}`, fig };
  });
  add('units', G, '7.GM.3.1', 'Convert units', d => {
    const C = { 1: [['feet', 'inches', 12], ['pounds', 'ounces', 16], ['gallons', 'quarts', 4], ['yards', 'feet', 3], ['quarts', 'cups', 4], ['tons', 'pounds', 2000]], 2: [['kilograms', 'grams', 1000], ['liters', 'milliliters', 1000], ['pounds', 'ounces', 16], ['gallons', 'pints', 8], ['gallons', 'cups', 16]] };
    if (d === 1) { const [a, b, k] = pick(C[1]), n = ri(2, 6); return { q: `How many ${b} are in ${n} ${a}?`, a: `${n * k} ${b}` }; }
    if (d === 2) { const [a, b, k] = pick(C[2]), n = ri(2, 7) + .5; return Math.random() < .5 ? { q: `How many ${b} are in ${n} ${a}?`, a: `${n * k} ${b}` } : { q: `How many ${a} are in ${n * k} ${b}?`, a: `${n} ${a}` }; }
    const g = ri(2, 5), c = pick([4, 8]); return pick([{ q: `A cooler holds ${g} gallons of lemonade. How many ${c}-ounce cups can you fill? (1 gallon = 128 ounces)`, a: `${g * 128 / c} cups` }, (() => { const n = 4 * ri(2, 6), w = pick([4, 8, 12]); return { q: `Each burger uses ${w} ounces of beef. How many pounds of beef make ${n} burgers?`, a: `${s(n * w / 16)} pounds` }; })()]);
  });
  add('circles', G, '7.GM.3.3', 'Circles: circumference and area', d => {
    const u = pick(['cm', 'in', 'ft']), r = ri(2, 10);
    if (d === 1) return Math.random() < .5 ? { q: 'What is the circumference of this circle? Leave your answer in terms of π.', a: `${2 * r}π ${u}`, fig: { t: 'circle', k: 'd', v: 2 * r, u } } : { q: `A circle has a diameter of ${2 * r} ${u}. What is its radius?`, a: `${r} ${u}` };
    if (d === 2) return { q: 'What is the area of this circle? Leave your answer in terms of π.', a: `${r * r}π ${u}^2`, fig: { t: 'circle', k: 'r', v: r, u } };
    if (Math.random() < .5) return { q: 'What is the area of this circle? Use 3.14 for π.', a: `${s(3.14 * r * r)} ${u}^2`, fig: { t: 'circle', k: 'd', v: 2 * r, u } };
    return { q: `A circle has a circumference of ${2 * r}π ${u}. What is its area, in terms of π?`, a: `${r * r}π ${u}^2` };
  });
  add('scale', G, '7.GM.4.1', 'Similar figures and scale factor', d => {
    const k = ri(2, 6), a = ri(2, 9), b = ri(a + 1, 12);
    if (d === 1) return { q: `A side that is ${a} cm long becomes ${a * k} cm after a dilation. What is the scale factor?`, a: s(k) };
    if (d === 2) return { q: `Two rectangles are similar. The small one is ${a} by ${b}. The big one is ${a * k} on its short side. How long is its long side?`, a: s(b * k) };
    if (Math.random() < .5) { const e = 2 * ri(2, 8), f = pick([1.5, 2.5, .5]); return { q: `A figure is dilated by a scale factor of ${f}. One side was ${e} in. How long is that side now?`, a: `${s(e * f)} in` }; }
    const m = pick([5, 10, 20, 25]), i = ri(2, 9) + .5; return { q: `On a map, 1 inch stands for ${m} miles. Two towns are ${i} inches apart on the map. How far apart are they really?`, a: `${s(m * i)} miles` };
  });
  add('transform', G, '7.GM.4.3', 'Translations, reflections and rotations', d => {
    const x = nz(-8, 8), y = nz(-8, 8), P = (a, b) => `(${s(a)}, ${s(b)})`;
    if (d === 1) { const h = nz(-6, 6), v = nz(-6, 6), U = n => `${Math.abs(n)} unit${Math.abs(n) > 1 ? 's' : ''}`; return { q: `Point ${P(x, y)} moves ${U(h)} ${h > 0 ? 'right' : 'left'} and ${U(v)} ${v > 0 ? 'up' : 'down'}. Where does it land?`, a: P(x + h, y + v) }; }
    if (d === 2) return pick([{ q: `Reflect the point ${P(x, y)} across the x-axis. Where does it land?`, a: P(x, -y) }, { q: `Reflect the point ${P(x, y)} across the y-axis. Where does it land?`, a: P(-x, y) }]);
    return pick([{ q: `Rotate the point ${P(x, y)} 90° clockwise about the origin. Where does it land?`, a: P(y, -x) }, { q: `Rotate the point ${P(x, y)} 90° counterclockwise about the origin. Where does it land?`, a: P(-y, x) }, { q: `Rotate the point ${P(x, y)} 180° about the origin. Where does it land?`, a: P(-x, -y) }]);
  });

  add('stats', D, '7.D.1.1', 'Mean, median, mode, range and IQR', d => {
    const show = a => shuffle(a).join(', '), asc = a => a.slice().sort((x, y) => x - y);
    if (d === 1) {
      if (Math.random() < .5) { const a = Array.from({ length: 5 }, () => ri(2, 30)); if (Math.max(...a) === Math.min(...a)) a[0]++; return { q: `What is the range of this data?  ${a.join(', ')}`, a: s(Math.max(...a) - Math.min(...a)) }; }
      const u = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14, 15]).slice(0, 4); return { q: `What is the mode of this data?  ${show([u[0], u[0], ...u.slice(1)])}`, a: s(u[0]) };
    }
    if (d === 2) {
      if (Math.random() < .5) { const a = Array.from({ length: pick([5, 6]) }, () => ri(2, 30)), t = asc(a), n = t.length; return { q: `What is the median of this data?  ${a.join(', ')}`, a: s(n % 2 ? t[(n - 1) / 2] : (t[n / 2 - 1] + t[n / 2]) / 2) }; }
      const n = pick([4, 5]), a = Array.from({ length: n - 1 }, () => ri(4, 15)); let l = ri(4, 15); while ((a.reduce((x, y) => x + y, 0) + l) % n) l++; a.push(l); return { q: `What is the mean of this data?  ${show(a)}`, a: s(a.reduce((x, y) => x + y, 0) / n) };
    }
    if (Math.random() < .5) { const a = asc(Array.from({ length: 7 }, () => ri(2, 40))); return { q: `What is the interquartile range (IQR)?  ${a.join(', ')}`, a: `${a[5] - a[1]} (Q3 = ${a[5]}, Q1 = ${a[1]})` }; }
    const n = pick([4, 5]), m = ri(80, 92); let a, x; do { a = Array.from({ length: n - 1 }, () => ri(70, 100)); x = m * n - a.reduce((p, q) => p + q, 0); } while (x < 60 || x > 100);
    return { q: `${pick(NAMES)} scored ${a.join(', ')} on ${n - 1} quizzes. What score on the next quiz makes the mean exactly ${m}?`, a: s(x) };
  });
  add('circlegraph', D, '7.D.1.2', 'Circle graphs', d => {
    const labs = shuffle(['Pizza', 'Tacos', 'Burgers', 'Pasta', 'Sushi']).slice(0, 4), ps = shuffle(pick([[40, 30, 20, 10], [50, 25, 15, 10], [35, 30, 20, 15], [45, 25, 20, 10]])), i = ri(0, 3), fig = { t: 'pie', labs, ps };
    if (d === 1) { const hide = { ...fig, hide: i }; return { q: `Students voted for a favorite lunch. What percent chose ${labs[i].toLowerCase()}?`, a: ps[i] + '%', fig: hide }; }
    if (d === 2) { const n = 20 * ri(2, 15); return { q: `${n} students voted for a favorite lunch. How many chose ${labs[i].toLowerCase()}?`, a: `${n * ps[i] / 100} students`, fig }; }
    if (Math.random() < .5) return { q: `In a circle graph, how many degrees should the ${labs[i].toLowerCase()} section be if ${ps[i]}% of students chose it?`, a: s(ps[i] * 3.6) + '°' };
    const n = 20 * ri(2, 10); return { q: `${n * ps[i] / 100} students chose ${labs[i].toLowerCase()}. How many students voted in all?`, a: `${n} students`, fig };
  });
  add('probability', D, '7.D.2.1', 'Theoretical probability', d => {
    const r = ri(2, 8), b = ri(2, 8), g = ri(1, 6), t = r + b + g;
    if (d === 1) return pick([{ q: `A bag has ${r} red and ${b} blue marbles. You pull one without looking. What is P(red)?`, a: fr(r, r + b) }, (() => { const [e, n] = pick([['an even number', 3], ['a number greater than 4', 2], ['a 6', 1], ['a number less than 6', 5]]); return { q: `You roll a number cube (1 to 6). What is the probability of rolling ${e}?`, a: fr(n, 6) }; })()]);
    if (d === 2) return { q: `A bag has ${r} red, ${b} blue and ${g} green marbles. What is the probability of NOT pulling a green one?`, a: fr(r + b, t) };
    const n = pick([4, 5, 8, 10]), w = ri(1, n - 1), k = n * ri(5, 20);
    return pick([{ q: `A spinner has ${n} equal sections and ${w} ${w > 1 ? 'are' : 'is'} blue. In ${k} spins, about how many times should you expect blue?`, a: `${k * w / n} times` }, { q: `You flip a coin and roll a number cube (1 to 6). What is the probability of heads and a ${ri(1, 6)}?`, a: '{1/12}' }]);
  });

  root.TBMath = { topics: T, make(id, d) { const t = T.find(x => x.id === id), r = t.fn(d); return { src: 'math', topic: id, label: t.label, d, q: r.q, a: r.a, fig: r.fig || null }; } };
})(typeof window === 'undefined' ? globalThis : window);
