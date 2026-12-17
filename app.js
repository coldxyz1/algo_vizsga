/* algo_vizsga – felület */
(function () {
'use strict';
const A = window.ALGO, esc = A.esc;
const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); } if (html) e.innerHTML = html; return e; };

/* ---------- ikonok (inline SVG, emoji helyett) ---------- */
const svgI = (d, extra = '') => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
const I = {
  steps: svgI('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>'),
  table: svgI('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11"/>'),
  code: svgI('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
  lines: svgI('<path d="M4 6h10M4 12h16M4 18h7"/><circle cx="19" cy="6" r="1.6"/><circle cx="16" cy="18" r="1.6"/>'),
  data: svgI('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'),
  tree: svgI('<circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M10.5 7 7 14.8M13.5 7 17 14.8"/>'),
  play: svgI('<path d="M7 5v14l11-7z"/>'),
  pause: svgI('<path d="M8 5v14M16 5v14"/>'),
  first: svgI('<path d="M6 5v14M18 6l-8 6 8 6z"/>'),
  prev: svgI('<path d="m15 6-6 6 6 6"/>'),
  next: svgI('<path d="m9 6 6 6-6 6"/>'),
  skip: svgI('<path d="m5 6 7 6-7 6zM13 6l7 6-7 6z"/>'),
  bulb: svgI('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2.2h5c.1-1 .5-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>'),
  tool: svgI('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'),
  dice: svgI('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/>'),
  target: svgI('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
  clock: svgI('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  flask: svgI('<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/>'),
  home: svgI('<path d="M3 11 12 4l9 7M5 10v10h14V10"/>'),
  braces: svgI('<path d="M8 4H7a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h1M16 4h1a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-1"/>'),
  file: svgI('<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>'),
  pen: svgI('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  check: svgI('<path d="m5 12.5 4.5 4.5L19 7.5"/>', ' style="stroke-width:2.6"'),
  cross: svgI('<path d="M6 6l12 12M18 6 6 18"/>', ' style="stroke-width:2.6"'),
  download: svgI('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  copy: svgI('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  alert: svgI('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>'),
  quiz: svgI('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>'),
  arrow: svgI('<path d="M5 12h14M13 6l6 6-6 6"/>'),
};

/* ---------- pszeudokód kiemelés ---------- */
const KW = ['if', 'else', 'for', 'while', 'repeat', 'until', 'return', 'AND', 'OR', 'NOT', 'DIV', 'MOD', 'IN', 'igaz', 'hamis', 'Konstans', 'Típus', 'Rekord', 'NIL'];
function hl(code) {
  let out = '', i = 0;
  const s = code;
  while (i < s.length) {
    if (s.startsWith('/*', i)) { const j = s.indexOf('*/', i + 2); const e = j < 0 ? s.length : j + 2; out += `<span class="cm">${esc(s.slice(i, e))}</span>`; i = e; continue; }
    const c = s[i];
    if (c === '"') { const j = s.indexOf('"', i + 1); const e = j < 0 ? s.length : j + 1; out += `<span class="st">${esc(s.slice(i, e))}</span>`; i = e; continue; }
    if (/[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű_]/.test(c)) {
      let j = i; while (j < s.length && /[A-Za-z0-9ÁÉÍÓÖŐÚÜŰáéíóöőúüű_]/.test(s[j])) j++;
      const w = s.slice(i, j);
      if ((w === 'Ki' || w === 'Be') && s[j] === ':') { out += `<span class="kw">${w}:</span>`; i = j + 1; continue; }
      if (KW.includes(w)) out += `<span class="kw">${w}</span>`;
      else if (/^(NUM_VEKT_GEN|NUM_MTX_GEN|STR_VEKT_GEN|STR_MTX_GEN|STR_GEN|RANDOMSEED|RANDOM|LENGTH|COPY|POS|ASC|CHR|INT|ABS|SQRT|SQR|STR|BALTOLT|NUM_VEKT_KI|STR_VEKT_KI|NUM_MTX_KI|STR_MTX_KI|PROBAL|BOVIT|KERES)$/.test(w)) out += `<span class="fn">${w}</span>`;
      else out += esc(w);
      i = j; continue;
    }
    if (/[0-9]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; out += `<span class="nu">${s.slice(i, j)}</span>`; i = j; continue; }
    out += esc(c); i++;
  }
  return out;
}
const codeBlock = (c, label = 'pszeudokód') => `<div class="codewrap"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span>${label}</span><button class="copy" data-copy>${I.copy} Másolás</button></div><pre class="code">${hl(c)}</pre></div>`;
const dsTable = rows => `<div class="tablewrap"><table class="ds"><tr><th>Funkció</th><th>Azonosító</th><th>Típus</th><th>Jelleg</th></tr>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;

/* ---------- haladás (localStorage) ---------- */
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const solved = () => store.get('av-solved', {});
function markSolved(id) { if (!id) return; const s = solved(); if (!s[id]) { s[id] = 1; store.set('av-solved', s); } updateProgress(); }
function updateProgress() {
  const s = solved(), tot = A.EXAM.length, done = A.EXAM.filter(e => s[e.id]).length;
  const t = document.getElementById('progTxt'), b = document.getElementById('progBar');
  if (t) t.textContent = `${done}/${tot}`; if (b) b.style.width = (100 * done / tot) + '%';
  document.querySelectorAll('nav.side [data-g]').forEach(el => { const g = +el.dataset.g, ex = A.EXAM.filter(e => e.group === g), d = ex.filter(e => s[e.id]).length; el.textContent = `${d}/${ex.length}`; el.classList.toggle('done', d === ex.length); });
}
const head = (t, opts) => `${opts.reported ? `<div class="callout blue rep"><span class="ci">${I.alert}</span><div><b>Évfolyamtársak szerint előfordult a vizsgán</b> – a mintában nem szerepelt. A feladattípus biztos, a pontos számok (intervallum, Seed, méret) lehet, hogy mások voltak, ezért gyakorold a lenti „Új gyakorló feladat” gombbal is.</div></div>` : ''}<div class="card-head">${opts.label ? `<span class="badge ${opts.examId ? '' : 'gray'}">${esc(opts.label)}</span>` : ''}<h3>${esc((x => x[0].toUpperCase() + x.slice(1))(t.title.replace(/^\d\. feladat – /, '')))}</h3>${opts.examId && solved()[opts.examId] ? '<span class="badge ok">${I.check} Megoldva</span>' : ''}</div>`;
function okHook(card, opts) { return ok => { if (ok && opts.examId) { markSolved(opts.examId); const h3 = card.querySelector('.card-head'); if (h3 && !h3.querySelector('.ok')) h3.insertAdjacentHTML('beforeend', `<span class="badge ok">${I.check} Megoldva</span>`); } opts.onCheck && opts.onCheck(ok); }; }

/* ---------- generált adatok megjelenítése ---------- */
function dataView(d) {
  if (!d) return '';
  if (d.kind === 'vec') return `<p>Zölddel a feltételnek megfelelő elemek (a kis szám az index):</p><div class="vec">${d.a.map((x, i) => `<span class="${d.hl[i] ? 'hl' : ''}"><i>${i + 1}</i>${x}</span>`).join('')}</div>`;
  if (d.kind === 'table') return `<div class="scroll"><table class="mini"><tr>${d.head.map(x => `<th>${x}</th>`).join('')}</tr>${d.rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
  if (d.kind === 'mtx') {
    const t = (M, tgt) => `<div class="scroll"><table class="mini"><tr><th></th>${M[0].map((_, j) => `<th>${j + 1}. oszlop</th>`).join('')}</tr>${M.map((r, i) => `<tr><th>${i + 1}.</th>${r.map((x, j) => `<td class="${tgt && i + 1 === d.row && j + 1 === d.ocol ? 't' : j + 1 === d.col ? 'c' : ''}">${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    return `<p><b>Generálás után</b> (sárga: a rendezési oszlop):</p>${t(d.before)}<p><b>Rendezés után</b> (zöld: a keresett elem):</p>${t(d.after, true)}`;
  }
  if (d.kind === 'lc') {
    const isC = { lower: c => c >= 'a' && c <= 'z', upper: c => c >= 'A' && c <= 'Z', digit: c => c >= '0' && c <= '9' }[d.cls];
    return `<p>A számolt karakterek kiemelve; az utolsó oszlop a sor darabszáma (zöld: a keresett sor).</p><div class="scroll"><table class="mini"><tr><th></th>${d.A[0].map((_, j) => `<th>${j + 1}.</th>`).join('')}<th>DB</th></tr>${d.A.map((r, i) => `<tr class="${i + 1 === d.row ? 't' : ''}"><th>${i + 1}.</th>${r.map(x => `<td>${[...x].map(c => isC(c) ? `<b class="mk">${esc(c)}</b>` : esc(c)).join('')}</td>`).join('')}<td><b>${d.per[i]}</b></td></tr>`).join('')}</table></div>`;
  }
  if (d.kind === 'neptun') return `<p>A rendezett lista (zöld: a keresett hely). Az „eredeti index” mutatja, hányadik generált hallgató volt.</p><div class="scroll"><table class="mini"><tr><th>Hely</th><th>NEPTUN</th><th>JEGY</th><th>eredeti index</th></tr>${d.rows.map(r => `<tr class="${r[0] === d.pos ? 't' : ''}"><td>${r[0]}.</td><td>${esc(r[1])}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table></div>`;
  return '';
}

/* ---------- futtatás a PszKodIDE-ben ---------- */
function runSteps(t) {
  const seg = !!t.seged;
  const vars = t.table.map(r => `<code>${esc(r[1])}</code>`).join(', ');
  return `<ol class="steps">
    ${seg ? `<li><b>Projekt megnyitása:</b> PszKodIDE → <b>Fájl → Megnyitás</b> (Ctrl+O) → az Asztalra letöltött <b>Segedszubrutinok.txt</b>. Ez maga egy projekt: benne vannak a konstansok, a típusok és a generáló szubrutinok (külön lapokon). Utána egyszer nyomj <b>Ctrl+F9</b>-et (szintaktikai ellenőrzés), hogy a NUM_VEKTOR, STR_MTX… típusok megjelenjenek a listákban. Részletesen: <a href="#import">Segédlet betöltése</a>.</li>`
          : `<li><b>Új projekt:</b> PszKodIDE → <b>Fájl → Új projekt</b> (Ctrl+N). Ehhez a feladathoz nem kell a segédlet.</li>`}
    <li><b>Konstansok fül:</b> ${seg ? 'a meglévő sorok <b>alá</b>, új sorba' : 'soronként'} írd be: ${t.consts.split('\n').map(l => `<code>${esc(l)}</code>`).join(' ')} – a sor elején, behúzás nélkül, név és érték között szóköz.</li>
    <li><b>Változók fül:</b> a táblázat utolsó (üres) során nyomj <b>Entert</b> (vagy dupla katt). A megjelenő ablakban: Funkció (szöveg), Azonosító, Típus (legördülő lista), Jelleg (pl. <code>M</code> vagy <code>M,O</code>), majd OK. Változónként egyszer: ${vars}.</li>
    <li><b>Főprogram lap:</b> írd be (vagy másold be) az algoritmust. A behúzás pontosan <b>2 szóköz</b> szintenként – <b>tabulátort ne használj</b>.</li>
    <li><b>Ellenőrzés és futtatás:</b> <b>Ctrl+F9</b> = szintaktikai ellenőrzés, <b>F9</b> = futtatás. Az eredmény az alsó <b>Input/Output</b> lapon jelenik meg. Ha hiba van: a piros sorra jobb klikk → „Hiba megtekintés”, javítás előtt <b>Ctrl+F10</b> (hibakiemelések törlése).</li>
    <li><b>Beadás:</b> az eredményt írd az „Eredmény” mezőbe${t.answerKind === 'real1' ? ' (a pontot cseréld vesszőre!)' : ''}. A táblázathoz: Változók fül → jobb klikk → <b>„A táblázat vágólapra másolása”</b> → beillesztés a vizsga táblázat-mezőjébe, és <b>elé</b> másold a konstansokat (a Konstansok fülről). Az algoritmust a Főprogram lapról másold (Ctrl+A, Ctrl+C).</li>
  </ol>
  <div class="hint">Várt kimenet: <span class="answer">${esc(t.answerKind === 'real1' ? t.answer.replace(',', '.') : t.answer)}</span></div>`;
}

/* ---------- soronkénti magyarázat ---------- */
function linesView(code) {
  return `<div class="lines">${code.split('\n').map(l => { const n = window.EXPLAIN.explainLine(l); const ind = l.match(/^ */)[0].length; return `<div class="ln"><pre class="lc">${'<span class="indent"></span>'.repeat(ind / 2)}${hl(l.trim())}</pre><div class="ln-note">${n}</div></div>`; }).join('')}</div>
  <p class="hint">A szürke csíkok a <b>behúzást</b> mutatják: ami beljebb van, az a fölötte lévő if / for / while része.</p>`;
}

/* ---------- általános feladatkártya (1–3. típus) ---------- */
function taskCard(t, opts = {}) {
  const card = h('div', { class: 'card' });
  const id = 'tc' + Math.random().toString(36).slice(2, 8);
  card.innerHTML = `
    ${head(t, opts)}
    <div class="task">${t.text}</div>
    <div class="answerbar"><label>Eredmény: <input class="ans" type="text" id="${id}i" placeholder="${t.answerKind === 'real1' ? 'pl. 123,4' : ''}" autocomplete="off"></label>
      <button data-a="check">Ellenőrzés</button><button class="ghost" data-a="show">Megoldás mutatása</button><span class="fb" id="${id}f"></span></div>
    <details ${opts.open ? 'open' : ''}><summary>${I.steps}Lépésről lépésre magyarázat</summary><div class="body">
      <ol class="steps">${t.steps.map((s, i) => `<li class="${opts.allSteps ? '' : i ? 'hidden' : ''}">${s}</li>`).join('')}</ol>
      <div class="row"><button class="ghost" data-a="next">Következő lépés ${I.next}</button><button class="ghost" data-a="all">Összes lépés</button></div>
    </div></details>
    <details><summary>${I.table}Adatszerkezeti táblázat (konstansokkal)</summary><div class="body">
      <p class="lead" style="margin:6px 0">A PszKodIDE-ben a konstansok a <b>Konstansok</b> fülre, a változók a <b>Változók</b> fülre kerülnek. A vizsga mezőjébe a konstansokat a táblázat <b>elé</b> másold. A segédlet típusait (NUM_VEKTOR, STR_MTX…) nem kell újra megadni.</p>
      ${codeBlock(t.consts, 'Konstansok fül')}${dsTable(t.table)}
      <div class="why"><div class="why-h">Miért pont így? – soronként</div>${t.table.map(r => `<div class="why-r"><code>${esc(r[1])}</code><span>${window.EXPLAIN.rowWhy(r)}</span></div>`).join('')}</div></div></details>
    <details><summary>${I.code}Algoritmus (pszeudokód)</summary><div class="body">${codeBlock(t.code, 'Főprogram')}</div></details>
    <details><summary>${I.play}Így futtasd a PszKodIDE-ben</summary><div class="body">${runSteps(t)}<div class="row"><button data-a="walk">${I.steps} Teljes végigvezetés ehhez a feladathoz</button></div></div></details>
    <details><summary>${I.lines}Az algoritmus soronként elmagyarázva</summary><div class="body">${linesView(t.code)}</div></details>
    ${t.data ? `<details><summary>${I.data}Generált adatok megtekintése</summary><div class="body">${dataView(t.data)}</div></details>` : ''}`;
  const inp = $(`#${id}i`, card), fb = $(`#${id}f`, card), done = okHook(card, opts);
  const steps = [...card.querySelectorAll('ol.steps li')];
  card.addEventListener('click', e => {
    const a = e.target.dataset.a; if (!a) return;
    if (a === 'check') {
      if (!inp.value.trim()) { fb.className = 'fb bad'; fb.textContent = 'Írj be egy eredményt!'; return; }
      const ok = A.checkAnswer(t, inp.value);
      fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.innerHTML = ok ? I.check + ' Helyes!' : I.cross + ' Nem jó – nézd meg a lépéseket és a soronkénti magyarázatot!';
      done(ok);
    }
    if (a === 'show') { fb.className = 'fb ok'; fb.innerHTML = `Helyes eredmény: <span class="answer">${esc(t.answer)}</span>`; }
    if (a === 'next') { const nx = steps.find(s => s.classList.contains('hidden')); if (nx) nx.classList.remove('hidden'); e.target.closest('details').open = true; }
    if (a === 'all') steps.forEach(s => s.classList.remove('hidden'));
    if (a === 'walk') { if (opts.examId) location.hash = '#lepesek/' + opts.examId; else { window.__walkTask = t; location.hash = '#lepesek/custom'; } }
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') card.querySelector('[data-a=check]').click(); });
  card.task = t; card.check = () => A.checkAnswer(t, inp.value);
  return card;
}

/* ---------- bináris keresőfa ---------- */
function layoutTree(tree, upto) {
  const present = new Set(tree.log.slice(0, upto).map(l => l.x));
  const pos = new Map(); let k = 0;
  (function inorder(v, d) { if (v === null || !present.has(v)) return; const n = tree.nodes.get(v); inorder(n.l, d + 1); pos.set(v, { x: k++, d }); inorder(n.r, d + 1); })(tree.root, 0);
  return { pos, present };
}
function treeSVG(tree, upto, mark) {
  const { pos } = layoutTree(tree, upto);
  if (!pos.size) return '<svg class="tree" viewBox="0 0 600 80"><text x="300" y="40">üres fa</text></svg>';
  const W = Math.max(600, pos.size * 46), maxD = Math.max(...[...pos.values()].map(p => p.d));
  const X = p => 30 + p.x * (W - 60) / Math.max(1, pos.size - 1), Y = p => 30 + p.d * 62;
  let lines = '', nodes = '';
  for (const [v, p] of pos) { const n = tree.nodes.get(v); for (const c of [n.l, n.r]) if (c !== null && pos.has(c)) lines += `<line x1="${X(p)}" y1="${Y(p)}" x2="${X(pos.get(c))}" y2="${Y(pos.get(c))}"/>`; }
  const pathSet = new Set((mark && mark.path || []).map(x => x[0]));
  for (const [v, p] of pos) { const cls = mark && v === mark.x ? 'new' : pathSet.has(v) ? 'path' : ''; nodes += `<circle class="${cls}" cx="${X(p)}" cy="${Y(p)}" r="17"/><text class="${cls}" x="${X(p)}" y="${Y(p)}">${v}</text>`; }
  return `<svg class="tree" viewBox="0 0 ${W} ${60 + maxD * 62}">${lines}${nodes}</svg>`;
}
function bstCard(t, opts = {}) {
  const card = h('div', { class: 'card' });
  const N = t.seq.length; let k = 0;
  const kidsHtml = t.kids.map(([v]) => `<label><b>${v}:</b> bal <input type="text" data-v="${v}" data-s="l"> jobb <input type="text" data-v="${v}" data-s="r"></label>`).join('');
  card.innerHTML = `
    ${head(t, opts)}
    <div class="task">${t.text}</div>
    <details open><summary>${I.tree}Papíron, 4 lépésben (lejátszással)</summary><div class="body">
      <ol class="steps">
        <li><b>Az első szám (${t.seq[0]}) a gyökér.</b> Írd fel a lap tetejére.</li>
        <li><b>A következő számot mindig a gyökértől indítod.</b> Kisebb, mint a kör? Menj <b>balra</b>. Nagyobb? Menj <b>jobbra</b>. Addig ismételd, amíg üres helyre nem érsz, és oda rajzold be.</li>
        <li><b>Szigorúan a megadott sorrendben</b> haladj, egyesével. A már berajzolt számok soha nem mozdulnak, az új szám mindig a fa aljára kerül.</li>
        <li><b>Beírás a vizsgalapra:</b> minden számhoz a közvetlenül alatta lévő bal és jobb szám jön. Ha nincs gyereke, a mező üres marad. Levelek (nincs gyerekük): ${t.kids.filter(k => k[1] === null && k[2] === null).map(k => k[0]).join(', ')}.</li>
      </ol>
      <p class="hint">Önellenőrzés: minden körnél a bal oldali ágban csak kisebb, a jobb oldaliban csak nagyobb számok lehetnek.</p>
      <div class="row"><button data-a="prev" class="ghost">${I.prev} Vissza</button><button data-a="step">Következő beszúrás ${I.next}</button><button data-a="all" class="ghost">Kész fa</button><button data-a="reset" class="ghost">Újra</button></div>
      <div class="log" data-r="log">Kattints a „Következő beszúrás” gombra!</div>
      <div data-r="svg"></div>
    </div></details>
    <div class="section-title" style="margin-top:22px"><h3>Töltsd ki: közvetlen leszármazottak</h3></div>
    <div class="kids">${kidsHtml}</div>
    <div class="row"><button data-a="check">Ellenőrzés</button><button class="ghost" data-a="show">Megoldás kitöltése</button><button class="ghost" data-a="clear">Törlés</button><span class="fb" data-r="fb"></span></div>`;
  const svg = $('[data-r=svg]', card), log = $('[data-r=log]', card), fb = $('[data-r=fb]', card), done = okHook(card, opts);
  const draw = () => {
    svg.innerHTML = treeSVG(t.tree, k, k ? t.tree.log[k - 1] : null);
    if (!k) { log.textContent = 'Üres fa. Kattints a „Következő beszúrás” gombra!'; return; }
    const L = t.tree.log[k - 1];
    log.innerHTML = `<b>${k}/${N}. beszúrás: ${L.x}</b> – ` + (L.parent === null ? 'üres fa → ez lesz a gyökér.' :
      L.path.map(([v, d]) => `${L.x} ${d === 'bal' ? '&lt;' : '&gt;'} ${v} → ${d}ra`).join(', ') + ` → üres hely: <b>${L.parent} ${L.side === 'l' ? 'bal' : 'jobb'} gyereke</b>.`);
  };
  draw();
  const inputs = [...card.querySelectorAll('.kids input')];
  const truth = new Map(t.kids.map(([v, l, r]) => [v, { l, r }]));
  card.addEventListener('click', e => {
    const a = e.target.dataset.a; if (!a) return;
    if (a === 'step' && k < N) { k++; draw(); }
    if (a === 'prev' && k > 0) { k--; draw(); }
    if (a === 'all') { k = N; draw(); }
    if (a === 'reset') { k = 0; draw(); }
    if (a === 'show') inputs.forEach(i => { const v = truth.get(+i.dataset.v)[i.dataset.s]; i.value = v === null ? '' : v; i.className = ''; });
    if (a === 'clear') inputs.forEach(i => { i.value = ''; i.className = ''; fb.textContent = ''; fb.className = 'fb'; });
    if (a === 'check') {
      let bad = 0;
      inputs.forEach(i => { const v = truth.get(+i.dataset.v)[i.dataset.s]; const ok = i.value.trim() === (v === null ? '' : String(v)); i.className = ok ? 'ok' : 'bad'; if (!ok) bad++; });
      fb.className = 'fb ' + (bad ? 'bad' : 'ok'); fb.innerHTML = bad ? `${I.cross} ${bad} mező hibás` : I.check + ' Minden helyes!';
      done(!bad);
    }
  });
  card.check = () => inputs.every(i => { const v = truth.get(+i.dataset.v)[i.dataset.s]; return i.value.trim() === (v === null ? '' : String(v)); });
  return card;
}

/* ---------- huszár útja ---------- */
function dirsDiagram() {
  /* sor-, oszlop-elmozdulás szerinti elhelyezés egy 5x5-ös rácsban, H középen */
  const cells = Array(25).fill('');
  cells[12] = '<div class="h">H</div>';
  for (let d = 0; d < 8; d++) { const r = 2 + A.LEPS[d], c = 2 + A.LEPO[d]; cells[r * 5 + c] = `<div class="n">${d + 1}</div>`; }
  return `<div class="dirs">${cells.map(c => c || '<div></div>').join('')}</div>`;
}
function knightCard(t, opts = {}) {
  const card = h('div', { class: 'card' });
  const N = t.N, ev = t.trace.events, fbi = t.trace.firstBackAt; // fbi: az első "back" esemény indexe
  const cornerName = `(${t.start[0]},${t.start[1]})`;
  card.innerHTML = `
    ${head(t, opts)}
    <div class="task">${t.text}</div>
    <div class="grid2"><div>
      <h3 style="margin-top:4px">Töltsd ki a táblát</h3>
      <div class="board" data-r="inb" style="grid-template-columns:repeat(${N},auto)"></div>
      <div class="row"><button data-a="check">Ellenőrzés</button><button class="ghost" data-a="show">Megoldás kitöltése</button><button class="ghost" data-a="clear">Törlés</button></div>
      <div class="fb" data-r="fb"></div>
    </div><div>
      <h3 style="margin-top:4px">Lépésirányok sorrendje</h3>
      ${dirsDiagram()}
      <p style="font-size:14px">A huszár mindig az <b>1.</b> iránnyal próbálkozik (2 fel, 1 jobbra), majd óramutató szerint halad 8-ig. A <b>legelső</b> szabályos irányt választja (táblán belül van, és még nem járt ott).</p>
    </div></div>
    <details open><summary>${I.bulb}Papíron, kód nélkül: a sablon</summary><div class="body"><ol class="steps">
      <li><b>Rajzold le</b> az üres ${N}×${N}-es táblát, és a kezdőmezőbe (${t.start[0] === N ? (t.start[1] === 1 ? 'bal alsó' : 'jobb alsó') : (t.start[1] === 1 ? 'bal felső' : 'jobb felső')} sarok) írj <b>1</b>-et.</li>
      <li><b>Rajzold mellé a 8 irányt</b> a fenti ábra szerint: az 1. irány 2 fel, 1 jobbra, utána az óramutató járásával körbe 8-ig.</li>
      <li><b>Minden lépésnél 1-től kezdve</b> nézd végig az irányokat. Az <b>első</b>, amelyik a táblán belül marad <b>és</b> üres mezőre visz, nyer: oda írd a következő számot. A következő mezőnél megint az 1. iránnyal kezdesz.</li>
      <li><b>Ha egyik irány sem jó</b> (mind lelóg vagy foglalt mezőre visz), kész vagy. Ez az első visszalépés előtti állapot, ezt kell beadni. A maradék mezők üresen maradnak.</li>
      <li><b>Itt ${t.maxStep} szám kerül a táblára.</b> Ha nálad más jött ki, a lejátszással lépésenként összevetheted, hol tértél el.</li>
    </ol><p class="hint">Tipp: a már beírt mezőket húzd át halványan, így gyorsabban látod, melyik irány foglalt.</p></div></details>
    <details open><summary>${I.play}Lépésről lépésre lejátszás</summary><div class="body">
      <div class="row"><button class="ghost icon" data-a="first" aria-label="Elejére">${I.first}</button><button class="ghost icon" data-a="prev" aria-label="Vissza">${I.prev}</button><button data-a="next">Következő ${I.next}</button><button class="ghost" data-a="play">${I.play} Lejátszás</button><button class="ghost" data-a="toBack">${I.skip} Első visszalépésig</button></div>
      <div class="board" data-r="pb" style="grid-template-columns:repeat(${N},auto)"></div>
      <div class="status" data-r="st"></div>
    </div></details>
    `;
  /* kitöltő tábla */
  const inb = $('[data-r=inb]', card), pb = $('[data-r=pb]', card), st = $('[data-r=st]', card), fb = $('[data-r=fb]', card), done = okHook(card, opts);
  for (let s = 1; s <= N; s++) for (let o = 1; o <= N; o++) {
    const d = h('div', { class: (s + o) % 2 ? 'd' : 'l' });
    if (s === t.start[0] && o === t.start[1]) d.innerHTML = '<b>1</b>';
    else d.innerHTML = `<input type="text" inputmode="numeric" data-s="${s}" data-o="${o}">`;
    inb.appendChild(d);
  }
  const ins = [...inb.querySelectorAll('input')];
  const truth = (i) => { const v = t.snap[+i.dataset.s][+i.dataset.o]; return v ? String(v) : ''; };
  /* lejátszó */
  let pos = 0, timer = null;
  const state = () => {
    const T = Array.from({ length: N + 1 }, () => Array(N + 1).fill(0));
    let last = null;
    for (let i = 0; i <= pos && i < ev.length; i++) { const e = ev[i]; if (e.t === 'back') T[e.s][e.o] = 0; else T[e.s][e.o] = e.n; last = e; }
    return { T, last };
  };
  const draw = () => {
    const { T, last } = state();
    pb.innerHTML = '';
    for (let s = 1; s <= N; s++) for (let o = 1; o <= N; o++) {
      const cls = [(s + o) % 2 ? 'd' : 'l'];
      if (last && last.s === s && last.o === o) cls.push(last.t === 'back' ? 'back' : 'cur');
      pb.appendChild(h('div', { class: cls.join(' ') }, T[s][o] ? String(T[s][o]) : ''));
    }
    const e = ev[pos];
    const dirTxt = d => ['2 fel, 1 jobbra', '1 fel, 2 jobbra', '1 le, 2 jobbra', '2 le, 1 jobbra', '2 le, 1 balra', '1 le, 2 balra', '1 fel, 2 balra', '2 fel, 1 balra'][d - 1];
    if (e.t === 'start') st.innerHTML = `Kezdés: a huszár a ${cornerName} mezőn áll, ide 1 kerül.`;
    else if (e.t === 'step') st.innerHTML = `${e.n}. mező: ${e.dir}. irány (${dirTxt(e.dir)}) → (${e.s},${e.o})` + (e.dir > 1 ? ` – az 1…${e.dir - 1}. irány nem volt szabályos.` : '');
    else st.innerHTML = `<b style="color:var(--bad)">VISSZALÉPÉS:</b> a ${e.n + 1}. lépést nem lehet megtenni sehová → a(z) ${e.n}. mezőt (${e.s},${e.o}) töröljük.` + (pos === fbi - 1 ? '' : '');
    if (pos === fbi - 1) st.innerHTML += `<br><b style="color:var(--ok)">Ez az első visszalépés előtti állapot – ez a vizsga válasza!</b> (${t.maxStep} mező)`;
  };
  draw();
  const stop = () => { clearInterval(timer); timer = null; card.querySelector('[data-a=play]').innerHTML = I.play + ' Lejátszás'; };
  card.addEventListener('click', e => {
    const a = e.target.dataset.a; if (!a) return;
    if (a === 'next' && pos < ev.length - 1) { pos++; draw(); }
    if (a === 'prev' && pos > 0) { pos--; draw(); }
    if (a === 'first') { pos = 0; draw(); stop(); }
    if (a === 'toBack') { pos = fbi - 1; draw(); stop(); }
    if (a === 'play') {
      if (timer) stop(); else { e.target.closest('button').innerHTML = I.pause + ' Szünet'; timer = setInterval(() => { if (pos >= fbi - 1 || pos >= ev.length - 1) { stop(); return; } pos++; draw(); }, 600); }
    }
    if (a === 'show') ins.forEach(i => { i.value = truth(i); i.className = ''; });
    if (a === 'clear') { ins.forEach(i => { i.value = ''; i.className = ''; }); fb.textContent = ''; fb.className = 'fb'; }
    if (a === 'check') {
      let bad = 0; ins.forEach(i => { const ok = i.value.trim() === truth(i); i.className = ok ? 'ok' : 'bad'; if (!ok) bad++; });
      fb.className = 'fb ' + (bad ? 'bad' : 'ok'); fb.innerHTML = bad ? `${I.cross} ${bad} mező hibás (az üresen hagyandó mezők is számítanak)` : I.check + ' Minden mező helyes!';
      done(!bad);
    }
  });
  card.check = () => ins.every(i => i.value.trim() === truth(i));
  return card;
}

/* ---------- N királynő ---------- */
/* papír-módszer: soronként, balról (első) vagy jobbról (utolsó); megáll az első teljes megoldásnál */
function queensPaper(N, fromRight) {
  const hol = new Array(N + 1).fill(0), ev = [];
  const free = (s, o) => { for (let r = 1; r < s; r++) { const c = hol[r]; if (c === o || Math.abs(c - o) === s - r) return false; } return true; };
  const cols = Array.from({ length: N }, (_, i) => fromRight ? N - i : i + 1);
  function go(s) {
    for (const o of cols) {
      if (!free(s, o)) { ev.push({ t: 'try', s, o }); continue; }
      hol[s] = o; ev.push({ t: 'put', s, o });
      if (s === N) { ev.push({ t: 'sol', k: 1 }); return true; }
      if (go(s + 1)) return true;
      hol[s] = 0; ev.push({ t: 'del', s, o });
    }
    return false;
  }
  go(1); return ev;
}

function queensCard(t, opts = {}) {
  const card = h('div', { class: 'card' });
  const N = t.N, ev = queensPaper(N, t.which === 'last'), done = okHook(card, opts);
  const solIdx = []; ev.forEach((e, i) => { if (e.t === 'sol') solIdx.push(i); });
  card.innerHTML = `
    ${head(t, opts)}
    <div class="task">${t.text}</div>
    <div class="grid2"><div>
      <div class="mini-h">Kattints a mezőkre a királynők elhelyezéséhez</div>
      <div class="board qb" data-r="inb" style="grid-template-columns:repeat(${N},auto)"></div>
      <div class="row"><button data-a="check">Ellenőrzés</button><button class="ghost" data-a="show">Megoldás mutatása</button><button class="ghost" data-a="clear">Törlés</button></div>
      <div class="fb" data-r="fb"></div>
    </div><div>
      <div class="mini-h">A megoldás, amit be kell jelölni</div>
      <p style="font-size:15px">${t.sol.map((o, i) => `${i + 1}. sor: <b>${o}.</b> oszlop`).join('<br>')}</p>
      <p class="hint">Előbb próbáld meg magad a lenti sablonnal, és csak utána nézd meg.</p>
    </div></div>
    <details open><summary>${I.bulb}Papíron, kód nélkül: a sablon</summary><div class="body"><ol class="steps">
      <li><b>Felülről lefelé, soronként</b> haladsz. Minden sorba pontosan egy királynő kerül.</li>
      <li><b>${t.which === 'last' ? 'Utolsó megoldás: minden sorban a LEGJOBBRA eső' : 'Első megoldás: minden sorban a LEGBALRA eső'} szabad mezőt</b> választod. Szabad az a mező, amelynek az oszlopában és a két átlójában még nincs királynő.</li>
      <li><b>Ha egy sorban nincs szabad mező:</b> lépj vissza az előző sorba, és tedd át annak a királynőjét a következő szabad mezőre ${t.which === 'last' ? 'balra' : 'jobbra'}. Ha ott sincs több, lépj még egy sort vissza.</li>
      <li><b>Ha mind a(z) ${N} sorban áll királynő, kész vagy.</b> Itt az eredmény: ${t.sol.map((o, i) => `${i + 1}. sor → ${o}. oszlop`).join(', ')}.</li>
      <li><b>Miért működik?</b> A tanult algoritmus balról jobbra próbál, és az összes megoldást végigjárja. A tábla tükrös, ezért az utolsó megoldás pontosan az, amit jobbról balra keresve elsőként találsz.</li>
    </ol></div></details>
    <details open><summary>${I.play}A sablon lejátszása lépésenként</summary><div class="body">
      <div class="row"><button class="ghost icon" data-a="first">${I.first}</button><button class="ghost icon" data-a="prev">${I.prev}</button><button data-a="next">Következő ${I.next}</button><button class="ghost" data-a="last">${I.skip} Ugrás a megoldáshoz</button></div>
      <div class="board" data-r="pb" style="grid-template-columns:repeat(${N},auto)"></div>
      <div class="status" data-r="st"></div>
    </div></details>
    `;
  const inb = $('[data-r=inb]', card), pb = $('[data-r=pb]', card), st = $('[data-r=st]', card), fb = $('[data-r=fb]', card);
  const QSVG = '<svg viewBox="0 0 24 24" class="q"><path d="M4 18h16l1.5-10-5 4L12 5l-4.5 7-5-4z" fill="currentColor"/><rect x="4" y="19.5" width="16" height="2.2" rx="1" fill="currentColor"/></svg>';
  const cells = [];
  for (let s = 1; s <= N; s++) for (let o = 1; o <= N; o++) {
    const d = h('div', { class: ((s + o) % 2 ? 'd' : 'l') + ' qc', 'data-s': s, 'data-o': o }); d.onclick = () => { d.classList.toggle('on'); d.innerHTML = d.classList.contains('on') ? QSVG : ''; d.classList.remove('ok', 'bad'); };
    inb.appendChild(d); cells.push(d);
  }
  const truth = d => t.sol[+d.dataset.s - 1] === +d.dataset.o;
  let pos = -1;
  const draw = () => {
    const hol = new Array(N + 1).fill(0); let last = null;
    for (let i = 0; i <= pos; i++) { const e = ev[i]; if (e.t === 'put') hol[e.s] = e.o; else if (e.t === 'del') hol[e.s] = 0; last = e; }
    pb.innerHTML = '';
    for (let s = 1; s <= N; s++) for (let o = 1; o <= N; o++) {
      const cls = [(s + o) % 2 ? 'd' : 'l']; if (last && last.s === s && last.o === o) cls.push(last.t === 'del' ? 'back' : last.t === 'try' ? 'tgt' : 'cur');
      pb.appendChild(h('div', { class: cls.join(' ') }, hol[s] === o ? QSVG : ''));
    }
    const holTxt = `HOL = [${hol.slice(1).filter(x => x).join(', ')}]`;
    if (pos < 0) st.innerHTML = `Üres tábla. Az 1. sorban kezdünk, ${t.which === 'last' ? 'jobbról' : 'balról'}.`;
    else if (last.t === 'put') st.innerHTML = `${last.s}. sor, ${last.o}. oszlop szabad → ide tesszük a királynőt. ${holTxt}`;
    else if (last.t === 'try') st.innerHTML = `${last.s}. sor, ${last.o}. oszlop: ütésben van (oszlop vagy átló foglalt) → következő oszlop. ${holTxt}`;
    else if (last.t === 'del') st.innerHTML = `<b style="color:var(--bad)">Visszalépés:</b> a ${last.s + 1}. sorban nincs szabad mező, ezért a ${last.s}. sor királynőjét levesszük a(z) ${last.o}. oszlopból, és ${t.which === 'last' ? 'balrább' : 'jobbrább'} keresünk neki helyet. ${holTxt}`;
    else st.innerHTML = `<b style="color:var(--ok)">KÉSZ:</b> ${holTxt}. Ez az ${t.which === 'last' ? 'utolsó' : 'első'} megoldás, ezt jelöld be.`;
  };
  draw();
  card.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'next' && pos < ev.length - 1) { pos++; draw(); }
    if (a === 'prev' && pos > -1) { pos--; draw(); }
    if (a === 'first') { pos = -1; draw(); }
    if (a === 'nsol') { const nx = solIdx.find(i => i > pos); if (nx !== undefined) { pos = nx; draw(); } }
    if (a === 'last') { pos = solIdx[solIdx.length - 1]; draw(); }
    if (a === 'show') cells.forEach(d => { const on = truth(d); d.classList.toggle('on', on); d.innerHTML = on ? QSVG : ''; d.classList.remove('ok', 'bad'); });
    if (a === 'clear') { cells.forEach(d => { d.classList.remove('on', 'ok', 'bad'); d.innerHTML = ''; }); fb.innerHTML = ''; fb.className = 'fb'; }
    if (a === 'check') {
      let bad = 0; cells.forEach(d => { const on = d.classList.contains('on'), want = truth(d); if (on !== want) bad++; if (on) d.classList.toggle('ok', want), d.classList.toggle('bad', !want); });
      fb.className = 'fb ' + (bad ? 'bad' : 'ok'); fb.innerHTML = bad ? `${I.cross} Nem ez a(z) ${t.which === 'last' ? 'utolsó' : 'első'} megoldás (${bad} mező eltér)` : I.check + ' Helyes!';
      done(!bad);
    }
  });
  card.check = () => cells.every(d => d.classList.contains('on') === truth(d));
  return card;
}

/* ---------- kezdőkupac (kupacrendezés) ---------- */
function heapSVG(arr, hi = {}) {
  const N = arr.length; if (!N) return '';
  const D = Math.floor(Math.log2(N)), W = Math.max(600, Math.pow(2, D) * 48);
  const P = i => { const d = Math.floor(Math.log2(i)), k = i - Math.pow(2, d); return { x: (k + 0.5) * W / Math.pow(2, d), y: 28 + d * 64 }; };
  let lines = '', nodes = '';
  for (let i = 2; i <= N; i++) { const a = P(Math.floor(i / 2)), b = P(i); lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`; }
  for (let i = 1; i <= N; i++) { const q = P(i), cls = hi.cur === i ? 'new' : (hi.path || []).includes(i) ? 'path' : '';
    nodes += `<circle class="${cls}" cx="${q.x}" cy="${q.y}" r="17"/><text class="${cls}" x="${q.x}" y="${q.y}">${arr[i - 1]}</text><text class="idx" x="${q.x}" y="${q.y + 27}">${i}.</text>`; }
  return `<div class="hscroll"><svg class="tree" viewBox="0 0 ${W} ${62 + D * 64}">${lines}${nodes}</svg></div>`;
}
/* 3. lépés szövegesen: soronként (alulról felfelé, jobbról balra) táblázat + fa minden sor után */
function heapFixHtml(t) {
  const N = t.seq.length, steps = t.run.steps, lvl = i => Math.floor(Math.log2(i));
  const groups = []; steps.forEach(st => { const d = lvl(st.L); let g = groups.find(x => x.d === d); if (!g) groups.push(g = { d, st: [] }); g.st.push(st); });
  const rowTxt = d => d === 0 ? 'Legfelső szám' : `${d + 1}. sor, jobbról balra`;
  let html = `<p style="font-size:15px">Csak azokkal a számokkal foglalkozol, amelyeknek <b>van gyereke</b>. Sorrend: alulról felfelé, minden sorban <b>jobbról balra</b>. Minden számnál egy kérdés: <b>nagyobb-e a kisebbik gyerekénél?</b> Ha nem, marad. Ha igen, helyet cserél azzal a gyerekkel, és az új helyén ugyanezt kérdezed.</p>
    <div class="mini-h">A kiinduló fa</div>${heapSVG(t.seq)}`;
  for (const g of groups) {
    const rows = [];
    for (const st of g.st) {
      const x = st.x;
      if (!st.moves.length) {
        const a = st.before, l = a[2 * st.L - 1], r = 2 * st.L + 1 <= N ? a[2 * st.L] : null, c = r === null ? l : Math.min(l, r);
        rows.push([x, r === null ? `${l}` : `${l}, ${r}`, c, `${x} &lt; ${c}, <b>marad</b>`]);
      } else {
        st.moves.forEach((m, j) => {
          const [l, r] = m.kids, kt = r === null ? `${l}` : `${l}, ${r}`;
          let what = `${x} &gt; ${m.v}, <b>csere</b>: a ${m.v} felmegy, a ${x} lemegy.`;
          if (j === st.moves.length - 1) {
            const I = st.end, a = st.after;
            if (2 * I <= N) { const l2 = a[2 * I - 1], r2 = 2 * I + 1 <= N ? a[2 * I] : null, c2 = r2 === null ? l2 : Math.min(l2, r2);
              what += ` A ${x} új gyerekei: ${r2 === null ? l2 : l2 + ' és ' + r2}. ${x} &lt; ${c2}, ezért <b>megáll</b>.`; }
            else what += ` Lent már nincs gyereke, ezért <b>megáll</b>.`;
          } else what += ` A ${x} új helyén is vannak gyerekek, ezért folytatod.`;
          rows.push([x, kt, m.v, what]);
        });
      }
    }
    html += `<div class="mini-h" style="margin-top:18px">${rowTxt(g.d)}</div>
      <div class="hfix">${rows.map(r => `<div class="hrow"><div class="hnum">${r[0]}</div><div><div class="hmeta">Gyerekei: <b>${r[1]}</b> · kisebbik: <b>${r[2]}</b></div><div>${r[3]}</div></div></div>`).join('')}</div>
      <div class="mini-h">${g.d === 0 ? '<span style="color:var(--ok)">Kész kupac</span>' : 'A fa ezután'}</div>${heapSVG(g.st[g.st.length - 1].after)}`;
  }
  return html + `<p class="hint">Ellenőrzés: minden szám kisebb a két gyerekénél, és a tetején a legkisebb (${t.root}) áll.</p>`;
}

function heapCard(t, opts = {}) {
  const card = h('div', { class: 'card' }), done = okHook(card, opts);
  const N = t.seq.length, steps = t.run.steps, last = Math.floor(N / 2);
  const kidsHtml = t.kids.map(([v]) => `<label><b>${v}:</b> bal <input type="text" data-v="${v}" data-s="l"> jobb <input type="text" data-v="${v}" data-s="r"></label>`).join('');
  const bst = A.bstBuild(t.seq);
  card.innerHTML = `
    ${head(t, opts)}
    <div class="task">${t.text}</div>
    <details open><summary>${I.bulb}Beszúrandó elemek vagy kiinduló tömb? Ez a különbség</summary><div class="body">
      <div class="grid2">
        <div><div class="mini-h">„Beszúrandó elemek” → bináris keresőfa</div>
          <p style="font-size:14.5px">Üres fából indulsz, és a számokat <b>egyesével</b> szúrod be: kisebb balra, nagyobb jobbra. A már berajzolt számok <b>soha nem mozdulnak</b>. Ilyen a 4/a és a 4/b feladat.</p>
          <div class="mini-h">Ugyanezek a számok keresőfaként:</div>${treeSVG(bst, t.seq.length)}</div>
        <div><div class="mini-h">„Kiinduló tömb” → kupac</div>
          <p style="font-size:14.5px">Minden szám <b>már bent van</b> a tömbben. Először a tömböt sorban, szintenként balról jobbra felrajzolod fává, aztán <b>cserékkel</b> rendbe teszed: minden szülő legyen kisebb a gyerekeinél. Itt a számok <b>mozognak</b>.</p>
          <div class="mini-h">Ugyanezek a számok kezdőkupacként:</div>${heapSVG(t.heap)}</div>
      </div>
      <p class="hint">Gyors felismerés: ha a feladat „kupacot” vagy „kupacrendezést” említ, a tömb sorrendje adja a kezdő fát. Ha „keresőfát” és „beszúrást”, akkor egyesével építesz.</p>
    </div></details>
    <details open><summary>${I.tree}1–2. lépés: az alap fa kirajzolása (olvasási sorrendben)</summary><div class="body">
      <p style="font-size:15px">Rajzolj egy üres „karácsonyfát”: legfelül <b>1</b> kör, alatta <b>2</b>, alatta <b>4</b>, alatta <b>8</b>. Mindegyik kör két kört kap maga alá. Ezután a tömb számait <b>úgy írod bele, ahogy olvasol</b>: sorról sorra, balról jobbra. Semmit nem hasonlítasz össze, csak sorban beírod.</p>
      <div class="row"><button data-a="f-next">Következő szám ${I.next}</button><button class="ghost" data-a="f-all">Mind beírva</button><button class="ghost" data-a="f-reset">Újra</button></div>
      <div class="log" data-r="flog"></div>
      <div data-r="fsvg"></div>
    </div></details>
    <details open><summary>${I.tree}3. lépés: javítás cserékkel, soronként</summary><div class="body">${heapFixHtml(t)}</div></details>
    <details open><summary>${I.tree}Papíron, kód nélkül: a teljes sablon</summary><div class="body"><ol class="steps">
      <li><b>Rajzold fel a tömböt fának, sorrendben:</b> az 1. elem a gyökér, a következő kettő alatta (2., 3.), aztán négy (4–7.), aztán nyolc (8–15.), mindig balról jobbra. A szabály: az i. elem gyerekei a 2i. és a 2i+1. elem. Ez még <b>nem</b> kupac, csak a kiinduló fa.</li>
      <li><b>Hátulról kezdve javíts:</b> az utolsó elem, aminek van gyereke, a ${N} DIV 2 = <b>${last}.</b> elem (${t.seq[last - 1]}). Innen haladsz visszafelé a ${last}., ${last - 1}., …, 1. elemig.</li>
      <li><b>Süllyesztés:</b> nézd meg az elem két gyereke közül a <b>kisebbet</b>. Ha az elem nagyobb nála, cseréld meg velük, és az elem új helyén ugyanezt ismételd lefelé. Ha kisebb vagy egyenlő, vagy már nincs gyereke, megállsz.</li>
      <li><b>Kész, ha az 1. elemet is lesüllyesztetted.</b> A gyökérben a legkisebb szám áll (itt: ${t.root}), és minden szülő kisebb a gyerekeinél.</li>
      <li><b>Beírás:</b> a gyökér mezőbe a ${t.root} kerül, a csúcsoknál pedig a közvetlenül alattuk lévő bal és jobb szám. A legalsó sor számainak nincs gyereke, ott minden üresen marad.</li>
    </ol></div></details>
    <details open><summary>${I.play}A sablon lejátszása lépésenként</summary><div class="body">
      <div class="row"><button class="ghost icon" data-a="first">${I.first}</button><button class="ghost icon" data-a="prev">${I.prev}</button><button data-a="next">Következő ${I.next}</button><button class="ghost" data-a="last">${I.skip} Kész kupac</button></div>
      <div class="log" data-r="log"></div>
      <div data-r="svg"></div>
      <div class="tablewrap"><table class="ds" data-r="arr"></table></div>
    </div></details>
    <div class="section-title" style="margin-top:22px"><h3>Töltsd ki: gyökér és közvetlen leszármazottak</h3></div>
    <div class="kids"><label><b>Gyökér:</b><input type="text" data-root="1"></label>${kidsHtml}</div>
    <div class="row"><button data-a="check">Ellenőrzés</button><button class="ghost" data-a="show">Megoldás kitöltése</button><button class="ghost" data-a="clear">Törlés</button><span class="fb" data-r="fb"></span></div>`;
  const svg = $('[data-r=svg]', card), log = $('[data-r=log]', card), arr = $('[data-r=arr]', card), fb = $('[data-r=fb]', card);
  let k = 0;
  const draw = () => {
    let a, hi = {}, msg;
    if (k === 0) { a = t.seq; msg = `<b>Kiinduló fa:</b> a tömb sorrendben felrajzolva. Még nem kupac. A javítást a ${last}. elemnél (${t.seq[last - 1]}) kezdjük, és visszafelé haladunk az 1.-ig.`; }
    else {
      const st = steps[k - 1]; a = st.after;
      let p = st.L; const path = [st.L]; st.moves.forEach(m => path.push(m.from)); hi = { cur: st.end, path };
      msg = `<b>${k}/${steps.length}. lépés – a ${st.L}. elem (${st.x}) süllyesztése:</b> ` + (st.moves.length
        ? st.moves.map(m => `a kisebbik gyerek ${m.v}, és ${st.x} &gt; ${m.v} → csere`).join('; ') + `; ` + (2 * st.end <= N ? `${st.x} már nem nagyobb a gyerekeinél → megáll.` : `${st.x} levélbe ért → megáll.`)
        : `${st.x} nem nagyobb a kisebbik gyerekénél → marad a helyén.`);
      if (k === steps.length) msg += `<br><b style="color:var(--ok)">Kész a kezdőkupac.</b> Gyökér: ${t.root}.`;
    }
    log.innerHTML = msg; svg.innerHTML = heapSVG(a, hi);
    arr.innerHTML = `<tr><th>Index</th>${a.map((_, i) => `<th>${i + 1}</th>`).join('')}</tr><tr><th>Érték</th>${a.map((v, i) => `<td${hi.path && hi.path.includes(i + 1) ? ' style="background:var(--hl-soft)"' : ''}>${v}</td>`).join('')}</tr>`;
  };
  draw();
  /* alap fa: számok beírása olvasási sorrendben */
  const fsvg = $('[data-r=fsvg]', card), flog = $('[data-r=flog]', card); let f = 0;
  const rowName = i => ['1. sor (legfelső)', '2. sor', '3. sor', '4. sor'][Math.floor(Math.log2(i))] || 'következő sor';
  const fdraw = () => {
    fsvg.innerHTML = heapSVG(t.seq.map((v, i) => i < f ? v : ''), { cur: f || undefined });
    flog.innerHTML = !f ? `Üres fa: ${N} kör kell (1 + 2 + 4 + ${N - 7 > 0 ? N - 7 : '…'}). Kattints a „Következő szám” gombra!`
      : f < N ? `A tömb <b>${f}. száma (${t.seq[f - 1]})</b> → ${rowName(f)}, a következő szabad kör balról.`
      : `<b>Kész az alap fa.</b> Ez még nem kupac, ezt javítod a lenti sablon szerint.`;
  };
  fdraw();
  card.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'f-next' && f < N) { f++; fdraw(); } if (a === 'f-all') { f = N; fdraw(); } if (a === 'f-reset') { f = 0; fdraw(); } });
  const inputs = [...card.querySelectorAll('.kids input')];
  const truth = new Map(t.kids.map(([v, l, r]) => [v, { l, r }]));
  const want = i => i.dataset.root ? String(t.root) : (v => v === null ? '' : String(v))(truth.get(+i.dataset.v)[i.dataset.s]);
  card.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'next' && k < steps.length) { k++; draw(); }
    if (a === 'prev' && k > 0) { k--; draw(); }
    if (a === 'first') { k = 0; draw(); }
    if (a === 'last') { k = steps.length; draw(); }
    if (a === 'show') inputs.forEach(i => { i.value = want(i); i.className = ''; });
    if (a === 'clear') { inputs.forEach(i => { i.value = ''; i.className = ''; }); fb.textContent = ''; fb.className = 'fb'; }
    if (a === 'check') {
      let bad = 0; inputs.forEach(i => { const ok = i.value.trim() === want(i); i.className = ok ? 'ok' : 'bad'; if (!ok) bad++; });
      fb.className = 'fb ' + (bad ? 'bad' : 'ok'); fb.innerHTML = bad ? `${I.cross} ${bad} mező hibás` : I.check + ' Minden helyes!';
      done(!bad);
    }
  });
  card.check = () => inputs.every(i => i.value.trim() === want(i));
  return card;
}

function anyCard(t, opts) { return t.kind === 'heap' ? heapCard(t, opts) : t.kind === 'bst' ? bstCard(t, opts) : t.kind === 'knight' ? knightCard(t, opts) : t.kind === 'queens' ? queensCard(t, opts) : taskCard(t, opts); }

/* ---------- gyakorló panel ---------- */
function practicePanel(kinds, title) {
  const wrap = h('div');
  wrap.innerHTML = `<div class="section-title"><h3>${title}</h3></div><p class="lead" style="margin:0">Véletlen paraméterekkel (más intervallum, Seed, feltétel…) – ugyanúgy, ahogy a vizsgán is változnak. A helyes választ a PszKodIDE-vel azonos véletlengenerátor számolja.</p>
    <div class="row"><button data-a="new">${I.dice} Új gyakorló feladat</button>${kinds.length > 1 ? `<select data-r="k">${kinds.map(k => `<option value="${k[0]}">${k[1]}</option>`).join('')}</select>` : ''}<span class="pill" data-r="cnt">0 / 0 helyes</span></div><div data-r="slot"></div>`;
  let good = 0, tot = 0;
  const cnt = $('[data-r=cnt]', wrap);
  const onCheck = ok => { tot++; if (ok) good++; cnt.textContent = `${good} / ${tot} helyes`; };
  const make = () => {
    const sel = $('[data-r=k]', wrap); const k = sel ? sel.value : kinds[0][0];
    const rng = A.mulberry((Math.random() * 2 ** 31) | 0);
    const t = A.GEN[k](rng);
    const slot = $('[data-r=slot]', wrap); slot.innerHTML = ''; slot.appendChild(anyCard(t, { label: 'Gyakorlás', onCheck }));
  };
  wrap.addEventListener('click', e => { if (e.target.dataset.a === 'new') make(); });
  make();
  return wrap;
}

/* =====================================================================
   OLDALAK
   ===================================================================== */
const PAGES = {};
PAGES.home = () => {
  const sv = solved(), done = A.EXAM.filter(e => sv[e.id]).length;
  return `
  <section class="hero2">
    <div>
      <span class="eyebrow">GKNB_MSTM065 vizsgafelkészítő</span>
      <h2>Algoritmusok és adatstruktúrák</h2>
      <p class="lead">Minden vizsgafeladat lépésről lépésre, a Segedszubrutinok.txt-vel és a jegyzet pszeudokódjával. A gyakorlófeladatok ugyanazzal a véletlengenerátorral készülnek, mint a PszKodIDE-ben, így az eredményed pontosan ellenőrizhető.</p>
      <div class="row"><a class="btn" href="#f1" style="text-decoration:none">Kezdés az 1. feladattal</a><a href="#lepesek"><button class="ghost">Teljes végigvezetés</button></a></div>
      <p class="mine">Megoldottál <b>${done} / ${A.EXAM.length}</b> vizsgafeladatot. ${done ? 'Folytasd ott, ahol abbahagytad.' : 'Az első helyes válasz után itt látod a haladásod.'}</p>
    </div>
    <div class="trace" aria-label="Egy számláló program futása lépésenként">
      <div class="tb"><i></i><i></i><i></i>Így fut le egy 1. típusú feladat<span>K = 120</span></div>
      <pre><span class="ln2">DB <span class="kw">&lt;-</span> <span class="nu">0</span></span><span class="ln2"><span class="kw">for</span> K <span class="kw">&lt;-</span> <span class="nu">120</span>, <span class="nu">140</span></span><span class="ln2">  <span class="kw">if</span> minden jegye páratlan</span><span class="ln2">    DB <span class="kw">&lt;-</span> DB + <span class="nu">1</span></span><span class="ln2"><span class="kw">Ki:</span> DB</span></pre>
      <div class="tbody"><table><thead><tr><th>K</th><th>feltétel</th><th>DB</th></tr></thead><tbody></tbody></table></div>
      <div class="tout">A kiírt eredmény<b>0</b></div>
    </div>
  </section>
  <a class="feature" href="#lepesek"><span class="ic">${I.steps}</span><div><b>Fogalmad sincs, hogyan kezdj hozzá? Teljes végigvezetés, kattintásról kattintásra.</b><span>Egy feladat minden apró lépése a PszKodIDE-ben: a segédlet megnyitása, mit hova írsz, a szubrutin meghívása, futtatás és beadás – a program ablakának rajzával.</span></div>${I.arrow}</a>
  <a class="feature" href="#vizsgaarchivum"><span class="ic">${I.file}</span><div><b>Vizsgaarchívum</b><span>A nyilvános feladatgyűjtemény kidolgozva, a PszKodIDE ablakának rajzával.</span></div>${I.arrow}</a>
  <a class="feature" href="#idesugo"><span class="ic">${I.file}</span><div><b>PszKodIDE súgó a vizsgán</b><span>Mit keress az F1 súgóban, a segédletben vagy a hibaüzenetben?</span></div>${I.arrow}</a>
  <a class="feature" href="#dedos"><span class="ic">${I.bulb}</span><div><b>Semmit nem értesz? Kezdd a „Mintha dedós lennék” résszel.</b><span>Minden feladat hétköznapi hasonlattal, apró lépésekben, a kód minden sora emberi nyelven.</span></div>${I.arrow}</a>
  <a class="feature" href="#import"><span class="ic">${I.download}</span><div><b>Nem tudod, hogyan kell betölteni a segédlet szubrutinjait? Itt lépésről lépésre.</b><span>Megnyitás vagy kézi betöltés, mit hova kell másolni, a STR_GEN függőség, a szubrutinok helyes hívása, és hogyan ellenőrizd a generált adatokat.</span></div>${I.arrow}</a>
  <a class="feature" href="#pszkod"><span class="ic">${I.play}</span><div><b>Nem fut le a PszKodIDE-ben? Itt a megoldás.</b><span>Hova mit kell írni, foglalt nevek a segédletben, teljes kiértékelés, behúzás, gyorsbillentyűk, beadás vágólappal.</span></div>${I.arrow}</a>
  <a class="feature" href="#iras"><span class="ic">${I.pen}</span><div><b>Nem megy a táblázat és a kód írása? Kezdd itt.</b><span>Az alapoktól: mi kerül a táblázatba, melyik típus és jelleg, hogyan épül fel az algoritmus, hogyan fut egy ciklus – nyomkövetéssel és közös példával.</span></div>${I.arrow}</a>
  <div class="toc">
    <a href="#f1"><span class="ic">1</span><b>Megszámlálás</b><span>Számjegyek, állítások egy intervallumban</span></a>
    <a href="#f2"><span class="ic">2</span><b>Generált vektor</b><span>NUM_VEKT_GEN + átlag, összeg</span></a>
    <a href="#f3"><span class="ic">3</span><b>Összetett feldolgozás</b><span>Körcikkek, mátrix- és Neptun-rendezés</span></a>
    <a href="#f4"><span class="ic">4</span><b>Fa, huszár, királynő</b><span>Keresőfa, huszár útja, N királynő</span></a>
    <a href="#seged"><span class="ic">${I.file}</span><b>Segédszubrutinok</b><span>Mit tud, hogyan hívd</span></a>
    <a href="#labor"><span class="ic">${I.flask}</span><b>Generátor-labor</b><span>Nézd meg, mit ad egy Seed</span></a>
    <a href="#pszeudo"><span class="ic">${I.braces}</span><b>Pszeudokód-puska</b><span>Jelölések és tételek</span></a>
    <a href="#proba"><span class="ic">${I.clock}</span><b>Próbavizsga</b><span>4 véletlen feladat, időre</span></a>
  </div>
  <div class="section-title"><h3>A vizsga felépítése</h3></div>
  <div class="tablewrap"><table class="ds prose"><tr><th>#</th><th>Feladat</th><th>Mit kell beadni</th></tr>
    <tr><td><b>1.</b></td><td>Számlálás egy intervallumban (számjegyek, két állítás)</td><td>táblázat + algoritmus + eredmény</td></tr>
    <tr><td><b>2.</b></td><td>NUM_VEKT_GEN-nel generált vektor feldolgozása</td><td>táblázat + algoritmus + eredmény</td></tr>
    <tr><td><b>3.</b></td><td>Két vektor / mátrix sorainak rendezése / rendezés két kulccsal</td><td>táblázat + algoritmus + eredmény</td></tr>
    <tr><td><b>4.</b></td><td>Bináris keresőfa felépítése vagy „Huszár útja” az első visszalépésig</td><td>kitöltés</td></tr></table></div>
  <div class="section-title"><h3>Hogyan tanulj?</h3></div>
  <ol class="steps">
    <li>Kezdd a <a href="#iras">Táblázat és kód írása</a> oldallal, utána nézd át a <a href="#seged">Segédszubrutinok</a> oldalt – ezt a fájlt a vizsgán is használhatod.</li>
    <li>Minden vizsgafeladatnál először próbáld meg egyedül, aztán nyisd ki a lépéseket egyenként. A helyes válasz bekerül a haladásodba (fent a sávban).</li>
    <li>Minden típusnál nyomj sok „Új gyakorló feladat”-ot, amíg rutinból megy.</li>
    <li>A végén írj <a href="#proba">próbavizsgát</a>.</li>
  </ol>
  <div class="callout blue"><span class="ci">${I.bulb}</span><div><b>Fontos a vizsgán</b><br>
   • A PszKodIDE minden indításkor jelszót kér – a feladatlapon megadott aktuális jelszót írd be.<br>
   • A 2. és 3. feladathoz a <b>Segedszubrutinok.txt</b> szubrutinjaival generáld az adatokat.<br>
   • Saját konstanst/típust az adatszerkezeti táblázat mezőjébe, a <b>táblázat elé</b> írd.<br>
   • Valós eredményt <b>tizedesvesszővel</b>, egy tizedesre kerekítve add meg (pl. 2903,6). Sztringnél számít a kis- és nagybetű.</div></div>`;
};

PAGES.pszeudo = () => `
  <span class="eyebrow">Segédanyag</span><h2>Pszeudokód-puska</h2><p class="lead">A tárgy jegyzetének és gyakorlatainak jelölései – így írd az algoritmust a vizsgán.</p>
  <div class="grid2"><div class="card"><h3>Utasítások</h3>${codeBlock(`/* megjegyzés */
X <- 5                 /* értékadás (jegyzetben: ←) */
A <- B <- 0            /* többszörös értékadás */
Be: N                  /* beolvasás */
Ki: "Eredmény:", DB    /* kiírás */

if FELTETEL
  ...
else if MASIK
  ...
else
  ...

for I <- 1, N          /* 1-től N-ig */
  ...
for J <- N, I+1, -1    /* visszafelé, -1 lépésközzel */
  ...
while FELTETEL         /* elöltesztelő */
  ...
repeat                 /* hátultesztelő */
  ...
until FELTETEL

NEV(PARAMETEREK)       /* szubrutin fejléce */
...
return ER              /* függvény visszatérési értéke */`)}
  <p style="font-size:14px">A blokkokat <b>behúzás</b> jelöli (nincs end/begin).</p></div>
  <div class="card"><h3>Műveletek, függvények</h3>
  <div class="tablewrap"><table class="ds prose"><tr><th>Jel</th><th>Jelentés</th></tr>
  <tr><td><code>DIV</code></td><td>egészosztás hányadosa: 17 DIV 5 = 3</td></tr>
  <tr><td><code>MOD</code></td><td>maradék: 17 MOD 5 = 2</td></tr>
  <tr><td><code>/</code></td><td>osztás, mindig valós eredmény</td></tr>
  <tr><td><code>= &lt;&gt; &lt; &gt; &lt;= &gt;=</code></td><td>összehasonlítás (logikai is: A1 &lt;&gt; A2 = kizáró vagy)</td></tr>
  <tr><td><code>AND OR NOT</code></td><td>logikai műveletek – a PszKodIDE <b>mindkét oldalt kiértékeli</b> (teljes kiértékelés)</td></tr>
  <tr><td><code>IN</code></td><td>halmazba tartozás: C IN ['A'..'Z']</td></tr>
  <tr><td><code>RANDOM(X)</code></td><td>véletlen egész 0 … X−1</td></tr>
  <tr><td><code>LENGTH(S)</code></td><td>sztring hossza</td></tr>
  <tr><td><code>COPY(S,K,H)</code></td><td>S része a K. karaktertől H hosszan</td></tr>
  <tr><td><code>POS(R,S)</code></td><td>R első előfordulása S-ben</td></tr>
  <tr><td><code>S[I]</code></td><td>sztring I. karaktere</td></tr>
  <tr><td><code>ASC / CHR</code></td><td>karakter ↔ kód</td></tr>
  <tr><td><code>INT, ABS, SQR, SQRT</code></td><td>egész rész, abszolút érték, négyzet, gyök</td></tr>
  <tr><td><code>T[I], M[I,J], R.MEZO</code></td><td>vektor, mátrix, rekordmező</td></tr></table></div>
  <p style="font-size:14px">Precedencia: <code>* / DIV MOD AND</code> előbb, mint <code>+ - OR</code>, azok előbb, mint az összehasonlítások. <b>Tegyél zárójelet</b>, pl. <code>(I MOD 3 = 0) AND (I MOD 7 &lt;&gt; 0)</code>.</p></div></div>
  <div class="card"><h3>Adatszerkezeti táblázat</h3>
  <p>Oszlopok: <b>Funkció</b> (mire való), <b>Azonosító</b>, <b>Típus</b>, <b>Jelleg</b>: <code>I</code> = input (bemenő adat), <code>M</code> = munkaváltozó, <code>O</code> = output (eredmény). Több is lehet: <code>M,O</code>.</p>
  ${codeBlock(`Konstans:

MAX_DB 100

Típusok:
HALLGATO Rekord
  NEV Sztring
  JEGY Egész`)}
  ${dsTable([['Hallgatók száma', 'N', 'Egész', 'I'], ['Hallgatók adatai', 'H', 'Egydimenziós HALLGATO típusú adatokból álló tömb[MAX_DB]', 'I,M'], ['Ciklusváltozó', 'I', 'Egész', 'M'], ['Átlag', 'ATLAG', 'Valós', 'M,O']])}</div>
  <h3>Programozási tételek a jegyzet formájában</h3>
  <div class="grid2">
  <div class="card"><b>Összegzés / megszámlálás</b>${codeBlock(`OSSZ <- 0
DB <- 0
for I <- 1, N
  if FELTETEL(A[I])
    OSSZ <- OSSZ + A[I]
    DB <- DB + 1`)}</div>
  <div class="card"><b>Maximumkiválasztás</b>${codeBlock(`MAX <- A[1]
for I <- 2, N
  if A[I] > MAX
    MAX <- A[I]`)}</div>
  <div class="card"><b>Eldöntés / lineáris keresés</b>${codeBlock(`I <- 1
VAN <- hamis
while (I<=N) AND NOT VAN
  if A[I] = X
    VAN <- igaz
  else
    I <- I + 1`)}</div>
  <div class="card"><b>Számjegyekre bontás</b>${codeBlock(`SZ <- I
while SZ > 0
  JEGY <- SZ MOD 10   /* utolsó jegy */
  ...
  SZ <- SZ DIV 10     /* levágjuk */`)}</div>
  <div class="card"><b>Buborékrendezés (gyakorlat 7.)</b>${codeBlock(`for I <- 1, N-1
  for J <- N, I+1, -1
    if A[J] < A[J-1]
      CS <- A[J]
      A[J] <- A[J-1]
      A[J-1] <- CS`)}</div>
  <div class="card"><b>Beszúrásos rendezés (gyakorlat 8.)</b>${codeBlock(`for I <- 2, N
  CS <- A[I]
  J <- I-1
  CSERE <- igaz
  while (J>=1) AND CSERE
    if A[J] <= CS
      CSERE <- hamis
    else
      A[J+1] <- A[J]
      J <- J-1
  A[J+1] <- CS`)}</div>
  <div class="card"><b>Bináris keresés (gyakorlat 7.)</b>${codeBlock(`BINKER(A,N,X,HOL)
I <- 1
J <- N
VAN <- hamis
while (I<=J) AND NOT VAN
  K <- (I+J) DIV 2
  if A[K]=X
    VAN <- igaz
  else if X < A[K]
    J <- K-1
  else
    I <- K+1
if VAN
  HOL <- K
else
  HOL <- I
return VAN`)}</div>
  <div class="card"><b>Rekurzió (gyakorlat 9.)</b>${codeBlock(`LNKO(A, B)
if B = 0
  OSZTO <- A
else
  OSZTO <- LNKO(B, A MOD B)
return OSZTO`)}</div></div>`;

PAGES.seged = () => {
  const subs = [
    ['NUM_VEKT_GEN(A,N,TOL,IG,SEED)', 'N darab egész szám a [TOL,IG] intervallumból az A vektorba (NUM_VEKTOR).', 'NUM_VEKT_GEN(T, 80, 0, 5000, 2)', '2. feladat, körcikkek (2 hívás!), érdemjegyek'],
    ['NUM_MTX_GEN(A,N,M,TOL,IG,SEED)', 'N×M-es egész mátrix a [TOL,IG] intervallumból (NUM_MTX).', 'NUM_MTX_GEN(T, 5, 4, 1, 100, 3)', 'mátrixos feladatok'],
    ['STR_VEKT_GEN(A,N,HOSSZ,SEED)', 'N darab HOSSZ hosszú véletlen sztring (STR_VEKTOR).', 'STR_VEKT_GEN(NEPTUN, 100, 6, 1)', 'Neptun-kódok, nevek'],
    ['STR_MTX_GEN(A,N,M,HOSSZ,SEED)', 'N×M-es sztringmátrix (STR_MTX).', 'STR_MTX_GEN(T, 10, 5, 25, 1)', 'sztringmátrix rendezése'],
    ['STR_GEN(HOSSZ)', 'Egyetlen véletlen sztring a KARAKTEREK-ből (függvény, a fentiek hívják).', 'SZO <- STR_GEN(10)', 'közvetlenül ritkán kell'],
    ['NUM_VEKT_KI(A,N) · STR_VEKT_KI(A,N)', 'Vektor kiírása (számok egy sorba vesszővel; sztringek egymás alá).', 'NUM_VEKT_KI(T, DARAB)', 'ellenőrzéshez hasznos'],
    ['NUM_MTX_KI(A,N,M,SZ) · STR_MTX_KI(A,N,M)', 'Mátrix kiírása (SZ: mezőszélesség).', 'STR_MTX_KI(T, 10, 5)', 'ellenőrzéshez hasznos'],
  ];
  return `<span class="eyebrow">Vizsgán használható segédlet</span><h2>Segédszubrutinok</h2><p class="lead">A vizsgán használható segédlet. Ezzel generálod a 2. és 3. feladat adatait – a saját programod csak meghívja.</p>
  <div class="callout"><span class="ci">${I.tool}</span><div><b>Hogyan használd?</b><br>
  1. A vizsga elején töltsd le a <b>Segedszubrutinok.txt</b>-t az Asztalra.<br>
  2. A PszKodIDE-ben <b>Fájl → Megnyitás</b> (Ctrl+O) → Segedszubrutinok.txt. A fájl maga egy projekt: a konstansok, típusok és szubrutinok megjelennek, te a Főprogramba és a Változók fülre írsz. Utána Ctrl+F9 (szintaktikai ellenőrzés).<br>
  3. A saját táblázatodban a generált tömb típusa egyszerűen <code>NUM_VEKTOR</code>, <code>STR_VEKTOR</code>, <code>STR_MTX</code>… – ezeket nem kell újra definiálnod.<br>
  4. <b>Ne használd a segédlet neveit</b> (A, N, M, TOL, IG, SEED, DB, I, J, HOSSZ, ST, SZ) a saját változóidnak – lásd <a href="#pszkod/nevek">Foglalt nevek</a>.<br>
  5. A paraméterek <b>sorrendje</b> számít! Pl. NUM_VEKT_GEN-nél: tömb, darab, alsó határ, felső határ, Seed.</div></div>
  <div class="tablewrap"><table class="ds prose"><tr><th>Szubrutin</th><th>Mit csinál</th><th>Példahívás</th><th>Mikor kell</th></tr>${subs.map(s => `<tr><td><code>${s[0]}</code></td><td>${s[1]}</td><td><code>${s[2]}</code></td><td>${s[3]}</td></tr>`).join('')}</table></div>
  <h3>Miért egyértelmű a „véletlen” eredmény?</h3>
  <p><code>RANDOMSEED(SEED)</code> beállítja a véletlengenerátor kezdőállapotát. Ugyanaz a Seed → mindig ugyanaz a számsorozat. Ezért kell pontosan a feladatban megadott Seed-et és sorrendet használni: ha pl. a sugarakat és a szögeket fordítva generálod, vagy egy plusz RANDOM hívás bekerül, más számokat kapsz.</p>
  <p>Fontos részlet: <code>A[I] <- RANDOM(DB)+TOL</code>, ahol <code>DB <- IG-TOL+1</code> – így az IG is előfordulhat. A sztringek karakterei a <code>KARAKTEREK</code> konstansból jönnek (${A.KARAKTEREK.length} karakter: kisbetűk, nagybetűk ékezettel, számjegyek, egyéb jelek).</p>
  <p>Az oldal a PszKodIDE-vel <b>bitre azonos</b> generátort használ (Delphi-féle lineáris kongruenciás generátor), ezért a <a href="#labor">Generátor-laborban</a> és a gyakorlófeladatokban ugyanazokat az adatokat látod, amiket a vizsgán kapnál.</p>
  <h3>A teljes fájl</h3><p><a href="Segedszubrutinok_PszKodIDE.txt" download="Segedszubrutinok.txt" class="dl">${I.download} Segedszubrutinok.txt letöltése</a></p>${codeBlock(window.SEGED_TXT, 'Segedszubrutinok.txt')}`;
};

PAGES.labor = () => `<span class="eyebrow">Eszköz</span><h2>Generátor-labor</h2><p class="lead">Futtasd a segédszubrutinokat a böngészőben – ugyanazt kapod, mint a PszKodIDE-ben. Ellenőrzésre és saját gyakorlásra.</p>
  <div class="card"><h3>NUM_VEKT_GEN(A, N, TOL, IG, SEED)</h3><div class="row">N <input type="number" id="lnN" value="20" style="width:80px"> TOL <input type="number" id="lnT" value="0" style="width:90px"> IG <input type="number" id="lnI" value="100" style="width:90px"> SEED <input type="number" id="lnS" value="1" style="width:80px"><button id="lnGo">Generálás</button></div><div id="lnOut"></div></div>
  <div class="card"><h3>STR_VEKT_GEN(A, N, HOSSZ, SEED)</h3><div class="row">N <input type="number" id="lsN" value="10" style="width:80px"> HOSSZ <input type="number" id="lsH" value="6" style="width:80px"> SEED <input type="number" id="lsS" value="1" style="width:80px"><button id="lsGo">Generálás</button></div><div id="lsOut"></div></div>
  <div class="card"><h3>NUM_MTX_GEN / STR_MTX_GEN</h3><div class="row"><select id="lmK"><option value="num">NUM_MTX_GEN</option><option value="str">STR_MTX_GEN</option></select> N <input type="number" id="lmN" value="5" style="width:70px"> M <input type="number" id="lmM" value="4" style="width:70px"> <span id="lmNum">TOL <input type="number" id="lmT" value="1" style="width:80px"> IG <input type="number" id="lmI" value="100" style="width:80px"></span> <span id="lmStr" hidden>HOSSZ <input type="number" id="lmH" value="8" style="width:70px"></span> SEED <input type="number" id="lmS" value="1" style="width:70px"><button id="lmGo">Generálás</button></div><div id="lmOut"></div></div>`;
function laborInit() {
  const v = id => +$('#' + id).value;
  const vec = () => { const a = A.NUM_VEKT_GEN(Math.min(v('lnN'), 1000), v('lnT'), v('lnI'), v('lnS')); $('#lnOut').innerHTML = `<div class="vec">${a.map((x, i) => `<span><i>${i + 1}</i>${x}</span>`).join('')}</div><p>Összeg: ${a.reduce((s, x) => s + x, 0)} · Átlag: ${A.fmt1(a.reduce((s, x) => s + x, 0) / a.length)} · Min: ${Math.min(...a)} · Max: ${Math.max(...a)}</p>`; };
  const str = () => { const a = A.STR_VEKT_GEN(Math.min(v('lsN'), 1000), v('lsH'), v('lsS')); $('#lsOut').innerHTML = `<div class="scroll"><table class="mini">${a.map((x, i) => `<tr><td>${i + 1}.</td><td>${esc(x)}</td></tr>`).join('')}</table></div>`; };
  const mtx = () => {
    const k = $('#lmK').value; $('#lmNum').hidden = k !== 'num'; $('#lmStr').hidden = k !== 'str';
    const M = k === 'num' ? A.NUM_MTX_GEN(v('lmN'), v('lmM'), v('lmT'), v('lmI'), v('lmS')) : A.STR_MTX_GEN(v('lmN'), v('lmM'), v('lmH'), v('lmS'));
    $('#lmOut').innerHTML = `<div class="scroll"><table class="mini"><tr><th></th>${M[0].map((_, j) => `<th>${j + 1}.</th>`).join('')}</tr>${M.map((r, i) => `<tr><th>${i + 1}.</th>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  };
  $('#lnGo').onclick = vec; $('#lsGo').onclick = str; $('#lmGo').onclick = mtx; $('#lmK').onchange = mtx;
  vec(); str(); mtx();
}

const GROUP_INFO = {
  1: ['1. feladat – megszámlálás egy intervallumban', 'Nincs szükség a segédletre: for ciklus az intervallumon, a számjegyeket MOD 10 / DIV 10 adja, a feltételeket logikai műveletekkel kötjük össze.', [['t1', '1. típus']]],
  2: ['2. feladat – NUM_VEKT_GEN + feldolgozás', 'Egy NUM_VEKT_GEN hívás, aztán a klasszikus tételek (összegzés, megszámlálás, átlag, max/min) feltétellel.', [['t2', '2. típus']]],
  3: ['3. feladat – összetett feldolgozás', 'Két vektor párhuzamos feldolgozása, mátrix sorainak rendezése, rendezés két kulccsal – mindig a segédlet generátoraival.', [['t3', '3. típus']]],
  4: ['4. feladat – keresőfa, kupac, huszár útja, királynők', 'Ezekhez nem kell kódot írni, és semmit sem kell a PszKodIDE-be bemásolni: papíron, egy sablon szerint oldod meg őket. Minden feladatnál megtalálod a sablont és egy lépésenkénti lejátszást.', [['bst', 'Bináris keresőfa'], ['heap', 'Kezdőkupac'], ['knight', 'Huszár útja'], ['queens', 'N királynő']]],
};
function groupPage(g) {
  const [title, lead, kinds] = GROUP_INFO[g];
  const root = h('div');
  root.innerHTML = `<span class="eyebrow">${g}. vizsgafeladat-típus</span><h2>${(x => x[0].toUpperCase() + x.slice(1))(title.replace(/^\d\. feladat – /, ''))}</h2><p class="lead">${lead}</p><div class="section-title"><h3>A vizsgafeladatok megoldása</h3></div>`;
  A.EXAM.filter(e => e.group === g).forEach((e, i) => root.appendChild(anyCard(e.build(), { label: `Vizsga ${g}/${String.fromCharCode(97 + i)}`, examId: e.id, reported: e.reported })));
  root.appendChild(practicePanel(kinds, 'Gyakorlás'));
  return root;
}

/* ---------- próbavizsga ---------- */
PAGES.proba = () => `<span class="eyebrow">Önellenőrzés</span><h2>Próbavizsga</h2><p class="lead">Négy véletlen feladat – egy-egy mind a négy típusból. Írd meg a táblázatot és az algoritmust papíron (vagy a PszKodIDE-ben), az eredményt pedig ide írd be.</p>
  <div class="row"><button id="pvNew">Új próbavizsga</button> Kód: <input type="number" id="pvSeed" style="width:120px" title="Ugyanazzal a kóddal ugyanazt a vizsgát kapod"><button class="ghost" id="pvLoad">Betöltés kóddal</button> <span class="timer" id="pvTime"></span></div>
  <div id="pvBody"></div>
  <div class="row"><button id="pvEnd">Beadás és értékelés</button><span class="score" id="pvScore"></span></div>`;
let pvTimer = null;
function probaInit() {
  const start = seed => {
    $('#pvSeed').value = seed;
    const rng = A.mulberry(seed);
    const tasks = [A.GEN.t1(rng), A.GEN.t2(rng), A.GEN.t3(rng), (r => r < 0.3 ? A.GEN.bst(rng) : r < 0.5 ? A.GEN.heap(rng) : r < 0.75 ? A.GEN.knight(rng) : A.GEN.queens(rng))(rng())];
    const body = $('#pvBody'); body.innerHTML = '';
    const cards = tasks.map((t, i) => { const c = anyCard(t, { label: `${i + 1}. feladat` }); c.querySelectorAll('details').forEach(d => { d.open = false; }); body.appendChild(c); return c; });
    body.cards = cards; $('#pvScore').textContent = '';
    clearInterval(pvTimer); const t0 = Date.now(), LIM = 90 * 60;
    pvTimer = setInterval(() => { const s = Math.max(0, LIM - Math.floor((Date.now() - t0) / 1000)); $('#pvTime').innerHTML = `${I.clock} ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; if (!s) clearInterval(pvTimer); }, 1000);
  };
  $('#pvNew').onclick = () => start((Math.random() * 1e6) | 0);
  $('#pvLoad').onclick = () => start(+$('#pvSeed').value || 1);
  $('#pvEnd').onclick = () => { const cs = $('#pvBody').cards || []; const ok = cs.filter(c => c.check()).length; $('#pvScore').textContent = `${ok} / ${cs.length} feladat eredménye helyes`; clearInterval(pvTimer); };
  start((Math.random() * 1e6) | 0);
}

/* =====================================================================
   ÚTMUTATÓ: hogyan írd meg az adatszerkezeti táblázatot és az algoritmust
   ===================================================================== */
const BUILD_STAGES = [
  { t: 'Kiindulás: a feladat szövegéből kigyűjtjük a számokat', d: 'A szövegben szereplő konkrét értékeket konstansként vesszük fel, beszédes névvel. Így az algoritmusban nevek szerepelnek, nem „varázsszámok”. Fontos: a TOL, IG, SEED, N nevek a Segedszubrutinok.txt-ben már foglaltak, ezért saját neveket adunk (DARAB, ALSO, FELSO, TSEED).',
    consts: 'DARAB 80\nALSO 0\nFELSO 5000\nTSEED 2\nHATAR 1000', code: '', table: [] },
  { t: '1. Adatok előállítása a segédlettel', d: 'Az első sor mindig a generálás. Megnézzük a Segedszubrutinok.txt-ben a NUM_VEKT_GEN fejlécét: (A, N, TOL, IG, SEED) – pontosan ebben a sorrendben adjuk át a <i>saját</i> neveinket: tömb, darab, alsó, felső határ, Seed. A tömbünket T-nek hívjuk (az A foglalt a segédletben); azonnal bekerül a táblázatba, típusa a segédlet NUM_VEKTOR típusa.',
    code: 'NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)', table: [['A generált számok', 'T', 'NUM_VEKTOR', 'M']], hl: [0] },
  { t: '2. Kezdőértékek', d: 'Átlaghoz két dolgot kell gyűjteni: az összeget (OSSZ) és a darabszámot (SZAML – a SZAML név foglalt a segédletben). Mindkettőt a ciklus ELŐTT nullázzuk. Minden új változó → új sor a táblázatban.',
    code: 'NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)\nOSSZ <- 0\nSZAML <- 0', table: [['A generált számok', 'T', 'NUM_VEKTOR', 'M'], ['A feltételnek megfelelő elemek összege', 'OSSZ', 'Egész', 'M'], ['A feltételnek megfelelő elemek száma', 'SZAML', 'Egész', 'M']], hl: [1, 2] },
  { t: '3. Ciklus az összes elemen', d: 'A for ciklussal K végigmegy 1-től DARAB-ig. A ciklus „magja” (amit minden elemre el kell végezni) két szóközzel beljebb kerül. A K ciklusváltozó is bekerül a táblázatba (az I foglalt a segédletben).',
    code: 'NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)\nOSSZ <- 0\nSZAML <- 0\nfor K <- 1, DARAB', table: [['A generált számok', 'T', 'NUM_VEKTOR', 'M'], ['Ciklusváltozó', 'K', 'Egész', 'M'], ['A feltételnek megfelelő elemek összege', 'OSSZ', 'Egész', 'M'], ['A feltételnek megfelelő elemek száma', 'SZAML', 'Egész', 'M']], hl: [3] },
  { t: '4. Feltétel és feldolgozás a ciklus belsejében', d: 'Csak az 1000-nél nagyobb elemek számítanak, ezért egy if szűr. Az if belsejében (még egy szinttel beljebb) gyűjtünk: összeghez hozzáadjuk az elemet, a darabszámot növeljük.',
    code: 'NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)\nOSSZ <- 0\nSZAML <- 0\nfor K <- 1, DARAB\n  if T[K] > HATAR\n    OSSZ <- OSSZ + T[K]\n    SZAML <- SZAML + 1', table: null, hl: [4, 5, 6] },
  { t: '5. Eredmény kiszámítása és kiírása', d: 'A ciklus UTÁN (behúzás nélkül!) számolunk átlagot. Az osztás eredménye valós, ezért ATLAG Valós típusú, és mivel ezt írjuk ki, a jellege M,O. A SZAML > 0 vizsgálat a nullával osztás ellen véd, a VSTR(ATLAG, 1) egy tizedesre kerekítve írja ki.',
    code: 'NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)\nOSSZ <- 0\nSZAML <- 0\nfor K <- 1, DARAB\n  if T[K] > HATAR\n    OSSZ <- OSSZ + T[K]\n    SZAML <- SZAML + 1\nif SZAML > 0\n  ATLAG <- OSSZ / SZAML\n  Ki: VSTR(ATLAG, 1)\nelse\n  Ki: "Nincs ilyen elem!"', table: [['A generált számok', 'T', 'NUM_VEKTOR', 'M'], ['Ciklusváltozó', 'K', 'Egész', 'M'], ['A feltételnek megfelelő elemek összege', 'OSSZ', 'Egész', 'M'], ['A feltételnek megfelelő elemek száma', 'SZAML', 'Egész', 'M'], ['Az átlag', 'ATLAG', 'Valós', 'M,O']], hl: [7, 8, 9, 10, 11] },
  { t: 'Kész! Ellenőrzés', d: 'Végigmegyünk az algoritmuson: minden azonosító szerepel a táblázatban vagy konstans? T, K, OSSZ, SZAML, ATLAG – mind ott van; DARAB, ALSO, FELSO, TSEED, HATAR konstansok. A PszKodIDE-ben lefuttatva 2903.6 jelenik meg → beadandó: 2903,6.', code: null, table: null, hl: [] },
];
function buildStageView(k) {
  let code = '', table = [], consts = BUILD_STAGES[0].consts;
  for (let i = 0; i <= k; i++) { const s = BUILD_STAGES[i]; if (s.code !== null && s.code !== undefined && s.code !== '') code = s.code; if (s.table && s.table.length) table = s.table; }
  const st = BUILD_STAGES[k], hlSet = new Set(st.hl || []);
  const codeHtml = code ? `<div class="codewrap"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span>algoritmus</span><span></span></div><pre class="code">${code.split('\n').map((l, i) => `<span class="cl${hlSet.has(i) ? ' new' : ''}">${hl(l) || ' '}</span>`).join('\n')}</pre></div>` : '<p class="hint">Az algoritmus még üres.</p>';
  return `<div class="stage-h"><span class="badge">${k + 1} / ${BUILD_STAGES.length}</span><b>${st.t}</b></div><p>${st.d}</p>
    <div class="grid2"><div><div class="mini-h">Algoritmus (zöld: most írt sorok)</div>${codeHtml}</div>
    <div><div class="mini-h">Konstansok és táblázat</div>${codeBlock(consts, 'konstansok')}${table.length ? dsTable(table) : '<p class="hint">A táblázat még üres – csak akkor írunk bele, amikor egy változót először használunk.</p>'}</div></div>`;
}

/* nyomkövetések */
function traceDigits(n, cond) {
  const rows = []; let sz = n, jo = true;
  while (sz > 0 && jo) {
    const d = sz % 10, bad = cond === 'odd' ? d % 2 === 0 : d % 2 === 1;
    rows.push([sz, d, d % 2, bad ? 'hamis' : 'igaz', bad ? sz : Math.floor(sz / 10)]);
    if (bad) jo = false; else sz = Math.floor(sz / 10);
  }
  return { rows, jo };
}

PAGES.iras = () => `
  <span class="eyebrow">A legfontosabb rész</span><h2>Táblázat és kód írása – az alapoktól</h2>
  <p class="lead">Itt végigvesszük, hogyan lesz a feladat szövegéből adatszerkezeti táblázat és algoritmus. Ha ezt megérted, mind a négy feladattípus ugyanarra a mintára megy.</p>

  <div class="subnav">
    <a href="#iras/mit">Mit kell beadni?</a><a href="#iras/recept">A módszer</a><a href="#iras/tabla">Táblázat</a><a href="#iras/kod">Algoritmus</a>
    <a href="#iras/nyom">Hogyan fut a kód?</a><a href="#iras/pelda">Közös példa</a><a href="#iras/sablon">Sablonok</a><a href="#iras/hibak">Gyakori hibák</a>
  </div>

  <section id="s-mit"><div class="section-title"><h3>1. Mit kell beadni egy feladatnál?</h3></div>
  <div class="three">
    <div class="card mini"><span class="num">1</span><b>Adatszerkezeti táblázat</b><p>A programodban használt összes változó felsorolása: mire való, mi a neve, milyen típusú, és milyen szerepű (bemenet / munka / kimenet). Elé jönnek a saját konstansaid.</p></div>
    <div class="card mini"><span class="num">2</span><b>Algoritmus</b><p>A program pszeudokódban, a jegyzet jelöléseivel: értékadás <code>&lt;-</code>, <code>for</code>, <code>if</code>, <code>while</code>, <code>Ki:</code>… A blokkokat behúzás jelzi.</p></div>
    <div class="card mini"><span class="num">3</span><b>Eredmény</b><p>A szám vagy szöveg, amit a PszKodIDE-ben futtatva kapsz. Valósnál tizedesvessző és a kért kerekítés!</p></div>
  </div>
  <div class="callout blue"><span class="ci">${I.bulb}</span><div>A táblázat és az algoritmus <b>összetartozik</b>: ami név az algoritmusban szerepel, annak ott kell lennie a táblázatban (vagy konstans, vagy a segédletből jön). Ez a legegyszerűbb önellenőrzés.</div></div></section>

  <section id="s-recept"><div class="section-title"><h3>2. A módszer – 6 lépésben</h3></div>
  <ol class="steps">
    <li><b>Olvasd el és jelöld meg a szövegben:</b> (a) mit kell generálni és melyik szubrutinnal, milyen számokkal; (b) mit kell kiszámolni (darab? összeg? átlag? hányadik elem?); (c) milyen feltétellel (nagyobb, kisebb, páros…).</li>
    <li><b>Konstansok:</b> a szövegben lévő számoknak adj nevet (N, TOL, IG, SEED, HATAR…). Ezek a táblázat <i>elé</i> kerülnek: <code>Konstans:</code> alá, soronként <code>NÉV ÉRTÉK</code>.</li>
    <li><b>Algoritmus váza – mindig ez a sorrend:</b> generálás → kezdőértékek → ciklus → (feltétel) → feldolgozás → eredmény kiírása.</li>
    <li><b>Táblázat:</b> menj végig az algoritmuson felülről lefelé, és minden új változónevet írj be egy sorba.</li>
    <li><b>Típus és jelleg</b> minden sorhoz (lásd lent a döntési szabályokat).</li>
    <li><b>Futtatás és eredmény:</b> PszKodIDE-ben futtasd, az eredményt a kért formában írd be.</li>
  </ol></section>

  <section id="s-tabla"><div class="section-title"><h3>3. Az adatszerkezeti táblázat részletesen</h3></div>
  <p>Négy oszlopa van. Egy sor = egy változó.</p>
  ${dsTable([['A feltételnek megfelelő elemek száma', 'DB', 'Egész', 'M,O']])}
  <div class="defs">
    <div><b>Funkció</b><span>Egy rövid magyar mondat: <i>mire való</i> a változó. Pl. „Ciklusváltozó”, „A páros számok darabszáma”, „Csere segédváltozója”.</span></div>
    <div><b>Azonosító</b><span>A változó neve, ahogy az algoritmusban szerepel. Nagybetűvel, ékezet és szóköz nélkül: <code>DB</code>, <code>OSSZ</code>, <code>ATLAG</code>.</span></div>
    <div><b>Típus</b><span>Milyen értéket tárol (lásd a típusválasztót).</span></div>
    <div><b>Jelleg</b><span><code>I</code> = input, <code>M</code> = munkaváltozó, <code>O</code> = output. Lehet több is: <code>M,O</code>.</span></div>
  </div>
  <h3>Típusválasztó – melyiket mikor?</h3>
  <div class="tablewrap"><table class="ds prose"><tr><th>Típus</th><th>Mikor</th><th>Példa</th></tr>
    <tr><td>Egész</td><td>darabszám, index, ciklusváltozó, egész számok összege</td><td>I, DB, OSSZ, SZ</td></tr>
    <tr><td>Valós</td><td>osztás eredménye (<code>/</code>), átlag, π-vel számolt érték</td><td>ATLAG, KER</td></tr>
    <tr><td>Logikai</td><td>igaz/hamis jelző, állítás értéke</td><td>JO, VAN, A1</td></tr>
    <tr><td>Karakter / Sztring</td><td>egy karakter / szöveg</td><td>C, NEV</td></tr>
    <tr><td>NUM_VEKTOR, STR_VEKTOR</td><td>a segédlet generátorai által feltöltött vektor – a segédlet típusát használjuk</td><td>A, NEPTUN</td></tr>
    <tr><td>NUM_MTX, STR_MTX</td><td>a segédlet által feltöltött mátrix</td><td>A</td></tr>
    <tr><td>STR_ELEM</td><td>egy sztring a vektorból/mátrixból (pl. csere segédváltozója)</td><td>CS</td></tr>
    <tr><td>Saját rekord</td><td>összetartozó, különböző típusú adatok (Típus: alatt deklarálod)</td><td>HALLGATO</td></tr></table></div>
  <h3>Jelleg – három kérdés</h3>
  <div class="flow">
    <div class="q"><b>Kívülről kapja az értékét?</b><span>(Be: utasítással, vagy egy szubrutin bemenő paramétere)</span><em>→ I</em></div>
    <div class="q"><b>Ez az, amit a végén kiírsz / visszaadsz?</b><span>(a feladat eredménye)</span><em>→ O</em></div>
    <div class="q"><b>Számolás közben használod?</b><span>(ciklusváltozó, számláló, csere-változó, generált tömb)</span><em>→ M</em></div>
  </div>
  <p>Ha egy változóra több igaz, mindet írd: a számláló, amit a végén ki is írsz, <code>M,O</code>. A segédlettel generált tömb a programon belül jön létre, ezért <code>M</code> (nem a felhasználó adja meg).</p>
  <h3>Konstansok és saját típusok helye</h3>
  <p>A vizsga szabálya: a saját konstansokat/típusokat ugyanabba a mezőbe, a táblázat <b>elé</b> írd.</p>
  ${codeBlock('Konstans:\n\nN 50\nPI 3.1415\n\nTípus:\n\nHALLGATO Rekord\n  NEPTUN STR_ELEM\n  JEGY Egész', 'a táblázat elé')}
  <div class="callout"><span class="ci">${I.alert}</span><div><b>Mi NEM kerül a táblázatodba?</b> A segédlet saját konstansai és típusai (NMAX_NUM_1D, NUM_VEKTOR…) és a szubrutinok belső változói (pl. a NUM_VEKT_GEN-en belüli DB, I). Azokat nem te deklarálod – te csak használod a típust.</div></div></section>

  <section id="s-kod"><div class="section-title"><h3>4. Az algoritmus írása részletesen</h3></div>
  <div class="rules">
    <div><code>X &lt;- 5</code><span><b>Értékadás.</b> Jobb oldal kiszámolódik, és bekerül a bal oldali változóba. A jegyzetben ← nyíl, gépen <code>&lt;-</code>.</span></div>
    <div><code>if A = B</code><span><b>Összehasonlítás</b> egyetlen <code>=</code> jellel (nem ==). Nem egyenlő: <code>&lt;&gt;</code>.</span></div>
    <div><code>for I &lt;- 1, N</code><span><b>Számlálós ciklus</b>: I = 1, 2, …, N. Visszafelé: <code>for J &lt;- N, 1, -1</code>.</span></div>
    <div><code>while FELT</code><span><b>Elöltesztelő ciklus</b>: addig ismétel, amíg a feltétel igaz. Ha kezdetben hamis, egyszer sem fut.</span></div>
    <div><code>if … / else</code><span><b>Elágazás.</b> Az else ugyanolyan beljebb kezdődik, mint a hozzá tartozó if. Több ág: <code>else if</code>.</span></div>
    <div><code>  …</code><span><b>Behúzás = blokk.</b> Nincs „end”: ami az if/for/while alatt két szóközzel beljebb van, az tartozik hozzá. Ha visszaugrasz, vége a blokknak.</span></div>
    <div><code>Ki: X</code><span><b>Kiírás.</b> Több dolog vesszővel: <code>Ki: "Átlag:", ATLAG</code>.</span></div>
    <div><code>/* … */</code><span><b>Megjegyzés</b> – nem fut le, de segít (és jó benyomást kelt).</span></div>
  </div>
  <h3>A behúzás a legfontosabb</h3>
  <div class="grid2">
    <div><div class="mini-h ok">${I.check} Helyes – a kiírás a ciklus UTÁN, egyszer</div>${codeBlock('DB <- 0\nfor I <- 1, N\n  if A[I] > 10\n    DB <- DB + 1\nKi: DB')}</div>
    <div><div class="mini-h bad">${I.cross} Hibás – a kiírás a cikluson BELÜL, N-szer</div>${codeBlock('DB <- 0\nfor I <- 1, N\n  if A[I] > 10\n    DB <- DB + 1\n  Ki: DB')}</div>
  </div>
  <h3>A tipikus minták (tételek)</h3>
  <div class="tablewrap"><table class="ds prose"><tr><th>Ha a feladat ezt kéri…</th><th>…ez a minta</th><th>kezdőérték</th></tr>
    <tr><td>„hány olyan…”</td><td>megszámlálás: <code>DB &lt;- DB + 1</code></td><td><code>DB &lt;- 0</code></td></tr>
    <tr><td>„összegét”</td><td>összegzés: <code>OSSZ &lt;- OSSZ + A[I]</code></td><td><code>OSSZ &lt;- 0</code></td></tr>
    <tr><td>„átlagát”</td><td>összegzés + megszámlálás, a végén <code>OSSZ / DB</code></td><td>mindkettő 0</td></tr>
    <tr><td>„legnagyobb / legkisebb”</td><td>maximum-/minimumkiválasztás</td><td><code>MAX &lt;- A[1]</code> (feltételesnél VAN jelző)</td></tr>
    <tr><td>„minden számjegye…”, „van-e…”</td><td>eldöntés: while + logikai jelző</td><td><code>JO &lt;- igaz</code></td></tr>
    <tr><td>„rendezze…”</td><td>buborékrendezés (két for, csere)</td><td>–</td></tr></table></div></section>

  <section id="s-nyom"><div class="section-title"><h3>5. Hogyan fut a kód? – nyomkövetés</h3></div>
  <p>Ha nem érted, mit csinál egy ciklus, „játszd le” papíron: írd fel a változókat oszlopokba, és minden körben írd le az új értéküket. Próbáld ki:</p>
  <div class="card"><b>Számjegyek vizsgálata (1. feladat)</b>
    <div class="row">Szám: <input type="number" id="trN" value="4517" style="width:110px"> Feltétel: <select id="trC"><option value="odd">minden jegye páratlan</option><option value="even">minden jegye páros</option></select></div>
    ${codeBlock('SZ <- I\nJO <- igaz\nwhile (SZ > 0) AND JO\n  if (SZ MOD 10) MOD 2 = 0\n    JO <- hamis\n  else\n    SZ <- SZ DIV 10')}
    <div id="trOut"></div></div>
  <div class="card"><b>Feltételes összegzés és megszámlálás (2. feladat)</b>
    <div class="row">NUM_VEKT_GEN(T, 8, 0, 100, TSEED) – TSEED: <input type="number" id="tvS" value="3" style="width:80px"> HATAR: <input type="number" id="tvH" value="50" style="width:80px"></div>
    <div id="tvOut"></div></div>
  <div class="card"><b>Buborékrendezés lépésenként (3. feladat)</b>
    <div class="row">NUM_VEKT_GEN(T, 6, 1, 99, TSEED) – TSEED: <input type="number" id="tbS" value="5" style="width:80px"><button class="ghost" id="tbPrev">${I.prev} Vissza</button><button id="tbNext">Következő összehasonlítás ${I.next}</button></div>
    <div id="tbOut"></div></div></section>

  <section id="s-pelda"><div class="section-title"><h3>6. Közös példa – építsük fel együtt</h3></div>
  <div class="task">A NUM_VEKT_GEN szubrutin segítségével generáljon 80 darab egész számot a [0,5000] intervallumban 2-es Seed értékkel, majd határozza meg a generált adatokra az 1000-nél nagyobb értékű adatok átlagát!</div>
  <div class="row"><button class="ghost" id="bsPrev">${I.prev} Előző</button><button id="bsNext">Következő lépés ${I.next}</button></div>
  <div class="card" id="bsOut"></div></section>

  <section id="s-sablon"><div class="section-title"><h3>7. Sablonok – ezeket kell „kitölteni”</h3></div>
  <div class="grid2">
    <div><div class="mini-h">1. típus – megszámlálás intervallumon</div>${codeBlock('DB <- 0\nfor I <- TOL, IG\n  if <FELTÉTEL I-re>\n    DB <- DB + 1\nKi: DB')}</div>
    <div><div class="mini-h">2. típus – generálás + feltételes átlag</div>${codeBlock('NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)\nOSSZ <- 0\nSZAML <- 0\nfor K <- 1, DARAB\n  if <FELTÉTEL T[K]-ra>\n    OSSZ <- OSSZ + T[K]\n    SZAML <- SZAML + 1\nATLAG <- OSSZ / SZAML\nKi: VSTR(ATLAG, 1)')}</div>
    <div><div class="mini-h">3. típus – két vektor párhuzamosan</div>${codeBlock('NUM_VEKT_GEN(X, DARAB, XALSO, XFELSO, XSEED)\nNUM_VEKT_GEN(Y, DARAB, YALSO, YFELSO, YSEED)\nOSSZ <- 0\nfor K <- 1, DARAB\n  ERT <- <KÉPLET X[K]-val és Y[K]-val>\n  OSSZ <- OSSZ + ERT\nATLAG <- OSSZ / DARAB\nKi: VSTR(ATLAG, 1)')}</div>
    <div><div class="mini-h">3. típus – rendezés (buborék)</div>${codeBlock('for K <- 1, DARAB-1\n  for L <- DARAB, K+1, -1\n    if <L. elem előrébb való, mint az L-1.>\n      CS <- T[L]\n      T[L] <- T[L-1]\n      T[L-1] <- CS')}</div>
  </div></section>

  <section id="s-hibak"><div class="section-title"><h3>8. Gyakori hibák</h3></div>
  <div class="errs">
    ${[
      ['Kimarad a kezdőérték', 'for I <- 1, N\n  OSSZ <- OSSZ + A[I]', 'OSSZ <- 0\nfor I <- 1, N\n  OSSZ <- OSSZ + A[I]'],
      ['A nullázás a ciklusba kerül', 'for I <- 1, N\n  DB <- 0\n  if A[I] > 10\n    DB <- DB + 1', 'DB <- 0\nfor I <- 1, N\n  if A[I] > 10\n    DB <- DB + 1'],
      ['A ciklusváltozót bontjuk szét', 'for I <- TOL, IG\n  while I > 0\n    I <- I DIV 10', 'for I <- TOL, IG\n  SZ <- I\n  while SZ > 0\n    SZ <- SZ DIV 10'],
      ['Csere segédváltozó nélkül', 'A[J] <- A[J-1]\nA[J-1] <- A[J]', 'CS <- A[J]\nA[J] <- A[J-1]\nA[J-1] <- CS'],
      ['Rossz paramétersorrend', 'NUM_VEKT_GEN(T, TSEED, DARAB, ALSO, FELSO)', 'NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)'],
      ['Foglalt név a segédletből (2–3. feladat)', 'NUM_VEKT_GEN(A, N, TOL, IG, SEED)\nfor I <- 1, N\n  DB <- DB + 1', 'NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)\nfor K <- 1, DARAB\n  SZAML <- SZAML + 1'],
      ['OR/AND-del védett összehasonlítás (teljes kiértékelés!)', 'if (K = 1) OR (SZAML < MIN)\n  MIN <- SZAML', 'if K = 1\n  MIN <- SZAML\nelse\n  if SZAML < MIN\n    MIN <- SZAML'],
      ['Zárójel nélküli összetett feltétel', 'if I MOD 3 = 0 AND I MOD 7 <> 0', 'if (I MOD 3 = 0) AND (I MOD 7 <> 0)'],
    ].map(([t, bad, good]) => `<div class="err"><b>${t}</b><div class="grid2"><div><div class="mini-h bad">${I.cross} Hibás</div>${codeBlock(bad)}</div><div><div class="mini-h ok">${I.check} Helyes</div>${codeBlock(good)}</div></div></div>`).join('')}
    <ul class="plain">
      <li>A táblázatból kimarad egy változó (pl. a ciklusváltozó, a csere segédváltozója).</li>
      <li>Átlag típusa Egész – helyesen Valós, mert a <code>/</code> eredménye valós.</li>
      <li>Az eredmény tizedesponttal (2903.6) – helyesen tizedesvesszővel (2903,6).</li>
      <li>Mátrixrendezésnél csak a rendezési oszlop elemeit cseréljük – a teljes sort kell.</li>
    </ul>
  </div></section>
  <div class="callout blue"><span class="ci">${I.quiz}</span><div>Ha végigértél, csináld meg a <a href="#kviz">gyorstesztet</a> – 16 kérdés a táblázatról és a kódról, azonnali magyarázattal.</div></div>`;

function irasInit(sub) {
  /* számjegy-nyomkövetés */
  const tr = () => {
    const n = Math.abs(parseInt($('#trN').value) || 0), c = $('#trC').value; if (!n) { $('#trOut').innerHTML = ''; return; }
    const { rows, jo } = traceDigits(n, c);
    $('#trOut').innerHTML = `<div class="tablewrap"><table class="ds"><tr><th>kör</th><th>SZ</th><th>SZ MOD 10</th><th>MOD 2</th><th>JO</th><th>új SZ</th></tr>${rows.map((r, i) => `<tr><td>${i + 1}.</td>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>
      <p>A while ${jo ? 'azért állt le, mert SZ = 0 lett (elfogytak a jegyek), JO igaz maradt' : 'azért állt le, mert JO hamis lett'} → a ${n} <b>${jo ? 'megfelel, DB nő' : 'nem felel meg'}</b>.</p>`;
  };
  $('#trN').oninput = tr; $('#trC').onchange = tr; tr();
  /* feltételes összegzés */
  const tv = () => {
    const a = A.NUM_VEKT_GEN(8, 0, 100, +$('#tvS').value || 1), h = +$('#tvH').value || 0; let o = 0, d = 0;
    const rows = a.map((x, i) => { const ok = x > h; if (ok) { o += x; d++; } return `<tr class="${ok ? 't' : ''}"><td>${i + 1}</td><td>${x}</td><td>${ok ? 'igaz' : 'hamis'}</td><td>${o}</td><td>${d}</td></tr>`; });
    $('#tvOut').innerHTML = `${codeBlock(`for K <- 1, DARAB\n  if T[K] > HATAR\n    OSSZ <- OSSZ + T[K]\n    SZAML <- SZAML + 1`)}<div class="tablewrap"><table class="ds"><tr><th>K</th><th>T[K]</th><th>T[K] > ${h}?</th><th>OSSZ</th><th>SZAML</th></tr>${rows.join('')}</table></div><p>A ciklus után: ATLAG = OSSZ / SZAML = ${o} / ${d} = <b>${d ? A.fmt1(o / d) : '–'}</b></p>`;
  };
  $('#tvS').oninput = tv; $('#tvH').oninput = tv; tv();
  /* buborék */
  let bs = [], bk = 0;
  const bInit = () => {
    const a = A.NUM_VEKT_GEN(6, 1, 99, +$('#tbS').value || 1).slice(); bs = [{ a: a.slice(), i: 0, j: -1, sw: false }];
    for (let i = 0; i < 5; i++) for (let j = 5; j > i; j--) { const sw = a[j] < a[j - 1]; if (sw) [a[j], a[j - 1]] = [a[j - 1], a[j]]; bs.push({ a: a.slice(), i, j, sw }); }
    bk = 0; bDraw();
  };
  const bDraw = () => {
    const s = bs[bk];
    $('#tbOut').innerHTML = `<div class="bubble">${s.a.map((x, k) => `<span class="${k === s.j || k === s.j - 1 ? (s.sw ? 'sw' : 'cmp') : ''}${k < s.i ? ' fix' : ''}"><i>${k + 1}</i>${x}</span>`).join('')}</div>
      <p class="status">${bk === 0 ? 'Kezdőállapot: a generált 6 szám.' : `K = ${s.i + 1}, L = ${s.j + 1}: T[${s.j + 1}] &lt; T[${s.j}]? ${s.sw ? '<b>igen → csere</b>' : 'nem → nincs csere'}.` + (s.j === s.i + 1 ? ` Ezzel az ${s.i + 1}. hely végleges.` : '')} <span class="hint">(${bk}/${bs.length - 1})</span></p>`;
  };
  $('#tbS').oninput = bInit; $('#tbNext').onclick = () => { if (bk < bs.length - 1) { bk++; bDraw(); } }; $('#tbPrev').onclick = () => { if (bk > 0) { bk--; bDraw(); } }; bInit();
  /* közös példa */
  let k = 0; const bsd = () => { $('#bsOut').innerHTML = buildStageView(k); $('#bsPrev').disabled = k === 0; $('#bsNext').disabled = k === BUILD_STAGES.length - 1; };
  $('#bsNext').onclick = () => { k++; bsd(); }; $('#bsPrev').onclick = () => { k--; bsd(); }; bsd();
  if (sub) { const el = document.getElementById('s-' + sub); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
}

/* ---------- gyorsteszt ---------- */
const QUIZ = [
  ['Milyen típusú legyen az ATLAG változó, ha ATLAG <- OSSZ / DB?', ['Egész', 'Valós', 'Logikai', 'NUM_VEKTOR'], 1, 'A / osztás eredménye mindig valós, akkor is, ha két egészet osztunk.'],
  ['A NUM_VEKT_GEN-nel feltöltött A tömb típusa a táblázatban:', ['Egydimenziós egész tömb[100] – újra kell deklarálni', 'NUM_VEKTOR', 'Egész', 'STR_VEKTOR'], 1, 'A segédlet már definiálja a NUM_VEKTOR típust, csak hivatkozni kell rá.'],
  ['Mi a ciklusváltozó (I) jellege?', ['I', 'O', 'M', 'M,O'], 2, 'Csak a számoláshoz kell, nem bemenet és nem eredmény → munkaváltozó.'],
  ['A DB számlálót a végén kiírjuk (Ki: DB). Mi a jellege?', ['M', 'O', 'M,O', 'I,O'], 2, 'Közben számolunk vele (M), és ez az eredmény (O).'],
  ['Mennyi 4567 MOD 10?', ['456', '7', '4', '45'], 1, 'A 10-zel való osztás maradéka az utolsó számjegy.'],
  ['Mennyi 4567 DIV 10?', ['456', '456,7', '7', '4560'], 0, 'Egészosztás: levágja az utolsó számjegyet.'],
  ['Hogyan kapjuk meg egy szám tízes helyi értékén álló jegyét?', ['I MOD 10', 'I DIV 10', '(I DIV 10) MOD 10', '(I MOD 10) DIV 10'], 2, 'Előbb levágjuk az egyeseket (DIV 10), majd vesszük az utolsó jegyet (MOD 10). Pl. 457 → 45 → 5.'],
  ['Hova kerül a DB <- 0?', ['A ciklus belsejébe', 'A ciklus elé', 'A ciklus után', 'Mindegy'], 1, 'Ha a ciklusba kerülne, minden körben lenullázódna.'],
  ['„Pontosan az egyik állítás igaz” – melyik feltétel?', ['A1 AND A2', 'A1 OR A2', 'A1 <> A2', 'NOT A1'], 2, 'Két logikai érték pontosan akkor különböző, ha az egyik igaz és a másik hamis.'],
  ['„Legalább az egyik igaz” – melyik?', ['A1 OR A2', 'A1 AND A2', 'A1 <> A2', 'A1 = A2'], 0, 'Az OR akkor is igaz, ha mindkettő igaz.'],
  ['A buborékrendezés belső ciklusa a gyakorlatokban:', ['for J <- 1, N', 'for J <- N, I+1, -1', 'for J <- I, N, -1', 'while J > 0'], 1, 'Visszafelé megy a végéről az I+1. elemig, −1 lépésközzel.'],
  ['A NUM_VEKT_GEN paramétereinek sorrendje:', ['(A, SEED, N, TOL, IG)', '(N, A, TOL, IG, SEED)', '(A, N, TOL, IG, SEED)', '(A, TOL, IG, N, SEED)'], 2, 'Tömb, darab, alsó határ, felső határ, Seed – lásd a segédletet.'],
  ['Hova írod a saját konstansaidat (pl. HATAR 1000)?', ['Az algoritmus végére', 'A táblázat elé, ugyanabba a mezőbe', 'Sehova, elég fejben', 'A Segedszubrutinok.txt-be'], 1, 'A vizsga szabálya: saját konstansok/típusok a táblázat mezőjébe, a táblázat elé.'],
  ['Miért kell SZ <- I a számjegyek vizsgálatakor?', ['Mert a SZ gyorsabb', 'Mert az I ciklusváltozót nem szabad elrontani', 'Mert I valós', 'Nem kell'], 1, 'A számjegyekre bontás 0-ig „lebontja” a számot; ha ezt I-vel tennénk, elromlana a for ciklus.'],
  ['Mátrix sorainak rendezésekor mit cserélünk?', ['Csak a rendezési oszlop két elemét', 'A teljes két sort (minden oszlopot)', 'Csak az első oszlopot', 'Semmit, elég kiírni'], 1, 'A sorok egyben mozognak – különben összekeverednének az adatok.'],
  ['Két összetartozó tömb (NEPTUN, JEGY) rendezésekor:', ['Elég a JEGY-et rendezni', 'Mindkét tömbben ugyanazt a cserét kell végrehajtani', 'Elég a NEPTUN-t', 'Külön-külön rendezzük'], 1, 'Csak így marad együtt a hallgató kódja és jegye (vagy használj rekordot/indextáblát).'],
];
PAGES.kviz = () => `<span class="eyebrow">Önellenőrzés</span><h2>Gyorsteszt: táblázat és kód</h2><p class="lead">${QUIZ.length} kérdés. Kattints a válaszra – azonnal látod, jó-e, és miért.</p>
  <div class="row"><span class="pill" id="qzScore">0 / ${QUIZ.length}</span><button class="ghost" id="qzReset">Újrakezdés</button></div>
  <div id="qz">${QUIZ.map((q, i) => `<div class="card qz" data-i="${i}"><div class="qz-q"><span class="num">${i + 1}</span><b>${esc(q[0])}</b></div><div class="qz-o">${q[1].map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div><div class="qz-e"></div></div>`).join('')}</div>`;
function kvizInit() {
  let score = 0, answered = 0;
  $('#qz').addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return; const card = b.closest('.qz'); if (card.dataset.done) return;
    const q = QUIZ[+card.dataset.i], j = +b.dataset.j, ok = j === q[2];
    card.dataset.done = 1; answered++; if (ok) score++;
    card.querySelectorAll('.opt').forEach((o, k) => { if (k === q[2]) o.classList.add('right'); else if (k === j) o.classList.add('wrong'); o.disabled = true; });
    card.querySelector('.qz-e').innerHTML = `<span class="fb ${ok ? 'ok' : 'bad'}">${ok ? I.check + ' Helyes' : I.cross + ' Nem ez'}</span> ${q[3]}`;
    $('#qzScore').textContent = `${score} / ${QUIZ.length}` + (answered === QUIZ.length ? ' – kész!' : '');
  });
  $('#qzReset').onclick = () => route();
}



/* ---------- Mintha dedós lennék ---------- */
PAGES.dedos = () => {
  const E = window.ELI5;
  const ans = id => { const e = A.EXAM.find(x => x.id === id); if (!e) return ''; const t = e.build(); return t.kind ? '' : t.answer; };
  return `<span class="eyebrow">Nagyon egyszerűen</span><h2>Mintha dedós lennék</h2>
  <p class="lead">Minden feladattípus a legegyszerűbben elmagyarázva: mit kérdeznek, mihez hasonlít a hétköznapokban, és apró lépésekben hogyan lesz belőle kód. A <b>változókat dobozoknak</b> hívjuk: egy doboznak van neve, és egy értéket tárol.</p>
  <div class="callout blue"><span class="ci">${I.bulb}</span><div><b>Három szó, amit érdemes megjegyezni:</b><br>
    <code>X &lt;- 5</code> = „tedd az 5-öt az X dobozba”.<br>
    <code>for I &lt;- 1, N</code> = „csináld meg I = 1-re, aztán 2-re, … egészen N-ig”.<br>
    <code>if FELTÉTEL</code> = „csak akkor csináld, ha igaz”. Ami alatta beljebb van, az tartozik hozzá.</div></div>
  <div class="subnav">${E.map(x => `<a href="#dedos/${x.id}">${x.title.split(' (')[0]}</a>`).join('')}</div>
  ${E.map(x => `<section id="s-${x.id}" class="card eli">
    <div class="card-head"><span class="badge">${x.group}. feladat</span><h3>${x.title}</h3></div>
    <div class="eli-q"><span class="eli-l">Mit kérdeznek?</span>${x.ask}</div>
    <div class="callout"><span class="ci">${I.bulb}</span><div><b>Képzeld el:</b> ${x.imagine}</div></div>
    <div class="mini-h">Lépésről lépésre</div>
    <ol class="steps">${x.steps.map(s => `<li>${s}</li>`).join('')}</ol>
    <div class="eli-ex"><span class="eli-l">Próbáljuk ki</span>${x.example}</div>
    ${x.boxes.length ? `<div class="mini-h">A dobozok (ez lesz az adatszerkezeti táblázat)</div><div class="boxes">${x.boxes.map(b => `<div><code>${b[0]}</code><span>${b[1]}</span></div>`).join('')}</div>` : ''}
    ${x.code ? `<div class="mini-h">A kód, soronként emberi nyelven</div><div class="lines">${x.code.map((l, i) => { const ind = l.match(/^ */)[0].length; return `<div class="ln"><pre class="lc">${'<span class="indent"></span>'.repeat(ind / 2)}${hl(l.trim())}</pre><div class="ln-note">${x.kid[i] || ''}</div></div>`; }).join('')}</div>` : ''}
    <div class="row">${ans(x.exam) ? `<span class="pill">Eredmény: ${esc(ans(x.exam))}</span>` : ''}<a href="#f${x.group}" class="btn" style="text-decoration:none">Megnézem a rendes megoldást ${I.arrow}</a></div>
  </section>`).join('')}`;
};
function dedosInit(sub) { if (sub) { const el = document.getElementById('s-' + sub); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); } }

/* ---------- PszKodIDE használata ---------- */
PAGES.idesugo = () => `<h2>PszKodIDE súgó a vizsgán</h2>
  <p class="lead">Ha elakadsz, a PszKodIDE-ben nyomj <kbd>F1</kbd>-et. A beépített súgó az aktív fülhöz vagy ablakhoz nyílik meg, és a <b>Keresés</b> lapon kulcsszóra is kereshetsz. Helyben működik, ha a <code>PszKodIDE.chm</code> a program mellett van. Vizsgán a feladatlapon engedélyezett segítséget használd.</p>
  <div class="tablewrap"><table class="ds">
    <caption>Mit hol keress?</caption>
    <thead><tr><th scope="col">Ha ez kell</th><th scope="col">Hol keresd?</th><th scope="col">Mit találsz ott?</th></tr></thead>
    <tbody>
      <tr><td>Konstans, változó, adattípus</td><td>F1 a megfelelő fülön. Keresés: „Konstansok”, „Változók”, „Adatszerkezeti táblázat”.</td><td>Deklaráció, azonosító, típus, valamint a bemeneti, módosított és kimeneti jelleg.</td></tr>
      <tr><td>Ciklus, feltétel, tömbindex</td><td>F1 → Pszeudokód ismeretek. Keresés: „Növekményes iteráció”, „Szelekciós utasítás”, „Tömbök”.</td><td><code>for</code>, <code>while</code>, <code>repeat</code>, <code>if</code>, valamint az 1-től induló indexelés.</td></tr>
      <tr><td>Karakterek és kiírás</td><td>F1 → Standard függvények. Keresés: <code>COPY</code>, <code>POS</code>, <code>LENGTH</code>, <code>VSTR</code>.</td><td>A paraméterek sorrendje és példák. <code>COPY(S, 1, 5)</code> az első öt karaktert adja. <code>VSTR(X, 1)</code> egy tizedesre formáz.</td></tr>
      <tr><td>Véletlen vektor vagy mátrix</td><td>A segédlet <a href="#import">betöltése</a> után nyisd meg a generátor saját lapját.</td><td>A fejlécből olvasd ki a sorrendet. A hívást a <b>Főprogram</b> lapra írd. A generátort a segédlet adja, a <code>RANDOMSEED</code> a beépített súgóban szerepel.</td></tr>
      <tr><td>Szöveges vagy típusos fájl</td><td>F1 → „Fájlkezelő utasítások” vagy „Fájlkezelő szubrutinok”.</td><td>Megnyitás és zárás (<code>NYIT</code>, <code>ZAR</code>), beolvasás, kiírás és a fájl végének ellenőrzése.</td></tr>
      <tr><td>Hibás sor vagy furcsa eredmény</td><td><kbd>Ctrl</kbd>+<kbd>F9</kbd>, majd jobb kattintás a kiemelt soron → Hibák megtekintése.</td><td>Javítás előtt <kbd>Ctrl</kbd>+<kbd>F10</kbd>. Futtatás <kbd>F9</kbd>, léptetés <kbd>F8</kbd>. A változók értékeit a Végrehajtás → Megfigyelési ablakban követheted.</td></tr>
    </tbody>
  </table></div>
  <div class="card"><h3>Ha a generátorhívás a Seednél hibázik</h3>
    <p>A <b>Konstansok</b> fülön <code>TSEED 2</code> szerepeljen, a <b>Főprogramban</b> pedig ugyanaz a név az utolsó paraméter helyén:</p>
    ${codeBlock('NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)', 'Egyező konstansnév')}
    <p>Ha a konstans már más néven szerepel, a hívásban is annak a neve kell. A Seed bemeneti paraméter, ezért a feladatban megadott számot közvetlenül is beírhatod:</p>
    ${codeBlock('NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, 2)', 'Közvetlenül a Seed értékével')}
    <p>Az első paraméter, <code>T</code>, a feltöltendő tömb, ezért azt változóként kell felvenned. A segédlet lapján a <code>SEED</code> a szubrutin saját paramétere.</p>
  </div>
  <details><summary>Mi van a négy útmutatóban?</summary><div class="body">
    <ul class="plain"><li><b>Bevezetés:</b> a PszKodIDE verziója és működési környezete.</li>
    <li><b>Integrált fejlesztői környezet:</b> a menük, az F1 súgó, a hibakeresés, valamint a projekt és a változók ablakai.</li>
    <li><b>Beállítások:</b> az eszköztár, a futtatás és a megjelenítés lehetőségei.</li>
    <li><b>Pszeudokód ismeretek:</b> adattípusok, utasítások, függvények és a paraméterátadás.</li></ul>
  </div></details>
  <p><a href="#pszkod">PszKodIDE használata</a> · <a href="#pszeudo">Pszeudokód-puska</a> · <a href="#vizsgaarchivum/vektor-80">Vektoros példa végigvezetése</a></p>`;

PAGES.pszkod = () => `<span class="eyebrow">A program, amiben a vizsgán dolgozol</span><h2>PszKodIDE – így fusson le a megoldásod</h2>
  <p><a href="#idesugo">Mit és hol keress az F1 súgóban?</a></p>
  <p class="lead">A PszKodIDE súgója alapján: hogyan épül fel a program, hova mit kell írni, és mire figyel szigorúan a szintaktikai ellenőrzés. Ha ezeket betartod, a megoldásaid elsőre lefutnak.</p>
  <div class="subnav"><a href="#pszkod/ablak">A képernyő</a><a href="#pszkod/vizsga">Vizsgán lépésről lépésre</a><a href="#pszkod/billentyu">Gyorsbillentyűk</a><a href="#pszkod/szabaly">Szigorú szabályok</a><a href="#pszkod/nevek">Foglalt nevek</a><a href="#pszkod/kiert">Teljes kiértékelés</a><a href="#pszkod/kiir">Kiírás, kerekítés</a><a href="#pszkod/hibak">Hibák és javításuk</a></div>

  <section id="s-ablak"><div class="section-title"><h3>1. A képernyő részei</h3></div>
  <div class="three">
    <div class="card mini"><span class="num">1</span><b>Adatszerkezet (felül)</b><p><b>Konstansok</b> fül: szövegként, soronként <code>NÉV érték</code>. <b>Típusok</b> fül: saját típusok. <b>Változók</b> fül: az adatszerkezeti táblázat (Funkció, Azonosító, Típus, Jelleg) – ablakban töltöd ki.</p></div>
    <div class="card mini"><span class="num">2</span><b>Algoritmus (középen)</b><p>A <b>Főprogram</b> lap a te kódod. Minden szubrutinnak (pl. NUM_VEKT_GEN) saját lapja van – azokhoz nem kell nyúlnod.</p></div>
    <div class="card mini"><span class="num">3</span><b>Input/Output (alul)</b><p>Ide írja ki a program az eredményt (<code>Ki:</code>). A megfigyelési ablakban (Ctrl+W) a változók aktuális értékei látszanak.</p></div>
  </div>
  <div class="callout blue"><span class="ci">${I.bulb}</span><div><b>A Segedszubrutinok.txt maga is egy PszKodIDE-projekt.</b> Ha megnyitod (Fájl → Megnyitás), megjelennek a konstansai a Konstansok fülön, a típusai a Típusok fülön, és minden szubrutin a saját lapján. Az üres Főprogramba és a Változók fülre írod a saját megoldásodat.</div></div></section>

  <section id="s-vizsga"><div class="section-title"><h3>2. A vizsgán lépésről lépésre</h3></div>
  <ol class="steps">
    <li><b>Indítás:</b> a PszKodIDE minden indításkor jelszót kér – a feladatlapon megadott aktuális jelszót írd be (újraindításkor újra).</li>
    <li><b>1. feladat (nincs generálás):</b> Fájl → <b>Új projekt</b> (Ctrl+N).<br><b>2. és 3. feladat:</b> töltsd le a Segedszubrutinok.txt-t az Asztalra, majd Fájl → <b>Megnyitás</b> (Ctrl+O) → Segedszubrutinok.txt. Minden feladatot külön kezdj (újra megnyitva a segédletet), így nem keverednek a változók.</li>
    <li><b>Egyszer ellenőrizz rögtön (Ctrl+F9):</b> csak a szintaktikai ellenőrzés után jelennek meg a segédlet típusai (NUM_VEKTOR, STR_MTX, STR_ELEM…) a Változók ablak Típus-listájában.</li>
    <li><b>Konstansok fül:</b> a meglévő sorok alá, a sor elején kezdve: <code>DARAB 80</code>, <code>HATAR 1000</code>… Valós számnál pont: <code>PI 3.1415</code>.</li>
    <li><b>Változók fül:</b> az utolsó, üres soron <b>Enter</b> → kitöltöd az ablakot (Funkció, Azonosító, Típus a listából, Jelleg pl. <code>M,O</code>) → OK. Minden változóhoz, ami a kódban szerepel (ciklusváltozó, számláló, tömb, csere-változó is!).</li>
    <li><b>Főprogram lap:</b> az algoritmus. Szintenként <b>2 szóköz</b> behúzás, tabulátor soha.</li>
    <li><b>Ctrl+F9</b> (ellenőrzés), majd <b>F9</b> (futtatás). Az eredmény az Input/Output lapon.</li>
    <li><b>Beadás:</b> eredmény az Eredmény mezőbe (valós számnál vesszővel). Táblázat: Változók fül → jobb klikk → <b>„A táblázat vágólapra másolása”</b> → beillesztés a vizsga mezőjébe, elé a konstansok (Konstansok fülről másolva). Algoritmus: Főprogram lapon Ctrl+A, Ctrl+C → beillesztés.</li>
  </ol>
  <p><a class="dl" href="Segedszubrutinok_PszKodIDE.txt" download="Segedszubrutinok.txt">${I.download} Segedszubrutinok.txt letöltése otthoni gyakorláshoz (PszKodIDE-ben megnyitható formátum)</a></p></section>

  <section id="s-billentyu"><div class="section-title"><h3>3. Gyorsbillentyűk</h3></div>
  <div class="tablewrap"><table class="ds prose"><tr><th>Billentyű</th><th>Mit csinál</th></tr>
    <tr><td><b>Ctrl+N</b></td><td>Új projekt</td></tr><tr><td><b>Ctrl+O</b></td><td>Megnyitás (pl. Segedszubrutinok.txt)</td></tr><tr><td><b>Ctrl+S</b></td><td>Mentés</td></tr>
    <tr><td><b>Ctrl+F9</b></td><td>Szintaktikai ellenőrzés</td></tr><tr><td><b>Ctrl+F10</b></td><td>Hibakiemelések törlése (amíg ki vannak emelve a hibák, nem lehet szerkeszteni!)</td></tr>
    <tr><td><b>F9</b></td><td>Futtatás</td></tr><tr><td><b>F8</b></td><td>Lépésenkénti futtatás (soronként – hibakereséshez)</td></tr><tr><td><b>Ctrl+F2</b></td><td>Futás leállítása (pl. végtelen ciklusnál)</td></tr>
    <tr><td><b>Ctrl+W</b></td><td>Megfigyelési ablak (változók értékei)</td></tr><tr><td><b>Ctrl+B</b></td><td>Töréspont a sorra</td></tr><tr><td><b>Ctrl+I / Ctrl+U</b></td><td>Kijelölt sorok beljebb / kijjebb léptetése</td></tr></table></div></section>

  <section id="s-szabaly"><div class="section-title"><h3>4. Szabályok, amikre szigorúan figyel</h3></div>
  <div class="rules">
    <div><code>&lt;-</code><span><b>Értékadás:</b> kisebb-jel és kötőjel, szóköz nélkül egymás mellett. A jegyzet ← nyila helyett ezt kell gépelni.</span></div>
    <div><code>2 szóköz</code><span><b>Behúzás:</b> szintenként pontosan 2 szóköz (alapbeállítás). Tabulátor tilos, a rossz behúzás szintaktikai hiba.</span></div>
    <div><code>ABC_12</code><span><b>Azonosítók:</b> angol nagybetűvel kezdődnek, csak angol nagybetű, számjegy és _ lehet bennük, <b>max. 12 karakter</b>, ékezet nélkül (ÁTLAG rossz, ATLAG jó).</span></div>
    <div><code>if for while</code><span><b>Kulcsszavak kisbetűvel:</b> if, else, else if, for, while, repeat, until, return, igaz, hamis. <b>Nagybetűvel:</b> DIV, MOD, AND, OR, NOT, IN, és a függvények (LENGTH, COPY, VSTR…). <b>Be:</b> és <b>Ki:</b> nagy kezdőbetűvel.</span></div>
    <div><code>'a' "alma"</code><span><b>Karakter</b> szimpla aposztrófban, <b>sztring</b> dupla idézőjelben.</span></div>
    <div><code>3.1415</code><span><b>Valós szám</b> tizedes<b>ponttal</b>. Az egész számok −2147483648 és 2147483647 között lehetnek.</span></div>
    <div><code>/</code><span>A <code>/</code> mindig valós eredményt ad. DIV és MOD csak egészekre működik.</span></div>
    <div><code>T[K] T[K,L]</code><span><b>Tömbök</b> 1-től indexelődnek, max. 300 elem. Sztring karaktere: <code>SZO[P]</code>.</span></div>
    <div><code>(…) AND (…)</code><span><b>Zárójelezés:</b> az AND/OR erősebb, mint az összehasonlítás – ha összehasonlítás van benne, tegyél zárójelet.</span></div>
    <div><code>A &lt; -5</code><span><b>Csapda:</b> az <code>&lt;-</code> mindig értékadásnak számít, így a „kisebb, mint negatív szám” hasonlítást írd át, pl. <code>A + 5 &lt; 0</code>.</span></div>
  </div></section>

  <section id="s-nevek"><div class="section-title"><h3>5. Foglalt nevek – a leggyakoribb rejtett hiba</h3></div>
  <p>A PszKodIDE-ben a főprogram változói az egész projektben érvényesek, és egy névnek az érvényességi körén belül <b>egyedinek</b> kell lennie. A Segedszubrutinok.txt szubrutinjai ezeket a neveket már használják:</p>
  <div class="pills">${['A', 'N', 'M', 'TOL', 'IG', 'SEED', 'DB', 'I', 'J', 'HOSSZ', 'ST', 'SZ', 'NUM_ELEM', 'NUM_VEKTOR', 'NUM_MTX', 'STR_ELEM', 'STR_VEKTOR', 'STR_MTX', 'KISBETUK', 'NAGYBETUK', 'SZAMJEGYEK', 'EGYEB', 'KARAKTEREK', 'HOSSZMAX'].map(x => `<span class="pill">${x}</span>`).join('')}</div>
  <p>Ezért a 2. és 3. feladatnál <b>más neveket használunk</b> (az 1. feladatnál, új projektben, mindegy):</p>
  <div class="tablewrap"><table class="ds prose"><tr><th>Helyett</th><th>Ezt használd</th><th>Mire</th></tr>
    <tr><td>A</td><td><code>T</code> (vagy R, SZOG, NEPTUN, JEGY)</td><td>a generált tömb / mátrix</td></tr>
    <tr><td>I, J</td><td><code>K</code>, <code>L</code>, <code>P</code></td><td>ciklusváltozók</td></tr>
    <tr><td>DB</td><td><code>SZAML</code></td><td>számláló</td></tr>
    <tr><td>N, M</td><td><code>DARAB</code>, <code>SOROK</code>, <code>OSZLOPOK</code></td><td>méretek (konstansként)</td></tr>
    <tr><td>TOL, IG, SEED</td><td><code>ALSO</code>, <code>FELSO</code>, <code>TSEED</code></td><td>generálási határok, Seed (konstansként)</td></tr>
    <tr><td>HOSSZ, ST</td><td><code>SZHOSSZ</code>, <code>SZO</code></td><td>sztringhossz, aktuális sztring</td></tr></table></div>
  <div class="callout"><span class="ci">${I.alert}</span><div>A szubrutin hívásában a <b>sorrend</b> számít, nem a név: <code>NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)</code> ugyanazt csinálja, mint a fejlécben lévő <code>NUM_VEKT_GEN(A,N,TOL,IG,SEED)</code>. A konstansok helyett számot is írhatsz: <code>NUM_VEKT_GEN(T, 80, 0, 5000, 2)</code>.</div></div></section>

  <section id="s-kiert"><div class="section-title"><h3>6. Teljes kiértékelés: az AND/OR mindkét oldala kiszámolódik</h3></div>
  <p>A jegyzet szerint a logikai kifejezések rövidzárasak, de a <b>PszKodIDE mindig a teljes kifejezést kiértékeli</b>. Ha az egyik oldal egy még értéket nem kapott változóra vagy nem létező tömbelemre hivatkozik, <b>futási hibát</b> kapsz.</p>
  <div class="grid2">
    <div><div class="mini-h bad">${I.cross} Futási hiba az első körben</div>${codeBlock('if (K = 1) OR (SZAML < MIN)\n  MIN <- SZAML')}</div>
    <div><div class="mini-h ok">${I.check} Helyes – külön if-ek</div>${codeBlock('if K = 1\n  MIN <- SZAML\nelse\n  if SZAML < MIN\n    MIN <- SZAML')}</div>
    <div><div class="mini-h bad">${I.cross} Túlindexelés, ha K > DARAB</div>${codeBlock('while (K <= DARAB) AND (T[K] <> X)\n  K <- K + 1')}</div>
    <div><div class="mini-h ok">${I.check} Helyes – jelzővel</div>${codeBlock('VAN <- hamis\nwhile (K <= DARAB) AND NOT VAN\n  if T[K] = X\n    VAN <- igaz\n  else\n    K <- K + 1')}</div>
  </div></section>

  <section id="s-kiir"><div class="section-title"><h3>7. Kiírás és kerekítés</h3></div>
  <div class="rules">
    <div><code>Ki: X</code><span>Kiírás, utána új sor. Ha a lista végén vessző van (<code>Ki: X,</code>), a következő kiírás ugyanabba a sorba megy.</span></div>
    <div><code>VSTR(X, 1)</code><span>Valós szám egy tizedesre kerekítve, szövegként: <code>Ki: VSTR(ATLAG, 1)</code> → <code>2903.6</code>. A vizsgán vesszővel add be: 2903,6.</span></div>
    <div><code>ROUND, INT</code><span><code>ROUND(3.8)</code> → 4 (egészre kerekít), <code>INT(3.8)</code> → 3 (levágja a törtrészt).</span></div>
    <div><code>Ki: A1</code><span><b>Logikai értéket nem lehet kiírni</b> (sem tömböt, sem rekordot egyben) – csak egész, valós, karakter és sztring írható ki.</span></div>
  </div></section>

  <section id="s-hibak"><div class="section-title"><h3>8. Ha nem fut le – ellenőrzőlista</h3></div>
  <div class="tablewrap"><table class="ds prose"><tr><th>Tünet</th><th>Valószínű ok</th><th>Javítás</th></tr>
    <tr><td>Piros sor, „ismeretlen azonosító”</td><td>A változó nincs felvéve a Változók fülön, vagy elírtad</td><td>Vedd fel a Változók fülön (Enter az üres soron)</td></tr>
    <tr><td>Hiba a változónál / a szubrutin lapján</td><td>Névütközés a segédlettel (pl. I, A, DB a főprogramban)</td><td>Nevezd át (K, T, SZAML…) – lásd 5. pont</td></tr>
    <tr><td>Hibás behúzás</td><td>Tabulátor, vagy nem 2 szóközös behúzás</td><td>Csak szóköz, szintenként 2</td></tr>
    <tr><td>Futási hiba: definiálatlan érték</td><td>Változót használsz, mielőtt értéket kapott (pl. kimaradt az <code>OSSZ &lt;- 0</code>), vagy teljes kiértékelés miatt</td><td>Kezdőérték a ciklus előtt; OR/AND helyett egymásba ágyazott if</td></tr>
    <tr><td>Futási hiba: index</td><td>Tömbön kívüli index (0 vagy túl nagy)</td><td>Ciklushatárok ellenőrzése (1..DARAB)</td></tr>
    <tr><td>Típus a listában nem látszik</td><td>Még nem volt szintaktikai ellenőrzés</td><td>Ctrl+F9, utána nyisd meg újra a változó ablakát</td></tr>
    <tr><td>Nem lehet szerkeszteni</td><td>Hibakiemelések vannak, vagy fut a program</td><td>Ctrl+F10 (kiemelések törlése) / Ctrl+F2 (leállítás)</td></tr>
    <tr><td>Más eredmény jön ki</td><td>Rossz Seed, rossz paramétersorrend, rossz intervallum, vagy rossz tömbbe generáltál</td><td>Írasd ki a generált adatokat (pl. <code>NUM_VEKT_KI(T, DARAB)</code>), és hasonlítsd össze a Generátor-labor adataival</td></tr></table></div></section>`;
function pszkodInit(sub) { if (sub) { const el = document.getElementById('s-' + sub); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); } }

/* ---------- A segédlet betöltése ---------- */
function parseSeged(txt) {
  const L = txt.replace(/\r/g, '').split('\n');
  const iT = L.findIndex(l => /^Típus\s*$/.test(l)), iF = L.findIndex(l => l.startsWith('Funkció'));
  const trimEnd = arr => { while (arr.length && !arr[arr.length - 1].trim()) arr.pop(); while (arr.length && !arr[0].trim()) arr.shift(); return arr; };
  const consts = trimEnd(L.slice(1, iT)).join('\n'), types = trimEnd(L.slice(iT + 1, iF)).join('\n');
  const starts = []; L.forEach((l, i) => { if (l.startsWith('Funkció')) starts.push(i); });
  const subs = [];
  starts.forEach((st, k) => {
    const end = k + 1 < starts.length ? starts[k + 1] : L.length;
    let i = st + 2; const rows = [];
    while (i < end && L[i].trim()) { rows.push(L[i]); i++; }
    const rest = trimEnd(L.slice(i, end));
    const hi = rest.findIndex(l => /^[A-Z_][A-Z0-9_]*\(.*\)\s*$/.test(l));
    if (hi < 0) return; /* a főprogram (üres) táblázata */
    const name = rest[hi].split('(')[0];
    const table = [L[st], L[st + 1], ...rows].join('\n');
    const code = rest.join('\n');
    const calls = ['STR_GEN'].filter(n => n !== name && new RegExp('\\b' + n + '\\(').test(rest.slice(hi + 1).join('\n')));
    subs.push({ name, header: rest[hi], table, code, calls, rows });
  });
  return { consts, types, subs };
}
const GEN_INFO = {
  NUM_VEKT_GEN: { what: 'egész számokból álló vektor', type: 'NUM_VEKTOR', params: [['A', 'a te tömböd (ide kerülnek a számok)', 'O', 'NUM_VEKTOR típusú változó'], ['N', 'hány számot generáljon (max. 100)', 'I', 'szám vagy konstans'], ['TOL', 'a legkisebb lehetséges szám', 'I', 'szám vagy konstans'], ['IG', 'a legnagyobb lehetséges szám', 'I', 'szám vagy konstans'], ['SEED', 'a Seed érték', 'I', 'szám vagy konstans']], ex: 'NUM_VEKT_GEN(T, 80, 0, 5000, 2)' },
  NUM_MTX_GEN: { what: 'egész számokból álló mátrix', type: 'NUM_MTX', params: [['A', 'a te mátrixod', 'O', 'NUM_MTX típusú változó'], ['N', 'sorok száma (max. 10)', 'I', 'szám vagy konstans'], ['M', 'oszlopok száma (max. 10)', 'I', 'szám vagy konstans'], ['TOL', 'a legkisebb szám', 'I', 'szám vagy konstans'], ['IG', 'a legnagyobb szám', 'I', 'szám vagy konstans'], ['SEED', 'a Seed érték', 'I', 'szám vagy konstans']], ex: 'NUM_MTX_GEN(T, 5, 4, 1, 100, 3)' },
  STR_VEKT_GEN: { what: 'sztringekből álló vektor', type: 'STR_VEKTOR', params: [['A', 'a te tömböd', 'O', 'STR_VEKTOR típusú változó'], ['N', 'hány sztringet (max. 100)', 'I', 'szám vagy konstans'], ['HOSSZ', 'egy sztring hossza (max. 50)', 'I', 'szám vagy konstans'], ['SEED', 'a Seed érték', 'I', 'szám vagy konstans']], ex: 'STR_VEKT_GEN(NEPTUN, 100, 6, 1)' },
  STR_MTX_GEN: { what: 'sztringekből álló mátrix', type: 'STR_MTX', params: [['A', 'a te mátrixod', 'O', 'STR_MTX típusú változó'], ['N', 'sorok száma (max. 10)', 'I', 'szám vagy konstans'], ['M', 'oszlopok száma (max. 10)', 'I', 'szám vagy konstans'], ['HOSSZ', 'egy sztring hossza (max. 50)', 'I', 'szám vagy konstans'], ['SEED', 'a Seed érték', 'I', 'szám vagy konstans']], ex: 'STR_MTX_GEN(T, 10, 5, 25, 1)' },
};

PAGES.import = () => {
  const P = parseSeged(window.SEGED_TXT);
  const gens = P.subs.filter(s => s.name !== 'STR_GEN');
  return `<span class="eyebrow">A legfontosabb technikai lépés</span><h2>A segédlet betöltése a PszKodIDE-be</h2>
  <p class="lead">A generáló szubrutinok (NUM_VEKT_GEN, STR_MTX_GEN…) a Segedszubrutinok.txt-ben vannak. Ahhoz, hogy a főprogramod meg tudja hívni őket, a projektedben benne kell lenniük – a konstansaikkal és a típusaikkal együtt. Itt mindent lépésről lépésre végigveszünk.</p>
  <div class="subnav"><a href="#import/mi">Mi van a fájlban?</a><a href="#import/a">A) Megnyitás</a><a href="#import/b">B) Kézi betöltés</a><a href="#import/hivas">Helyes hívás</a><a href="#import/ellenor">Ellenőrzés</a><a href="#import/hibak">Hibák</a></div>

  <section id="s-mi"><div class="section-title"><h3>1. Mi van a Segedszubrutinok.txt-ben?</h3></div>
  <p>A fájl egy <b>kész PszKodIDE-projekt</b>, ugyanabban a formában, ahogy a PszKodIDE menti a projekteket. Sorrendben:</p>
  <div class="tablewrap"><table class="ds prose"><tr><th>Rész</th><th>Mi van benne</th><th>Hova kerül a PszKodIDE-ben</th></tr>
    <tr><td><b>Konstans</b></td><td>Méretkorlátok (NMAX_NUM_1D 100, NMAX_STR_2D 10, HOSSZMAX 50…) és a karakterkészletek (KISBETUK, NAGYBETUK, SZAMJEGYEK, EGYEB, KARAKTEREK)</td><td>Konstansok fül</td></tr>
    <tr><td><b>Típus</b></td><td>NUM_ELEM, NUM_VEKTOR, NUM_MTX, STR_ELEM, STR_VEKTOR, STR_MTX</td><td>Típusok fül</td></tr>
    <tr><td><b>Üres főprogram</b></td><td>Egy üres adatszerkezeti táblázat és üres algoritmus</td><td>Változók fül + Főprogram lap – <b>ide írsz te</b></td></tr>
    <tr><td><b>${P.subs.length} szubrutin</b></td><td>${P.subs.map(s => s.name).join(', ')} – mindegyiknek saját táblázata és algoritmusa van</td><td>Mindegyik saját lapon (a Változók és az algoritmus mellett)</td></tr></table></div>
  <div class="callout blue"><span class="ci">${I.bulb}</span><div>A <b>RANDOMSEED</b> és a <b>RANDOM</b> a PszKodIDE beépített (standard) eljárása/függvénye – ezeket nem kell betölteni. A <b>STR_VEKT_GEN</b> és a <b>STR_MTX_GEN</b> viszont a <b>STR_GEN</b> függvényt hívja, ezért ahhoz az is kell.</div></div></section>

  <section id="s-a"><div class="section-title"><h3>2. A) módszer – a fájl megnyitása (ajánlott, a vizsgán ezt csináld)</h3></div>
  <ol class="steps">
    <li><b>Letöltés:</b> a vizsgafeladatlapon kattints a <b>Segedszubrutinok.txt</b> linkre, és mentsd az <b>Asztalra</b> (ahogy a feladatlap kéri). Ne nyisd meg és ne mentsd el Jegyzettömbbel – a PszKodIDE csak ANSI (Windows-1250) kódolású fájlt tud olvasni.</li>
    <li><b>Megnyitás:</b> PszKodIDE → <b>Fájl → Megnyitás</b> (Ctrl+O) → Asztal → Segedszubrutinok.txt. Ha a program kérdezi, nem kell menteni az előző (üres) projektet.</li>
    <li><b>Ellenőrizd, hogy minden betöltődött:</b>
      <ul class="plain"><li><b>Konstansok</b> fül: az első sor <code>NMAX_NUM_1D 100</code> körüli megjegyzésekkel.</li>
      <li><b>Típusok</b> fül: <code>NUM_ELEM Egész</code>, <code>NUM_VEKTOR Egydimenziós…</code></li>
      <li><b>Változók</b> fül: a főprogram táblázata <b>üres</b>.</li>
      <li>Az algoritmus részen a <b>Főprogram</b> lap üres, mellette lapok: ${P.subs.map(s => `<code>${s.name}</code>`).join(' ')}.</li></ul></li>
    <li><b>Azonnal nyomj Ctrl+F9-et</b> (szintaktikai ellenőrzés), még mielőtt bármit írnál. A betöltött segédletnek hiba nélkül át kell mennie. Ezzel két dolgot nyersz: (1) tudod, hogy a fájl jó, tehát ha később hiba lesz, az a te részedben van; (2) a segédlet típusai (NUM_VEKTOR, STR_MTX, STR_ELEM…) <b>csak ezután</b> jelennek meg a Változók ablak Típus-listájában.</li>
    <li><b>Mentsd el más néven</b> (Fájl → Mentés másként), pl. <code>feladat2.txt</code> – így az eredeti segédlet érintetlen marad a következő feladathoz.</li>
    <li><b>Most jöhet a saját részed:</b> Konstansok fül alja (saját konstansok), Változók fül (saját változók), Főprogram lap (algoritmus). A szubrutinok lapjaihoz <b>ne nyúlj</b>.</li>
    <li><b>A következő feladathoz</b> nyisd meg újra az eredeti Segedszubrutinok.txt-t – így a két feladat változói nem keverednek.</li>
  </ol></section>

  <section id="s-b"><div class="section-title"><h3>3. B) módszer – kézi betöltés egy meglévő projektbe</h3></div>
  <p>Akkor kell, ha már elkezdtél egy új projektet (Ctrl+N), és utólag derül ki, hogy kell egy generátor. Válaszd ki, mire van szükséged – az oldal összeállítja pontosan azt, amit be kell másolnod (a függőségekkel együtt):</p>
  <div class="row picks">${gens.map(s => `<label class="chk"><input type="checkbox" value="${s.name}" ${s.name === 'NUM_VEKT_GEN' ? 'checked' : ''}> ${s.name}</label>`).join('')}</div>
  <div id="impOut"></div></section>

  <section id="s-hivas"><div class="section-title"><h3>4. A szubrutin helyes meghívása</h3></div>
  <ol class="steps">
    <li><b>Külön sorban, utasításként</b> hívod a Főprogramban (nem Ki:-ben, nem értékadásban), általában a legelső sorban, a ciklusok előtt.</li>
    <li><b>A paraméterek sorrendje kötött</b>, a nevük nem számít: a fejléc <code>NUM_VEKT_GEN(A,N,TOL,IG,SEED)</code> azt jelenti, hogy 1. a tömb, 2. a darab, 3. az alsó határ, 4. a felső határ, 5. a Seed. Te a saját neveiddel (vagy számokkal) hívod.</li>
    <li><b>Az első paraméter a kimenet (O)</b>: ide kerül az eredmény, ezért ez csak egy <b>változó</b> lehet, a megfelelő típussal (Változók fülön felvéve). A többi bemenet (I): lehet szám, konstans vagy kifejezés.</li>
    <li><b>Méretkorlátok:</b> vektor max. 100 elem, mátrix max. 10×10, sztring max. 50 karakter (a segédlet konstansai szerint). Nagyobb méret futási hibát ad.</li>
    <li><b>Ne nevezd el a saját változóidat</b> a szubrutinok paramétereinek nevére (A, N, M, TOL, IG, SEED, HOSSZ) vagy belső változóira (DB, I, J, ST, SZ) – lásd <a href="#pszkod/nevek">Foglalt nevek</a>.</li>
  </ol>
  ${gens.filter(s => GEN_INFO[s.name]).map(s => { const g = GEN_INFO[s.name]; return `<div class="card"><div class="card-head"><span class="badge">${s.name}</span><h3>${g.what}</h3></div>
    ${codeBlock(s.header, 'a fejléc a segédletben')}
    <div class="tablewrap"><table class="ds prose"><tr><th>#</th><th>Paraméter</th><th>Jelentése</th><th>Jelleg</th><th>Mit adj át</th></tr>${g.params.map((q, i) => `<tr><td>${i + 1}.</td><td><code>${q[0]}</code></td><td>${q[1]}</td><td>${q[2]}</td><td>${q[3]}</td></tr>`).join('')}</table></div>
    <div class="mini-h">Példahívás a Főprogramban</div>${codeBlock(g.ex)}<p class="hint">A változód (${g.ex.match(/\(([A-Z]+)/)[1]}) a Változók fülön: Típus = <b>${g.type}</b>, Jelleg = M.</p></div>`; }).join('')}</section>

  <section id="s-ellenor"><div class="section-title"><h3>5. Ellenőrizd, hogy jó adatokat generáltál</h3></div>
  <p>Mielőtt megírod a feldolgozást, nézd meg, hogy a generálás jó-e. Írj be ideiglenesen egy kiíró hívást a generálás után, futtasd (F9), és hasonlítsd össze az első néhány számot a <a href="#labor">Generátor-labor</a> eredményével:</p>
  <div class="grid2"><div>${codeBlock('NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)\n/* ideiglenes ellenőrzés: */\nNUM_VEKT_KI(T, DARAB)', 'vektor')}</div><div>${codeBlock('STR_MTX_GEN(T, SOROK, OSZLOPOK, SZHOSSZ, TSEED)\n/* ideiglenes ellenőrzés: */\nSTR_MTX_KI(T, SOROK, OSZLOPOK)', 'mátrix')}</div></div>
  <p>Ha egyezik, töröld a kiíró sort (vagy tedd megjegyzésbe: kijelölés + Ctrl+R), és jöhet a feldolgozás. Alternatíva: <b>Ctrl+W</b> (megfigyelési ablak) – futás után a T tömb elemei ott is látszanak.</p></section>

  <section id="s-hibak"><div class="section-title"><h3>6. Tipikus betöltési hibák</h3></div>
  <div class="tablewrap"><table class="ds prose"><tr><th>Tünet</th><th>Ok</th><th>Megoldás</th></tr>
    <tr><td>Megnyitáskor vagy Ctrl+F9-nél sok hiba a konstansoknál, furcsa karakterek (Ã©, Å‘)</td><td>A fájl UTF-8 kódolású lett (pl. böngészőből másolva vagy Jegyzettömbbel mentve)</td><td>Töltsd le újra a vizsgafeladatlapról, és ne nyisd meg más programmal</td></tr>
    <tr><td>„Ismeretlen azonosító: NUM_VEKT_GEN”</td><td>A szubrutin nincs a projektben (új projektben dolgozol)</td><td>A) módszer: nyisd meg a segédletet; vagy B) módszer: töltsd be a szubrutint</td></tr>
    <tr><td>„Ismeretlen azonosító: STR_GEN”</td><td>A STR_VEKT_GEN / STR_MTX_GEN betöltve, de a STR_GEN nem</td><td>Töltsd be a STR_GEN-t is (a fenti összeállító automatikusan hozzáveszi)</td></tr>
    <tr><td>„Ismeretlen azonosító: NUM_VEKTOR” a Változók ablakban / nincs a listában</td><td>A Típusok hiányoznak, vagy még nem volt szintaktikai ellenőrzés</td><td>Típusok fülre a típusok, Konstansok fülre a konstansok (előbb!), majd Ctrl+F9</td></tr>
    <tr><td>Hibás a szubrutin táblázata beillesztés után</td><td>Az oszlopok elcsúsztak (tabulátor, levágott sorvég), vagy hiányzik a fejléc / aláhúzás sor</td><td>A teljes blokkot másold a „Funkció” sortól az utolsó változóig, és a Változók fülön jobb klikk → „A vágólap tartalmának beillesztése”</td></tr>
    <tr><td>Hiba a szubrutin lapján, pedig hozzá sem nyúltál</td><td>Névütközés: a főprogramban I, A, DB, SEED… nevű változót vettél fel</td><td>Nevezd át a saját változódat (K, T, SZAML, TSEED…)</td></tr>
    <tr><td>Futási hiba a generálásnál</td><td>Túl nagy méret (pl. 150 elemű vektor, 25 hosszú helyett 60 karakteres sztring), vagy az első paraméter nem a megfelelő típusú tömb</td><td>Tartsd be a korlátokat; a tömb típusa egyezzen (NUM_VEKTOR / STR_MTX…)</td></tr>
    <tr><td>Más számok jönnek ki, mint várnád</td><td>Rossz paramétersorrend vagy Seed, vagy a TOL/IG fel van cserélve</td><td>Írasd ki (NUM_VEKT_KI), hasonlítsd a Generátor-laborhoz</td></tr></table></div></section>`;
};
function importInit(sub) {
  const P = parseSeged(window.SEGED_TXT);
  const by = Object.fromEntries(P.subs.map(s => [s.name, s]));
  const draw = () => {
    const chosen = [...document.querySelectorAll('.picks input:checked')].map(i => i.value);
    const need = new Set(chosen); chosen.forEach(n => (by[n].calls || []).forEach(c => need.add(c)));
    const list = P.subs.filter(s => need.has(s.name));
    if (!list.length) { $('#impOut').innerHTML = '<p class="hint">Jelölj ki legalább egy szubrutint.</p>'; return; }
    $('#impOut').innerHTML = `<ol class="steps">
      <li><b>Konstansok fül</b> – másold be a segédlet összes konstansát (a saját konstansaid elé vagy után, a sor elején kezdve). A típusok ezekre hivatkoznak, ezért kellenek.${codeBlock(P.consts, 'Konstansok fülre')}</li>
      <li><b>Típusok fül</b> – másold be az összes típust.${codeBlock(P.types, 'Típusok fülre')}</li>
      ${list.map(s => `<li><b>${s.name}</b>${chosen.includes(s.name) ? '' : ' <span class="badge gray">függőség – a kiválasztott szubrutin hívja</span>'}
        <ol class="sub"><li><b>Projekt → Új szubrutin</b> → azonosító: <code>${s.name}</code> → OK. Megjelenik a szubrutin saját lapja a Változók és az algoritmus résznél.</li>
        <li>A szubrutin <b>algoritmus</b> lapján töröld a fejsort, és illeszd be ezt (fejléccel együtt):${codeBlock(s.code, s.name + ' – algoritmus lap')}</li>
        <li>Másold ki ezt a táblázatot (Másolás gomb), majd a szubrutin <b>Változók</b> lapján jobb klikk → <b>„A vágólap tartalmának beillesztése”</b>:${codeBlock(s.table, s.name + ' – Változók lap')}</li></ol></li>`).join('')}
      <li><b>Ctrl+F9</b> – a szintaktikai ellenőrzésnek hiba nélkül kell lefutnia. Ha a táblázat-beillesztés nem sikerül, a változókat kézzel is felveheted (Enter az üres soron) a fenti táblázat alapján.</li></ol>`;
  };
  document.querySelectorAll('.picks input').forEach(i => i.onchange = draw); draw();
  if (sub) { const el = document.getElementById('s-' + sub); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
}

/* ---------- Teljes végigvezetés ---------- */
PAGES.lepesek = () => {
  const opts = A.EXAM.filter(e => { const t = e.build(); return !!t.code; });
  return `<span class="eyebrow">Kattintásról kattintásra</span><h2>Teljes végigvezetés a PszKodIDE-ben</h2>
  <p class="lead">Egy feladat <b>minden</b> lépése: a program indításától a segédlet megnyitásán, a konstansok és változók felvételén, a kód soronkénti beírásán át a beadásig. Jobb oldalon a PszKodIDE ablakának rajza mutatja, mit kell látnod az adott lépés után.</p>
  <div class="card concept"><div class="card-head"><span class="badge">Először értsd meg</span><h3>Mi az a szubrutin, és mit jelent „meghívni”?</h3></div>
    <p>A <b>szubrutin</b> egy kész kis program, saját névvel – mint egy gép, aminek vannak bemenetei. A Segedszubrutinok.txt-ben ilyen gépek vannak: a <b>NUM_VEKT_GEN</b> például véletlen számokkal tölt fel egy tömböt.</p>
    <p><b>Meghívni</b> = a te programodban (a Főprogramban) leírod a gép nevét, és zárójelben megadod neki a bemeneteit. Amikor a program ehhez a sorhoz ér, lefuttatja a gépet, aztán folytatja a következő sorral.</p>
    <div class="callflow">
      <div class="cf-box"><div class="cf-h">Főprogram (te írod)</div><pre>NUM_VEKT_GEN(T, 80, 0, 5000, 2)
OSSZ &lt;- 0
…</pre></div>
      <div class="cf-arrow">${I.arrow}<span>a sorrend szerint<br>átadja az értékeket</span></div>
      <div class="cf-box"><div class="cf-h">NUM_VEKT_GEN lap (a segédletből)</div><pre>NUM_VEKT_GEN(A, N, TOL, IG, SEED)
  A = T     N = 80    TOL = 0
  IG = 5000           SEED = 2
→ feltölti a T tömböt 80 számmal</pre></div>
    </div>
    <ul class="plain"><li><b>Hova írod?</b> A Főprogram lapra, egy saját sorba.</li><li><b>Mikor?</b> Az elején – mielőtt a számokkal bármit csinálnál. Általában ez az első sor.</li><li><b>Hányszor?</b> Egyszer adatsoronként (két adatsorhoz – pl. sugarak és szögek – két hívás).</li><li><b>Mit kell előtte csinálni?</b> Megnyitni a Segedszubrutinok.txt-t (hogy a gép benne legyen a projektben), és felvenni a Változók fülön a tömböt, amibe a gép ír (pl. T, típusa NUM_VEKTOR).</li></ul></div>
  <div class="row"><label><b>Feladat:</b> <select id="wkSel">${opts.map(e => { const t = e.build(); return `<option value="${e.id}">${esc(t.title.replace(/^\d\. feladat – /, ''))} – ${esc(t.text.replace(/<[^>]+>/g, '').slice(0, 60))}…</option>`; }).join('')}<option value="custom" hidden>Gyakorló feladat</option></select></label></div>
  <div class="task" id="wkTask"></div>
  ${walkPlayer()}`;
};
function walkPlayer() {
  return `
  <div class="walk">
    <div class="walk-top"><button class="ghost" id="wkPrev">${I.prev} Előző</button><div class="walk-prog"><div class="walk-bar"><i id="wkBar"></i></div><span id="wkCnt"></span></div><button id="wkNext">Következő ${I.next}</button></div>
    <div class="walk-grid"><div class="walk-l"><h3 id="wkTitle" aria-live="polite"></h3><div id="wkKey"></div><div id="wkBody"></div><div id="wkType"></div><div id="wkSee"></div></div><div class="walk-r" id="wkScreen"></div></div>
    <details><summary>${I.steps}Összes lépés listája (ugrás)</summary><div class="body"><ol class="walk-list" id="wkList"></ol></div></details>
  </div>`;
}
PAGES.vizsgaarchivum = () => {
  const { entries, groups } = window.ARCHIVE;
  return `<h2>Vizsgaarchívum</h2>
    <p class="lead">${entries.length} vizuális végigvezetés a nyilvános gyűjteményből. Válassz feladatot, majd haladj a <b>Következő</b> gombbal. A jobb oldali rajzon látod, melyik fülre mi kerül.</p>
    <p>A gyűjtemény a 2021/22-es félévből származik. <a href="https://github.com/MrHumanRebel/sze_algo_pszeudokod/tree/main/Vizsgafeladatok">Eredeti feladatgyűjtemény</a> · <a href="https://github.com/MrHumanRebel/sze_algo_pszeudokod/blob/main/GepesVizsga_algo_minta.impera">Impera mintavizsga</a> · <a href="ArchiveLicense.txt">Forráslicenc</a></p>
    <div class="row archive-picker"><label for="wkSel"><b>Feladat</b></label><select id="wkSel">${groups.map((name, group) =>
      `<optgroup label="${esc(name)}">${entries.filter(e => e.group === group).map(e => `<option value="${e.id}">${esc(e.title)}</option>`).join('')}</optgroup>`).join('')}</select></div>
    <h3 id="archiveTitle"></h3><div class="task" id="wkTask"></div>
    <p class="archive-links" id="archiveLinks"></p>
    ${walkPlayer()}
    <p class="row"><a class="btn ghost" id="archiveNext" hidden>Következő feladat ${I.next}</a></p>`;
};
function lepesekInit(sub, page = 'lepesek') {
  window.WALK.setCodeBlock(codeBlock);
  const segP = parseSeged(window.SEGED_TXT);
  const archive = page === 'vizsgaarchivum';
  const entries = archive ? window.ARCHIVE.entries : A.EXAM.filter(e => e.group <= 3);
  let steps = [], k = 0, task = null;
  const load = id => {
    const entry = entries.find(e => e.id === id) || (archive ? entries[0] : entries.find(e => e.id === 'e2a'));
    const custom = !archive && id === 'custom' && window.__walkTask;
    task = custom || entry.build();
    $('#wkSel').value = custom ? 'custom' : entry.id;
    $('#wkTask').innerHTML = task.text;
    if (archive) {
      $('#archiveTitle').textContent = entry.title;
      $('#archiveLinks').innerHTML = `<a href="${entry.href}">Eredeti forrásfájl</a>${entry.data ? ` · <a href="${entry.data.url}" download="${entry.data.name}">${entry.data.label}</a>` : ''}`;
      const next = entries[entries.indexOf(entry) + 1], link = $('#archiveNext');
      link.hidden = !next;
      if (next) link.href = '#' + page + '/' + next.id;
    }
    steps = window.WALK.buildWalk(task, segP); k = 0;
    $('#wkList').innerHTML = steps.map((s, i) => `<li><a href="#" data-i="${i}">${esc(s.title)}</a></li>`).join('');
    draw();
  };
  const draw = () => {
    const s = steps[k];
    $('#wkTitle').textContent = `${k + 1}. ${s.title}`;
    $('#wkKey').innerHTML = s.key ? `<span class="kbd-big">${s.key.split('+').map(x => `<kbd>${x}</kbd>`).join('+')}</span>` : '';
    $('#wkBody').innerHTML = s.body;
    $('#wkType').innerHTML = s.type ? `<div class="mini-h">Ezt írd be</div>${codeBlock(s.type, 'pontosan így')}` : '';
    $('#wkSee').innerHTML = s.see ? `<div class="see"><b>Ezt kell látnod:</b> ${s.see}</div>` : '';
    $('#wkScreen').innerHTML = window.WALK.renderScreen(s, task, segP);
    const activeLine = $('#wkScreen .pk-new');
    if (activeLine) {
      const pane = activeLine.closest('.pk-body');
      pane.scrollTop = Math.max(0, activeLine.getBoundingClientRect().bottom - pane.getBoundingClientRect().bottom + 8);
    }
    $('#wkCnt').textContent = `${k + 1} / ${steps.length}`; $('#wkBar').style.width = (100 * (k + 1) / steps.length) + '%';
    $('#wkPrev').disabled = k === 0; $('#wkNext').disabled = k === steps.length - 1;
    document.querySelectorAll('#wkList a').forEach((a, i) => a.classList.toggle('on', i === k));
  };
  $('#wkNext').onclick = () => { if (k < steps.length - 1) { k++; draw(); } };
  $('#wkPrev').onclick = () => { if (k > 0) { k--; draw(); } };
  $('#wkList').onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); k = +a.dataset.i; draw(); $('.walk').scrollIntoView({ behavior: 'smooth' }); };
  $('#wkSel').onchange = e => { history.replaceState(null, '', '#' + page + '/' + e.target.value); load(e.target.value); };
  $('main').onkeydown = e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); $('#wkNext').click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); $('#wkPrev').click(); }
  };
  load(sub);
}

/* ---------- router ---------- */
const NAV = [
  ['Áttekintés'], ['home', 'Kezdőlap', I.home], ['lepesek', 'Teljes végigvezetés', I.steps], ['dedos', 'Mintha dedós lennék', I.bulb],
  ['Vizsgafeladatok'], ['f1', 'Megszámlálás', '1', 1], ['f2', 'Generált vektor', '2', 2], ['f3', 'Összetett feldolgozás', '3', 3], ['f4', 'Fa, kupac, huszár, királynő', '4', 4],
  ['vizsgaarchivum', 'Vizsgaarchívum', I.file],
  ['Segédanyagok'], ['import', 'Segédlet betöltése', I.download], ['pszkod', 'PszKodIDE használata', I.play], ['idesugo', 'PszKodIDE súgó a vizsgán', I.file], ['iras', 'Táblázat és kód írása', I.pen], ['seged', 'Segédszubrutinok', I.file], ['labor', 'Generátor-labor', I.flask], ['pszeudo', 'Pszeudokód-puska', I.braces],
  ['Önellenőrzés'], ['kviz', 'Gyorsteszt', I.quiz], ['proba', 'Próbavizsga', I.clock],
];
function buildNav() {
  $('nav.side').innerHTML = NAV.map(n => n.length === 1 ? `<div class="grp">${n[0]}</div>` :
    `<a href="#${n[0]}" data-p="${n[0]}"><span class="ic">${n[2]}</span>${n[1]}${n[3] ? `<span class="cnt" data-g="${n[3]}"></span>` : ''}</a>`).join('') +
    `<div class="foot">A válaszokat a PszKodIDE-vel azonos véletlengenerátor számolja. A haladásod ebben a böngészőben tárolódik.<br><a href="#" id="resetProg">Haladás törlése</a></div>`;
  $('#resetProg').onclick = e => { e.preventDefault(); store.set('av-solved', {}); updateProgress(); route(); };
}
/* téma */
const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>';
function setTheme(t, save) {
  document.documentElement.setAttribute('data-theme', t);
  $('#themeBtn').innerHTML = t === 'dark' ? SUN : MOON;
  $('#themeBtn').title = t === 'dark' ? 'Világos nézet' : 'Sötét nézet';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#0c0f16' : '#3b5bfd';
  if (save) try { localStorage.setItem('av-theme', t); } catch (e) {}
}
setTheme(document.documentElement.getAttribute('data-theme') || 'light');
$('#themeBtn').onclick = () => setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { let saved = null; try { saved = localStorage.getItem('av-theme'); } catch (x) {} if (!saved) setTheme(e.matches ? 'dark' : 'light'); });
/* kód másolása */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  const txt = b.closest('.codewrap').querySelector('pre').innerText;
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { b.innerHTML = I.check + ' Másolva'; setTimeout(() => b.innerHTML = I.copy + ' Másolás', 1400); }).catch(() => { b.textContent = 'Jelöld ki és másold'; });
});
function route() {
  const [p, sub] = (location.hash || '#home').slice(1).split('/');
  const main = $('main'); main.innerHTML = '';
  main.onkeydown = null;
  clearInterval(pvTimer);
  if (/^f[1-4]$/.test(p)) main.appendChild(groupPage(+p[1]));
  else main.innerHTML = (PAGES[p] || PAGES.home)();
  if (p === 'labor') laborInit();
  if (p === 'proba') probaInit();
  if (p === 'iras') irasInit(sub);
  if (p === 'kviz') kvizInit();
  if (p === 'dedos') dedosInit(sub);
  if (p === 'pszkod') pszkodInit(sub);
  if (p === 'import') importInit(sub);
  if (p === 'lepesek') lepesekInit(sub);
  if (p === 'vizsgaarchivum') lepesekInit(sub, p);
  const known = PAGES[p] || /^f[1-4]$/.test(p);
  document.querySelectorAll('nav.side a[data-p]').forEach(a => a.classList.toggle('on', a.dataset.p === p || (!known && a.dataset.p === 'home')));
  closeNav(); updateProgress(); if (!sub || p === 'vizsgaarchivum') window.scrollTo(0, 0);
  if (window.FX) FX.after(main);
}
function closeNav() { $('nav.side').classList.remove('open'); $('#scrim').classList.remove('open'); }
function go() { const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pg = (location.hash || '#home').slice(1).split('/')[0], same = pg === window.__lastPg; window.__lastPg = pg;
  if (!RM && !same && document.startViewTransition && window.__booted) document.startViewTransition(route); else route(); window.__booted = 1; }
buildNav(); window.addEventListener('hashchange', go); go();
$('#menuBtn').onclick = () => { const o = $('nav.side').classList.toggle('open'); $('#scrim').classList.toggle('open', o); };
$('#scrim').onclick = closeNav;
})();
