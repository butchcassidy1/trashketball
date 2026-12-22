// Teacher side: setup, classes, question bank, and running the game.
{
  const { esc, fmt, figure, left, mmss, DIFF, pts } = TBBoard, G = TBGame, $ = s => document.querySelector(s);
  const app = $('#app'), dlg = $('#dlg');
  const uid = () => Math.random().toString(36).slice(2, 10);

  // ---- saving (this browser only) ----
  const KEY = 'trashketball.v1';
  const allMath = TBMath.topics.map(t => t.id);
  const blank = () => ({ classes: [], bank: [], seen: [], setup: { classId: '', kind: 'teams', count: 4, away: [], teams: null, names: [], math: allMath.slice(), trivia: [], mine: [], diffs: [1, 2, 3], timer: 0, endType: 'none', endTime: 20, endScore: 25, endQs: 15 }, game: null, view: 'one' });
  let db = blank(), saveOk = true;
  const arr = v => Array.isArray(v) ? v : [];
  function clean(d) {
    const b = blank(); if (!d || typeof d !== 'object') return b;
    b.classes = arr(d.classes).filter(c => c && c.name).map(c => ({ id: String(c.id || uid()), name: String(c.name), students: arr(c.students).filter(s => s && s.name).map(s => ({ id: String(s.id || uid()), name: String(s.name), island: String(s.island || '') })) }));
    b.bank = arr(d.bank).filter(q => q && q.q && q.a).map(q => ({ id: String(q.id || uid()), q: String(q.q), a: String(q.a), d: [1, 2, 3].includes(+q.d) ? +q.d : 1, unit: String(q.unit || 'General') }));
    b.seen = arr(d.seen).map(String); b.game = d.game || null; b.view = d.view === 'two' ? 'two' : 'one';
    if (d.setup) for (const k in b.setup) if (k in d.setup && (Array.isArray(b.setup[k]) ? Array.isArray(d.setup[k]) : true)) b.setup[k] = d.setup[k];
    b.setup.math = b.setup.math.filter(x => allMath.includes(x)); return b;
  }
  try { db = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); saveOk = true; } catch (e) { if (saveOk) toast('This browser is not letting the site save. Use Backup before you close it.'); saveOk = false; } }
  let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 3500); }

  let tab = 'play', cur = null, unitF = '', editQ = null, held = null, undo = [];
  const S = () => db.setup, cls = () => db.classes.find(c => c.id === S().classId) || null;
  const here = () => cls() ? cls().students.filter(s => !S().away.includes(s.id)) : [];
  const units = () => [...new Set(db.bank.map(q => q.unit))].sort();

  // ---- board window ----
  let ch = null, win = null, lastAlive = 0; try { ch = new BroadcastChannel('trashketball'); } catch (e) {}
  const linked = () => Date.now() - lastAlive < 5000;
  function view() { return db.game ? G.publicView(db.game.g, { qt: db.game.qt, clock: db.game.clock }) : { phase: 'idle' }; }
  function push() { const m = { tb: 'view', view: view() }; if (ch) ch.postMessage(m); if (win && !win.closed) try { win.postMessage(m, '*'); } catch (e) {} }
  function heard(m, src) {
    if (!m || !m.tb || m.tb === 'view') return; const was = linked();
    if (src) win = src;
    if (m.tb === 'bye') { lastAlive = 0; if (db.game && was) { render(); toast('The board window closed. Showing the board here instead.'); } return; }
    lastAlive = Date.now(); if (m.tb === 'hello' || !was) { push(); if (db.game) render(); }
  }
  if (ch) ch.onmessage = e => heard(e.data);
  addEventListener('message', e => { if (win && e.source === win) heard(e.data, e.source); });
  function openBoard() { win = window.open('board.html', 'trashketballBoard', 'popup,width=1100,height=640'); if (!win) return toast('Your browser blocked the board window. Allow pop-ups for this site, then try again.'); db.view = 'two'; save(); toast('Drag the board window to the smart board, then press "Fill the screen."'); }
  // answers only show here when the separate board window is really open
  const twoUp = () => db.view === 'two' && linked();
  let wasTwo = false; setInterval(() => { if (db.game) { const b = $('.pboard'); if (b) TBBoard.tick(b); clocks(); if (wasTwo !== twoUp()) render(); } }, 250);

  // ---- running a game ----
  const seenSet = () => new Set(db.seen);
  function draw() { const s = seenSet(), q = G.draw(db.game.g.pool, db.bank, s); db.seen = [...s].slice(-1500); return q; }
  const stamp = secs => secs ? { left: secs, endsAt: Date.now() + secs * 1000 } : null;
  const stop = c => c && c.endsAt ? { left: left(c), endsAt: null } : c, go = c => c && !c.endsAt && c.left > 0 ? { left: c.left, endsAt: Date.now() + c.left * 1000 } : c;
  function keep() { undo.push(G.copy(db.game.g)); if (undo.length > 60) undo.shift(); }
  function after() { save(); push(); render(); }
  function newQ() { const D = db.game, q = D.g.next || draw(); G.deal(D.g, q, draw()); D.qt = stamp(D.g.timer); }
  function buildSides() {
    const s = S(), st = here();
    if (s.kind === 'solo') return st.map(x => ({ name: x.name }));
    if (!cls()) return Array.from({ length: s.count }, (_, i) => ({ name: s.names[i] || 'Team ' + (i + 1) }));
    return arr(s.teams).map(t => ({ name: t.name, members: t.ids.map(id => (st.find(x => x.id === id) || {}).name).filter(Boolean) })).filter(t => t.members.length);
  }
  function problem() {
    const s = S(), n = buildSides().length;
    if (s.kind === 'solo' && !cls()) return 'Pick a class to play every student for themselves.';
    if (n < 2) return s.kind === 'solo' ? 'You need at least 2 students here today.' : 'You need at least 2 teams with students on them.';
    if (!G.sources(pool(), db.bank).length) return 'Pick at least one topic and one difficulty that has questions.'; return '';
  }
  const pool = () => ({ math: S().math.slice(), trivia: S().trivia.slice(), mine: S().mine.filter(u => units().includes(u)), diffs: S().diffs.slice() });
  function start() {
    const p = problem(); if (p) return toast(p); const s = S();
    const end = { type: s.endType, val: s.endType === 'time' ? s.endTime : s.endType === 'score' ? s.endScore : s.endType === 'questions' ? s.endQs : 0 };
    db.game = { g: G.create({ solo: s.kind === 'solo', sides: buildSides(), timer: +s.timer, end, pool: pool(), className: cls() && cls().name }), qt: null, clock: end.type === 'time' ? stamp(end.val * 60) : null };
    undo = []; $('#toast').className = ''; newQ(); after(); scrollTo(0, 0);
  }
  const clockLeft = () => db.game.clock ? left(db.game.clock) : Infinity, isEnd = () => G.endReached(db.game.g, clockLeft());

  function step(fn, qt) { keep(); fn(db.game.g); if (qt) db.game.qt = qt(db.game.qt); after(); }
  const play = {
    side(id) { const g = db.game.g; if (!['question', 'steal', 'judge'].includes(g.phase) || id === g.missed) return; g.active === id ? play.uncall() : step(g => G.call(g, id), stop); },
    who(v) { step(g => { g.who = g.who === v ? null : v; }); },
    random() { step(G.random, stop); }, uncall() { step(G.uncall, go); }, right() { step(G.right, stop); },
    wrong() { step(G.wrong); const g = db.game.g; if (g.phase === 'steal') { db.game.qt = stamp(g.timer); after(); } },
    pass() { step(G.pass, stop); }, shot(v) { const [p, m] = v.split(','); step(g => G.shoot(g, +p, m === '1')); },
    reveal() { step(g => { g.revealed = !g.revealed; }); },
    next() { if (isEnd()) return play.finish(); keep(); newQ(); after(); },
    skip() { keep(); newQ(); db.game.g.num--; after(); }, swap() { keep(); db.game.g.next = draw(); after(); },
    undo() { if (!undo.length) return; db.game.g = undo.pop(); db.game.qt = stop(db.game.qt); after(); },
    pause() { const D = db.game, on = [D.qt, D.clock].some(c => c && c.endsAt); D.qt = (on ? stop : go)(D.qt); D.clock = (on ? stop : go)(D.clock); after(); },
    restart() { db.game.qt = stamp(db.game.g.timer); after(); },
    finish() { keep(); db.game.g.phase = 'over'; db.game.qt = null; db.game.clock = stop(db.game.clock); after(); },
    end() { ask('End the game now?', 'The winner screen will show on the board. You can undo this.', 'End game', play.finish); },
    leave() { db.game = null; undo = []; tab = 'play'; after(); }, again() { db.game = null; undo = []; start(); },
    fix() { fixDlg(); }, adj(v) { const [id, n] = v.split(','); keep(); G.bump(db.game.g, id, +n); after(); fixDlg(); }
  };
  function ask(h, p, yes, fn) { dlg.innerHTML = `<h2>${esc(h)}</h2><p>${esc(p)}</p><div class="row" style="margin-top:18px"><button class="btn go" id="dyes">${esc(yes)}</button><button class="btn" data-act="close">Cancel</button></div>`; if (!dlg.open) dlg.showModal(); $('#dyes').onclick = () => { dlg.close(); fn(); }; }
  function fixDlg() { const y = dlg.scrollTop; dlg.innerHTML = `<h2>Fix scores</h2>${db.game.g.sides.map(s => `<div class="fix"><span>${esc(s.name)}</span><button class="btn" data-p="adj" data-v="${s.id},-1" aria-label="Take 1 from ${esc(s.name)}">−</button><b>${s.score}</b><button class="btn" data-p="adj" data-v="${s.id},1" aria-label="Give 1 to ${esc(s.name)}">+</button></div>`).join('')}<button class="btn go" data-act="close" style="margin-top:14px">Done</button>`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = y; }

  function clocks() { const D = db.game, e = $('#tclk'); if (!e) return; const b = []; if (D.qt && ['question', 'judge', 'steal'].includes(D.g.phase)) b.push(left(D.qt) > 0 ? Math.ceil(left(D.qt)) + ' s' : "Time's up"); if (D.clock) b.push(left(D.clock) > 0 ? mmss(left(D.clock)) + ' left' : 'Last question'); e.textContent = b.join('   '); }
  const B = (p, t, c, v) => `<button class="btn ${c || ''}" data-p="${p}"${v != null ? ` data-v="${v}"` : ''}>${t}</button>`;
  function controls(two) {
    const g = db.game.g, nm = id => esc((g.sides.find(s => s.id === id) || {}).name || ''), say = t => `<span class="say">${t}</span>`, rev = two ? '' : B('reveal', g.revealed ? 'Hide answer' : 'Show answer');
    const tap = two ? 'on the list' : 'on the board';
    if (g.phase === 'question') return say(`Tap who answers ${tap}.`) + B('random', 'Pick someone at random') + '<span class="sp"></span>' + rev + B('pass', 'Nobody knows') + B('skip', 'Skip question');
    if (g.phase === 'steal') return say(`Tap who gets to steal.`) + B('random', 'Pick someone at random') + '<span class="sp"></span>' + rev + B('pass', 'No steal');
    if (g.phase === 'judge') { const s = g.sides.find(x => x.id === g.active); return say(`${g.who ? esc(g.who) + ', ' : ''}${nm(g.active)}:`) + B('right', 'Correct', 'yes big') + B('wrong', g.steal ? 'Wrong' : `Wrong (−${g.q.d})`, 'no big') + (s.members.length && !g.solo ? `<span class="members">${s.members.map(m => `<button class="chip" aria-pressed="${g.who === m}" data-p="who" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</span>` : '') + '<span class="sp"></span>' + rev + B('uncall', 'Someone else'); }
    if (g.phase === 'shot') return say(`${nm(g.active)} shoots from the:`) + `<span class="shots">${G.SHOTS.map(n => `<div>${B('shot', `${n}: made it`, 'yes', n + ',1')}${B('shot', 'Missed', '', n + ',0')}</div>`).join('')}</span>`;
    if (g.phase === 'done') return say(two ? TBBoard.status(view()) : 'Round over.') + '<span class="sp"></span>' + B('next', isEnd() ? 'See the winner' : 'Next question', 'go big');
    return say('Game over.') + B('again', 'Play again, same setup', 'go') + B('leave', 'Back to setup');
  }
  function playView() {
    const D = db.game, g = D.g, two = twoUp(), over = g.phase === 'over', ticking = [D.qt, D.clock].some(c => c && c.endsAt), hasClock = D.qt || D.clock;
    wasTwo = two;
    const bar = `<div class="pbar"><b>${esc(g.className || 'Trashketball')}</b><span id="tclk"></span>${hasClock && !over ? `<button data-p="pause">${ticking ? 'Pause clock' : 'Start clock'}</button>` : ''}${g.timer && !over ? '<button data-p="restart">Restart timer</button>' : ''}<span class="sp"></span><button data-p="undo" ${undo.length ? '' : 'disabled'}>Undo</button><button data-p="fix">Fix scores</button>${linked() ? (two ? '<button data-act="one">Use one screen</button>' : '<button data-act="two">Use teacher view</button>') : '<button data-act="board">Open board window</button>'}${two ? '' : '<button data-act="full">Full screen</button>'}${over ? '' : '<button data-p="end">End game</button>'}</div>`;
    let mid = '<div class="pboard" id="pb"></div>';
    if (two) {
      const act = ['question', 'steal', 'judge'].includes(g.phase);
      mid = `<div class="tview"><div class="tq"><p class="hint">Question ${g.num}. ${esc(g.q.label)}. ${DIFF[g.q.d]}, ${pts(g.q.d)}.</p><p class="q">${fmt(g.q.q)}</p>${figure(g.q.fig)}<p class="a">${fmt(g.q.a)}</p><p class="hint">${g.revealed ? 'Students can see the answer now.' : 'Only you can see the answer.'} <button class="link" data-p="reveal">${g.revealed ? 'Hide it' : 'Show it to students'}</button></p>
${g.next && !over ? `<div class="tnext stackv"><div class="row"><b>Up next</b><span class="hint">${esc(g.next.label)}, ${DIFF[g.next.d].toLowerCase()}</span><button class="link" data-p="swap">Swap it</button></div><p>${fmt(g.next.q)}</p><p class="hint">Answer: ${fmt(g.next.a)}</p></div>` : ''}</div>
<div class="tsides${g.sides.length > 10 ? ' many' : ''}">${g.sides.map(s => `<button class="tside c${s.color}${s.id === g.active ? ' on' : ''}" data-side="${s.id}" ${act && s.id !== g.missed ? '' : 'disabled'}><span>${esc(s.name)}</span><b>${s.score}</b></button>`).join('')}</div></div>`;
    }
    app.innerHTML = `<div class="play">${bar}${mid}<div class="ctl">${controls(two)}</div></div>`;
    if (!two) TBBoard.render($('#pb'), view()); clocks();
  }

  // ---- setup ----
  const chip = (on, t, act, v) => `<button class="chip" aria-pressed="${!!on}" data-act="${act}" data-v="${esc(v)}">${esc(t)}</button>`;
  function makeTeams(how) {
    const s = S(), st = here();
    if (how === 'island') {
      const m = {}; st.forEach(x => (m[x.island || ''] = m[x.island || ''] || []).push(x.id));
      s.teams = Object.keys(m).sort((a, b) => a === '' ? 1 : b === '' ? -1 : a.localeCompare(b, undefined, { numeric: true })).map(k => ({ name: k ? (/^\d+$/.test(k) ? 'Island ' + k : k) : 'No island', ids: m[k] }));
    } else s.teams = G.teams(st.map(x => x.id), Math.min(s.count, Math.max(1, st.length))).map((ids, i) => ({ name: 'Team ' + (i + 1), ids }));
    s.how = how; held = null;
  }
  function setupView() {
    const s = S(), c = cls(); if (c && s.kind === 'teams' && !s.teams) makeTeams(c.students.some(x => x.island) ? 'island' : 'random');
    const step = (t, h, b) => `<section class="step"><div><h2>${t}</h2><p class="hint">${h || ''}</p></div><div class="stackv">${b}</div></section>`;
    const cnt = `<label class="row">Teams <select id="count" data-set="count">${[2, 3, 4, 5, 6, 7, 8].map(n => `<option ${n === +s.count ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
    let who = `<div class="row"><label for="cid">Class</label><select id="cid" data-set="classId"><option value="">No class, just teams</option>${db.classes.map(x => `<option value="${esc(x.id)}" ${x.id === s.classId ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select><button class="link" data-act="tab" data-v="classes">${db.classes.length ? 'Edit classes' : 'Add a class'}</button></div>`;
    if (c) who += `<p class="hint">Tap anyone who is absent. ${here().length} of ${c.students.length} here.</p><div class="row">${c.students.map(x => `<button class="chip${s.away.includes(x.id) ? ' away' : ''}" data-act="away" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>`;
    let side = `<div class="row">${chip(s.kind === 'teams', 'Teams', 'kind', 'teams')}${chip(s.kind === 'solo', 'Every student for themselves', 'kind', 'solo')}</div>`;
    if (s.kind === 'teams') side += c ? `<div class="row"><button class="btn" data-act="mk" data-v="island">Teams by island</button><button class="btn" data-act="mk" data-v="random">Shuffle random teams</button>${cnt}</div><p class="hint">${held ? 'Now tap a team to move them there.' : 'To move a student, tap their name, then tap a team.'}</p><div class="teams">${s.teams.map((t, i) => `<div class="team c${i % 8}" data-act="drop" data-v="${i}"><input aria-label="Team name" data-tn="${i}" value="${esc(t.name)}">${t.ids.map(id => c.students.find(x => x.id === id)).filter(x => x && !s.away.includes(x.id)).map(x => `<button class="chip" aria-pressed="${held === x.id}" data-act="hold" data-v="${x.id}">${esc(x.name)}</button>`).join('') || '<span class="hint">Empty teams sit out</span>'}</div>`).join('')}</div>` : cnt + `<div class="teams">${Array.from({ length: s.count }, (_, i) => `<div class="team c${i}"><input aria-label="Team ${i + 1} name" data-gn="${i}" value="${esc(s.names[i] || 'Team ' + (i + 1))}"></div>`).join('')}</div>`;
    const strands = [...new Set(TBMath.topics.map(t => t.strand))], allNone = k => `<button class="link" data-act="all" data-v="${k}">All</button><button class="link" data-act="none" data-v="${k}">None</button>`;
    const qs = `<div class="row"><b>Difficulty</b>${[1, 2, 3].map(d => chip(s.diffs.includes(d), `${DIFF[d]}, ${pts(d)}`, 'diff', d)).join('')}</div>
<div class="row"><b>Math skills</b>${allNone('math')}</div><div>${strands.map(x => `<div class="grp"><h3>${x}</h3><div class="row">${TBMath.topics.filter(t => t.strand === x).map(t => chip(s.math.includes(t.id), t.label, 'math', t.id)).join('')}</div></div>`).join('')}</div>
<div class="row"><b>Trivia</b>${allNone('trivia')}</div><div class="row">${TBTrivia.cats.map(x => chip(s.trivia.includes(x), x, 'trivia', x)).join('')}</div>
<div class="row"><b>My questions</b>${units().length ? allNone('mine') : ''}</div><div class="row">${units().map(u => chip(s.mine.includes(u), `${u} (${db.bank.filter(q => q.unit === u).length})`, 'mine', u)).join('') || '<span class="hint">None yet. <button class="link" data-act="tab" data-v="bank">Add your own questions</button></span>'}</div>`;
    const E = { none: 'When I press End game', time: 'Time limit', score: 'Target score', questions: 'Number of questions' }, numF = { time: ['endTime', 'minutes'], score: ['endScore', 'points'], questions: ['endQs', 'questions'] }[s.endType];
    const rules = `<div class="row"><b>Game ends</b>${Object.keys(E).map(k => chip(s.endType === k, E[k], 'endType', k)).join('')}</div>${numF ? `<label class="row"><input type="number" id="endv" min="1" max="500" data-set="${numF[0]}" value="${s[numF[0]]}" style="width:110px"> ${numF[1]}</label>` : ''}<div class="row"><b>Time to answer</b>${[[0, 'No timer'], [15, '15 seconds'], [30, '30 seconds'], [60, '1 minute'], [90, '90 seconds']].map(([v, t]) => chip(+s.timer === v, t, 'timer', v)).join('')}</div>`;
    return step("Who's playing", '', who) + step('Sides', '', side) + step('Questions', 'Each turn picks from everything you turn on. If you mix math, trivia and your own, each kind comes up about equally.', qs) + step('Rules', '', rules) + `<div class="sticky"><span class="hint">${esc(problem()) || `Ready: ${buildSides().length} ${s.kind === 'solo' ? 'students' : 'teams'}.`}</span><button class="btn go big" data-act="start">Start game</button></div>`;
  }

  // ---- classes ----
  function classesView() {
    const c = db.classes.find(x => x.id === cur) || db.classes[0]; if (c) cur = c.id;
    return `<div class="two"><div class="stackv" style="align-content:start"><h2>Classes</h2>${db.classes.map(x => `<button class="chip" aria-pressed="${c && x.id === c.id}" data-act="pickC" data-v="${x.id}">${esc(x.name)} (${x.students.length})</button>`).join('')}<form data-form="newC" class="row"><input id="ncn" placeholder="1st period" aria-label="New class name" required><button class="btn">Add class</button></form><p class="hint">Use first names or nicknames. Rosters stay in this browser and are never sent anywhere.</p></div>
${c ? `<div class="stackv" style="align-content:start"><div class="row"><input id="cnm" aria-label="Class name" data-cn value="${esc(c.name)}" style="font-weight:700"><button class="link" data-act="delC">Delete class</button></div>
<form data-form="addS" class="stackv"><label for="adds"><b>Add students</b>, one per line. Put the island after a comma if you like.</label><textarea id="adds" placeholder="Maya, 1&#10;Leo, 1&#10;Zoe, 2"></textarea><div><button class="btn go">Add students</button></div></form>
${c.students.length ? `<table><thead><tr><th>Student</th><th>Island</th><th></th></tr></thead><tbody>${c.students.map(s => `<tr><td><input aria-label="Name" data-sn="${s.id}" value="${esc(s.name)}"></td><td><input class="isl" aria-label="Island for ${esc(s.name)}" data-si="${s.id}" value="${esc(s.island)}"></td><td><button class="link" data-act="delS" data-v="${s.id}">Remove</button></td></tr>`).join('')}</tbody></table>` : ''}</div>` : '<div class="empty"><p><b>Add your first class.</b> Once it has students and islands, you can make teams with one tap, mark absences and use the random picker.</p></div>'}</div>`;
  }

  // ---- question bank ----
  function bankView() {
    const u = units(), list = db.bank.filter(q => !unitF || q.unit === unitF), e = db.bank.find(q => q.id === editQ), ds = v => `<select id="bd" aria-label="Difficulty">${[1, 2, 3].map(d => `<option value="${d}" ${d === v ? 'selected' : ''}>${DIFF[d]}</option>`).join('')}</select>`;
    return `<div class="stackv"><h2>My questions</h2>
<form data-form="saveQ" class="stackv" style="max-width:760px"><b>${e ? 'Edit question' : 'Add one question'}</b><label>Question<input id="bq" required style="width:100%" value="${e ? esc(e.q) : ''}"></label><label>Answer<input id="ba" required style="width:100%" value="${e ? esc(e.a) : ''}"></label><div class="row"><label class="row">Unit <input id="bu" list="ul" value="${esc(e ? e.unit : unitF)}" placeholder="Unit 4"></label><datalist id="ul">${u.map(x => `<option value="${esc(x)}">`).join('')}</datalist>${ds(e ? e.d : 1)}<button class="btn go">${e ? 'Save changes' : 'Add question'}</button>${e ? '<button type="button" class="link" data-act="cancelQ">Cancel</button>' : ''}</div><p class="hint">Type {3/4} for a stacked fraction and x^2 for an exponent.</p></form>
<details><summary style="cursor:pointer;font-weight:600;padding:8px 0">Paste a whole list</summary><form data-form="pasteQ" class="stackv" style="max-width:760px"><p class="hint">One question per line: question | answer | difficulty | unit. Difficulty and unit are optional. You can also copy those four columns straight from a spreadsheet.</p><textarea id="pq" aria-label="Questions to paste" placeholder="What is a ratio? | A comparison of two amounts | easy | Unit 4"></textarea><div><button class="btn go">Add these questions</button></div></form></details>
${db.bank.length ? `<div class="row"><label for="uf"><b>Show</b></label><select id="uf" data-uf><option value="">All units (${db.bank.length})</option>${u.map(x => `<option ${x === unitF ? 'selected' : ''} value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div><div class="tw"><table><thead><tr><th>Question</th><th>Answer</th><th>Level</th><th>Unit</th><th></th></tr></thead><tbody>${list.map(q => `<tr><td>${fmt(q.q)}</td><td>${fmt(q.a)}</td><td>${DIFF[q.d]}</td><td>${esc(q.unit)}</td><td><button class="link" data-act="editQ" data-v="${q.id}">Edit</button> <button class="link" data-act="delQ" data-v="${q.id}">Delete</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Questions you add here show up in setup by unit, next to the math skills and trivia.</div>'}</div>`;
  }
  const backupView = () => `<div class="stackv" style="max-width:70ch"><h2>Backup</h2><p>Your classes and questions are saved only in this browser on this computer. Download a backup now and then, and before you switch computers or clear your browsing data.</p><p class="hint">The file has your student names in it, so keep it somewhere private.</p><div><button class="btn go" data-act="export">Download backup</button></div><h2 style="margin-top:20px">Restore</h2><p>This replaces the classes and questions here with the ones in the file.</p><input type="file" id="imp" accept=".json,application/json" aria-label="Backup file"></div>`;

  function render() {
    if (db.game) return playView();
    const y = scrollY, f = document.activeElement && document.activeElement.id;
    app.innerHTML = `<header class="top"><h1>Trashketball</h1><nav>${[['play', 'Play'], ['classes', 'Classes'], ['bank', 'My questions'], ['backup', 'Backup']].map(([k, t]) => `<button data-act="tab" data-v="${k}" ${tab === k ? 'aria-current="page"' : ''}>${t}</button>`).join('')}</nav></header>${tab === 'play' ? `<div class="hero">${TBBoard.scene()}</div>` : ''}<div class="wrap">${{ play: setupView, classes: classesView, bank: bankView, backup: backupView }[tab]()}</div>`;
    scrollTo(0, y); if (f && $('#' + f)) $('#' + f).focus();
  }
  const toggle = (a, v) => { const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); };
  const done = () => { save(); render(); };
  const curC = () => db.classes.find(c => c.id === cur);
  // keep today's teams in step with roster and attendance changes
  function resync() { const s = S(), c = cls(); if (!c) { s.teams = null; return; } s.away = s.away.filter(id => c.students.some(x => x.id === id)); s.teams = null; held = null; }
  const acts = {
    tab(v) { tab = v; editQ = null; render(); scrollTo(0, 0); }, close() { dlg.close(); }, start, board: openBoard,
    one() { db.view = 'one'; after(); }, two() { db.view = 'two'; after(); },
    full() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); },
    away(v) { const s = S(); toggle(s.away, v); if (s.teams && !s.away.includes(v) && !s.teams.some(t => t.ids.includes(v))) { const x = cls().students.find(q => q.id === v), nm = /^\d+$/.test(x.island) ? 'Island ' + x.island : x.island; let t = s.how === 'island' && s.teams.find(t => t.name === nm); if (!t && s.how === 'island' && nm) s.teams.push(t = { name: nm, ids: [] }); (t || s.teams.slice().sort((a, b) => a.ids.length - b.ids.length)[0]).ids.push(v); } done(); },
    kind(v) { S().kind = v; done(); }, mk(v) { if (v === 'island' && !cls().students.some(x => x.island)) return toast('No islands yet. Add them under Classes.'); makeTeams(v); done(); },
    hold(v) { held = held === v ? null : v; render(); }, drop(v) { if (!held) return; S().teams.forEach(t => t.ids = t.ids.filter(i => i !== held)); S().teams[v].ids.push(held); held = null; done(); },
    diff(v) { toggle(S().diffs, +v); done(); }, math(v) { toggle(S().math, v); done(); }, trivia(v) { toggle(S().trivia, v); done(); }, mine(v) { toggle(S().mine, v); done(); },
    all(v) { S()[v] = v === 'math' ? allMath.slice() : v === 'trivia' ? TBTrivia.cats.slice() : units(); done(); }, none(v) { S()[v] = []; done(); },
    endType(v) { S().endType = v; done(); }, timer(v) { S().timer = +v; done(); },
    pickC(v) { cur = v; render(); }, delC() { const c = curC(); ask(`Delete ${c.name}?`, 'This removes its student list from this browser.', 'Delete class', () => { db.classes = db.classes.filter(x => x !== c); if (S().classId === c.id) { S().classId = ''; resync(); } cur = null; done(); }); },
    delS(v) { const c = curC(); c.students = c.students.filter(s => s.id !== v); if (c === cls()) resync(); done(); },
    editQ(v) { editQ = v; render(); $('#bq').focus(); scrollTo(0, 0); }, cancelQ() { editQ = null; render(); }, delQ(v) { const q = db.bank.find(x => x.id === v); ask('Delete this question?', q.q, 'Delete question', () => { db.bank = db.bank.filter(x => x !== q); done(); }); },
    export() { const a = document.createElement('a'), d = new Date(); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'trashketball', classes: db.classes, bank: db.bank }, null, 1)], { type: 'application/json' })); a.download = `trashketball-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  };
  const forms = {
    newC() { const c = { id: uid(), name: $('#ncn').value.trim(), students: [] }; if (!c.name) return; db.classes.push(c); cur = c.id; if (!S().classId) { S().classId = c.id; resync(); } done(); $('#ncn').value = ''; },
    addS() { const c = curC(); const add = $('#adds').value.split('\n').map(l => { const [n, i] = l.split(/[,\t]/); return { id: uid(), name: (n || '').trim(), island: (i || '').trim().replace(/^island\s+/i, '') }; }).filter(s => s.name); if (!add.length) return toast('Type at least one name first.'); c.students.push(...add); if (c === cls()) resync(); done(); toast(`Added ${add.length} ${add.length === 1 ? 'student' : 'students'}.`); },
    saveQ() { const v = { q: $('#bq').value.trim(), a: $('#ba').value.trim(), d: +$('#bd').value, unit: $('#bu').value.trim() || 'General' }; if (!v.q || !v.a) return; const e = db.bank.find(q => q.id === editQ); if (e) Object.assign(e, v); else { if (!units().includes(v.unit)) S().mine.push(v.unit); db.bank.push({ id: uid(), ...v }); } editQ = null; done(); $('#bq').value = $('#ba').value = ''; $('#bu').value = v.unit; $('#bq').focus(); toast('Question saved.'); },
    pasteQ() { let n = 0, bad = []; $('#pq').value.split('\n').forEach((l, i) => { if (!l.trim()) return; const [q, a, d, u] = l.split(l.includes('\t') ? '\t' : '|').map(x => x.trim()); if (!q || !a) return bad.push(i + 1); const unit = u || unitF || 'General', k = (d || '').toLowerCase(); if (!units().includes(unit)) S().mine.push(unit); db.bank.push({ id: uid(), q, a, unit, d: /^(3|h)/.test(k) ? 3 : /^(2|m)/.test(k) ? 2 : 1 }); n++; }); done(); toast(`Added ${n}.` + (bad.length ? ` Skipped line ${bad.join(', ')}: no answer found.` : '')); }
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act],[data-p],[data-side]'); if (!t || t.disabled) return; const d = t.dataset;
    if (d.act === 'drop' && e.target.matches('input')) return;
    if (d.p) play[d.p](d.v); else if (d.side) { if (db.game) play.side(d.side); } else acts[d.act](d.v);
  });
  document.addEventListener('submit', e => { const f = e.target.dataset.form; if (f) { e.preventDefault(); forms[f](); } });
  document.addEventListener('change', e => {
    const t = e.target, d = t.dataset, s = S();
    if (d.set) { if (d.set === 'classId') { s.classId = t.value; s.away = []; resync(); } else if (d.set === 'count') { s.count = +t.value; if (cls()) makeTeams('random'); } else s[d.set] = Math.max(1, Math.min(500, Math.round(+t.value) || 1)); done(); }
    else if (d.tn != null) { s.teams[d.tn].name = t.value.trim() || 'Team ' + (+d.tn + 1); save(); } else if (d.gn != null) { s.names[d.gn] = t.value.trim(); save(); }
    else if ('cn' in d) { curC().name = t.value.trim() || curC().name; done(); }
    else if (d.sn) { const x = curC().students.find(q => q.id === d.sn); x.name = t.value.trim() || x.name; t.value = x.name; save(); } else if (d.si) { curC().students.find(q => q.id === d.si).island = t.value.trim().replace(/^island\s+/i, ''); if (curC() === cls()) resync(); save(); }
    else if ('uf' in d) { unitF = t.value; render(); }
    else if (t.id === 'imp' && t.files[0]) t.files[0].text().then(x => { const j = JSON.parse(x); if (j.app !== 'trashketball') throw 0; const c = clean(j); ask('Restore this backup?', `It has ${c.classes.length} classes and ${c.bank.length} questions. They will replace what is here now.`, 'Restore', () => { db.classes = c.classes; db.bank = c.bank; S().classId = ''; S().away = []; S().mine = units(); resync(); cur = null; done(); toast('Backup restored.'); }); }).catch(() => toast('That file is not a Trashketball backup.'));
  });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const b = $('.pboard'); if (b) TBBoard.relayout(b); }, 100); });
  document.fonts.ready.then(() => { const b = $('.pboard'); if (b) TBBoard.relayout(b); });
  if (db.game && !(db.game.g && db.game.g.sides && db.game.g.v === 1)) db.game = null;
  render(); push();
}
