/* TypeMaster Platinum 2 - the typing room, used by lessons, practice, the Ladder, tests and your own texts. */
(function () {
  'use strict';
  const TM = window.TM, { h, btn, coachBox, coachSay, stars } = TM.ui, store = TM.store;
  let live = null;

  /* job: {kind, title, sub, text, limit(ms), mode, pad, pass(stats)->0..3 or null, need, onPass(stars,stats), next:{label,go}, again, exit, tip, author} */
  function open(job) {
    close();
    const p = store.me, S = new TM.Session(job.text, { mode: job.mode || p.mode, limit: job.limit }), app = document.getElementById('app'), main = document.getElementById('main');
    app.classList.add('solo'); main.style.padding = '0'; main.style.overflow = 'hidden';
    const line = h('div.line', { 'aria-label': 'Text to type' }), chars = [];
    job.text.split(/( )/).forEach(tok => { if (!tok) return; const w = tok === ' ' ? line : h('span.w'); for (const c of tok) { const e = h('span.c', null, c); chars.push(e); w.append(e); } if (w !== line) line.append(w); });
    const bar = h('b', { style: { width: '0%' } }), pause = h('div.pause', { hidden: true }, 'Clock paused. Carry on when you are ready.');
    const kb = job.pad ? new TM.ui.Numpad() : new TM.ui.Keyboard({ hands: p.hands, split: p.board === 'split' }), hint = h('div.hint', null, '');
    const g = {}; const gauge = (k, label) => h('div.card.stat', null, g[k] = h('b', null, k === 'acc' ? '100%' : '0'), h('span', null, label));
    const coach = coachBox('calm', job.tip || coachSay('start'));
    const room = h('div.room', null,
      h('header', null, h('div', null, h('h2', null, job.title), h('p', null, job.sub || '')), h('div.row', null, btn('Restart', () => job.again(), 'btn'), btn('Leave', leave, 'btn', { title: 'Esc' }))),
      h('div.tray', null, pause, line, h('div.bar', { 'aria-hidden': 'true' }, bar)),
      h('div.deck', null, h('div.board', null, kb.svg, hint), h('div.side', null, h('div.gauges', null, gauge('net', 'net WPM'), gauge('acc', 'accuracy'), gauge('time', job.limit ? 'time left' : 'time'), gauge('err', 'mistakes')), coach)));
    main.replaceChildren(room);
    let wrongRun = 0, scrollTop = -1, ended = false;

    function paint(i) { const e = chars[i]; if (!e) return; const m = S.marks[i], sp = S.text[i] === ' '; e.className = 'c' + (i === S.i ? ' at' : i < S.i ? (m === 2 ? ' no' + (sp ? ' sp' : '') : m === 3 ? ' fx' : ' ok') : ''); }
    function place() {
      const e = chars[S.i]; if (e) { const a = e.getBoundingClientRect(), b = line.getBoundingClientRect(), lh = parseFloat(getComputedStyle(line).lineHeight), row = Math.floor((a.top - b.top + line.scrollTop + lh * .3) / lh), t = Math.max(0, row - 1) * lh; if (t !== scrollTop) { scrollTop = t; line.scrollTop = t; } }
      const f = kb.target(S.text[S.i]), c = S.text[S.i]; hint.textContent = c === undefined ? '' : (c === ' ' ? 'Space' : c) + ': ' + f;
    }
    function tick() {
      if (ended) return; const now = performance.now(), st = S.stats(now);
      if (S.limit && S.begun && now - S.begun >= S.limit) { S.finish(now); return end(); }
      g.net.textContent = st.net; g.acc.textContent = Math.floor(st.acc) + '%'; g.err.textContent = st.errors;
      const sec = Math.floor((job.limit ? job.limit - st.ms : st.ms) / 1000 + (job.limit ? .999 : 0)); g.time.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
      bar.style.width = (job.limit ? st.ms / job.limit : S.i / S.text.length) * 100 + '%'; pause.hidden = !(S.begun && !S.limit && now - S.last > 4000);
    }
    const timer = setInterval(tick, 200);

    function key(e) {
      if (ended || document.querySelector('.modal')) return;
      if (e.key === 'Escape') { e.preventDefault(); return leave(); }
      if (e.ctrlKey && !e.altKey || e.metaKey || e.altKey && !e.ctrlKey) return;
      if (e.key === 'Backspace') { e.preventDefault(); const was = S.i; if (S.back()) { paint(was); paint(S.i); place(); } return; }
      let ch = e.key; if (ch === 'Enter' && job.pad) ch = ' '; if (ch.length !== 1) return;
      const onButton = document.activeElement && document.activeElement.tagName === 'BUTTON'; if (onButton) document.activeElement.blur();
      e.preventDefault(); if (e.repeat) return;
      const r = S.type(ch, performance.now()); if (!r) { if (S.done) end(); return; }
      kb.press(ch, r.ok); paint(r.pos); paint(S.i); place();
      if (r.ok) { ch === ' ' ? TM.sound.space() : TM.sound.strike(); wrongRun = 0; if (S.streak && S.streak % 40 === 0) coach.set('happy', coachSay('streak')); else if (S.streak === 8 && coach.mood !== 'calm') coach.set('calm'); }
      else { TM.sound.miss(); wrongRun++; if (wrongRun === 3) coach.set('stern', coachSay('trouble')); else if (wrongRun === 1 && S.misses % 4 === 1) coach.set('puzzled', coachSay('slip')); }
      if (r.done) end(); else tick();
    }
    function leave() { const go = job.exit; close(); go(); }
    function end() { if (ended) return; ended = true; clearInterval(timer); document.removeEventListener('keydown', key); finish(job, S); }
    document.addEventListener('keydown', key); live = { stop() { ended = true; clearInterval(timer); document.removeEventListener('keydown', key); } };
    paint(0); place(); if (document.activeElement) document.activeElement.blur();
  }
  function close() { if (live) live.stop(); live = null; document.querySelectorAll('.modal').forEach(m => m.remove()); const app = document.getElementById('app'), main = document.getElementById('main'); app.classList.remove('solo'); main.style.padding = main.style.overflow = ''; }

  function finish(job, S) {
    const p = store.me, st = S.stats(), score = st.chars < 5 ? 0 : job.pass ? job.pass(st) : null, prevBest = p.best;
    let rec = false, badges = [];
    if (st.chars >= 5) { store.mergeKeys(S.keys); rec = store.record({ kind: job.kind, title: job.title, net: st.net, gross: st.gross, acc: st.acc, ms: Math.round(st.ms), rhythm: st.rhythm, chars: st.chars }); if (score !== 0 && job.onPass) job.onPass(score, st); badges = store.checkBadges({ clean: st.errors === 0 && st.chars >= 100, test5: job.limit >= 300000, author: job.author }); store.save(); }
    const failed = score === 0, mood = failed ? 'sad' : st.acc >= 99 || rec ? 'thrilled' : 'happy', say = failed ? coachSay('fail') : rec && prevBest ? coachSay('record') : st.acc >= 99 ? coachSay('great') : coachSay('pass');
    failed ? TM.sound.lose() : TM.sound.win(); setTimeout(() => TM.say(say), 500);
    const bad = Object.entries(S.keys).filter(([, v]) => v.m).sort((a, b) => b[1].m - a[1].m).slice(0, 6);
    const stat = (v, l) => h('div.stat', null, h('b', null, v), h('span', null, l));
    const ready = performance.now() + 700, guard = fn => () => { if (performance.now() < ready) return; document.removeEventListener('keydown', enter, true); close(); fn(); };
    const go = []; go.push(btn('Done', guard(job.exit), 'btn')); go.push(btn('Try again', guard(job.again), 'btn' + (failed || !job.next ? ' hot' : ''))); if (job.next && !failed) go.push(btn(job.next.label, guard(job.next.go), 'btn hot'));
    const main = go[go.length - 1];
    const enter = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (document.querySelectorAll('.modal').length > 1) return; (document.activeElement && go.includes(document.activeElement) ? document.activeElement : main).click(); } else if (e.key === 'Escape') { e.preventDefault(); guard(job.exit)(); } else if (performance.now() < ready) e.preventDefault(); };
    const title = st.chars < 5 ? 'Not enough typed to score' : failed ? 'Not quite yet' : score === null ? 'Finished' : 'Passed';
    const sheet = h('div.sheet.wide', null,
      h('div.verdict', null, h('div.face.big', null, TM.ui.coachArt(p.coach, mood)), h('div.stack', { style: { gap: '6px' } }, h('h1', null, title), score !== null && stars(score), h('p', null, say), rec && h('p', null, h('strong', null, `New personal best: ${st.net} WPM`)))),
      h('div.marks', null, stat(st.net, 'net WPM'), stat(st.acc + '%', 'accuracy'), stat(st.rhythm, 'evenness out of 100'), stat(st.best, 'longest clean run')),
      job.need && h('p.muted', null, job.need),
      bad.length ? h('div.row', null, h('span.muted', null, 'Keys to watch:'), h('div.kcaps', null, bad.map(([k, v]) => h('span.kcap', { title: v.m + ' missed' }, k === ' ' ? 'space' : k)))) : st.chars >= 5 && h('p.muted', null, 'No mistakes at all.'),
      badges.length ? h('p', null, h('strong', null, 'New stamp: '), badges.map(b => b[1]).join(', ')) : null,
      h('div.row.end', null, job.limit && st.chars >= 5 ? btn('Certificate', () => certificate(job, st), 'btn') : null, go));
    document.body.append(h('div.modal', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, sheet)); document.addEventListener('keydown', enter, true); live = { stop() { document.removeEventListener('keydown', enter, true); } };
    main.focus({ preventScroll: true });
  }

  function certificate(job, st) {
    const body = h('div.cert', null, h('p', null, 'TypeMaster Platinum'), h('h1', null, 'Certificate of typing speed'), h('p', null, 'This records that'), h('div.name', null, store.me.name), h('p', null, `typed for ${job.limit / 60000} minute${job.limit > 60000 ? 's' : ''} at`), h('h1', null, `${st.net} words per minute`), h('p', null, `with ${st.acc}% accuracy on ${new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}.`), h('p.small', null, 'Self-administered practice test.'));
    const back = h('div.modal', { role: 'dialog', 'aria-label': 'Certificate' }, h('div.sheet.wide', null, body, h('div.row.end', null, btn('Close', () => back.remove(), 'btn'), btn('Print', () => window.print(), 'btn hot')))); document.body.append(back);
  }
  TM.room = { open, close };
})();
