/* TypeMaster Platinum 2 - core: saved data, typing session maths, sound. */
(function (root) {
  'use strict';
  const TM = root.TM = root.TM || {};
  const KEY = 'typemasterPlatinum_v2', OLD_KEY = 'typemasterPlatinumSave_v1';

  /* ---------- typing session (no DOM, so it can be tested on its own) ---------- */
  const IDLE = 4000; // a pause longer than this stops the clock
  const strip = c => c === 'ß' ? 's' : c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const same = (want, got) => want === got || (want.charCodeAt(0) > 127 && strip(want) === got);

  class Session {
    constructor(text, o) {
      o = o || {};
      this.text = text; this.mode = o.mode || 'flow'; this.limit = o.limit || 0; // limit in ms, 0 = until the text ends
      this.i = 0; this.marks = new Uint8Array(text.length); // 1 right, 2 wrong, 3 fixed
      this.hits = 0; this.misses = 0; this.begun = 0; this.last = 0; this.active = 0; this.gaps = []; this.keys = {};
      this.streak = 0; this.best = 0; this.run = 0; this.done = false; this.trace = [];
    }
    elapsed(now) {
      if (!this.begun) return 0;
      if (this.done) return this.active;
      if (this.limit) return Math.min(this.limit, now - this.begun);
      return this.active + Math.min(IDLE, now - this.last);
    }
    type(ch, now) {
      if (this.done || this.i >= this.text.length) return null;
      if (this.limit && this.begun && now - this.begun >= this.limit) { this.finish(now); return null; }
      const want = this.text[this.i], ok = same(want, ch), gap = this.begun ? now - this.last : 0;
      if (!this.begun) this.begun = now; else this.active += Math.min(IDLE, gap);
      this.last = now;
      const k = this.keys[want.toLowerCase()] || (this.keys[want.toLowerCase()] = { h: 0, m: 0, t: 0, n: 0 });
      if (ok) {
        this.hits++; k.h++; this.streak++; this.run = 0; this.best = Math.max(this.best, this.streak);
        if (gap && gap < 2000) { this.gaps.push(gap); k.t += gap; k.n++; }
        this.marks[this.i] = this.marks[this.i] === 2 ? 3 : 1;
      } else { this.misses++; k.m++; this.streak = 0; this.run++; this.marks[this.i] = 2; }
      const pos = this.i;
      if (ok || this.mode === 'flow') this.i++;
      if (this.i >= this.text.length) this.finish(now);
      return { ok, pos, want, done: this.done };
    }
    back() { if (this.done || this.mode !== 'flow' || !this.i) return false; this.i--; return true; }
    finish(now) { if (this.done) return; this.active = this.limit ? Math.min(this.limit, now - this.begun) : this.active; this.done = true; }
    stats(now) {
      const ms = this.elapsed(now || this.last), min = Math.max(ms, 500) / 60000; let good = 0;
      for (let i = 0; i < this.i; i++) if (this.marks[i] === 1 || this.marks[i] === 3) good++;
      const total = this.hits + this.misses;
      let rhythm = 100;
      if (this.gaps.length > 5) {
        const s = this.gaps.slice().sort((a, b) => a - b), g = s.slice(0, Math.ceil(s.length * .95)), m = g.reduce((a, b) => a + b, 0) / g.length;
        const sd = Math.sqrt(g.reduce((a, b) => a + (b - m) * (b - m), 0) / g.length); rhythm = Math.max(0, Math.round(100 - sd / m * 70));
      }
      const early = ms < 1000 && !this.done;
      return { ms, gross: early ? 0 : Math.round(total / 5 / min), net: early ? 0 : Math.round(good / 5 / min), acc: total ? Math.floor(this.hits / total * 1000) / 10 : 100, rhythm, errors: this.misses, chars: this.i, best: this.best };
    }
  }
  TM.Session = Session;
  TM.sameKey = same;

  /* ---------- saved data ---------- */
  const dayKey = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function newProfile(o) {
    return Object.assign({
      id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), name: 'Typist', coach: 'pica', lang: 'en', theme: 'day', board: 'standard',
      goalWpm: 45, goalMins: 10, hands: true, sound: true, voice: true, hum: false, mode: 'flow', unlockAll: false, speed: 'normal',
      lessons: {}, ladder: 0, games: {}, keys: {}, sessions: [], texts: [], badges: {}, days: {}, best: 0, created: Date.now()
    }, o || {});
  }
  const store = {
    data: { v: 2, current: null, profiles: {} }, warned: false,
    load() {
      let raw = null;
      try { raw = localStorage.getItem(KEY); } catch (e) { return; }
      if (raw) {
        try {
          const d = JSON.parse(raw);
          if (d && d.profiles) { for (const id in d.profiles) d.profiles[id] = newProfile(d.profiles[id]); this.data = d; }
        } catch (e) { try { localStorage.setItem(KEY + '_damaged', raw); } catch (x) { /* nothing more to do */ } }
      } else this.importOld();
    },
    importOld() { // carry over the profile from TypeMaster Platinum 1.x
      try {
        const o = JSON.parse(localStorage.getItem(OLD_KEY) || 'null'); if (!o || !o.profile) return;
        const p = newProfile({ name: o.profile.name || 'Typist', coach: 'mia', lang: TM.data.LANGS[o.profile.language] ? o.profile.language : 'en', goalWpm: Math.min(150, Math.max(15, +o.profile.goalWpm || 45)), sound: o.audioOn !== false, best: +o.bestNetWpm || 0 });
        const old = (o.reports && o.reports.sessions) || [];
        p.sessions = old.slice(-500).map(s => ({ at: Date.parse(s.date) || Date.now(), kind: 'v1', title: String(s.label || 'Session'), net: +s.net || 0, gross: +s.gross || 0, acc: +s.acc || 0, ms: 0, rhythm: null }));
        p.texts = (o.savedCustomLessons || []).filter(t => t && t.text).map(t => ({ id: 't' + Math.random().toString(36).slice(2), name: String(t.name || 'Saved text'), text: String(t.text) }));
        this.data.profiles[p.id] = p; this.data.current = p.id; p.imported = true; this.save();
      } catch (e) { /* an unreadable old save is left exactly as it was */ }
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.data)); }
      catch (e) { if (!this.warned) { this.warned = true; if (TM.ui && TM.ui.toast) TM.ui.toast('Progress could not be saved on this device.'); } }
    },
    get me() { return this.data.profiles[this.data.current] || null; },
    add(o) { const p = newProfile(o); this.data.profiles[p.id] = p; this.data.current = p.id; this.save(); return p; },
    remove(id) { delete this.data.profiles[id]; if (this.data.current === id) this.data.current = Object.keys(this.data.profiles)[0] || null; this.save(); },
    mergeKeys(keys) {
      const all = this.me.keys;
      for (const k in keys) { const a = all[k] || (all[k] = { h: 0, m: 0, t: 0, n: 0 }), b = keys[k]; a.h += b.h; a.m += b.m; a.t += b.t; a.n += b.n; if (a.h + a.m > 600) { a.h *= .5; a.m *= .5; a.t *= .5; a.n *= .5; } }
    },
    record(s) { // s: {kind,title,net,gross,acc,ms,rhythm,chars}
      const p = this.me; s.at = Date.now(); p.sessions.push(s); if (p.sessions.length > 1000) p.sessions.shift();
      const k = dayKey(); p.days[k] = (p.days[k] || 0) + Math.round(s.ms / 1000);
      const rec = s.acc >= 90 && s.chars >= 60 && s.net > p.best; if (rec) p.best = s.net;
      return rec;
    },
    streak() {
      const d = new Date(), days = this.me.days; let n = 0;
      if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
      while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    today() { return this.me.days[dayKey()] || 0; },
    total() { return Object.values(this.me.days).reduce((a, b) => a + b, 0); },
    weak(n) { // keys missed or slow, worst first
      const ks = Object.entries(this.me.keys).filter(([k, v]) => k !== ' ' && v.h + v.m >= 6); if (!ks.length) return [];
      const avg = ks.reduce((a, [, v]) => a + (v.n ? v.t / v.n : 0), 0) / ks.length || 300;
      return ks.map(([k, v]) => [k, v.m / (v.h + v.m) * 3 + Math.max(0, (v.n ? v.t / v.n : avg) / avg - 1)]).filter(x => x[1] > .12).sort((a, b) => b[1] - a[1]).slice(0, n || 5).map(x => x[0]);
    },
    metal() { const M = TM.data.METALS; let i = 0; while (i < M.length - 1 && this.me.best >= M[i + 1].min) i++; return { i, now: M[i], next: M[i + 1] || null }; },
    checkBadges(extra) {
      const p = this.me, e = extra || {}, got = [], L = p.lessons, done = (a, b) => { for (let i = a; i <= b; i++) if (!L[i]) return false; return true; };
      const t = {
        first: p.sessions.some(s => s.kind !== 'v1'), home: done(1, 10), alpha: done(1, 60), century: done(1, 100), clean: !!e.clean, w30: p.best >= 30, w50: p.best >= 50, w80: p.best >= 80,
        streak3: this.streak() >= 3, streak7: this.streak() >= 7, games: ['hot', 'moon', 'ink', 'mail', 'bell'].every(g => p.games[g] > 0), ladder10: p.ladder >= 10, ladder50: p.ladder >= 50, test5: !!e.test5, author: !!e.author, hour: this.total() >= 36000
      };
      for (const k in t) if (t[k] && !p.badges[k]) { p.badges[k] = Date.now(); got.push(TM.data.BADGES.find(b => b[0] === k)); }
      return got;
    }
  };
  TM.store = store; TM.dayKey = dayKey;

  /* ---------- sound: everything is synthesised, nothing is loaded ---------- */
  let ac = null, hum = null, noise = null;
  const on = () => store.me && store.me.sound;
  function ctx() {
    if (!ac) { const C = root.AudioContext || root.webkitAudioContext; if (!C) return null; ac = new C(); noise = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state === 'suspended') ac.resume(); return ac;
  }
  function tone(f, t, len, vol, type, to) {
    const c = ctx(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), at = c.currentTime + t;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .006); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g).connect(c.destination); o.start(at); o.stop(at + len + .02);
  }
  function burst(freq, q, len, vol) {
    const c = ctx(); if (!c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), at = c.currentTime;
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(g).connect(c.destination); s.start(at, Math.random() * .1, len + .02);
  }
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
  TM.sound = {
    strike() { if (!on()) return; burst(2300 + Math.random() * 500, 1.6, .035, .28); tone(170 + Math.random() * 20, 0, .05, .09, 'triangle'); },
    space() { if (!on()) return; burst(900, 1.2, .05, .24); tone(110, 0, .07, .1, 'triangle'); },
    miss() { if (!on()) return; tone(150, 0, .13, .13, 'square', 85); },
    stamp() { if (!on()) return; burst(5200, .7, .22, .14); tone(330, 0, .18, .12, 'triangle', 660); },
    bell(i) { if (!on()) return; const f = SCALE[i % SCALE.length]; tone(f, 0, 1.1, .12); tone(f * 2.76, 0, .5, .035); },
    lose() { if (!on()) return; [392, 330, 262].forEach((f, i) => tone(f, i * .16, .3, .1, 'triangle')); },
    win() { if (!on()) return; [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .1, .4, .1)); },
    hum(go) { // soft workshop drone with the odd distant chime
      if (!go) { if (hum) { clearInterval(hum.t); try { hum.g.gain.linearRampToValueAtTime(0, ac.currentTime + .6); hum.o.forEach(o => o.stop(ac.currentTime + .8)); } catch (e) { /* already stopped */ } hum = null; } return; }
      if (hum || !ctx()) return; const g = ac.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(.035, ac.currentTime + 3); g.connect(ac.destination);
      const o = [110, 164.8, 220.6].map(f => { const x = ac.createOscillator(); x.type = 'sine'; x.frequency.value = f; x.connect(g); x.start(); return x; });
      hum = { g, o, t: setInterval(() => { if (Math.random() < .6) { const f = SCALE[Math.floor(Math.random() * 6)] / 2; tone(f, 0, 2.6, .022); } }, 2600) };
    }
  };

  /* ---------- coach voice ---------- */
  TM.say = function (text) {
    const p = store.me; if (!p || !p.sound || !p.voice || !('speechSynthesis' in root)) return;
    try {
      const sy = root.speechSynthesis, vs = sy.getVoices().filter(v => v.lang.startsWith('en')), u = new root.SpeechSynthesisUtterance(text);
      const want = p.coach === 'mia' ? /aria|jenny|zira|hazel|libby|sonia/i : /george|ryan|guy|david|mark/i;
      u.voice = vs.find(v => /natural/i.test(v.name) && want.test(v.name)) || vs.find(v => want.test(v.name)) || vs[0] || null;
      u.rate = p.coach === 'mia' ? 1.03 : .98; u.pitch = p.coach === 'mia' ? 1.08 : 1.15; u.volume = .9; sy.cancel(); sy.speak(u);
    } catch (e) { /* voice is a nicety */ }
  };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof window !== 'undefined' ? window : globalThis);
