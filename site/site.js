/* The live line in the hero. It types itself until a visitor takes over. */
(function () {
  'use strict';
  const TEXT = 'Every letter you strike glows hot, then cools to platinum.';
  const line = document.getElementById('line'), out = document.getElementById('readout'), tray = document.getElementById('tray');
  const touch = matchMedia('(pointer: coarse)').matches, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cells = [];
  TEXT.split(/( )/).forEach(tok => {
    const w = document.createElement('span'); w.className = tok === ' ' ? '' : 'w';
    for (const c of tok) { const i = document.createElement('i'); i.textContent = c; cells.push(i); w.append(i); }
    line.append(w);
  });
  let at = 0, mine = false, start = 0, misses = 0, timer = 0, seen = true;
  const mark = () => cells.forEach((c, i) => { if (i === at) c.className = 'at'; else if (i > at) c.className = ''; });
  const reset = () => { at = 0; start = 0; misses = 0; cells.forEach(c => { c.className = ''; }); mark(); };

  function auto() {
    if (mine) return;
    if (at >= cells.length) { timer = setTimeout(() => { reset(); auto(); }, 3200); return; }
    if (seen) { cells[at].className = 'ok'; at++; mark(); }
    timer = setTimeout(auto, 85 + Math.random() * 95);
  }
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.repeat || !seen) return;
    const el = document.activeElement, busy = el && el !== document.body && /^(A|SUMMARY|BUTTON|INPUT)$/.test(el.tagName);
    if (!mine || at >= cells.length) { if (e.key === ' ' || busy && e.key === 'Enter') return; clearTimeout(timer); mine = true; reset(); }
    if (e.key === ' ' && busy) el.blur();
    e.preventDefault();
    const now = performance.now(), ok = e.key === TEXT[at]; if (!start) start = now; if (!ok) misses++;
    cells[at].className = ok ? 'ok' : 'no'; at++; mark();
    const sec = (now - start) / 1000;
    if (at >= cells.length) out.textContent = `${Math.round((at - misses) / 5 / (sec / 60))} words per minute, ${Math.round((1 - misses / at) * 100)}% accurate. Type again for another go.`;
    else out.textContent = misses ? `${misses} missed so far. Keep going.` : 'Clean so far. Keep going.';
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(r => { seen = r[0].isIntersecting; }).observe(tray);
  if (touch) out.textContent = 'On a computer, you can type this line yourself.';
  reset();
  if (!still) timer = setTimeout(auto, 900);
})();
