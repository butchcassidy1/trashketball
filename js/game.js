// Game rules. No screen code here, so the rules can be tested on their own.
(function (root) {
  const SHOTS = [1, 2, 3, 5];
  const rnd = n => Math.floor(Math.random() * n);
  const copy = o => JSON.parse(JSON.stringify(o));

  // ---- choosing questions ----
  // pool: {math:[topicIds], trivia:[cats], mine:[units], diffs:[1,2,3]}
  function sources(pool, bank) {
    const ok = q => pool.diffs.includes(q.d), out = [];
    if (pool.math.length && pool.diffs.length) out.push('math');
    if (root.TBTrivia.all.some(q => pool.trivia.includes(q.topic) && ok(q))) out.push('trivia');
    if (bank.some(q => pool.mine.includes(q.unit) && ok(q))) out.push('mine');
    return out;
  }
  // seen: Set of ids/texts already asked. Repeats only once everything has been used.
  function draw(pool, bank, seen) {
    const src = sources(pool, bank); if (!src.length) return null;
    const kind = src[rnd(src.length)];
    if (kind === 'math') {
      let q;
      for (let i = 0; i < 25; i++) { q = root.TBMath.make(pool.math[rnd(pool.math.length)], pool.diffs[rnd(pool.diffs.length)]); q.id = 'm:' + q.q + JSON.stringify(q.fig || ''); if (!seen.has(q.id)) break; }
      seen.add(q.id); return q;
    }
    let list = (kind === 'trivia' ? root.TBTrivia.all.filter(q => pool.trivia.includes(q.topic)) : bank.filter(q => pool.mine.includes(q.unit)).map(q => ({ id: 'b:' + q.id, src: 'mine', topic: q.unit, label: q.unit, d: q.d, q: q.q, a: q.a }))).filter(q => pool.diffs.includes(q.d));
    let fresh = list.filter(q => !seen.has(q.id));
    if (!fresh.length) { list.forEach(q => seen.delete(q.id)); fresh = list; }
    // even out the topics so one big category doesn't take over
    const tops = [...new Set(fresh.map(q => q.topic))], t = tops[rnd(tops.length)]; fresh = fresh.filter(q => q.topic === t);
    const q = copy(fresh[rnd(fresh.length)]); seen.add(q.id); return q;
  }

  // ---- the game ----
  function create({ solo, sides, timer, end, pool, className }) {
    return { v: 1, solo, className: className || '', timer, end, pool, sides: sides.map((s, i) => ({ id: 's' + i, name: s.name, color: i % 8, members: s.members || [], score: 0, made: 0, right: 0 })),
      phase: 'question', num: 0, q: null, next: null, active: null, who: null, steal: false, missed: null, shot: null, revealed: false, picked: [], shotNo: 0 };
  }
  const side = (g, id) => g.sides.find(s => s.id === id);
  const bump = (g, id, n) => { const s = side(g, id), was = s.score; s.score = Math.max(0, s.score + n); return s.score - was; };

  function deal(g, q, next) { Object.assign(g, { q, next, num: g.num + 1, phase: 'question', active: null, who: null, steal: false, missed: null, shot: null, revealed: false, lost: 0 }); return g; }
  function call(g, id, who) { if (!['question', 'steal', 'judge'].includes(g.phase) || id === g.missed || !side(g, id)) return g; g.active = id; g.who = who || null; g.phase = 'judge'; return g; }
  function uncall(g) { if (g.phase === 'judge') { g.phase = g.steal ? 'steal' : 'question'; g.active = null; g.who = null; } return g; }
  function right(g) { if (g.phase !== 'judge') return g; bump(g, g.active, g.q.d); side(g, g.active).right++; g.phase = 'shot'; g.revealed = true; return g; }
  function wrong(g) {
    if (g.phase !== 'judge') return g;
    if (g.steal) { g.phase = 'done'; g.revealed = true; g.active = null; g.who = null; return g; }
    g.lost = -bump(g, g.active, -g.q.d); g.missed = g.active; g.active = null; g.who = null; g.steal = true;
    g.phase = g.sides.length > 1 ? 'steal' : 'done'; if (g.phase === 'done') g.revealed = true; return g;
  }
  function pass(g) { if (['question', 'steal'].includes(g.phase)) { g.phase = 'done'; g.revealed = true; } return g; }
  function shoot(g, pts, made) { if (g.phase !== 'shot' || !SHOTS.includes(pts)) return g; if (made) { bump(g, g.active, pts); side(g, g.active).made++; } g.shot = { pts, made: !!made }; g.shotNo++; g.phase = 'done'; return g; }
  function endReached(g, clockLeft) {
    const e = g.end;
    if (e.type === 'questions') return g.phase === 'done' && g.num >= e.val;
    if (e.type === 'score') return g.sides.some(s => s.score >= e.val);
    if (e.type === 'time') return clockLeft <= 0;
    return false;
  }
  const ranks = g => g.sides.slice().sort((a, b) => b.score - a.score).map(s => ({ ...s, place: 1 + g.sides.filter(o => o.score > s.score).length }));
  // Random picker: everyone gets a turn before anyone repeats.
  function random(g) {
    const all = g.sides.flatMap(s => s.id === g.missed ? [] : s.members.length && !g.solo ? s.members.map(m => ({ key: s.id + ':' + m, side: s.id, who: m })) : [{ key: s.id, side: s.id, who: null }]);
    if (!all.length) return g;
    let left = all.filter(x => !g.picked.includes(x.key));
    if (!left.length) { const keys = all.map(x => x.key); g.picked = g.picked.filter(k => !keys.includes(k)); left = all; }
    const c = left[rnd(left.length)]; g.picked.push(c.key); return call(g, c.side, c.who);
  }
  // What students may see. The answer is left out completely until it is revealed.
  function publicView(g, clocks) {
    const q = g.q && { q: g.q.q, d: g.q.d, label: g.q.label, fig: g.q.fig || null, a: g.revealed ? g.q.a : null };
    return { solo: g.solo, phase: g.phase, num: g.num, end: g.end, q, sides: g.sides.map(({ id, name, color, score, made }) => ({ id, name, color, score, made })), active: g.active, who: g.who, steal: g.steal, missed: g.missed, lost: g.lost, shot: g.shot, shotNo: g.shotNo, ...clocks };
  }
  function teams(names, n) { const a = names.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } const out = Array.from({ length: n }, () => []); a.forEach((x, i) => out[i % n].push(x)); return out; }
  root.TBGame = { SHOTS, sources, draw, create, deal, call, uncall, right, wrong, pass, shoot, endReached, ranks, random, publicView, teams, bump, copy };
})(typeof window === 'undefined' ? globalThis : window);
