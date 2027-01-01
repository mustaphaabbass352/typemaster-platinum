// Run with: node --test tests/
const test = require('node:test'), assert = require('node:assert');
const mem = {}; globalThis.localStorage = { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
require('../app/js/data.js'); const TM = require('../app/js/core.js'); const D = TM.data;

test('all 100 lessons build, are typeable and only use keys taught so far', () => {
  for (let n = 1; n <= 100; n++) {
    const l = D.lesson(n);
    assert.ok(l.text.length >= 60, `lesson ${n} too short: ${l.text.length}`);
    assert.ok(/^[\x20-\x7e]+$/.test(l.text), `lesson ${n} has untypeable characters`);
    assert.ok(!/undefined|NaN| {2}/.test(l.text), `lesson ${n}: ${l.text}`);
    assert.ok(l.title, `lesson ${n} has no title`);
    if (l.ch <= 6) { const ok = new Set(D.CHAPTERS.slice(0, l.ch).map(c => c.pairs.join('')).join('') + ' '); const bad = [...l.text].filter(c => !ok.has(c)); assert.deepStrictEqual(bad, [], `lesson ${n} uses untaught keys`); }
    assert.strictEqual(D.lesson(n).text, l.text, 'lessons must be repeatable');
  }
});
test('each chapter has enough real words', () => { for (let c = 1; c <= 6; c++) { const neu = D.CHAPTERS[c - 1].pairs.join('').replace(/[^a-z]/g, ''); const s = D.wordsFrom(D.lettersUpTo(c), neu, 2, 4).length, l = D.wordsFrom(D.lettersUpTo(c), neu, c === 1 ? 4 : 5, 12).length; assert.ok(s >= 8 && l >= 6, `chapter ${c}: ${s} short, ${l} long`); } });
test('targets rise from gentle to the goal', () => { assert.strictEqual(D.lessonTarget(1, 50), 8); assert.strictEqual(D.lessonTarget(100, 50), 50); for (let n = 2; n <= 100; n++) assert.ok(D.lessonTarget(n, 50) >= D.lessonTarget(n - 1, 50)); });
test('100 ladder rungs build in every language', () => { for (const g in D.LANGS) for (let n = 1; n <= 100; n++) { const r = D.rung(n, g); assert.ok(r.text.length > 30 && !/undefined/.test(r.text)); } });

test('speed and accuracy maths', () => {
  const s = new TM.Session('a'.repeat(51)); let t = 1000;
  for (let i = 0; i < 51; i++) { s.type('a', t); t += 200; } // 50 gaps of 200ms = 10s
  const r = s.stats(); assert.ok(s.done); assert.strictEqual(r.ms, 10000); assert.strictEqual(r.net, 61); assert.strictEqual(r.acc, 100); assert.strictEqual(r.rhythm, 100);
});
test('mistakes lower accuracy and net speed; backspace can fix the text but not the accuracy', () => {
  const s = new TM.Session('abcd'); s.type('a', 1); s.type('x', 500); assert.strictEqual(s.i, 2); s.back(); s.type('b', 900); assert.strictEqual(s.marks[1], 3); s.type('c', 1400); s.type('d', 1900);
  assert.ok(s.done); assert.strictEqual(s.misses, 1); assert.strictEqual(s.stats().acc, 80);
});
test('fix mode waits for the right key', () => { const s = new TM.Session('ab', { mode: 'fix' }); s.type('x', 1); assert.strictEqual(s.i, 0); s.type('a', 2); assert.strictEqual(s.i, 1); });
test('long pauses stop the clock', () => { const s = new TM.Session('abc'); s.type('a', 0 + 1); s.type('b', 60001); assert.strictEqual(s.active, 4000); });
test('timed tests end on time', () => { const s = new TM.Session('a'.repeat(99), { limit: 1000 }); s.type('a', 1); s.type('a', 500); assert.strictEqual(s.type('a', 1100), null); assert.ok(s.done); assert.strictEqual(s.stats().ms, 1000); });
test('accented letters accept the plain key', () => { const s = new TM.Session('éñß'); assert.ok(s.type('e', 1).ok); assert.ok(s.type('n', 2).ok); assert.ok(s.type('s', 3).ok); });
test('an accuracy of 89.97 is not rounded up to a pass', () => { const s = new TM.Session('a'.repeat(3000)); for (let i = 0; i < 2999; i++) s.type(i < 301 ? 'x' : 'a', i + 1); assert.ok(s.stats().acc < 90); });

test('old 1.x save is imported and left untouched', () => {
  const old = JSON.stringify({ profile: { name: 'Sam', language: 'fr', goalWpm: 70 }, audioOn: true, bestNetWpm: 41, reports: { sessions: [{ date: '9/20/2026, 8:00:00 AM', gross: 44, net: 41, acc: 95, label: 'Lesson 3' }] }, savedCustomLessons: [{ name: 'Mine', text: 'hello there' }] });
  mem.typemasterPlatinumSave_v1 = old; TM.store.load(); const p = TM.store.me;
  assert.strictEqual(p.name, 'Sam'); assert.strictEqual(p.coach, 'mia'); assert.strictEqual(p.lang, 'fr'); assert.strictEqual(p.best, 41); assert.strictEqual(p.sessions.length, 1); assert.strictEqual(p.texts[0].name, 'Mine'); assert.strictEqual(mem.typemasterPlatinumSave_v1, old);
});
test('weak keys surface the letters being missed', () => { const p = TM.store.add({ name: 'T' }); p.keys = { a: { h: 50, m: 0, t: 10000, n: 50 }, q: { h: 10, m: 10, t: 4000, n: 10 }, e: { h: 50, m: 1, t: 10000, n: 50 } }; assert.strictEqual(TM.store.weak(3)[0], 'q'); const t = D.smart(['q'], D.rng(4), 80); assert.ok((t.match(/q/g) || []).length > 5, t); });
test('a damaged save is kept aside, not overwritten', () => { mem.typemasterPlatinum_v2 = '{oops'; TM.store.data = { v: 2, current: null, profiles: {} }; TM.store.load(); assert.strictEqual(mem.typemasterPlatinum_v2_damaged, '{oops'); });
