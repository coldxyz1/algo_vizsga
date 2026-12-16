/* algo_vizsga – effektek
   Források (YouTube / tutorialok, ezek alapján készült):
   - Oldalváltás: View Transitions API – Kevin Powell, „View transitions crash course” (Frontend Masters / YouTube, 2025)
   - Fénypont a kártyákon: Hyperplexed, „You Need This Hover Effect On Your Site ASAP” (youtu.be/htGfnF1zN4g)
   - Szövegkeverés a címeken: Justin Windle „TextScramble” CodePen, Hyperplexed-féle „hacker” effekt nyomán
   - Kurzorkövető gyűrű lerp-pel: Matias / Frontend Masters „Custom Cursor Animation with Lerp”, DesignCourse „custom cursor” (youtu.be/rfpRZ2t_BrQ)
   Minden effekt kikapcsol prefers-reduced-motion esetén. */
(function () {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- betöltőképernyő: gyors, átugorható, biztonsági időzítővel ---------- */
  function boot() {
    const el = document.getElementById('boot'); if (!el) return;
    const hide = () => { if (el.dataset.h) return; el.dataset.h = 1; el.classList.add('done'); setTimeout(() => el.classList.add('go'), 140); setTimeout(() => el.remove(), 800); };
    if (RM) { el.remove(); return; }
    const dur = store.get('av-seen') ? 380 : 950; store.set('av-seen', '1');
    const bar = el.querySelector('.bar i'), num = el.querySelector('.n'); const t0 = performance.now();
    (function tick(t) { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      bar.style.width = (e * 100) + '%'; num.textContent = Math.round(e * 100) + '%';
      if (p < 1 && !el.dataset.h) requestAnimationFrame(tick); else hide(); })(t0);
    el.addEventListener('click', hide); addEventListener('keydown', hide, { once: true });
    setTimeout(hide, 2500);
  }

  /* ---------- szövegkeverés (csak a pszeudokód saját jeleivel) ---------- */
  const GLYPHS = '<-01ABIJKNMT[],:=+*/';
  function scramble(el) {
    if (RM || !el || el.dataset.sc) return; const txt = el.textContent; if (!txt || txt.length > 60) return;
    el.dataset.sc = 1; const q = [...txt].map((c, i) => ({ c, s: Math.floor(Math.random() * 8) + i * 0.6, e: 0 }));
    q.forEach(o => o.e = o.s + 6 + Math.floor(Math.random() * 8)); let f = 0;
    (function step() { let out = '', done = 0;
      for (const o of q) { if (f >= o.e || o.c === ' ') { out += o.c; done++; } else if (f >= o.s) out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]; else out += o.c; }
      el.textContent = out; f++; if (done < q.length) requestAnimationFrame(step); else { el.textContent = txt; delete el.dataset.sc; } })();
  }

  /* ---------- fénypont a kártyákon ---------- */
  if (FINE) document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.card,.toc a,a.feature'); if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- kurzor: pontos pötty + lerp gyűrű, csak egérrel ---------- */
  function cursor() {
    if (RM || !FINE) return;
    const dot = document.createElement('div'), ring = document.createElement('div'); dot.className = 'cur-dot'; ring.className = 'cur-ring';
    document.body.append(dot, ring); document.documentElement.classList.add('has-cur');
    let x = -100, y = -100, rx = x, ry = y, shown = false;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; if (!shown) { rx = x; ry = y; shown = true; }
      const t = e.target; const typing = t.closest && t.closest('input,textarea,select,[contenteditable]');
            ring.classList.toggle('act', !typing && !!(t.closest && t.closest('a,button,summary,label,.opt,[data-a]'))); }, { passive: true });
    addEventListener('mousedown', e => { x = rx = e.clientX; y = ry = e.clientY; ring.classList.add('down'); }); addEventListener('mouseup', () => ring.classList.remove('down')); addEventListener('blur', () => ring.classList.remove('down'));
    document.addEventListener('mouseleave', () => { dot.style.opacity = ring.style.opacity = 0; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = ring.style.opacity = ''; });
    (function loop() { if (Math.hypot(x - rx, y - ry) > 160) { rx = x; ry = y; } rx += (x - rx) * 0.28; ry += (y - ry) * 0.28;
      dot.style.transform = `translate3d(${x}px,${y}px,0)`; ring.style.transform = `translate3d(${rx}px,${ry}px,0)`; requestAnimationFrame(loop); })();
  }

  /* ---------- konfetti a helyes válaszra (füzet-színek) ---------- */
  let cv, cx, parts = [], running = false;
  function confetti(ox, oy) {
    if (RM) return;
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'confetti'; document.body.appendChild(cv); cx = cv.getContext('2d'); }
    const dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = ['#FFD43B', '#2B59C3', '#1F8A5B', '#D23B3B', '#7EA2FF'];
    ox = ox ?? innerWidth / 2; oy = oy ?? innerHeight / 3;
    for (let i = 0; i < 90; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 6 + Math.random() * 8;
      parts.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, w: 5 + Math.random() * 6, h: 3 + Math.random() * 4, c: cols[i % cols.length], life: 90 + Math.random() * 40 }); }
    if (!running) { running = true; requestAnimationFrame(draw); }
  }
  function draw() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life-- > 0 && p.y < innerHeight + 30);
    for (const p of parts) { p.vy += .32; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.globalAlpha = Math.min(1, p.life / 30); cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore(); }
    if (parts.length) requestAnimationFrame(draw); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  /* minden „Helyes” visszajelzés konfettit kap: figyeljük a .fb.ok megjelenését */
  new MutationObserver(ms => { for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (el && el.classList && el.classList.contains('fb') && el.classList.contains('ok') && !el.dataset.cf) { el.dataset.cf = 1;
        const r = el.getBoundingClientRect(); confetti(r.left + 40, r.top); setTimeout(() => delete el.dataset.cf, 1500); } } })
    .observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });

  /* ---------- kezdőlapi „futó program”: az 1. típusú feladat lépésenként, valódi számokkal ---------- */
  function trace(root) {
    const box = root.querySelector('.trace'); if (!box || box.dataset.on) return; box.dataset.on = 1;
    const lines = box.querySelectorAll('.ln2'), body = box.querySelector('tbody'), out = box.querySelector('.tout b'), cnt = box.querySelector('.tb span');
    const odd = n => String(n).split('').every(d => d % 2);
    let k = 120, db = 0, ph = 0;
    const mark = i => lines.forEach((l, j) => l.classList.toggle('on', j === i));
    function stepOnce() {
      if (!document.body.contains(box)) return clearInterval(tm);
      if (ph === 0) { mark(0); db = 0; out.textContent = '0'; body.innerHTML = ''; k = 120; ph = 1; return; }
      if (k > 140) { mark(4); cnt.textContent = 'kész'; ph = 0; k = 120; return; }
      const ok = odd(k); mark(ok ? 3 : 2); if (ok) db++;
      const tr = document.createElement('tr'); tr.className = 'new'; tr.innerHTML = `<td>${k}</td><td class="${ok ? 't' : 'f'}">${ok ? 'igaz' : 'hamis'}</td><td>${db}</td>`;
      body.prepend(tr); while (body.children.length > 5) body.lastChild.remove();
      out.textContent = db; cnt.textContent = 'K = ' + k; k++;
    }
    if (RM) { for (let i = 0; i < 23; i++) stepOnce(); return; }
    stepOnce(); const tm = setInterval(stepOnce, 700);
  }

  window.FX = { confetti, scramble, trace, after(main) { const h = main.querySelector('h2'); scramble(h); trace(main); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { boot(); cursor(); }); else { boot(); cursor(); }

  /* PWA: hálózat-első service worker */
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
