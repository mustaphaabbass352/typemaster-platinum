/* TypeMaster Platinum 2 - five original games, drawn on a 960x540 canvas. */
(function () {
  'use strict';
  const TM = window.TM, { h, btn, stars } = TM.ui, store = TM.store, D = TM.data, W = 960, H = 540;
  const FONT = '"Bahnschrift","Segoe UI",sans-serif', MONO = '"Cascadia Mono","Consolas",monospace';
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), R = Math.random;
  const any = a => a[Math.floor(R() * a.length)];
  const mix = (a, b, t) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t, 0, 1)))).join(',')})`; };
  function box(g, x, y, w, hh, r) { g.beginPath(); g.roundRect(x, y, w, hh, r); }
  function text(g, s, x, y, size, fill, o) { o = o || {}; g.font = `${o.weight || 600} ${size}px ${o.mono ? MONO : FONT}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.fillStyle = fill; g.fillText(s, x, y); }
  function typed(g, word, n, x, y, size, done, rest, hot) { // one word with its typed part in another colour
    g.font = `600 ${size}px ${MONO}`; const cw = g.measureText('M').width, x0 = x - cw * word.length / 2; g.textAlign = 'left'; g.textBaseline = 'middle';
    for (let i = 0; i < word.length; i++) { if (i === n && hot) { g.fillStyle = hot; g.fillRect(x0 + i * cw - 1, y + size * .55, cw, 4); } g.fillStyle = i < n ? done : rest; g.fillText(word[i], x0 + i * cw, y); }
    return cw * word.length;
  }
  function bank(min, max) { const l = D.WORDS[store.me.lang] || D.WORDS.en, a = l.filter(w => w.length >= min && w.length <= max && /^\p{L}+$/u.test(w)); return a.length > 12 ? a : l.filter(w => w.length > 1); }
  class Sparks {
    constructor() { this.a = []; }
    add(x, y, n, col, v) { for (let i = 0; i < n; i++) { const k = R() * 6.28, q = (v || 160) * (.3 + R()); this.a.push({ x, y, vx: Math.cos(k) * q, vy: Math.sin(k) * q - 60, l: .5 + R() * .5, col }); } }
    step(dt) { for (const p of this.a) { p.l -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } this.a = this.a.filter(p => p.l > 0); }
    draw(g) { for (const p of this.a) { g.globalAlpha = clamp(p.l * 2, 0, 1); g.fillStyle = p.col; g.fillRect(p.x - 2, p.y - 2, 4, 4); } g.globalAlpha = 1; }
  }
  function magpie(g, x, y, k, flap, tilt) {
    g.save(); g.translate(x, y); g.scale(k, k); g.rotate(tilt || 0);
    g.fillStyle = '#2b8396'; g.beginPath(); g.moveTo(-26, 2); g.lineTo(-92, 14); g.lineTo(-88, 24); g.lineTo(-22, 14); g.fill();
    g.fillStyle = '#131a21'; g.beginPath(); g.ellipse(0, 4, 36, 21, 0, 0, 7); g.fill(); g.fillStyle = '#f3f6f8'; g.beginPath(); g.ellipse(4, 13, 25, 12, 0, 0, 7); g.fill();
    g.fillStyle = '#131a21'; g.beginPath(); g.arc(34, -11, 18, 0, 7); g.fill(); g.fillStyle = '#8c9ba6'; g.beginPath(); g.moveTo(48, -17); g.lineTo(73, -7); g.lineTo(48, -4); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(40, -14, 5, 0, 7); g.fill(); g.fillStyle = '#131a21'; g.beginPath(); g.arc(41.500, -14, 2.5, 0, 7); g.fill(); g.fillStyle = '#1f9d74'; g.beginPath(); g.ellipse(40, -24, 22, 5, .15, 0, 7); g.fill();
    g.save(); g.translate(-2, -4); g.rotate(-.5 + flap * 1.15); g.fillStyle = '#2f7fa0'; g.beginPath(); g.ellipse(-20, -24, 15, 42, -.5, 0, 7); g.fill(); g.fillStyle = '#f3f6f8'; g.beginPath(); g.ellipse(-9, -11, 9, 17, -.5, 0, 7); g.fill(); g.restore(); g.restore();
  }
  const skyline = Array.from({ length: 26 }, (_, i) => ({ w: 70 + (i * 37) % 60, h: 50 + (i * 53) % 95, c: i % 3, n: (i * 7) % 5 }));
  function city(g, off, base, col, win) { let x = -off % 2470; for (let pass = 0; pass < 3; pass++) for (const b of skyline) { if (x > -160 && x < W + 20) { g.fillStyle = col; g.fillRect(x, base - b.h, b.w, b.h + 200); if (b.c === 0) { g.beginPath(); g.moveTo(x - 5, base - b.h); g.lineTo(x + b.w / 2, base - b.h - 30); g.lineTo(x + b.w + 5, base - b.h); g.fill(); } else g.fillRect(x + 12, base - b.h - 20, 13, 22); if (win) { g.fillStyle = win; for (let j = 0; j < 3; j++) if ((b.n + j) % 3) g.fillRect(x + 14 + j * 19, base - b.h + 20 + (j % 2) * 22, 9, 13); } } x += b.w + 7; } }
  function night(g, a, b) { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, 0, W, H); }

  /* ---------- 1. Hot Metal: speed ---------- */
  class Hot {
    constructor(c) { this.c = c; this.goal = 8 + Math.round(c.t * 30) + (c.big ? 6 : 0); this.n = 0; this.lives = this.maxLives = c.big ? 2 : 3; this.items = []; this.wait = .3; this.cur = null; this.fx = new Sparks(); this.roll = 0; this.pool = bank(2 + Math.round(c.t * 2), Math.round(lerp(4, 10, c.t))); this.time = lerp(15, 6.5, c.t) / c.mul; this.every = lerp(3.3, 1.35, c.t) / c.mul; }
    get prog() { return this.n / this.goal; }
    step(dt) {
      this.roll += dt; this.fx.step(dt); this.wait -= dt;
      if (this.wait <= 0 || !this.items.length) {
        const used = new Set(this.items.map(i => i.word[0].toLowerCase())), free = this.pool.filter(w => !used.has(w[0].toLowerCase())), lanes = [0, 1, 2].filter(l => !this.items.some(i => i.lane === l && i.x < 330));
        if (free.length && lanes.length) { const word = any(free), x = 90 + Math.max(96, word.length * 17 + 38) / 2; this.items.push({ word, at: 0, lane: any(lanes), x, v: (800 - x) / this.time }); this.wait = this.every * (.8 + R() * .4); }
      }
      for (const i of this.items) { i.x += i.v * dt; if (i.x > 800) { i.dead = true; this.lives--; this.c.hurt(); this.fx.add(820, 168 + i.lane * 112, 18, '#a6c4d6'); if (this.cur === i) this.cur = null; } }
      this.items = this.items.filter(i => !i.dead);
    }
    key(ch) {
      if (!this.cur) { const m = this.items.filter(i => TM.sameKey(i.word[0], ch)).sort((a, b) => b.x - a.x)[0]; if (!m) return [false, null]; this.cur = m; }
      const i = this.cur, want = i.word[i.at]; if (!TM.sameKey(want, ch)) return [false, want];
      i.at++; if (i.at >= i.word.length) { i.dead = true; this.items = this.items.filter(x => x !== i); this.cur = null; this.n++; this.c.score(i.word.length * 10 + Math.round((800 - i.x) / 10)); this.fx.add(i.x, 168 + i.lane * 112, 26, '#ffb35c', 240); TM.sound.stamp(); }
      return [true, want];
    }
    back() { if (this.cur) { this.cur.at = 0; this.cur = null; } }
    draw(g) {
      night(g, '#1b242d', '#10161c'); g.fillStyle = '#232f3a'; for (let y = 0; y < 90; y += 22) for (let x = (y / 22 % 2) * 30 - 30; x < W; x += 60) g.fillRect(x + 1, y + 1, 58, 20);
      const gl = g.createRadialGradient(40, 280, 20, 40, 280, 360); gl.addColorStop(0, 'rgba(255,130,40,.75)'); gl.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gl; g.fillRect(0, 0, 420, H);
      for (let l = 0; l < 3; l++) { const y = 200 + l * 112; g.fillStyle = '#33414e'; g.fillRect(70, y, 770, 16); g.fillStyle = '#4e6070'; for (let x = 0; x < 19; x++) { const q = 78 + (x * 40 + this.roll * 690 / this.time) % 760; g.fillRect(q, y + 3, 4, 10); } g.fillStyle = '#1f2a34'; g.fillRect(70, y + 16, 770, 7); }
      for (const i of this.items) { const y = 168 + i.lane * 112, t = (i.x - 110) / 690, w = Math.max(96, i.word.length * 17 + 38), on = i === this.cur; if (t < .6) { g.shadowColor = '#ff7a2f'; g.shadowBlur = 26 * (1 - t); } g.fillStyle = mix('#ff8a33', '#7d8b97', t * 1.15); box(g, i.x - w / 2, y - 29, w, 60, 9); g.fill(); g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.2)'; box(g, i.x - w / 2, y + 17, w, 14, 7); g.fill(); g.fillStyle = 'rgba(14,20,26,.86)'; box(g, i.x - w / 2 + 8, y - 20, w - 16, 34, 5); g.fill(); if (on) { g.strokeStyle = '#fff'; g.lineWidth = 3; box(g, i.x - w / 2, y - 29, w, 60, 9); g.stroke(); } typed(g, i.word, i.at, i.x, y - 3, 25, '#ffb35c', '#fff', on && '#ff7a2f'); }
      g.fillStyle = '#3b2a22'; box(g, -20, 96, 102, 400, 16); g.fill(); g.fillStyle = mix('#ff6a1a', '#ffb35c', .5 + Math.sin(this.roll * 5) * .5); for (let l = 0; l < 3; l++) { box(g, 14, 146 + l * 112, 54, 50, 24); g.fill(); }
      g.fillStyle = '#28495c'; box(g, 838, 110, 140, 390, 12); g.fill(); g.fillStyle = '#4f87a3'; g.fillRect(850, 142 + Math.sin(this.roll * 2) * 3, 120, 350); text(g, 'COLD', 905, 300, 24, '#d5ebf5'); text(g, 'WATER', 905, 328, 24, '#d5ebf5'); this.fx.draw(g);
    }
  }
  /* ---------- 2. Moonwing: rhythm ---------- */
  class Moon {
    constructor(c) { this.c = c; this.text = D.passage(store.me.lang, R, 900).replace(/\s+/g, ' '); this.at = 0; this.goal = Math.round(lerp(110, 420, c.t)) + (c.big ? 60 : 0); this.lives = this.maxLives = c.big ? 2 : 3; this.cps = lerp(11, 62, c.t) * c.mul * 5 / 60; this.alt = .62; this.y = 190; this.x = 0; this.flap = 0; this.safe = 0; this.time = 0; this.live = false; this.silver = []; this.next = 300; this.fx = new Sparks(); this.stars = Array.from({ length: 60 }, () => [R() * W, R() * 250, R()]); }
    get prog() { return this.at / this.goal; }
    step(dt) {
      this.time += dt; this.fx.step(dt); this.flap = Math.max(0, this.flap - dt * 5); this.safe -= dt;
      if (this.live) { this.alt -= this.cps * .045 * dt; this.x += (90 + this.cps * 22) * dt; }
      if (this.alt < .04) { this.alt = .5; this.safe = 1.5; this.lives--; this.c.hurt(); this.fx.add(260, 380, 22, '#dfe9ef'); }
      this.y = lerp(this.y, lerp(375, 80, clamp(this.alt, 0, 1)), 1 - Math.pow(.002, dt));
      if (this.x + W > this.next) { this.silver.push({ x: this.next + 60, y: 90 + R() * 130, c: any([...'ABDEGKMQRSTW']) }); this.next += 230 + R() * 190; }
      for (const s of this.silver) if (!s.got && Math.abs(s.x - this.x - 285) < 46 && Math.abs(s.y - this.y) < 50) { s.got = true; this.c.score(50); this.fx.add(285, s.y, 14, '#e6eef4'); TM.sound.bell(Math.floor(R() * 8)); }
      this.silver = this.silver.filter(s => !s.got && s.x > this.x - 60);
    }
    key(ch) { const want = this.text[this.at]; this.live = true; if (!TM.sameKey(want, ch)) { this.alt -= .07; return [false, want]; } this.at++; this.alt = Math.min(1, this.alt + .045); this.flap = 1; this.c.score(2); return [true, want]; }
    draw(g) {
      night(g, '#0e1b2c', '#34506a'); for (const s of this.stars) { g.globalAlpha = .3 + s[2] * .7; g.fillStyle = '#fff'; g.fillRect(s[0], s[1], 2, 2); } g.globalAlpha = 1; g.fillStyle = '#f4f1df'; g.beginPath(); g.arc(760, 105, 48, 0, 7); g.fill(); g.fillStyle = 'rgba(190,188,170,.45)'; for (const [x, y, r] of [[745, 92, 9], [775, 118, 12], [768, 85, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      city(g, this.x * .3, 400, '#22384d'); for (const s of this.silver) { const x = s.x - this.x, y = s.y + Math.sin(this.time * 2 + s.x) * 5; g.fillStyle = '#e6eef4'; box(g, x - 17, y - 20, 34, 38, 5); g.fill(); g.fillStyle = '#9fb0bd'; g.fillRect(x - 17, y + 12, 34, 6); text(g, s.c, x, y - 3, 23, '#15202b'); }
      city(g, this.x, 440, '#0f1b27', '#ffc46b'); if (this.safe <= 0 || Math.floor(this.time * 10) % 2) magpie(g, 260, this.y, 1, Math.max(this.flap, .5 + Math.sin(this.time * 6) * .25), clamp((.5 - this.alt) * .5, -.25, .35)); this.fx.draw(g);
      g.fillStyle = '#0a1118'; g.fillRect(0, 448, W, 92); g.fillStyle = '#e8590c'; box(g, 463, 468, 34, 50, 6); g.fill(); g.font = `600 30px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = -18; i < 20; i++) { const c = this.text[this.at + i]; if (!c) continue; g.fillStyle = i < 0 ? '#5f7486' : i ? '#dbe6ee' : '#fff'; g.fillText(c === ' ' && !i ? '␣' : c, 480 + i * 24, 494); }
      if (!this.live) text(g, 'Start typing to take off', 480, 300, 26, '#fff'); g.fillStyle = 'rgba(255,255,255,.18)'; box(g, 24, 80, 10, 300, 5); g.fill(); g.fillStyle = this.alt < .25 ? '#ff8f86' : '#7fd6c0'; const hh = 300 * clamp(this.alt, 0, 1); box(g, 24, 380 - hh, 10, hh, 5); g.fill();
    }
  }
  /* ---------- 3. Ink Tide: accuracy ---------- */
  class Ink {
    constructor(c) { this.c = c; this.goal = 10 + Math.round(c.t * 26) + (c.big ? 5 : 0); this.n = 0; this.pool = bank(3, Math.round(lerp(5, 10, c.t))); this.word = any(this.pool); this.at = 0; this.ink = -4; this.rate = lerp(.11, .72, c.t) * c.mul; this.blocks = []; this.shake = 0; this.cam = 0; this.time = 0; this.live = false; this.fx = new Sparks(); this.drop = 0; this.lives = this.maxLives = 1; }
    get prog() { return this.n / this.goal; }
    get note() { return 'Ink is ' + Math.max(0, this.n - this.ink).toFixed(1) + ' blocks below'; }
    step(dt) { this.time += dt; this.fx.step(dt); this.shake = Math.max(0, this.shake - dt * 3); this.drop = Math.max(0, this.drop - dt * 5); if (this.live) this.ink = Math.max(this.ink + this.rate * dt, this.n - 6); this.cam = lerp(this.cam, this.n, 1 - Math.pow(.02, dt)); if (this.ink >= this.n + .3) { this.lives = 0; this.c.hurt(); } }
    key(ch) {
      const want = this.word[this.at]; this.live = true; if (!TM.sameKey(want, ch)) { this.at = 0; this.ink += .45; this.shake = 1; this.fx.add(480, 120, 12, '#5d6bd0'); return [false, want]; }
      this.at++; if (this.at >= this.word.length) { this.blocks.push(this.word[0].toUpperCase()); this.n++; this.drop = 1; this.c.score(this.word.length * 12); TM.sound.stamp(); let w = any(this.pool); if (w === this.word) w = any(this.pool); this.word = w; this.at = 0; } return [true, want];
    }
    draw(g) {
      night(g, '#d9dfe3', '#a9b6bf'); const U = 46, base = 400, Y = n => base - (n - this.cam) * U; g.fillStyle = '#c3ccd3'; for (let i = -3; i < 14; i++) { const y = Y(Math.floor(this.cam) + i); g.fillRect(90, y, 200, 5); g.fillRect(670, y, 200, 5); g.fillStyle = '#b1bcc5'; for (let j = 0; j < 4; j++) { g.fillRect(104 + j * 46, y - 30, 32, 30); g.fillRect(684 + j * 46, y - 30, 32, 30); } g.fillStyle = '#c3ccd3'; }
      g.fillStyle = '#6d4630'; g.fillRect(400, Y(0), 160, 500);
      this.blocks.forEach((b, i) => { const top = i === this.blocks.length - 1, y = Y(i + 1) - (top ? this.drop * 40 : 0), x = 480 + Math.sin(i * 2.4) * 9; if (y > H + 40) return; g.fillStyle = '#eef3f6'; box(g, x - 46, y, 92, U - 2, 5); g.fill(); g.fillStyle = '#8d9eab'; g.fillRect(x - 46, y + U - 11, 92, 9); text(g, b, x, y + 18, 26, '#15202b'); });
      magpie(g, 480 + Math.sin((this.n - 1) * 2.4) * 9, Y(this.n) - 24 - this.drop * 40, .85, this.drop, 0);
      const iy = Y(this.ink); g.fillStyle = '#1c2460'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, iy); for (let x = 0; x <= W; x += 24) g.lineTo(x, iy + Math.sin(x / 60 + this.time * 2.2) * 6); g.lineTo(W, H); g.fill(); g.strokeStyle = '#5d6bd0'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= W; x += 24) g.lineTo(x, iy + Math.sin(x / 60 + this.time * 2.2) * 6); g.stroke(); this.fx.draw(g);
      const sx = Math.sin(this.time * 60) * 8 * this.shake, w = Math.max(240, this.word.length * 27 + 56); g.fillStyle = this.shake > .2 ? '#7c1c17' : '#15202b'; box(g, 480 - w / 2 + sx, 50, w, 76, 12); g.fill(); typed(g, this.word, this.at, 480 + sx, 88, 40, '#ffb35c', '#fff', '#ff7a2f'); if (!this.live) text(g, 'Type the word. One slip and it starts again.', 480, 152, 20, '#15202b');
    }
  }
  /* ---------- 4. Night Mail: numbers and capitals ---------- */
  class Mail {
    constructor(c) { this.c = c; this.goal = 8 + Math.round(c.t * 16) + (c.big ? 3 : 0); this.n = 0; this.code = this.make(); this.at = 0; this.slide = 1; this.left = this.total = Math.round(this.goal * lerp(7.5, 3.1, c.t) / c.mul); this.time = 0; this.live = false; this.fly = null; this.pen = 0; this.lives = this.maxLives = 1; }
    get prog() { return this.n / this.goal; }
    get note() { return 'Departs in ' + Math.max(0, Math.ceil(this.left)) + ' s'; }
    make() { const t = this.c.t, L = () => any([...'ABCDEFGHJKLMNPRSTUVWXYZ']), N = k => Array.from({ length: k }, () => Math.floor(R() * 10)).join(''); return t < .12 ? N(3) : t < .25 ? any([L() + N(2), N(4)]) : t < .5 ? any([L() + L() + N(2), N(2) + '-' + N(2), L() + N(3)]) : t < .75 ? any([L() + L() + N(1) + ' ' + N(2), N(3) + '-' + N(3), L() + N(2) + '/' + N(2)]) : any([L() + L() + N(2) + ' ' + N(1) + L() + L(), '#' + N(3) + '-' + L() + L(), N(4) + '/' + L() + N(2)]); }
    step(dt) { this.time += dt; this.slide = Math.max(0, this.slide - dt * 6); this.pen = Math.max(0, this.pen - dt); if (this.fly && (this.fly.t += dt * 2.6) > 1) this.fly = null; if (this.live) { this.left -= dt; if (this.left <= 0) { this.lives = 0; this.c.hurt(); } } }
    key(ch) { const want = this.code[this.at]; this.live = true; if (want !== ch) { this.left -= 1.2; this.pen = .8; return [false, want]; } this.at++; if (this.at >= this.code.length) { this.fly = { t: 0, n: this.n }; this.n++; this.c.score(this.code.length * 15); this.code = this.make(); this.at = 0; this.slide = 1; TM.sound.stamp(); } return [true, want]; }
    draw(g) {
      night(g, '#101b2b', '#2d4258'); city(g, 40, 250, '#182838', '#f0b45a'); g.fillStyle = '#26323d'; g.fillRect(0, 236, W, 304); g.fillStyle = '#3a4a58'; g.fillRect(0, 236, W, 9);
      const per = Math.ceil(this.goal / 4); for (let k = 0; k < 4; k++) { const x = 196 + k * 186; g.fillStyle = '#7c2f22'; box(g, x, 120, 174, 92, 7); g.fill(); g.fillStyle = '#57201a'; g.fillRect(x, 190, 174, 9); for (let q = 0; q < per; q++) { const id = k * per + q; if (id >= this.goal) break; const c = Math.ceil(per / 2), px = x + 14 + (q % c) * (148 / c), py = 131 + Math.floor(q / c) * 29; g.fillStyle = id < this.n - (this.fly ? 1 : 0) ? '#ffd083' : '#3b1712'; box(g, px, py, 148 / c - 7, 22, 3); g.fill(); } g.fillStyle = '#0c1218'; for (const wx of [36, 138]) { g.beginPath(); g.arc(x + wx, 218, 15, 0, 7); g.fill(); } }
      g.fillStyle = '#1d4a45'; box(g, 24, 104, 160, 108, 9); g.fill(); g.fillRect(40, 66, 24, 46); g.fillStyle = '#ffd083'; box(g, 120, 120, 46, 36, 4); g.fill(); g.fillStyle = '#0c1218'; for (const wx of [56, 104, 152]) { g.beginPath(); g.arc(wx, 218, 15, 0, 7); g.fill(); } for (let i = 0; i < 4; i++) { const q = (this.time * .5 + i / 4) % 1; g.globalAlpha = (1 - q) * .4; g.fillStyle = '#dfe9ef'; g.beginPath(); g.arc(52 + q * 90, 60 - q * 50, 9 + q * 20, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.fillStyle = '#eef2f5'; g.beginPath(); g.arc(866, 62, 44, 0, 7); g.fill(); g.fillStyle = '#e8590c'; g.beginPath(); g.moveTo(866, 62); g.arc(866, 62, 36, -1.571, -1.571 + 6.283 * clamp(this.left / this.total, 0, 1)); g.fill(); g.fillStyle = '#eef2f5'; g.beginPath(); g.arc(866, 62, 24, 0, 7); g.fill(); text(g, String(Math.max(0, Math.ceil(this.left))), 866, 63, 22, '#15202b'); if (this.pen > 0) text(g, '−1.2 s', 796, 62, 22, '#ff9d94');
      const px = 480 + this.slide * 500; g.fillStyle = '#4a5a68'; g.fillRect(190, 458, 580, 16); g.fillStyle = '#c59a62'; box(g, px - 200, 288, 400, 170, 8); g.fill(); g.fillStyle = '#ac8149'; g.fillRect(px - 200, 364, 400, 15); g.fillRect(px - 120, 288, 15, 170); g.fillStyle = '#fbfaf4'; box(g, px - 172, 326, 344, 92, 5); g.fill(); typed(g, this.code, this.at, px, 372, 46, '#a9b5bf', '#15202b', '#e8590c');
      if (this.fly) { const id = this.fly.n, k = Math.floor(id / per), t = this.fly.t, x = lerp(480, 283 + k * 186, t), y = lerp(370, 160, t) - Math.sin(t * 3.14) * 90, s = lerp(1, .18, t); g.fillStyle = '#c59a62'; box(g, x - 200 * s, y - 85 * s, 400 * s, 170 * s, 4); g.fill(); } if (!this.live) text(g, 'Type each label before the train leaves', 480, 505, 22, '#dbe6ee');
    }
  }
  /* ---------- 5. Bell Tower: memory ---------- */
  class Bell {
    constructor(c) { this.c = c; this.goal = 6 + Math.round(c.t * 14) + (c.big ? 2 : 0); this.n = 0; this.lives = this.maxLives = c.big ? 2 : 3; this.pool = bank(3 + Math.round(c.t * 2), Math.round(lerp(5, 10, c.t))); this.fx = new Sparks(); this.time = 0; this.swing = []; this.deal(); }
    get prog() { return this.n / this.goal; }
    get note() { return this.show > 0 ? 'Remember it' : this.peeked ? 'Type it from memory' : 'Tab to peek once'; }
    deal() { this.word = any(this.pool); if (this.c.t > .45) this.word += ' ' + any(this.pool.filter(w => w.length < 7).concat(this.pool.slice(0, 3))); this.at = 0; this.peeked = false; this.show = (lerp(1.5, .7, this.c.t) + this.word.length * lerp(.16, .08, this.c.t)) / this.c.mul; this.swing = [...this.word].map(() => 0); }
    step(dt) { this.time += dt; this.show -= dt; this.fx.step(dt); this.swing = this.swing.map(s => Math.max(0, s - dt * .9)); }
    key(ch) { const want = this.word[this.at]; if (!TM.sameKey(want, ch)) { this.lives--; this.c.hurt(); this.show = .55; return [false, want]; } this.show = Math.min(this.show, 0); this.swing[this.at] = 1; TM.sound.bell(this.at); this.at++; if (this.at >= this.word.length) { this.n++; this.c.score(this.word.length * (this.peeked ? 8 : 16)); this.fx.add(480, 250, 24, '#ffd083', 260); this.deal(); this.show += .25; } return [true, want]; }
    tab() { if (!this.peeked && this.show <= 0) { this.peeked = true; this.show = .9; } }
    draw(g) {
      night(g, '#2b2035', '#6b4a52'); g.fillStyle = '#f3c98a'; g.beginPath(); g.arc(480, 330, 130, 0, 7); g.fill(); city(g, 400, 430, '#3b2a3f'); g.fillStyle = '#1f1726'; g.fillRect(0, 0, 70, H); g.fillRect(890, 0, 70, H); g.fillRect(0, 0, W, 46); g.fillStyle = '#4b3327'; g.fillRect(50, 62, 860, 24);
      const n = this.word.length, gap = Math.min(76, 800 / n), x0 = 480 - gap * (n - 1) / 2;
      [...this.word].forEach((c, i) => { if (c === ' ') return; const x = x0 + i * gap, k = Math.min(1, gap / 70), a = Math.sin(this.time * 9) * .5 * this.swing[i]; g.save(); g.translate(x, 86); g.rotate(a); g.strokeStyle = '#a98a63'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 44 + (i % 2) * 24); g.stroke(); g.translate(0, 44 + (i % 2) * 24); g.scale(k, k); g.fillStyle = i < this.at ? '#ffcf70' : '#a7782f'; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-20, 8, -21, 34); g.lineTo(-29, 50); g.lineTo(29, 50); g.lineTo(21, 34); g.quadraticCurveTo(20, 8, 9, 0); g.fill(); g.fillStyle = '#5d4118'; g.beginPath(); g.arc(0, 54, 7, 0, 7); g.fill(); g.restore(); });
      g.fillStyle = '#15202b'; box(g, 110, 400, 740, 104, 12); g.fill(); const size = Math.min(44, 620 / n); g.font = `600 ${size}px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const cw = Math.min(54, 690 / n);
      [...this.word].forEach((c, i) => { const x = 480 - cw * (n - 1) / 2 + i * cw, seen = i < this.at || this.show > 0; if (i === this.at && this.show <= 0) { g.fillStyle = '#e8590c'; box(g, x - cw / 2 + 2, 418, cw - 4, 68, 6); g.fill(); } g.fillStyle = i < this.at ? '#ffcf70' : '#fff'; if (c !== ' ') g.fillText(seen ? c : '•', x, 452); }); this.fx.draw(g);
    }
  }

  const GAMES = {
    hot: { name: 'Hot Metal', skill: 'Speed', C: Hot, blurb: 'Glowing ingots ride the belts. Stamp each word before the metal drops into cold water.', how: ['Type the first letter of any word to choose it, then finish it.', 'Backspace lets go of a word so you can pick another.', 'Each ingot that reaches the water costs a life.'] },
    moon: { name: 'Moonwing', skill: 'Rhythm', C: Moon, blurb: 'Every clean keystroke is a wingbeat. Keep an even beat to carry Pica across the rooftops.', how: ['Type the line of text. Each correct key lifts Pica a little.', 'Steady beats hold your height. Stopping or slipping lets you sink.', 'Fly high to collect silver letters.'] },
    ink: { name: 'Ink Tide', skill: 'Accuracy', C: Ink, blurb: 'The ink is rising. Build a tower of type, and get every word right first time.', how: ['Finish a word to add a block to the tower.', 'One wrong key restarts the word and the ink jumps up.', 'Reach the top before the ink reaches Pica.'] },
    mail: { name: 'Night Mail', skill: 'Numbers and capitals', C: Mail, blurb: 'The last train is waiting. Key in each parcel label before it pulls away.', how: ['Type the label exactly, capitals included.', 'Every mistake costs 1.2 seconds.', 'Load every parcel before the clock runs out.'] },
    bell: { name: 'Bell Tower', skill: 'Memory', C: Bell, blurb: 'A word shows for a moment, then hides. Ring it out from memory, one bell per letter.', how: ['Read the word, then type it once it has gone.', 'Tab shows it again, once per word, for half the points.', 'Each wrong note costs a life.'] }
  };

  let run = null;
  function stop() { if (run) { cancelAnimationFrame(run.raf); document.removeEventListener('keydown', run.key); window.removeEventListener('blur', run.blur); run = null; } const a = document.getElementById('app'), m = document.getElementById('main'); a.classList.remove('solo'); m.style.padding = m.style.overflow = ''; }
  function play(id, level, exit) {
    stop(); const G = GAMES[id], p = store.me, app = document.getElementById('app'), main = document.getElementById('main'); app.classList.add('solo'); main.style.padding = '0'; main.style.overflow = 'hidden';
    const canvas = h('canvas', { 'aria-label': G.name + ' game' }), g = canvas.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = '1400px'; g.scale(dpr, dpr);
    const bar = h('b', { style: { width: 0 } }), score = h('b', null, '0'), speed = h('b', null, '0'), acc = h('b', null, '100%'), lives = h('div.lives'), note = h('span', { style: { minWidth: '150px' } }), view = h('div.view', null, canvas);
    main.replaceChildren(h('div.stage', null, h('div.hud', null, h('h2', null, `${G.name}, level ${level}`), note, lives, h('div', null, h('div.small', null, 'Progress'), h('div.bar', null, bar)), h('div.stat', null, score, h('span', null, ' points')), h('div.stat', null, speed, h('span', null, ' WPM')), h('div.stat', null, acc, h('span', null, ' accuracy')), btn('Pause', () => pause(), 'btn')), view));
    let pts = 0, hits = 0, miss = 0, clock = 0, state = 'ready', last = 0, keys = {}, prev = 0, veil = null, shownLives = -1;
    const c = { t: (level - 1) / 99, big: level % 10 === 0, mul: { easy: .7, normal: 1, hard: 1.3 }[p.speed] || 1, score: n => { pts += n; }, hurt: () => TM.sound.miss() }, game = new G.C(c);
    const cover = (title, body, buttons) => { if (veil) veil.remove(); veil = h('div.veil', null, h('div.sheet', null, h('h1', null, title), body, h('div.row.end', null, buttons))); view.append(veil); buttons[buttons.length - 1].focus({ preventScroll: true }); };
    const go = () => { if (veil) veil.remove(); veil = null; state = 'play'; last = performance.now(); prev = 0; if (document.activeElement) document.activeElement.blur(); };
    const leave = () => { stop(); exit(); };
    const pause = () => { if (state !== 'play') return; state = 'pause'; cover('Paused', h('p', null, 'The foundry will wait.'), [btn('Leave game', leave, 'btn'), btn('Carry on', go, 'btn hot')]); };
    function hudTick() { bar.style.width = clamp(game.prog, 0, 1) * 100 + '%'; score.textContent = pts; speed.textContent = clock > 2 ? Math.round(hits / 5 / (clock / 60)) : 0; acc.textContent = Math.floor(hits + miss ? hits / (hits + miss) * 100 : 100) + '%'; note.textContent = game.note || ''; if (game.lives !== shownLives) { shownLives = game.lives; lives.hidden = game.maxLives < 2; lives.setAttribute('aria-label', game.lives + ' lives left'); lives.replaceChildren(...Array.from({ length: game.maxLives }, (_, i) => h('i' + (i < game.lives ? '.on' : '')))); } }
    function done(won) {
      state = 'over'; const a = hits + miss ? Math.round(hits / (hits + miss) * 1000) / 10 : 100, w = clock ? Math.round(hits / 5 / (clock / 60)) : 0, n = won ? (a >= 97 ? 3 : a >= 92 ? 2 : 1) : 0; store.mergeKeys(keys);
      if (hits > 4) { p.sessions.push({ at: Date.now(), kind: 'game', title: `${G.name}, level ${level}`, net: w, gross: w, acc: a, ms: Math.round(clock * 1000), rhythm: null, chars: hits }); if (p.sessions.length > 1000) p.sessions.shift(); const k = TM.dayKey(); p.days[k] = (p.days[k] || 0) + Math.round(clock); }
      if (won) p.games[id] = Math.max(p.games[id] || 0, level); const b = store.checkBadges(); store.save(); won ? TM.sound.win() : TM.sound.lose(); const say = TM.ui.coachSay(won ? (n === 3 ? 'great' : 'pass') : 'fail'); setTimeout(() => TM.say(say), 500);
      const ready = performance.now() + 700, guard = f => () => { if (performance.now() > ready) f(); }, bs = [btn('All games', guard(leave), 'btn'), btn('Play again', guard(() => play(id, level, exit)), 'btn' + (won && level < 100 ? '' : ' hot'))]; if (won && level < 100) bs.push(btn('Next level', guard(() => play(id, level + 1, exit)), 'btn hot'));
      cover(won ? 'Level cleared' : 'Not this time', h('div.stack', null, h('div.verdict', null, h('div.face.big', null, TM.ui.coachArt(p.coach, won ? 'thrilled' : 'sad')), h('div.stack', null, stars(n), h('p', null, say))), h('p', null, `${pts} points, ${w} WPM, ${a}% accuracy.`), b.length ? h('p', null, h('strong', null, 'New stamp: '), b.map(x => x[1]).join(', ')) : null), bs);
    }
    const key = e => {
      if (document.querySelector('.modal')) return;
      if (state !== 'play') { if (e.key === 'Escape') { e.preventDefault(); state === 'pause' ? go() : leave(); } return; }
      if (e.key === 'Escape') { e.preventDefault(); return pause(); } if (e.key === 'Tab') { e.preventDefault(); if (game.tab) game.tab(); return; } if (e.key === 'Backspace') { e.preventDefault(); if (game.back) game.back(); return; }
      if (e.key.length !== 1 || (e.ctrlKey && !e.altKey) || e.metaKey) return; e.preventDefault(); if (e.repeat) return;
      const [ok, want] = game.key(e.key), now = performance.now(); if (want) { const k = keys[want.toLowerCase()] || (keys[want.toLowerCase()] = { h: 0, m: 0, t: 0, n: 0 }); ok ? k.h++ : k.m++; if (ok && prev && now - prev < 2000) { k.t += now - prev; k.n++; } } prev = now; if (ok) { hits++; if (id !== 'bell') TM.sound.strike(); } else { miss++; TM.sound.miss(); }
    };
    const frame = now => { if (!run || run.key !== key) return; if (state === 'play') { let dt = Math.min(.5, (now - last) / 1000); last = now; if (game.live !== false) clock += dt; for (; dt > 0 && game.lives > 0; dt -= .05) game.step(Math.min(.05, dt)); if (game.lives <= 0) done(false); else if (game.prog >= 1) done(true); } game.draw(g); hudTick(); run.raf = requestAnimationFrame(frame); };
    run = { key, blur: pause, raf: 0, game }; document.addEventListener('keydown', key); window.addEventListener('blur', pause); run.raf = requestAnimationFrame(frame);
    cover(G.name, h('div.stack', null, h('p.muted', null, 'Trains: ' + G.skill + (c.big ? '. Every tenth level is a hard one.' : '')), h('ul', { style: { margin: 0, paddingLeft: '20px' } }, G.how.map(x => h('li', null, x)))), [btn('Back', leave, 'btn'), btn('Start', go, 'btn hot')]);
  }
  function still(id, cv) { const q = new GAMES[id].C({ t: .1, big: false, mul: 1, score() { }, hurt() { } }), k = Math.min(2, window.devicePixelRatio || 1); cv.width = 400 * k; cv.height = 225 * k; if (id === 'hot') { q.step(.01); q.items[0].x = 330; q.items.push({ word: q.pool[3], at: 0, lane: (q.items[0].lane + 1) % 3, x: 560, v: 0 }); } if (id === 'moon') { q.live = true; q.silver = [{ x: 420, y: 150, c: 'R' }, { x: 600, y: 220, c: 'G' }]; q.flap = .7; } if (id === 'ink') { q.live = true; q.blocks = [...'TYPES']; q.n = q.cam = 5; q.ink = 3; } if (id === 'mail') { q.live = true; q.n = 3; q.slide = 0; } const g = cv.getContext('2d'); g.scale(cv.width / W, cv.height / H); q.draw(g); }
  TM.games = { GAMES, play, stop, still, get run() { return run; } };
})();
