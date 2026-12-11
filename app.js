/* algo_vizsga – felület */
(function () {
'use strict';
const A = window.ALGO, esc = A.esc;
const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); } if (html) e.innerHTML = html; return e; };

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
const codeBlock = (c, label = 'pszeudokód') => `<div class="codewrap"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span>${label}</span><button class="copy" data-copy>Másolás</button></div><pre class="code">${hl(c)}</pre></div>`;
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
const head = (t, opts) => `<div class="card-head">${opts.label ? `<span class="badge ${opts.examId ? '' : 'gray'}">${esc(opts.label)}</span>` : ''}<h3>${esc((x => x[0].toUpperCase() + x.slice(1))(t.title.replace(/^\d\. feladat – /, '')))}</h3>${opts.examId && solved()[opts.examId] ? '<span class="badge ok">✓ Megoldva</span>' : ''}</div>`;
function okHook(card, opts) { return ok => { if (ok && opts.examId) { markSolved(opts.examId); const h3 = card.querySelector('.card-head'); if (h3 && !h3.querySelector('.ok')) h3.insertAdjacentHTML('beforeend', '<span class="badge ok">✓ Megoldva</span>'); } opts.onCheck && opts.onCheck(ok); }; }

/* ---------- generált adatok megjelenítése ---------- */
function dataView(d) {
  if (!d) return '';
  if (d.kind === 'vec') return `<p>Zölddel a feltételnek megfelelő elemek (a kis szám az index):</p><div class="vec">${d.a.map((x, i) => `<span class="${d.hl[i] ? 'hl' : ''}"><i>${i + 1}</i>${x}</span>`).join('')}</div>`;
  if (d.kind === 'table') return `<div class="scroll"><table class="mini"><tr>${d.head.map(x => `<th>${x}</th>`).join('')}</tr>${d.rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
  if (d.kind === 'mtx') {
    const t = (M, tgt) => `<div class="scroll"><table class="mini"><tr><th></th>${M[0].map((_, j) => `<th>${j + 1}. oszlop</th>`).join('')}</tr>${M.map((r, i) => `<tr><th>${i + 1}.</th>${r.map((x, j) => `<td class="${tgt && i + 1 === d.row && j + 1 === d.ocol ? 't' : j + 1 === d.col ? 'c' : ''}">${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    return `<p><b>Generálás után</b> (sárga: a rendezési oszlop):</p>${t(d.before)}<p><b>Rendezés után</b> (zöld: a keresett elem):</p>${t(d.after, true)}`;
  }
  if (d.kind === 'neptun') return `<p>A rendezett lista (zöld: a keresett hely). Az „eredeti index” mutatja, hányadik generált hallgató volt.</p><div class="scroll"><table class="mini"><tr><th>Hely</th><th>NEPTUN</th><th>JEGY</th><th>eredeti index</th></tr>${d.rows.map(r => `<tr class="${r[0] === d.pos ? 't' : ''}"><td>${r[0]}.</td><td>${esc(r[1])}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table></div>`;
  return '';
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
    <details ${opts.open ? 'open' : ''}><summary><span class="sicon">🧭</span>Lépésről lépésre magyarázat</summary><div class="body">
      <ol class="steps">${t.steps.map((s, i) => `<li class="${opts.allSteps ? '' : i ? 'hidden' : ''}">${s}</li>`).join('')}</ol>
      <div class="row"><button class="ghost" data-a="next">Következő lépés ▸</button><button class="ghost" data-a="all">Összes lépés</button></div>
    </div></details>
    <details><summary><span class="sicon">📋</span>Adatszerkezeti táblázat (konstansokkal)</summary><div class="body">
      <p class="lead" style="margin:6px 0">A saját konstansokat/típusokat a táblázat <b>elé</b> kell beírni ugyanabba a mezőbe. A segédletben lévő típusokat (NUM_VEKTOR, STR_MTX…) nem kell újra megadni.</p>
      ${codeBlock(t.consts, 'konstansok')}${dsTable(t.table)}</div></details>
    <details><summary><span class="sicon">⌨️</span>Algoritmus (pszeudokód)</summary><div class="body">${codeBlock(t.code)}</div></details>
    ${t.data ? `<details><summary><span class="sicon">🔢</span>Generált adatok megtekintése</summary><div class="body">${dataView(t.data)}</div></details>` : ''}`;
  const inp = $(`#${id}i`, card), fb = $(`#${id}f`, card), done = okHook(card, opts);
  const steps = [...card.querySelectorAll('ol.steps li')];
  card.addEventListener('click', e => {
    const a = e.target.dataset.a; if (!a) return;
    if (a === 'check') {
      if (!inp.value.trim()) { fb.className = 'fb bad'; fb.textContent = 'Írj be egy eredményt!'; return; }
      const ok = A.checkAnswer(t, inp.value);
      fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.textContent = ok ? '✓ Helyes!' : '✗ Nem jó – nézd meg a lépéseket!';
      done(ok);
    }
    if (a === 'show') { fb.className = 'fb ok'; fb.innerHTML = `Helyes eredmény: <span class="answer">${esc(t.answer)}</span>`; }
    if (a === 'next') { const nx = steps.find(s => s.classList.contains('hidden')); if (nx) nx.classList.remove('hidden'); e.target.closest('details').open = true; }
    if (a === 'all') steps.forEach(s => s.classList.remove('hidden'));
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
    <details open><summary><span class="sicon">🌳</span>Szabály és lépésenkénti felépítés</summary><div class="body">
      <ol class="steps">
        <li><b>Beszúrás szabálya:</b> mindig a gyökértől indulunk. Ha az új elem <i>kisebb</i> az aktuális csúcsnál, balra megyünk, különben jobbra. Ott szúrjuk be, ahol először üres helyet (NIL) találunk – <b>új elem mindig levél lesz</b>, a meglévő csúcsok sosem mozdulnak.</li>
        <li><b>Az első elem (${t.seq[0]}) a gyökér.</b> A sorrend számít: ugyanazok az elemek más sorrendben más fát adnak.</li>
        <li><b>Ellenőrzés:</b> minden csúcsra igaz, hogy a bal részfájában csak kisebb, a jobb részfájában csak nagyobb elemek vannak. Egy csúcsnak legfeljebb 2 közvetlen leszármazottja van.</li>
        <li><b>Vizsgán</b> a csúcsok növekvő sorrendben vannak felsorolva; mindegyikhez a közvetlen gyerekeit kell húzni (ha nincs, üresen marad). Levelek: ${t.kids.filter(k => k[1] === null && k[2] === null).map(k => k[0]).join(', ')}.</li>
      </ol>
      <div class="row"><button data-a="prev" class="ghost">◂ Vissza</button><button data-a="step">Következő beszúrás ▸</button><button data-a="all" class="ghost">Kész fa</button><button data-a="reset" class="ghost">Újra</button></div>
      <div class="log" data-r="log">Kattints a „Következő beszúrás” gombra!</div>
      <div data-r="svg"></div>
    </div></details>
    <div class="section-title" style="margin-top:22px"><h3>Töltsd ki: közvetlen leszármazottak</h3></div>
    <div class="kids">${kidsHtml}</div>
    <div class="row"><button data-a="check">Ellenőrzés</button><button class="ghost" data-a="show">Megoldás kitöltése</button><button class="ghost" data-a="clear">Törlés</button><span class="fb" data-r="fb"></span></div>
    <details><summary><span class="sicon">⌨️</span>A jegyzet BOVIT algoritmusa (11. előadás)</summary><div class="body">${codeBlock(`/* Bináris keresőfa bővítése */
BOVIT(GYOKER,X)
if GYOKER=NIL
  /* Üres fa */
  GYOKER <- X
else
  /* Helykeresés */
  AKT <- GYOKER
  SZULO <- NIL
  while AKT<>NIL
    SZULO <- AKT
    if (*X).PONTJELL<(*AKT).PONTJELL
      AKT <- (*AKT).BALAG
    else
      AKT <- (*AKT).JOBBAG
  /* Beillesztés */
  if (*X).PONTJELL<(*SZULO).PONTJELL
    (*SZULO).BALAG <- X
  else
    (*SZULO).JOBBAG <- X`)}</div></details>`;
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
      fb.className = 'fb ' + (bad ? 'bad' : 'ok'); fb.textContent = bad ? `✗ ${bad} mező hibás` : '✓ Minden helyes!';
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
    <details open><summary><span class="sicon">▶️</span>Lépésről lépésre lejátszás</summary><div class="body">
      <div class="row"><button class="ghost" data-a="first">⏮</button><button class="ghost" data-a="prev">◂</button><button data-a="next">Következő ▸</button><button class="ghost" data-a="play">▶ Lejátszás</button><button class="ghost" data-a="toBack">Ugrás az első visszalépésig</button></div>
      <div class="board" data-r="pb" style="grid-template-columns:repeat(${N},auto)"></div>
      <div class="status" data-r="st"></div>
    </div></details>
    <details><summary><span class="sicon">🧭</span>Hogyan gondolkodj (magyarázat)</summary><div class="body"><ol class="steps">
      <li><b>Sorok számozása:</b> a jegyzetben <code>TABLA[S,O]</code>, ahol S=1 a <i>legfelső</i> sor. A bal alsó mező így (${N},1). Az 1. irány <code>LEPS[1]=-2, LEPO[1]=1</code>: két sorral fel, egy oszloppal jobbra.</li>
      <li><b>Kezdés:</b> a kezdőmezőre 1 kerül, a <code>PROBAL(2, AKT)</code> hívással indul a keresés (a 2. lépést keressük).</li>
      <li><b>Minden lépésnél</b> az irányokat 1-től 8-ig próbáljuk; az első, ami a táblán belül van és üres mezőre visz, nyer. Oda írjuk a lépés sorszámát, és rekurzívan keressük a következőt.</li>
      <li><b>Visszalépés:</b> ha egy mezőből egyik irány sem jó (mind kivezet a tábláról vagy foglalt mezőre visz), a hívás sikertelenül tér vissza, és a hívó <b>törli</b> az utolsó beírt számot (TABLA ← 0). Az <i>első visszalépés előtti állapot</i> az, amikor a huszár először elakad – ezt kell a táblába írni.</li>
      <li><b>Eredmény:</b> ${N}×${N}-es táblán a huszár ${t.maxStep} mezőt jár be (${t.maxStep - 1} lépés) az első elakadásig. Az utolsó mezőn (${t.maxStep}) nézd meg: minden irány foglalt vagy a táblán kívül esik.</li>
      <li><b>Trükk vizsgán:</b> rajzold le a 8 irányt a sorrenddel, és mindig az 1-estől számolj körbe. Sokat segít, ha a foglalt mezőket áthúzod.</li>
    </ol></div></details>
    <details><summary><span class="sicon">⌨️</span>A jegyzet PROBAL eljárása (9. előadás)</summary><div class="body">${codeBlock(`Konstans
  LEPS=(-2,-1, 1, 2, 2, 1,-1,-2)   /* Relatív sor elmozdulások */
  LEPO=( 1, 2, 2, 1,-1,-2,-2,-1)   /* Relatív oszlop elmozdulások */
Típus
  MEZO Rekord
    S, O Egész

/* A huszár következő lépése */
PROBAL(LEPES,AKT)
IRANY <- 1
repeat
  KOV.S <- AKT.S+LEPS[IRANY]
  KOV.O <- AKT.O+LEPO[IRANY]
  if (KOV.S>=1) AND (KOV.S<=N) AND
     (KOV.O>=1) AND (KOV.O<=N) AND
     (TABLA[KOV.S,KOV.O]=0)
    TABLA[KOV.S,KOV.O] <- LEPES
    if LEPES<N*N
      PROBAL(LEPES+1,KOV)
      if NOT VANMEGO
        TABLA[KOV.S,KOV.O] <- 0
    else
      VANMEGO <- igaz
  IRANY <- IRANY+1
until VANMEGO OR (IRANY>8)`)}</div></details>`;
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
  const stop = () => { clearInterval(timer); timer = null; card.querySelector('[data-a=play]').textContent = '▶ Lejátszás'; };
  card.addEventListener('click', e => {
    const a = e.target.dataset.a; if (!a) return;
    if (a === 'next' && pos < ev.length - 1) { pos++; draw(); }
    if (a === 'prev' && pos > 0) { pos--; draw(); }
    if (a === 'first') { pos = 0; draw(); stop(); }
    if (a === 'toBack') { pos = fbi - 1; draw(); stop(); }
    if (a === 'play') {
      if (timer) stop(); else { e.target.textContent = '⏸ Szünet'; timer = setInterval(() => { if (pos >= fbi - 1 || pos >= ev.length - 1) { stop(); return; } pos++; draw(); }, 600); }
    }
    if (a === 'show') ins.forEach(i => { i.value = truth(i); i.className = ''; });
    if (a === 'clear') { ins.forEach(i => { i.value = ''; i.className = ''; }); fb.textContent = ''; fb.className = 'fb'; }
    if (a === 'check') {
      let bad = 0; ins.forEach(i => { const ok = i.value.trim() === truth(i); i.className = ok ? 'ok' : 'bad'; if (!ok) bad++; });
      fb.className = 'fb ' + (bad ? 'bad' : 'ok'); fb.textContent = bad ? `✗ ${bad} mező hibás (az üresen hagyandó mezők is számítanak)` : '✓ Minden mező helyes!';
      done(!bad);
    }
  });
  card.check = () => ins.every(i => i.value.trim() === truth(i));
  return card;
}

function anyCard(t, opts) { return t.kind === 'bst' ? bstCard(t, opts) : t.kind === 'knight' ? knightCard(t, opts) : taskCard(t, opts); }

/* ---------- gyakorló panel ---------- */
function practicePanel(kinds, title) {
  const wrap = h('div');
  wrap.innerHTML = `<div class="section-title"><h3>${title}</h3></div><p class="lead" style="margin:0">Véletlen paraméterekkel (más intervallum, Seed, feltétel…) – ugyanúgy, ahogy a vizsgán is változnak. A helyes választ a PszKodIDE-vel azonos véletlengenerátor számolja.</p>
    <div class="row"><button data-a="new">🎲 Új gyakorló feladat</button>${kinds.length > 1 ? `<select data-r="k">${kinds.map(k => `<option value="${k[0]}">${k[1]}</option>`).join('')}</select>` : ''}<span class="pill" data-r="cnt">0 / 0 helyes</span></div><div data-r="slot"></div>`;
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
  <section class="hero">
    <span class="eyebrow">GKNB_MSTM065 · vizsgafelkészítő</span>
    <h2>Algoritmusok és adatstruktúrák</h2>
    <p>Minden vizsgafeladat lépésről lépésre, a Segedszubrutinok.txt használatával és a jegyzet pszeudokódjával – plusz végtelen gyakorlófeladat, ugyanazzal a véletlengenerátorral, mint a PszKodIDE.</p>
    <div class="row"><a class="btn" href="#f1" style="text-decoration:none">Kezdjük az 1. feladattal →</a><a href="#proba"><button class="ghost">Próbavizsga</button></a></div>
    <div class="stats">
      <div class="stat"><b>4</b><span>feladattípus</span></div>
      <div class="stat"><b>11</b><span>kidolgozott vizsgafeladat</span></div>
      <div class="stat"><b>∞</b><span>gyakorlófeladat</span></div>
      <div class="stat"><b>${done}/11</b><span>a te haladásod</span></div>
    </div>
  </section>
  <div class="toc">
    <a href="#f1"><span class="ic">1</span><b>Megszámlálás</b><span>Számjegyek, állítások egy intervallumban</span></a>
    <a href="#f2"><span class="ic">2</span><b>Generált vektor</b><span>NUM_VEKT_GEN + átlag, összeg</span></a>
    <a href="#f3"><span class="ic">3</span><b>Összetett feldolgozás</b><span>Körcikkek, mátrix- és Neptun-rendezés</span></a>
    <a href="#f4"><span class="ic">4</span><b>Fa és huszár</b><span>Bináris keresőfa, huszár útja</span></a>
    <a href="#seged"><span class="ic">S</span><b>Segédszubrutinok</b><span>Mit tud, hogyan hívd</span></a>
    <a href="#labor"><span class="ic">⚗</span><b>Generátor-labor</b><span>Nézd meg, mit ad egy Seed</span></a>
    <a href="#pszeudo"><span class="ic">{ }</span><b>Pszeudokód-puska</b><span>Jelölések és tételek</span></a>
    <a href="#proba"><span class="ic">⏱</span><b>Próbavizsga</b><span>4 véletlen feladat, időre</span></a>
  </div>
  <div class="section-title"><h3>A vizsga felépítése</h3></div>
  <div class="tablewrap"><table class="ds"><tr><th>#</th><th>Feladat</th><th>Mit kell beadni</th></tr>
    <tr><td><b>1.</b></td><td>Számlálás egy intervallumban (számjegyek, két állítás)</td><td>táblázat + algoritmus + eredmény</td></tr>
    <tr><td><b>2.</b></td><td>NUM_VEKT_GEN-nel generált vektor feldolgozása</td><td>táblázat + algoritmus + eredmény</td></tr>
    <tr><td><b>3.</b></td><td>Két vektor / mátrix sorainak rendezése / rendezés két kulccsal</td><td>táblázat + algoritmus + eredmény</td></tr>
    <tr><td><b>4.</b></td><td>Bináris keresőfa felépítése vagy „Huszár útja” az első visszalépésig</td><td>kitöltés</td></tr></table></div>
  <div class="section-title"><h3>Hogyan tanulj?</h3></div>
  <ol class="steps">
    <li>Nézd át a <a href="#pszeudo">pszeudokód-puskát</a> és a <a href="#seged">Segédszubrutinok</a> oldalt – ezt a fájlt a vizsgán is használhatod.</li>
    <li>Minden vizsgafeladatnál először próbáld meg egyedül, aztán nyisd ki a lépéseket egyenként. A helyes válasz bekerül a haladásodba (fent a sávban).</li>
    <li>Minden típusnál nyomj sok „🎲 Új gyakorló feladat”-ot, amíg rutinból megy.</li>
    <li>A végén írj <a href="#proba">próbavizsgát</a>.</li>
  </ol>
  <div class="callout blue"><span class="ci">💡</span><div><b>Fontos a vizsgán</b><br>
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
  <div class="tablewrap"><table class="ds"><tr><th>Jel</th><th>Jelentés</th></tr>
  <tr><td><code>DIV</code></td><td>egészosztás hányadosa: 17 DIV 5 = 3</td></tr>
  <tr><td><code>MOD</code></td><td>maradék: 17 MOD 5 = 2</td></tr>
  <tr><td><code>/</code></td><td>osztás, mindig valós eredmény</td></tr>
  <tr><td><code>= &lt;&gt; &lt; &gt; &lt;= &gt;=</code></td><td>összehasonlítás (logikai is: A1 &lt;&gt; A2 = kizáró vagy)</td></tr>
  <tr><td><code>AND OR NOT</code></td><td>logikai műveletek (rövidzáras kiértékelés)</td></tr>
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
    ['NUM_VEKT_GEN(A,N,TOL,IG,SEED)', 'N darab egész szám a [TOL,IG] intervallumból az A vektorba (NUM_VEKTOR).', 'NUM_VEKT_GEN(A, 80, 0, 5000, 2)', '2. feladat, körcikkek (2 hívás!), érdemjegyek'],
    ['NUM_MTX_GEN(A,N,M,TOL,IG,SEED)', 'N×M-es egész mátrix a [TOL,IG] intervallumból (NUM_MTX).', 'NUM_MTX_GEN(A, 5, 4, 1, 100, 3)', 'mátrixos feladatok'],
    ['STR_VEKT_GEN(A,N,HOSSZ,SEED)', 'N darab HOSSZ hosszú véletlen sztring (STR_VEKTOR).', 'STR_VEKT_GEN(NEPTUN, 100, 6, 1)', 'Neptun-kódok, nevek'],
    ['STR_MTX_GEN(A,N,M,HOSSZ,SEED)', 'N×M-es sztringmátrix (STR_MTX).', 'STR_MTX_GEN(A, 10, 5, 25, 1)', 'sztringmátrix rendezése'],
    ['STR_GEN(HOSSZ)', 'Egyetlen véletlen sztring a KARAKTEREK-ből (függvény, a fentiek hívják).', 'S <- STR_GEN(10)', 'közvetlenül ritkán kell'],
    ['NUM_VEKT_KI(A,N) · STR_VEKT_KI(A,N)', 'Vektor kiírása (számok egy sorba vesszővel; sztringek egymás alá).', 'NUM_VEKT_KI(A, N)', 'ellenőrzéshez hasznos'],
    ['NUM_MTX_KI(A,N,M,SZ) · STR_MTX_KI(A,N,M)', 'Mátrix kiírása (SZ: mezőszélesség).', 'STR_MTX_KI(A, 10, 5)', 'ellenőrzéshez hasznos'],
  ];
  return `<span class="eyebrow">Vizsgán használható segédlet</span><h2>Segédszubrutinok</h2><p class="lead">A vizsgán használható segédlet. Ezzel generálod a 2. és 3. feladat adatait – a saját programod csak meghívja.</p>
  <div class="callout"><span class="ci">🧰</span><div><b>Hogyan használd?</b><br>
  1. A vizsga elején töltsd le a <b>Segedszubrutinok.txt</b>-t az Asztalra.<br>
  2. A PszKodIDE-ben a fájl elején lévő <b>Konstans</b> és <b>Típus</b> részt, valamint a szükséges szubrutin(oka)t is használd – a saját programod ezeket hívja meg.<br>
  3. A saját táblázatodban a generált tömb típusa egyszerűen <code>NUM_VEKTOR</code>, <code>STR_VEKTOR</code>, <code>STR_MTX</code>… – ezeket nem kell újra definiálnod.<br>
  4. A paraméterek <b>sorrendje</b> számít! Pl. NUM_VEKT_GEN-nél: tömb, darab, alsó határ, felső határ, Seed.</div></div>
  <div class="tablewrap"><table class="ds"><tr><th>Szubrutin</th><th>Mit csinál</th><th>Példahívás</th><th>Mikor kell</th></tr>${subs.map(s => `<tr><td><code>${s[0]}</code></td><td>${s[1]}</td><td><code>${s[2]}</code></td><td>${s[3]}</td></tr>`).join('')}</table></div>
  <h3>Miért egyértelmű a „véletlen” eredmény?</h3>
  <p><code>RANDOMSEED(SEED)</code> beállítja a véletlengenerátor kezdőállapotát. Ugyanaz a Seed → mindig ugyanaz a számsorozat. Ezért kell pontosan a feladatban megadott Seed-et és sorrendet használni: ha pl. a sugarakat és a szögeket fordítva generálod, vagy egy plusz RANDOM hívás bekerül, más számokat kapsz.</p>
  <p>Fontos részlet: <code>A[I] <- RANDOM(DB)+TOL</code>, ahol <code>DB <- IG-TOL+1</code> – így az IG is előfordulhat. A sztringek karakterei a <code>KARAKTEREK</code> konstansból jönnek (${A.KARAKTEREK.length} karakter: kisbetűk, nagybetűk ékezettel, számjegyek, egyéb jelek).</p>
  <p>Az oldal a PszKodIDE-vel <b>bitre azonos</b> generátort használ (Delphi-féle lineáris kongruenciás generátor), ezért a <a href="#labor">Generátor-laborban</a> és a gyakorlófeladatokban ugyanazokat az adatokat látod, amiket a vizsgán kapnál.</p>
  <h3>A teljes fájl</h3><p><a href="Segedszubrutinok.txt" download>⬇ Segedszubrutinok.txt letöltése</a></p>${codeBlock(window.SEGED_TXT, 'Segedszubrutinok.txt')}`;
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
  4: ['4. feladat – keresőfa és huszár útja', 'Papíron végrehajtandó feladatok: pontosan követni kell a tanult algoritmust.', [['bst', 'Bináris keresőfa'], ['knight', 'Huszár útja']]],
};
function groupPage(g) {
  const [title, lead, kinds] = GROUP_INFO[g];
  const root = h('div');
  root.innerHTML = `<span class="eyebrow">${g}. vizsgafeladat-típus</span><h2>${(x => x[0].toUpperCase() + x.slice(1))(title.replace(/^\d\. feladat – /, ''))}</h2><p class="lead">${lead}</p><div class="section-title"><h3>A vizsgafeladatok megoldása</h3></div>`;
  A.EXAM.filter(e => e.group === g).forEach((e, i) => root.appendChild(anyCard(e.build(), { label: `Vizsga ${g}/${String.fromCharCode(97 + i)}`, examId: e.id })));
  root.appendChild(practicePanel(kinds, '🎯 Gyakorlás'));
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
    const tasks = [A.GEN.t1(rng), A.GEN.t2(rng), A.GEN.t3(rng), rng() < 0.5 ? A.GEN.bst(rng) : A.GEN.knight(rng)];
    const body = $('#pvBody'); body.innerHTML = '';
    const cards = tasks.map((t, i) => { const c = anyCard(t, { label: `${i + 1}. feladat` }); c.querySelectorAll('details').forEach(d => { d.open = false; }); body.appendChild(c); return c; });
    body.cards = cards; $('#pvScore').textContent = '';
    clearInterval(pvTimer); const t0 = Date.now(), LIM = 90 * 60;
    pvTimer = setInterval(() => { const s = Math.max(0, LIM - Math.floor((Date.now() - t0) / 1000)); $('#pvTime').textContent = `⏱ ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; if (!s) clearInterval(pvTimer); }, 1000);
  };
  $('#pvNew').onclick = () => start((Math.random() * 1e6) | 0);
  $('#pvLoad').onclick = () => start(+$('#pvSeed').value || 1);
  $('#pvEnd').onclick = () => { const cs = $('#pvBody').cards || []; const ok = cs.filter(c => c.check()).length; $('#pvScore').textContent = `${ok} / ${cs.length} feladat eredménye helyes`; clearInterval(pvTimer); };
  start((Math.random() * 1e6) | 0);
}

/* ---------- router ---------- */
const NAV = [
  ['Áttekintés'], ['home', 'Kezdőlap', '⌂'],
  ['Vizsgafeladatok'], ['f1', 'Megszámlálás', '1', 1], ['f2', 'Generált vektor', '2', 2], ['f3', 'Összetett feldolgozás', '3', 3], ['f4', 'Fa és huszár', '4', 4],
  ['Segédanyagok'], ['seged', 'Segédszubrutinok', 'S'], ['labor', 'Generátor-labor', '⚗'], ['pszeudo', 'Pszeudokód-puska', '{}'],
  ['Önellenőrzés'], ['proba', 'Próbavizsga', '⏱'],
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
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { b.textContent = 'Másolva ✓'; setTimeout(() => b.textContent = 'Másolás', 1400); }).catch(() => { b.textContent = 'Jelöld ki és másold'; });
});
function route() {
  const p = (location.hash || '#home').slice(1);
  const main = $('main'); main.innerHTML = '';
  clearInterval(pvTimer);
  if (/^f[1-4]$/.test(p)) main.appendChild(groupPage(+p[1]));
  else main.innerHTML = (PAGES[p] || PAGES.home)();
  if (p === 'labor') laborInit();
  if (p === 'proba') probaInit();
  document.querySelectorAll('nav.side a').forEach(a => a.classList.toggle('on', a.dataset.p === p || (!PAGES[p] && !/^f/.test(p) && a.dataset.p === 'home')));
  closeNav(); updateProgress(); window.scrollTo(0, 0);
}
function closeNav() { $('nav.side').classList.remove('open'); $('#scrim').classList.remove('open'); }
buildNav(); window.addEventListener('hashchange', route); route();
$('#menuBtn').onclick = () => { const o = $('nav.side').classList.toggle('open'); $('#scrim').classList.toggle('open', o); };
$('#scrim').onclick = closeNav;
})();
