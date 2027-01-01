/* TypeMaster Platinum 2 - shared interface pieces: DOM helper, keyboard with hands, coach art, charts. */
(function () {
  'use strict';
  const TM = window.TM, NS = 'http://www.w3.org/2000/svg';

  function put(el, kids) { for (const k of kids.flat(Infinity)) if (k !== null && k !== undefined && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k))); return el; }
  function attrs(el, a) {
    for (const k in a || {}) {
      const v = a[k]; if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'style' && typeof v === 'object') for (const s in v) s.startsWith('--') ? el.style.setProperty(s, v[s]) : el.style[s] = v[s];
      else if (k === 'value') el.value = v; else if (k === 'checked') el.checked = !!v; else el.setAttribute(k, v === true ? '' : v);
    }
    return el;
  }
  const h = (t, a, ...kids) => { const [tag, ...cls] = t.split('.'), el = document.createElement(tag); if (cls.length) el.className = cls.join(' '); return put(attrs(el, a), kids); };
  const s = (t, a, ...kids) => put(attrs(document.createElementNS(NS, t), a), kids);
  const btn = (label, fn, cls, a) => h('button' + (cls ? '.' + cls.split(' ').join('.') : ''), Object.assign({ type: 'button', onclick: fn }, a), label);

  function toast(msg) { const t = h('div.toast', { role: 'status' }, msg); document.body.append(t); setTimeout(() => t.classList.add('gone'), 3800); setTimeout(() => t.remove(), 4300); }
  function dialog(title, body, buttons) {
    return new Promise(res => {
      const prev = document.activeElement, close = v => { back.remove(); document.removeEventListener('keydown', esc, true); if (prev && prev.focus) prev.focus(); res(v); };
      const esc = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(null); } };
      const row = h('div.row.end', null, buttons.map(b => btn(b.label, () => { const v = b.read ? b.read() : b.value; if (v !== undefined) close(v); }, 'btn ' + (b.cls || ''))));
      const back = h('div.modal', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('div.sheet', null, h('h2', null, title), body, row));
      document.body.append(back); document.addEventListener('keydown', esc, true);
      const f = back.querySelector('input,textarea,select') || row.lastChild; if (f) f.focus();
    });
  }

  /* ---------- keyboard ---------- */
  // finger: 0-3 left little..index, 4 left thumb, 5 right thumb, 6-9 right index..little
  const ROWS = [
    ['` ~ 0', '1 ! 0', '2 @ 1', '3 # 2', '4 $ 3', '5 % 3', '6 ^ 6', '7 & 6', '8 * 7', '9 ( 8', '0 ) 9', '- _ 9', '= + 9', 'Backspace|2|9'],
    ['Tab|1.5|0', 'q Q 0', 'w W 1', 'e E 2', 'r R 3', 't T 3', 'y Y 6', 'u U 6', 'i I 7', 'o O 8', 'p P 9', '[ { 9', '] } 9', '\\ | 9 1.5'],
    ['Caps|1.75|0', 'a A 0', 's S 1', 'd D 2', 'f F 3', 'g G 3', 'h H 6', 'j J 6', 'k K 7', 'l L 8', '; : 9', "' \" 9", 'Enter|2.25|9'],
    ['ShiftL|2.25|0', 'z Z 0', 'x X 1', 'c C 2', 'v V 3', 'b B 3', 'n N 6', 'm M 6', ', < 7', '. > 8', '/ ? 9', 'ShiftR|2.75|9'],
    ['Ctrl|1.75|0', 'Alt|1.5|4', 'Space|8.5|5', 'Alt |1.5|5', 'Ctrl |1.75|9']
  ];
  const LEFT_N = [6, 6, 6, 6]; // keys belonging to the left hand in the first four rows, used by the split view
  const FC = ['f4', 'f3', 'f2', 'f1', 'f0', 'f0', 'f1', 'f2', 'f3', 'f4'];
  const FINGER = ['left little finger', 'left ring finger', 'left middle finger', 'left index finger', 'left thumb', 'right thumb', 'right index finger', 'right middle finger', 'right ring finger', 'right little finger'];
  const U = 50, P = 4;

  function layout(split) {
    const keys = [], gap = split ? 70 : 0; let y = 0;
    ROWS.forEach((row, ri) => {
      let x = 0;
      row.forEach((k, i) => {
        let lo, up = '', f, w = 1;
        if (k.includes('|') && !k.startsWith('\\')) { const q = k.split('|'); lo = q[0]; w = +q[1]; f = +q[2]; }
        else { const q = k.split(' '); lo = q[0]; up = q[1]; f = +q[2]; w = +(q[3] || 1); }
        const right = ri < 4 && i >= LEFT_N[ri];
        const off = right ? gap : 0, ww = ri === 4 && lo === 'Space' ? w * U + gap : w * U;
        keys.push({ lo, up, f, x: x + off + (ri === 4 && i > 2 ? gap : 0), y, w: ww, cx: 0, cy: y + U / 2 });
        keys[keys.length - 1].cx = keys[keys.length - 1].x + ww / 2; x += w * U;
      });
      y += U;
    });
    return { keys, W: 15 * U + gap, H: 5 * U };
  }
  const NAMES = { ShiftL: 'Shift', ShiftR: 'Shift', 'Alt ': 'Alt', 'Ctrl ': 'Ctrl', Space: '' };

  class Keyboard {
    constructor(o) {
      o = o || {}; this.o = o; const L = this.L = layout(o.split); this.map = {}; this.els = {};
      const pad = 10, extra = o.hands ? 96 : 0;
      this.svg = s('svg', { viewBox: `${-pad} ${-pad} ${L.W + pad * 2} ${L.H + pad * 2 + extra}`, class: 'kb', role: 'img', 'aria-label': 'On-screen keyboard' });
      this.svg.append(s('rect', { x: -pad, y: -pad, width: L.W + pad * 2, height: L.H + pad * 2, rx: 14, class: 'kb-case' }));
      for (const k of L.keys) {
        const letter = /^[a-z]$/.test(k.lo), g = s('g', { class: 'key ' + FC[k.f] + (k.lo.length > 1 ? ' mod' : '') });
        g.append(s('rect', { x: k.x + P / 2, y: k.y + P / 2, width: k.w - P, height: U - P, rx: 7, class: 'cap' }), s('rect', { x: k.x + 9, y: k.y + U - 9, width: k.w - 18, height: 3, rx: 1.5, class: 'tint' }));
        if (letter) g.append(s('text', { x: k.cx, y: k.y + 31, class: 'kt' }, k.up));
        else if (k.up) g.append(s('text', { x: k.cx, y: k.y + 19, class: 'kt sm' }, k.up), s('text', { x: k.cx, y: k.y + 37, class: 'kt sm' }, k.lo));
        else g.append(s('text', { x: k.cx, y: k.y + 30, class: 'kt mod' }, k.lo in NAMES ? NAMES[k.lo] : k.lo));
        if (k.lo === 'f' || k.lo === 'j') g.append(s('rect', { x: k.cx - 7, y: k.y + 35, width: 14, height: 2.5, rx: 1, class: 'ridge' }));
        this.svg.append(g); this.els[k.lo] = g; this.map[k.lo] = [k, false]; if (k.up) this.map[k.up] = [k, true];
      }
      this.map[' '] = this.map.Space;
      if (o.hands) this.makeHands();
    }
    find(ch) { if (!ch) return null; return this.map[ch] || this.map[ch.normalize('NFD')[0]] || this.map[{ 'ß': 's' }[ch]] || null; }
    makeHands() {
      const at = c => this.map[c][0], H = this.L.H, dy = 8;
      const home = [at('a'), at('s'), at('d'), at('f'), null, null, at('j'), at('k'), at('l'), at(';')];
      const sp = this.map.Space[0], lx = (home[0].cx + home[3].cx) / 2 + 14, rx = (home[6].cx + home[9].cx) / 2 - 14, py = H + 50;
      const root = [[lx - 54, py - 16], [lx - 24, py - 32], [lx + 8, py - 34], [lx + 38, py - 24], [lx + 58, py + 22], [rx - 58, py + 22], [rx - 38, py - 24], [rx - 8, py - 34], [rx + 24, py - 32], [rx + 54, py - 16]];
      const g = s('g', { class: 'hands' }); this.fingers = [];
      const palm = (x, m) => s('path', { class: 'skin', d: `M${x - 64 * m} ${py - 14} Q${x - 30 * m} ${py - 48} ${x + 44 * m} ${py - 32} Q${x + 78 * m} ${py + 4} ${x + 66 * m} ${py + 34} Q${x + 52 * m} ${py + 58} ${x + 44 * m} ${py + 70} L${x - 46 * m} ${py + 70} Q${x - 72 * m} ${py + 24} ${x - 64 * m} ${py - 14}Z` });
      g.append(palm(lx, 1), palm(rx, -1));
      for (let i = 0; i < 10; i++) {
        const t = i === 4 ? { x: lx + 100, y: sp.cy + 2 } : i === 5 ? { x: rx - 100, y: sp.cy + 2 } : { x: home[i].cx, y: home[i].cy + dy };
        const ln = s('path', { class: 'finger', 'stroke-width': i === 0 || i === 9 ? 25 : i === 4 || i === 5 ? 30 : 28 }); g.append(ln);
        this.fingers.push({ home: t, x: t.x, y: t.y, tx: t.x, ty: t.y, root: root[i], ln });
      }
      this.svg.append(g);
      this.hot = s('path', { class: 'finger hot', 'stroke-width': 24 }); this.hot2 = s('path', { class: 'finger hot', 'stroke-width': 22 });
      this.hg = s('g', { class: 'hotg' }, this.hot, this.hot2); this.svg.append(this.hg); this.draw();
    }
    path(f, short) {
      const [rx, ry] = f.root, mx = (rx + f.x) / 2 + (rx - f.x) * .12, my = (ry + f.y) / 2 - 8;
      return short ? `M${mx} ${my} Q${(mx + f.x) / 2} ${(my + f.y) / 2 - 2} ${f.x} ${f.y}` : `M${rx} ${ry} Q${mx} ${my} ${f.x} ${f.y}`;
    }
    draw() {
      for (const f of this.fingers) f.ln.setAttribute('d', this.path(f));
      const a = this.on || []; this.hot.setAttribute('d', a[0] === undefined ? '' : this.path(this.fingers[a[0]], true)); this.hot2.setAttribute('d', a[1] === undefined ? '' : this.path(this.fingers[a[1]], true));
    }
    animate() {
      if (this.raf) return; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const step = () => { let busy = false; for (const f of this.fingers) { const k = still ? 1 : .34; f.x += (f.tx - f.x) * k; f.y += (f.ty - f.y) * k; if (Math.abs(f.tx - f.x) + Math.abs(f.ty - f.y) > .4) busy = true; else { f.x = f.tx; f.y = f.ty; } } this.draw(); this.raf = busy ? requestAnimationFrame(step) : 0; };
      this.raf = requestAnimationFrame(step);
    }
    target(ch) { // light the next key, the Shift on the other hand, and move the right finger
      for (const e of this.lit || []) e.classList.remove('next'); this.lit = [];
      const hit = this.find(ch); let on = [];
      if (hit) {
        const [k, up] = hit, sh = up && k.up ? (k.f < 5 ? 'ShiftR' : 'ShiftL') : null; this.lit.push(this.els[k.lo]); if (sh) this.lit.push(this.els[sh]);
        for (const e of this.lit) e.classList.add('next'); on = [k.f]; if (sh) on.push(sh === 'ShiftL' ? 0 : 9);
        if (this.fingers) {
          for (const f of this.fingers) { f.tx = f.home.x; f.ty = f.home.y; }
          if (k.lo !== 'Space') { this.fingers[k.f].tx = k.cx; this.fingers[k.f].ty = k.cy + 8; }
          if (sh) { const q = this.map[sh][0], f = this.fingers[on[1]]; f.tx = sh === 'ShiftL' ? q.x + q.w - 32 : q.x + 32; f.ty = q.cy + 8; }
        }
      }
      if (this.fingers) { this.on = on; this.animate(); }
      return hit ? FINGER[hit[0].f] + (on.length > 1 ? ' with the ' + (on[1] === 0 ? 'left' : 'right') + ' Shift' : '') : '';
    }
    press(ch, ok) { const hit = this.find(ch); if (!hit) return; const e = this.els[hit[0].lo], c = ok ? 'hit' : 'bad'; e.classList.remove('hit', 'bad'); void e.getBoundingClientRect(); e.classList.add(c); setTimeout(() => e.classList.remove(c), 170); }
    heat(fn, tip) { // fn(key) -> 0..1 or null
      for (const k of this.L.keys) { const e = this.els[k.lo]; if (k.lo.length > 1) continue; const v = fn(k.lo); e.classList.add('heat'); e.style.setProperty('--h', v === null ? 0 : Math.min(1, v)); if (v !== null) { e.append(s('title', null, tip(k.lo))); } else e.classList.add('none'); }
    }
  }

  class Numpad { // the 10-key pad
    constructor() {
      const K = [['7', 0, 0, 6], ['8', 1, 0, 7], ['9', 2, 0, 8], ['-', 3, 0, 9], ['4', 0, 1, 6], ['5', 1, 1, 7], ['6', 2, 1, 8], ['+', 3, 1, 9, 1, 2], ['1', 0, 2, 6], ['2', 1, 2, 7], ['3', 2, 2, 8], ['0', 0, 3, 5, 2], ['.', 2, 3, 8], ['Enter', 3, 3, 9]];
      this.els = {}; this.f = {}; this.svg = s('svg', { viewBox: '-10 -10 260 260', class: 'kb pad', role: 'img', 'aria-label': 'Number pad' }, s('rect', { x: -10, y: -10, width: 260, height: 260, rx: 14, class: 'kb-case' }));
      for (const [c, x, y, f, w, hh] of K) {
        const W = (w || 1) * 60, H = (hh || 1) * 60, g = s('g', { class: 'key ' + FC[f] }, s('rect', { x: x * 60 + 2, y: y * 60 + 2, width: W - 4, height: H - 4, rx: 8, class: 'cap' }), s('rect', { x: x * 60 + 12, y: y * 60 + H - 11, width: W - 24, height: 3, rx: 1.5, class: 'tint' }), s('text', { x: x * 60 + W / 2, y: y * 60 + H / 2 + 7, class: 'kt' + (c.length > 1 ? ' mod' : '') }, c));
        this.svg.append(g); this.els[c] = g; this.f[c] = f;
      }
      this.els[' '] = this.els.Enter; this.f[' '] = 9;
    }
    target(ch) { if (this.lit) this.lit.classList.remove('next'); this.lit = this.els[ch] || null; if (this.lit) this.lit.classList.add('next'); return ch === ' ' ? 'Enter or Space' : ch ? FINGER[this.f[ch]] : ''; }
    press(ch, ok) { const e = this.els[ch]; if (!e) return; const c = ok ? 'hit' : 'bad'; e.classList.add(c); setTimeout(() => e.classList.remove(c), 170); }
  }

  /* ---------- Pica the magpie (original art) ---------- */
  const MOOD = {
    calm: { tilt: 0, eye: 'M109 72a11 11 0 1 0 22 0a11 11 0 1 0-22 0', pupil: [122, 72, 5.5], beak: 2, wing: 0 },
    happy: { tilt: -5, eye: 'M108 76q12-17 24 0q-12-7-24 0', pupil: null, beak: 9, wing: -26 },
    thrilled: { tilt: -9, eye: 'M107 70a13 13 0 1 0 26 0a13 13 0 1 0-26 0', pupil: [121, 68, 7.5], beak: 15, wing: -62, spark: 1 },
    puzzled: { tilt: 11, eye: 'M109 72a11 11 0 1 0 22 0a11 11 0 1 0-22 0', pupil: [119, 68, 5], beak: 3, wing: 0, ask: 1 },
    stern: { tilt: 2, eye: 'M108 68l24 5a12 11 0 0 1-24 0z', pupil: [121, 74, 4.5], beak: 1, wing: 6 },
    sad: { tilt: 7, eye: 'M108 75a12 9 0 0 1 24-5a12 11 0 0 1-24 5z', pupil: [120, 77, 4.5], beak: 1, wing: 10 }
  };
  function picaSVG(mood) {
    const m = MOOD[mood] || MOOD.calm, e = s('svg', { viewBox: '0 0 200 200', class: 'pica', role: 'img', 'aria-label': 'Pica the magpie, ' + mood });
    const pth = (d, f, a) => s('path', Object.assign({ d, fill: f }, a));
    const head = s('g', { transform: `rotate(${m.tilt} 104 104)` },
      s('circle', { cx: 102, cy: 76, r: 42, fill: '#131a21' }), pth('M64 62q10-26 38-27q-22 10-28 30z', '#26566b', { opacity: .75 }),
      pth(`M134 ${80 + m.beak * .3}q20 ${2 + m.beak} 32 ${6 + m.beak}q-14 6-34 ${2}z`, '#56646f'), pth('M134 64q26-2 48 18q-22 5-48 6q-6-12 0-24z', '#7d8c97'), pth('M134 66q22 0 42 14q-22-7-42-7z', '#a9b6bf'),
      pth(m.eye, '#fdfefe'), m.pupil && s('circle', { cx: m.pupil[0], cy: m.pupil[1], r: m.pupil[2], fill: '#131a21' }), m.pupil && s('circle', { cx: m.pupil[0] + 2, cy: m.pupil[1] - 2, r: 1.8, fill: '#fff' }),
      pth('M58 62q4-34 46-35q34 1 43 27l-4 5q-14-16-42-16q-30 1-38 23z', '#3a2a1f'), pth('M96 46q34-8 76 14q-8 8-20 4q-28-10-58-4q-6-8 2-14z', '#1f9d74', { opacity: .9 }), pth('M100 48q30-6 62 10q-32-8-62-5z', '#9ff0cf', { opacity: .55 }));
    put(e, [
      pth('M66 146L14 190q-2 8 8 8l22-2l46-32z', '#173a49'), pth('M66 146L20 190l12 6l44-36z', '#2b8396'),
      pth('M56 128q-4 68 50 70q54-2 44-72q-10-32-48-30q-40 0-46 32z', '#131a21'), pth('M80 122q-8 66 28 72q38-4 30-72q-28 14-58 0z', '#f3f6f8'),
      pth('M84 140q24 8 52 0q6 48-27 54q-32-8-25-54z', '#a5582f'), pth('M84 140q4-18 12-26M136 140q-3-16-10-26', 'none', { stroke: '#7c3f20', 'stroke-width': 5, 'stroke-linecap': 'round' }), s('rect', { x: 97, y: 158, width: 27, height: 19, rx: 3, fill: '#8a4622' }),
      s('rect', { x: 102, y: 148, width: 11, height: 18, rx: 1.5, fill: '#dfe6eb' }), pth('M105 152h5M107.500 152v7', 'none', { stroke: '#5d656e', 'stroke-width': 1.6 }),
      s('g', { transform: `rotate(${m.wing} 74 120)` }, pth('M72 112q-30 26-22 72q26-10 36-44q2-22-14-28z', '#1a2a35'), pth('M68 122q-18 24-15 54q16-10 23-36q0-14-8-18z', '#2f7fa0'), pth('M72 114q-10 8-14 20q12 2 22-8q-2-10-8-12z', '#f3f6f8')),
      pth('M96 196v4M118 196v4', 'none', { stroke: '#56646f', 'stroke-width': 5 }), head,
      m.ask && s('text', { x: 168, y: 42, 'font-size': 36, 'font-weight': 700, fill: '#e8590c' }, '?'), m.spark && pth('M176 20l4 12l12 4l-12 4l-4 12l-4-12l-12-4l12-4zM26 50l3 8l8 3l-8 3l-3 8l-3-8l-8-3l8-3z', '#ffb35c')
    ]);
    return e;
  }
  const MIA = { calm: 'focused', happy: 'happy', thrilled: 'impressed', puzzled: 'confused', stern: 'annoyed', sad: 'disappointed' };
  function coachArt(who, mood) { return who === 'mia' ? h('img', { src: `img/mia-${MIA[mood] || 'focused'}.jpg`, alt: 'Mia, ' + mood, class: 'mia' }) : picaSVG(mood); }
  function coachSay(kind) { const p = TM.store.me, l = TM.data.COACHES[p.coach].lines[kind]; return l[Math.floor(Math.random() * l.length)]; }
  function coachBox(mood, text, big) {
    const p = TM.store.me, face = h('div.face' + (big ? '.big' : ''), null, coachArt(p.coach, mood)), line = h('p', { 'aria-live': 'polite' }, text);
    const el = h('div.coach' + (big ? '.big' : ''), null, face, h('div.bubble', null, h('strong', null, TM.data.COACHES[p.coach].name), line));
    el.set = (m, t, voice) => { if (m !== el.mood) { face.replaceChildren(coachArt(p.coach, m)); el.mood = m; } if (t) line.textContent = t; if (voice) TM.say(t); }; el.mood = mood; return el;
  }

  /* ---------- progress line chart ---------- */
  function lineChart(rows, o) { // rows: [{label, v}], o: {unit, color, goal, max}
    const Wd = 640, Ht = 220, L = 38, R = 52, T = 14, B = 26, vals = rows.map(r => r.v), lo = o.min || 0, top = Math.max(o.max || 0, ...vals, o.goal || 0, lo + 10);
    const step = [5, 10, 20, 25, 50].find(x => (top - lo) / x <= 5) || 50, hi = o.cap || Math.ceil(top / step) * step;
    const X = i => rows.length < 2 ? (L + Wd - R) / 2 : L + i * (Wd - L - R) / (rows.length - 1), Y = v => T + (hi - v) / (hi - lo) * (Ht - T - B);
    const g = s('svg', { viewBox: `0 0 ${Wd} ${Ht}`, class: 'chart', role: 'img', 'aria-label': o.title, tabindex: 0 });
    for (let v = lo; v <= hi; v += step) g.append(s('line', { x1: L, x2: Wd - R, y1: Y(v), y2: Y(v), class: 'grid' }), s('text', { x: L - 8, y: Y(v) + 4, class: 'tick', 'text-anchor': 'end' }, v));
    const d = rows.map((r, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(r.v).toFixed(1)).join('');
    g.append(s('path', { d: d + `L${X(rows.length - 1)} ${Y(lo)}L${X(0)} ${Y(lo)}Z`, class: 'area ' + o.color }));
    if (o.goal) g.append(s('line', { x1: L, x2: Wd - R, y1: Y(o.goal), y2: Y(o.goal), class: 'goal' }), s('text', { x: L + 6, y: Y(o.goal) - 6, class: 'tick' }, 'Goal ' + o.goal));
    g.append(s('path', { d, class: 'line ' + o.color }));
    const last = rows.length - 1; g.append(s('circle', { cx: X(last), cy: Y(rows[last].v), r: 4.5, class: 'dot ' + o.color }), s('text', { x: X(last) + 10, y: Y(rows[last].v) + 5, class: 'end' }, rows[last].v + (o.unit === '%' ? '%' : '')));
    g.append(s('text', { x: L, y: Ht - 6, class: 'tick' }, rows[0].label)); if (last) g.append(s('text', { x: Wd - R, y: Ht - 6, class: 'tick', 'text-anchor': 'end' }, rows[last].label));
    const cross = s('line', { y1: T, y2: Ht - B, class: 'cross' }), dot = s('circle', { r: 4.5, class: 'dot ' + o.color }), tip = h('div.tip', { hidden: true }); cross.style.display = dot.style.display = 'none'; g.append(cross, dot);
    const wrap = h('div.chartwrap', null, g, tip); let at = last;
    const show = i => { at = Math.max(0, Math.min(last, i)); const r = rows[at], b = g.getBoundingClientRect(), k = b.width / Wd; cross.setAttribute('x1', X(at)); cross.setAttribute('x2', X(at)); dot.setAttribute('cx', X(at)); dot.setAttribute('cy', Y(r.v)); cross.style.display = dot.style.display = ''; tip.replaceChildren(h('b', null, r.v + (o.unit === '%' ? '%' : ' ' + o.unit)), h('span', null, r.label + (r.note ? ', ' + r.note : ''))); tip.hidden = false; tip.style.left = Math.min(b.width - 170, Math.max(0, X(at) * k - 80)) + 'px'; };
    const hide = () => { cross.style.display = dot.style.display = 'none'; tip.hidden = true; };
    g.addEventListener('pointermove', e => { const b = g.getBoundingClientRect(); show(Math.round(((e.clientX - b.left) / b.width * Wd - L) / (Wd - L - R) * last || 0)); }); g.addEventListener('pointerleave', hide); g.addEventListener('blur', hide); g.addEventListener('focus', () => show(at));
    g.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { show(at - 1); e.preventDefault(); } if (e.key === 'ArrowRight') { show(at + 1); e.preventDefault(); } });
    return wrap;
  }
  const stars = n => h('span.stars', { role: 'img', 'aria-label': n + ' of 3 stars' }, [1, 2, 3].map(i => h('i' + (i <= n ? '.on' : ''))));
  const mins = sec => sec < 60 ? Math.round(sec) + ' s' : sec < 3600 ? Math.floor(sec / 60) + ' min' : (sec / 3600).toFixed(1) + ' h';

  TM.ui = { h, s, btn, put, toast, dialog, Keyboard, Numpad, picaSVG, coachArt, coachSay, coachBox, lineChart, stars, mins, FINGER };
})();
