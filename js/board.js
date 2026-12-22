// Draws what students see. Used by the separate board window and by one-screen mode.
(function (root) {
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = t => esc(t).replace(/\{([^{}\/]+)\/([^{}]+)\}/g, '<span class="fr"><span>$1</span><span class="sl">/</span><span>$2</span></span>').replace(/\^([\u2212-]?\w+)/g, '<sup>$1</sup>');
  const mmss = n => { n = Math.max(0, Math.ceil(n)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
  const left = c => !c ? 0 : c.endsAt ? Math.max(0, (c.endsAt - Date.now()) / 1000) : c.left;
  const tx = (x, y, t, a) => `<text x="${x}" y="${y}" text-anchor="${a || 'middle'}">${t}</text>`;

  function figure(f) {
    if (!f) return '';
    const S = (w, h, b) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-label="Figure for the question">${b}</svg>`, u = f.u ? ' ' + f.u : '';
    if (f.t === 'circle') return S(300, 300, `<circle class="shape" cx="150" cy="150" r="125"/><path class="ln" d="M${f.k === 'd' ? 25 : 150} 150H275"/><circle class="dot" cx="150" cy="150" r="5"/>${tx(f.k === 'd' ? 150 : 212, 136, f.v + u)}`);
    if (f.t === 'trap') {
      const k = 270 / f.b, a = Math.max(60, f.a * k), H = Math.min(190, Math.max(110, f.h * k)), x = 45 + (270 - a) * .35, y = 45, b = y + H;
      return S(360, H + 95, `<path class="shape" d="M${x} ${y}h${a}L315 ${b}H45Z"/><path class="ln dash" d="M${x + 14} ${y}V${b}"/><path class="ln thin" d="M${x + 14} ${b - 14}h14v14"/>${tx(x + a / 2, 32, f.a + u)}${tx(180, b + 36, f.b + u)}${tx(x + 26, y + H / 2 + 8, f.h + u, 'start')}`);
    }
    if (f.t === 'prism') {
      const m = 190 / Math.max(f.l, f.h), l = Math.max(80, f.l * m), h = Math.max(60, f.h * m), d = 35 + Math.min(45, f.w * 5), x = 80, y = d + 15, w = x + l + d + 70;
      return S(w, y + h + 50, `<path class="shape" d="M${x} ${y}h${l}v${h}h${-l}Z"/><path class="shape lite" d="M${x} ${y}l${d} ${-d}h${l}l${-d} ${d}Z"/><path class="shape dark" d="M${x + l} ${y}l${d} ${-d}v${h}l${-d} ${d}Z"/>${tx(x + l / 2, y + h + 34, f.l + u)}${tx(x - 10, y + h / 2 + 8, f.h + u, 'end')}${tx(x + l + d / 2 + 14, y + h - d / 2 + 20, f.w + u, 'start')}`);
    }
    if (f.t === 'ell') {
      const m = Math.min(260 / f.W, 210 / f.H), W = f.W * m, H = f.H * m, w = f.w * m, h = f.h * m, x = 75, y = 45;
      return S(W + 160, H + 95, `<path class="shape" d="M${x} ${y}h${W - w}v${h}h${w}v${H - h}h${-W}Z"/>${tx(x + W / 2, y + H + 34, f.W + u)}${tx(x - 10, y + H / 2 + 8, f.H + u, 'end')}${tx(x + W - w / 2, y + h - 10, f.w + u)}${tx(x + W - w + 10, y + h / 2 - (h < 70 ? 12 : 0), f.h + u, 'start')}`);
    }
    if (f.t === 'pie') {
      const col = ['#ff6b3d', '#ffd23f', '#2f9e8f', '#8fc1ff']; let a = -Math.PI / 2, o = '';
      f.ps.forEach((p, i) => { const b = a + p / 50 * Math.PI, mid = (a + b) / 2, P = t => `${170 + 130 * Math.cos(t)} ${145 + 130 * Math.sin(t)}`, lx = 170 + 84 * Math.cos(mid), ly = 145 + 84 * Math.sin(mid); o += `<path d="M170 145L${P(a)}A130 130 0 ${p > 50 ? 1 : 0} 1 ${P(b)}Z" fill="${col[i]}" stroke="#fff" stroke-width="3"/><text class="pv" x="${lx}" y="${ly + 7}" text-anchor="middle">${f.hide === i ? '?' : p + '%'}</text>`; a = b; });
      f.labs.forEach((l, i) => { o += `<rect x="325" y="${54 + i * 48}" width="24" height="24" rx="4" fill="${col[i]}"/>${tx(360, 75 + i * 48, l, 'start')}`; });
      return S(480, 290, o);
    }
    return '';
  }

  // The gym: four shooting spots and the trash can.
  const SPOT = { 1: 820, 2: 630, 3: 420, 5: 150 };
  const ball = '<g class="ball"><path d="M-22-8L-10-22 6-20 20-12 23 4 14 20-4 23-19 14Z" fill="#fff"/><path d="M-10-22L-2-6-22-8M-2-6L6-20M-2-6L20-12M-2-6L4 9 23 4M4 9L14 20M4 9L-4 23M4 9L-19 14-2-6" fill="none" stroke="#9fb2cf" stroke-width="2.5"/></g>';
  function scene(shot) {
    return `<svg class="scene" viewBox="0 90 1200 240" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Shooting spots worth 1, 2, 3 and 5 points, and the trash can">
<rect x="-3000" y="-2000" width="7200" height="2330" fill="#1b4fd1"/><path d="M-3000 196H4200" stroke="#fff" stroke-width="10"/><rect x="-3000" y="204" width="7200" height="126" fill="#e8b36a"/>
<path d="M-3000 232H4200M-3000 264H4200M-3000 298H4200" stroke="#d59c4f" stroke-width="2"/><path d="M130 204v28M520 204v28M900 204v28M310 232v32M740 232v32M1130 232v32M90 264v34M560 264v34M980 264v34" stroke="#d59c4f" stroke-width="2"/>
${[5, 3, 2, 1].map(n => `<g class="spot${shot && shot.pts === n ? ' on' : ''}" transform="translate(${SPOT[n]} 268)"><ellipse rx="64" ry="24"/><text y="12" text-anchor="middle">${n}</text></g>`).join('')}
<ellipse cx="1062" cy="292" rx="96" ry="13" fill="#b87f38"/><ellipse cx="1050" cy="122" rx="74" ry="15" fill="#20304f"/>
<g class="flying" transform="translate(${shot ? SPOT[shot.pts] : 940} ${shot ? 190 : 278})">${ball}</g>
<path d="M976 122a74 15 0 0 0 148 0L1108 284a58 11 0 0 1-116 0Z" fill="#8c9ab3"/><path d="M1086 134L1124 122 1108 284 1078 293Z" fill="#6f7e99"/><path d="M1002 140L1012 282M1032 145L1036 290M1064 145L1062 290M1096 141L1086 286" stroke="#5c6a85" stroke-width="5"/><path d="M976 122a74 15 0 0 0 148 0" fill="none" stroke="#dfe6f2" stroke-width="9" stroke-linecap="round"/></svg>`;
  }
  function fly(el, shot) {
    const b = el.querySelector('.flying'); if (!b) return;
    const x0 = SPOT[shot.pts], x1 = shot.made ? 1050 : 905, y0 = 190, y1 = shot.made ? 175 : 284, H = 150 + (1050 - x0) * .04;
    const at = t => { t = Math.min(1, t); b.setAttribute('transform', `translate(${x0 + (x1 - x0) * t} ${y0 + (y1 - y0) * t - H * 4 * t * (1 - t) * .75}) rotate(${t * 500})`); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return at(1);
    const s = performance.now(), run = n => { if (!b.isConnected) return; const t = (n - s) / 900; at(Math.max(0, t)); if (t < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
  }

  const DIFF = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
  const pts = n => n + (n === 1 ? ' point' : ' points');
  function status(v) {
    const n = id => { const s = v.sides.find(x => x.id === id); return s ? esc(s.name) : ''; };
    if (v.phase === 'question') return 'Hands up if you know it!';
    if (v.phase === 'steal') return `${n(v.missed)} missed${v.lost ? ` and lost ${pts(v.lost)}` : ''}. Who can steal?`;
    if (v.phase === 'judge') return `${v.who ? esc(v.who) + ' answers for ' : ''}${n(v.active)}${v.who ? '' : v.steal ? ' is stealing' : ' is up'}`;
    if (v.phase === 'shot') return `Correct! +${v.q.d} for ${n(v.active)}. ${v.solo ? 'Pick your shot.' : 'Pick your shooter and your shot.'}`;
    if (v.phase === 'done') return v.shot ? (v.shot.made ? `It's in! +${v.shot.pts} for ${n(v.active)}` : `No good from the ${v.shot.pts}. ${n(v.active)} keeps the ${pts(v.q.d)}.`) : 'On to the next one';
    return '';
  }
  function cards(v) {
    const n = v.sides.length, many = n > 8, cols = many ? Math.min(10, Math.ceil(n / Math.ceil(n / 10))) : n;
    return `<div class="cards${many ? ' many' : ''}" style="--n:${cols}">${v.sides.map(s => `<button type="button" class="side c${s.color}${s.id === v.active ? ' on' : ''}${s.id === v.missed && v.phase !== 'done' ? ' out' : ''}" data-side="${s.id}"><span class="nm">${esc(s.name)}</span><span class="sc">${s.score}</span></button>`).join('')}</div>`;
  }
  const lastShot = new WeakMap(), lastKey = new WeakMap();

  function render(el, v) {
    el.classList.add('board');
    if (!v || !v.phase || v.phase === 'idle') { el.innerHTML = `<div class="b-idle"><h1>Trashketball</h1><p>Get ready. The game is about to start.</p>${scene()}</div>`; lastKey.delete(el); return; }
    el._v = v;
    const key = JSON.stringify([v.phase, v.num, v.q, v.sides, v.active, v.who, v.shot, v.missed]);
    if (lastKey.get(el) !== key) {
      lastKey.set(el, key);
      if (v.phase === 'over') {
        const r = TBGame.ranks(v), win = r.filter(s => s.place === 1), names = win.map(s => esc(s.name));
        el.innerHTML = `<div class="b-over"><h1 class="fit">${names.length > 4 ? names.length + '-way tie!' : names.join(' and ') + (names.length > 1 ? ' tie!' : v.solo || !/s$/i.test(win[0].name) ? ' wins!' : ' win!')}</h1><p>${pts(win[0].score)}</p><ol style="--r:${Math.ceil(Math.min(10, r.length) / 2)}">${r.slice(0, 10).map(s => `<li class="c${s.color}"><span>${s.place}</span><b>${esc(s.name)}</b><span>${s.score}</span></li>`).join('')}</ol>${scene({ pts: 5, made: true })}</div>`;
        fly(el, { pts: 5, made: true });
      } else {
        const court = v.phase === 'shot' || (v.phase === 'done' && v.shot);
        el.innerHTML = `<header class="b-top"><span class="lab">${esc(v.q.label)}</span><span class="worth">${DIFF[v.q.d]}: ${pts(v.q.d)}</span><span class="cnt">Question ${v.num}${v.end.type === 'questions' ? ' of ' + v.end.val : ''}${v.end.type === 'score' ? `, first to ${v.end.val}` : ''}</span><span class="clk"></span></header>
<main class="b-main${court ? ' court' : ''}${v.q.fig ? ' hasfig' : ''}"><div class="b-q"><div class="fit"><p class="qt">${fmt(v.q.q)}</p>${v.q.a != null ? `<p class="an">${fmt(v.q.a)}</p>` : ''}</div>${figure(v.q.fig)}</div>${court ? scene(v.shot) : ''}</main>
<div class="b-stat p-${v.phase}${v.shot ? (v.shot.made ? ' made' : ' miss') : ''}"><span>${status(v)}</span><b class="tm"></b></div>${cards(v)}`;
        if (v.shot && lastShot.get(el) !== v.shotNo) fly(el, v.shot); else if (v.shot) { const b = el.querySelector('.flying'); b.setAttribute('transform', v.shot.made ? 'translate(1050 175)' : 'translate(905 284)'); }
        lastShot.set(el, v.shotNo);
      }
      fit(el);
    }
    tick(el);
  }
  function fit(el) {
    el.querySelectorAll('.fit').forEach(f => { let k = 1; f.style.setProperty('--k', k); const box = f.parentElement; while (k > .3 && (f.scrollHeight > f.clientHeight + 2 || f.scrollWidth > f.clientWidth + 2 || (box.matches('.b-q') && box.scrollHeight > box.clientHeight + 2))) { k -= .05; f.style.setProperty('--k', k); } });
  }
  function tick(el) {
    const v = el._v; if (!v || !v.q) return;
    const t = el.querySelector('.tm'), c = el.querySelector('.clk');
    if (t) { const n = left(v.qt), on = v.qt && ['question', 'judge', 'steal'].includes(v.phase); t.textContent = !on ? '' : n > 0 ? Math.ceil(n) : "Time's up"; t.classList.toggle('low', on && n <= 5); }
    if (c) c.textContent = v.clock ? (left(v.clock) > 0 ? mmss(left(v.clock)) + ' left' : 'Last question') : '';
  }
  root.TBBoard = { render, tick, fit, fmt, esc, figure, left, mmss, scene, DIFF, pts, status, relayout(el) { lastKey.delete(el); if (el._v) render(el, el._v); } };
})(window);
