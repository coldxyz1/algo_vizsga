/* ===================================================================
   algo_vizsga – számítási motor
   A PszKodIDE RANDOM / RANDOMSEED pontos utánzata (Delphi-féle LCG),
   a Segedszubrutinok.txt generátorai, valamint a feladattípusok
   paraméterezhető "építői" (szöveg + adatszerkezeti táblázat +
   pszeudokód + számított eredmény).
   =================================================================== */
(function (root) {
'use strict';

/* ---------- Véletlenszám-generátor (PszKodIDE = Delphi Random) ---------- */
class Rng {
  constructor(seed) { this.r = BigInt.asUintN(32, BigInt(seed)); }
  /* RANDOM(X): egész 0 és X-1 között */
  random(x) {
    this.r = BigInt.asUintN(32, this.r * 134775813n + 1n);
    return Number((this.r * BigInt(x)) >> 32n);
  }
}

/* ---------- Konstansok a Segedszubrutinok.txt-ből ---------- */
const KISBETUK  = 'aábcdeéfghiíjklmnoóöőpqrstuúüűvwxyz';
const NAGYBETUK = 'AÁBCDEÉFGHIÍJKLMNOÓÖŐPQRSTUÚÜŰVWXYZ';
const SZAMJEGYEK = '0123456789';
const EGYEB = "'!%$=<>()\\/[]#&@{}<,;:.?+-_";
const KARAKTEREK = KISBETUK + NAGYBETUK + SZAMJEGYEK + EGYEB;

/* ---------- A segédszubrutinok JS-megfelelői ---------- */
function NUM_VEKT_GEN(n, tol, ig, seed) {
  const g = new Rng(seed), db = ig - tol + 1, a = [];
  for (let i = 0; i < n; i++) a.push(g.random(db) + tol);
  return a;
}
function NUM_MTX_GEN(n, m, tol, ig, seed) {
  const g = new Rng(seed), db = ig - tol + 1, a = [];
  for (let i = 0; i < n; i++) { const r = []; for (let j = 0; j < m; j++) r.push(g.random(db) + tol); a.push(r); }
  return a;
}
function STR_GEN(g, hossz) {
  let st = '';
  for (let i = 0; i < hossz; i++) st += KARAKTEREK[g.random(KARAKTEREK.length)];
  return st;
}
function STR_VEKT_GEN(n, hossz, seed) {
  const g = new Rng(seed), a = [];
  for (let i = 0; i < n; i++) a.push(STR_GEN(g, hossz));
  return a;
}
function STR_MTX_GEN(n, m, hossz, seed) {
  const g = new Rng(seed), a = [];
  for (let i = 0; i < n; i++) { const r = []; for (let j = 0; j < m; j++) r.push(STR_GEN(g, hossz)); a.push(r); }
  return a;
}
/* sztring-összehasonlítás karakterkód szerint (mint a PszKodIDE-ben) */
const strLess = (a, b) => a < b;

/* ---------- segédek ---------- */
const fmt1 = x => (Math.round(x * 10 + 1e-9) / 10).toFixed(1).replace('.', ',');
const hu = x => String(x).replace('.', ',');
const rint = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function normAns(s) { return String(s).trim().replace(/\s+/g, '').replace('.', ',').toLowerCase(); }

/* =====================================================================
   1. FELADATTÍPUS – számlálás egy intervallumban
   ===================================================================== */
const DIGIT_CONDS = {
  allOdd:  { text: 'amelynek minden számjegye páratlan', bad: '(SZ MOD 10) MOD 2 = 0', badText: 'páros számjegyet találunk',
             js: n => [...String(n)].every(c => +c % 2 === 1) },
  allEven: { text: 'amelynek minden számjegye páros', bad: '(SZ MOD 10) MOD 2 = 1', badText: 'páratlan számjegyet találunk',
             js: n => [...String(n)].every(c => +c % 2 === 0) },
  noZero:  { text: 'amelynek egyik számjegye sem 0', bad: 'SZ MOD 10 = 0', badText: '0 számjegyet találunk',
             js: n => !String(n).includes('0') },
  noSeven: { text: 'amelyben nem szerepel a 7-es számjegy', bad: 'SZ MOD 10 = 7', badText: '7-es számjegyet találunk',
             js: n => !String(n).includes('7') },
};
const STATEMENTS = {
  odd:    { text: 'A szám páratlan.', pc: 'I MOD 2 = 1', js: n => n % 2 === 1 },
  even:   { text: 'A szám páros.', pc: 'I MOD 2 = 0', js: n => n % 2 === 0 },
  tens5:  { text: 'A szám tízes helyi értékén nem 5-ös számjegy áll.', pc: '(I DIV 10) MOD 10 <> 5', js: n => Math.floor(n / 10) % 10 !== 5 },
  tens0:  { text: 'A szám tízes helyi értékén 0 áll.', pc: '(I DIV 10) MOD 10 = 0', js: n => Math.floor(n / 10) % 10 === 0 },
  div3:   { text: 'A szám osztható 3-mal.', pc: 'I MOD 3 = 0', js: n => n % 3 === 0 },
  div7:   { text: 'A szám nem osztható 7-tel.', pc: 'I MOD 7 <> 0', js: n => n % 7 !== 0 },
  last4:  { text: 'A szám utolsó számjegye 4-nél nagyobb.', pc: 'I MOD 10 > 4', js: n => n % 10 > 4 },
  hund:   { text: 'A szám százas helyi értékén páros számjegy áll.', pc: '((I DIV 100) MOD 10) MOD 2 = 0', js: n => Math.floor(n / 100) % 10 % 2 === 0 },
};
const LOGIC = {
  exact: { text: 'pontosan az egyik igaz', pc: 'A1 <> A2', js: (a, b) => a !== b,
           why: 'Két logikai érték akkor különbözik (<>), ha pontosan az egyik igaz – ez a „kizáró vagy”.' },
  least: { text: 'legalább az egyik igaz', pc: 'A1 OR A2', js: (a, b) => a || b,
           why: 'Az OR akkor igaz, ha legalább az egyik állítás igaz (lehet mindkettő is).' },
  both:  { text: 'mindkettő igaz', pc: 'A1 AND A2', js: (a, b) => a && b,
           why: 'Az AND csak akkor igaz, ha mindkét állítás igaz.' },
  none:  { text: 'egyik sem igaz', pc: 'NOT A1 AND NOT A2', js: (a, b) => !a && !b,
           why: 'A NOT megfordítja az értéket; mindkettő tagadása akkor igaz, ha egyik állítás sem teljesül.' },
};

function buildDigits(p) {
  const c = DIGIT_CONDS[p.cond];
  let db = 0, examples = [];
  for (let i = p.tol; i <= p.ig; i++) if (c.js(i)) { db++; if (examples.length < 12) examples.push(i); }
  return {
    type: 't1', title: '1. feladat – számjegyek vizsgálata',
    text: `Hány olyan egész szám van a [${p.tol},${p.ig}] intervallumban, ${c.text}?`,
    consts: `TOL ${p.tol}\nIG ${p.ig}`,
    table: [
      ['Ciklusváltozó (a vizsgált szám)', 'I', 'Egész', 'M'],
      ['A szám még meg nem vizsgált része', 'SZ', 'Egész', 'M'],
      ['Megfelel-e a szám', 'JO', 'Logikai', 'M'],
      ['Megfelelő számok darabszáma', 'DB', 'Egész', 'M,O'],
    ],
    code:
`DB <- 0
for I <- TOL, IG
  SZ <- I
  JO <- igaz
  while (SZ > 0) AND JO
    if ${c.bad}
      JO <- hamis
    else
      SZ <- SZ DIV 10
  if JO
    DB <- DB + 1
Ki: DB`,
    steps: [
      `<b>Mit kell csinálni?</b> Végig kell menni az összes egész számon ${p.tol}-tól ${p.ig}-ig (for ciklus), és meg kell számolni azokat, amelyekre a feltétel teljesül. Ez a <i>megszámlálás</i> tétele: <code>DB</code> induljon 0-ról, és minden jó számnál nőjön 1-gyel.`,
      `<b>Hogyan kapjuk meg a számjegyeket?</b> Az utolsó számjegy: <code>SZ MOD 10</code> (10-zel osztás maradéka). Az utolsó számjegy „levágása”: <code>SZ DIV 10</code> (egészosztás). Pl. 4567 → MOD 10 = 7, DIV 10 = 456.`,
      `<b>Miért nem I-t daraboljuk?</b> Mert I a ciklusváltozó – ha módosítanánk, elrontanánk a ciklust. Ezért egy másolatot (<code>SZ</code>) bontunk szét.`,
      `<b>Eldöntés tétele:</b> <code>JO</code> kezdetben igaz. A while addig fut, amíg van még számjegy (<code>SZ > 0</code>) <i>és</i> még nem találtunk rosszat. Ha ${c.badText}, <code>JO</code> hamis lesz és a ciklus azonnal leáll (nem kell tovább nézni).`,
      `<b>Számolás:</b> ha a while után <code>JO</code> még mindig igaz, minden számjegy megfelelt → <code>DB <- DB + 1</code>.`,
      `<b>Eredmény:</b> a PszKodIDE-ben futtatva a kiírt érték <b>${db}</b>. (Néhány jó szám az elejéről: ${examples.join(', ')}…)`,
    ],
    answer: String(db), answerKind: 'int',
  };
}

function buildStatements(p) {
  const s1 = STATEMENTS[p.s1], s2 = STATEMENTS[p.s2], L = LOGIC[p.logic];
  let db = 0, cnt = { tt: 0, tf: 0, ft: 0, ff: 0 };
  for (let i = p.tol; i <= p.ig; i++) {
    const a = s1.js(i), b = s2.js(i);
    cnt[(a ? 't' : 'f') + (b ? 't' : 'f')]++;
    if (L.js(a, b)) db++;
  }
  const total = p.ig - p.tol + 1;
  return {
    type: 't1', title: '1. feladat – két állítás',
    text: `Hány olyan egész szám van a [${p.tol}, ${p.ig}] intervallumban, amelyre az alábbi két állítás ${p.logic === 'both' ? 'mindegyike igaz' : p.logic === 'none' ? 'egyike sem igaz' : 'közül ' + L.text}?<br><br><b>1. ÁLLÍTÁS:</b> ${s1.text}<br><b>2. ÁLLÍTÁS:</b> ${s2.text}`,
    consts: `TOL ${p.tol}\nIG ${p.ig}`,
    table: [
      ['Ciklusváltozó (a vizsgált szám)', 'I', 'Egész', 'M'],
      ['Az 1. állítás igazsága', 'A1', 'Logikai', 'M'],
      ['A 2. állítás igazsága', 'A2', 'Logikai', 'M'],
      ['Megfelelő számok darabszáma', 'DB', 'Egész', 'M,O'],
    ],
    code:
`DB <- 0
for I <- TOL, IG
  A1 <- ${s1.pc}
  A2 <- ${s2.pc}
  if ${L.pc}
    DB <- DB + 1
Ki: DB`,
    steps: [
      `<b>Megszámlálás:</b> for ciklussal végigmegyünk ${p.tol}-tól ${p.ig}-ig (${total} szám), és <code>DB</code>-ben számoljuk a megfelelőket.`,
      `<b>Állítások logikai változóba:</b> egy összehasonlítás eredménye maga is logikai érték, ezért közvetlenül értékül adható: <code>A1 <- ${s1.pc}</code>, <code>A2 <- ${s2.pc}</code>.`,
      `<b>Számjegy kiemelése:</b> tízes helyi érték = <code>(I DIV 10) MOD 10</code> (pl. 457 DIV 10 = 45, 45 MOD 10 = 5). Százas: <code>(I DIV 100) MOD 10</code>. Paritás: <code>I MOD 2</code>.`,
      `<b>A feltétel („${L.text}”):</b> <code>${L.pc}</code>. ${L.why}`,
      `<b>Ellenőrzés kézzel (igaz–hamis táblázat):</b> mindkettő igaz: ${cnt.tt}, csak az 1.: ${cnt.tf}, csak a 2.: ${cnt.ft}, egyik sem: ${cnt.ff} (összesen ${total}).`,
      `<b>Eredmény:</b> <b>${db}</b>.`,
    ],
    answer: String(db), answerKind: 'int',
  };
}

/* =====================================================================
   2. FELADATTÍPUS – NUM_VEKT_GEN + statisztika
   ===================================================================== */
const AGG = {
  avg:   { word: 'átlagát', id: 'ATLAG' },
  sum:   { word: 'összegét', id: 'OSSZ' },
  count: { word: 'darabszámát', id: 'DB' },
  max:   { word: 'legnagyobb értékét', id: 'MAX' },
  min:   { word: 'legkisebb értékét', id: 'MIN' },
};
/* ---- PszKodIDE-biztos nevek: a Segedszubrutinok.txt azonosítóit (A, N, M, TOL, IG, SEED, DB, I, J, HOSSZ, ST, SZ) NEM használjuk ---- */
function buildVector(p) {
  const a = NUM_VEKT_GEN(p.n, p.tol, p.ig, p.seed);
  const rel = p.rel === '>' ? 'nagyobb' : p.rel === '<' ? 'kisebb' : p.rel === '>=' ? 'nagyobb vagy egyenlő' : 'kisebb vagy egyenlő';
  const test = { '>': x => x > p.thr, '<': x => x < p.thr, '>=': x => x >= p.thr, '<=': x => x <= p.thr }[p.rel];
  const sel = a.filter(test);
  const sum = sel.reduce((s, x) => s + x, 0);
  let answer, ak = 'int', code, table;
  const head = `NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)`;
  const base = [['A generált számok', 'T', 'NUM_VEKTOR', 'M'], ['Ciklusváltozó', 'K', 'Egész', 'M']];
  if (p.agg === 'avg') {
    answer = sel.length ? fmt1(sum / sel.length) : '-'; ak = 'real1';
    table = [...base, ['A feltételnek megfelelő elemek összege', 'OSSZ', 'Egész', 'M'], ['A feltételnek megfelelő elemek száma', 'SZAML', 'Egész', 'M'], ['Az átlag', 'ATLAG', 'Valós', 'M,O']];
    code = `${head}
OSSZ <- 0
SZAML <- 0
for K <- 1, DARAB
  if T[K] ${p.rel} HATAR
    OSSZ <- OSSZ + T[K]
    SZAML <- SZAML + 1
if SZAML > 0
  ATLAG <- OSSZ / SZAML
  Ki: VSTR(ATLAG, 1)
else
  Ki: "Nincs ilyen elem!"`;
  } else if (p.agg === 'sum') {
    answer = String(sum);
    table = [...base, ['A feltételnek megfelelő elemek összege', 'OSSZ', 'Egész', 'M,O']];
    code = `${head}
OSSZ <- 0
for K <- 1, DARAB
  if T[K] ${p.rel} HATAR
    OSSZ <- OSSZ + T[K]
Ki: OSSZ`;
  } else if (p.agg === 'count') {
    answer = String(sel.length);
    table = [...base, ['A feltételnek megfelelő elemek száma', 'SZAML', 'Egész', 'M,O']];
    code = `${head}
SZAML <- 0
for K <- 1, DARAB
  if T[K] ${p.rel} HATAR
    SZAML <- SZAML + 1
Ki: SZAML`;
  } else {
    const isMax = p.agg === 'max', id = isMax ? 'MAX' : 'MIN';
    answer = sel.length ? String(isMax ? Math.max(...sel) : Math.min(...sel)) : '-';
    table = [...base, ['Találtunk-e már megfelelő elemet', 'VAN', 'Logikai', 'M'], [isMax ? 'A legnagyobb megfelelő elem' : 'A legkisebb megfelelő elem', id, 'Egész', 'M,O']];
    code = `${head}
VAN <- hamis
for K <- 1, DARAB
  if T[K] ${p.rel} HATAR
    if NOT VAN
      ${id} <- T[K]
      VAN <- igaz
    else
      if T[K] ${isMax ? '>' : '<'} ${id}
        ${id} <- T[K]
if VAN
  Ki: ${id}
else
  Ki: "Nincs ilyen elem!"`;
  }
  const aggStep = {
    avg: `<b>Átlag:</b> két dolgot gyűjtünk egyszerre – az összeget (<code>OSSZ</code>) és a darabszámot (<code>SZAML</code>). A végén <code>ATLAG <- OSSZ / SZAML</code>; a „/” osztás eredménye valós. A <code>VSTR(ATLAG, 1)</code> egy tizedesre kerekítve írja ki (ponttal – a beadásnál vesszőre cseréld!). Nullával osztás ellen védekezünk (<code>if SZAML > 0</code>).`,
    sum: `<b>Összegzés tétele:</b> <code>OSSZ</code> 0-ról indul, minden megfelelő elemnél hozzáadjuk az elemet.`,
    count: `<b>Megszámlálás tétele:</b> <code>SZAML</code> 0-ról indul, minden megfelelő elemnél 1-gyel nő.`,
    max: `<b>Feltételes maximumkeresés:</b> nem indulhatunk T[1]-ről, mert lehet, hogy az nem felel meg. A <code>VAN</code> jelző mutatja, találtunk-e már megfelelőt. Az összehasonlítás egy <b>külön if</b>-be kerül az else alá, mert a PszKodIDE a logikai kifejezések minden részét kiértékeli – így sosem hasonlítunk egy még üres MAX-szal.`,
    min: `<b>Feltételes minimumkeresés:</b> nem indulhatunk T[1]-ről, mert lehet, hogy az nem felel meg. A <code>VAN</code> jelző mutatja, találtunk-e már megfelelőt. Az összehasonlítás egy <b>külön if</b>-be kerül az else alá, mert a PszKodIDE a logikai kifejezések minden részét kiértékeli – így sosem hasonlítunk egy még üres MIN-nel.`,
  }[p.agg];
  return {
    type: 't2', title: '2. feladat – generált vektor feldolgozása',
    text: `A NUM_VEKT_GEN szubrutin segítségével generáljon ${p.n} darab egész számot a [${p.tol},${p.ig}] intervallumban ${p.seed}-${sfx(p.seed)} Seed értékkel, majd határozza meg a generált adatokra a ${p.thr}-${p.thr % 1000 === 0 ? 'nél' : 'nál'} ${rel} értékű adatok ${AGG[p.agg].word}!` + (p.agg === 'avg' ? '<br><br><span class="tag red">FONTOS</span> Az eredményt egy tizedesjegyre kerekítve adja meg!' : ''),
    consts: `DARAB ${p.n}\nALSO ${p.tol}\nFELSO ${p.ig}\nTSEED ${p.seed}\nHATAR ${p.thr}`,
    seged: true, table, code,
    steps: [
      `<b>Generálás a segédletből:</b> a NUM_VEKT_GEN fejléce <code>NUM_VEKT_GEN(A,N,TOL,IG,SEED)</code> – ezek a <i>szubrutin saját</i> paraméternevei. Mi a saját neveinkkel hívjuk: <code>NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)</code>. A sorrend a fontos: tömb, darab, alsó határ, felső határ, Seed. A <code>NUM_VEKTOR</code> típus a segédletben már létezik.`,
      `<b>Miért nem A, N, I, DB?</b> Mert ezek a nevek már szerepelnek a Segedszubrutinok.txt szubrutinjaiban, és a PszKodIDE-ben egy névnek egyedinek kell lennie. Ezért a saját változóink: T (tömb), K (ciklusváltozó), SZAML (számláló).`,
      `<b>Miért mindig ugyanaz a „véletlen”?</b> A <code>RANDOMSEED(SEED)</code> rögzíti a generátor kezdőállapotát, így ugyanazzal a Seed-del mindig ugyanazt a sorozatot kapjuk – ezért van egyértelmű helyes válasz.`,
      `<b>Szűrés:</b> for ciklussal végigmegyünk T[1]..T[DARAB]-on, és csak a <code>T[K] ${p.rel} ${p.thr}</code> elemekkel foglalkozunk.`,
      aggStep,
      `<b>Futtatás:</b> a feltételnek ${sel.length} elem felel meg, összegük ${sum}.` + (p.agg === 'avg' ? ` Átlag = ${sum} / ${sel.length} = ${(sel.length ? sum / sel.length : 0).toFixed(4).replace('.', ',')}… → a PszKodIDE kiírja: ${sel.length ? (Math.round(sum / sel.length * 10) / 10).toFixed(1) : '-'} → beadva: <b>${answer}</b> (tizedesvesszővel!).` : ` Eredmény: <b>${answer}</b>.`),
    ],
    data: { kind: 'vec', a, hl: a.map(test) },
    answer, answerKind: ak,
  };
}

function buildCircles(p) {
  const PI = 3.1415;
  const r = NUM_VEKT_GEN(p.n, p.rtol, p.rig, p.rseed), s = NUM_VEKT_GEN(p.n, p.stol, p.sig, p.sseed);
  const isArea = p.what === 'area';
  let tot = 0; const rows = [];
  for (let i = 0; i < p.n; i++) {
    const v = isArea ? r[i] * r[i] * PI * s[i] / 360 : 2 * r[i] * PI * s[i] / 360 + 2 * r[i];
    tot += v; rows.push([i + 1, r[i], s[i], v.toFixed(3).replace('.', ',')]);
  }
  const avg = tot / p.n;
  const word = isArea ? 'területeinek' : 'kerületeinek';
  const v = isArea ? 'TER' : 'KER';
  const formula = isArea ? 'R[K]*R[K]*PI*SZOG[K]/360' : '2*R[K]*PI*SZOG[K]/360 + 2*R[K]';
  return {
    type: 't3', title: '3. feladat – körcikkek',
    text: `A NUM_VEKT_GEN szubrutin segítségével generáljon ${p.n} db körcikket úgy, hogy a körcikkek sugarai az [${p.rtol},${p.rig}] intervallumba, a körcikkek középponti szögei pedig az [${p.stol},${p.sig}] intervallumba essenek (azaz a szögek fokban adottak)! A sugarakat ${p.rseed}-${sfx(p.rseed)}, a szögeket ${p.sseed}-${sfx(p.sseed)} Seed értékkel generálja! Határozza meg a körcikkek ${word} átlagát!<br><br><span class="tag red">FONTOS</span> A számoláshoz szükséges Pi érték 3.1415 legyen! Az eredményt egy tizedesjegyre kerekítve adja meg!` +
      (isArea ? '' : '<br><span class="tag">SEGÍTSÉG</span> A körcikk kerületének meghatározásához először számítsa ki a teljes kör kerületét (2·r·PI)! Ezután arányosítással határozza meg a körív hosszát, figyelembe véve, hogy a teljes körhöz 360 fok tartozik! A körív hosszához adja hozzá a sugarakat is!'),
    consts: `DARAB ${p.n}\nPI 3.1415\nRALSO ${p.rtol}\nRFELSO ${p.rig}\nRSEED ${p.rseed}\nSZALSO ${p.stol}\nSZFELSO ${p.sig}\nSZSEED ${p.sseed}`,
    seged: true,
    table: [
      ['A körcikkek sugarai', 'R', 'NUM_VEKTOR', 'M'],
      ['A körcikkek középponti szögei (fokban)', 'SZOG', 'NUM_VEKTOR', 'M'],
      [isArea ? 'Az aktuális körcikk területe' : 'Az aktuális körcikk kerülete', v, 'Valós', 'M'],
      [isArea ? 'A területek összege' : 'A kerületek összege', 'OSSZ', 'Valós', 'M'],
      [isArea ? 'A területek átlaga' : 'A kerületek átlaga', 'ATLAG', 'Valós', 'M,O'],
      ['Ciklusváltozó', 'K', 'Egész', 'M'],
    ],
    code:
`NUM_VEKT_GEN(R, DARAB, RALSO, RFELSO, RSEED)
NUM_VEKT_GEN(SZOG, DARAB, SZALSO, SZFELSO, SZSEED)
OSSZ <- 0
for K <- 1, DARAB
  ${v} <- ${formula}
  OSSZ <- OSSZ + ${v}
ATLAG <- OSSZ / DARAB
Ki: VSTR(ATLAG, 1)`,
    steps: [
      `<b>Két külön generálás:</b> a sugarak és a szögek külön Seed-del készülnek, ezért <b>két</b> NUM_VEKT_GEN hívás kell, két külön vektorba (R és SZOG). Az azonos indexű elemek tartoznak össze: R[K] és SZOG[K] együtt adják a K. körcikket. (Mindkét szubrutin a saját Seed-jével indítja újra a véletlengenerátort, ezért a két hívás sorrendje mindegy.)`,
      isArea
        ? `<b>Terület arányosítással:</b> a teljes kör területe r²·π, ennek α/360 része a körcikk: <code>R[K]*R[K]*PI*SZOG[K]/360</code>.`
        : `<b>Kerület arányosítással:</b> a teljes kör kerülete 2·r·π; a körív ennek α/360 része: 2·r·π·α/360. A körcikk kerülete = körív + a két sugár: <code>2*R[K]*PI*SZOG[K]/360 + 2*R[K]</code>. (Ne felejtsd el a 2·r-t!)`,
      `<b>Saját konstansok:</b> a PI-t konstansként vesszük fel (3.1415 – tizedes<b>ponttal</b>!). A határokat és Seed-eket is konstansba tesszük, olyan nevekkel, amelyek nem ütköznek a segédlet neveivel (TOL, IG, SEED foglalt!).`,
      `<b>Átlag:</b> összegzés tétele + a végén osztás DARAB-bal (itt minden elem számít, nincs szűrés). Mivel osztunk és π-vel szorzunk, a KER, OSSZ, ATLAG mind <b>Valós</b>.`,
      `<b>Futtatás:</b> összeg ≈ ${tot.toFixed(3).replace('.', ',')}, átlag ≈ ${avg.toFixed(4).replace('.', ',')} → <code>VSTR(ATLAG, 1)</code> kiírja: ${(Math.round(avg * 10) / 10).toFixed(1)} → beadva: <b>${fmt1(avg)}</b>.`,
    ],
    data: { kind: 'table', head: ['K', 'R[K]', 'SZOG[K]', v], rows },
    answer: fmt1(avg), answerKind: 'real1',
  };
}

function sfx(n) { /* Seed rag: 1-es, 2-es, 20-as, 30-as ... */
  const map = { 0: 'ás', 1: 'es', 2: 'es', 3: 'as', 4: 'es', 5: 'ös', 6: 'os', 7: 'es', 8: 'as', 9: 'es' };
  if (n % 10 !== 0) return map[n % 10];
  if (n % 100 === 0) return n % 1000 === 0 ? 'es' : 'as';
  return { 10: 'es', 20: 'as', 30: 'as', 40: 'es', 50: 'es', 60: 'as', 70: 'es', 80: 'as', 90: 'es' }[n % 100] || 'as';
}

/* Hallgatói átlagok jegymátrixból (0 = nem tanulja; ha van 1-es, az átlag 1) */
function buildGrades(p) {
  const T = NUM_MTX_GEN(p.n, p.m, p.tol, p.ig, p.seed);
  const rows = T.map((r, i) => {
    const nz = r.filter(x => x !== 0), has1 = r.includes(1);
    const atl = has1 ? 1 : nz.length ? nz.reduce((a, b) => a + b, 0) / nz.length : 0;
    return { i: i + 1, r, has1, sum: nz.reduce((a, b) => a + b, 0), db: nz.length, atl };
  });
  const tot = rows.reduce((a, x) => a + x.atl, 0), res = tot / p.n;
  const f4 = x => (Math.round(x * 10000) / 10000).toString().replace('.', ',');
  return {
    type: 't3', title: '3. feladat – hallgatói átlagok mátrixból',
    text: `A NUM_MTX_GEN szubrutin segítségével generáljon egy ${p.n} soros, ${p.m} oszlopos mátrixot a [${p.tol}, ${p.ig}] intervallumba eső egész számokkal, ${p.seed}-${sfx(p.seed)} Seed értékkel! Minden sor egy hallgatóhoz, minden oszlop egy tantárgyhoz tartozik. A 0 azt jelenti, hogy a hallgató az adott tárgyat nem tanulja. Számítsa ki minden hallgató átlagát! Ha a hallgató bármelyik tárgyból 1-est kapott, az átlaga 1. Egyébként az átlaga a nullától különböző érdemjegyeinek számtani átlaga. Mennyi a ${p.n} hallgatói átlag számtani átlaga?<br><br><span class="tag red">FONTOS</span> A hallgatói átlagokat a további számításhoz kerekítés nélkül használja! A végeredményt egy tizedesjegyre kerekítve adja meg!`,
    consts: `SOROK ${p.n}\nOSZLOPOK ${p.m}\nALSO ${p.tol}\nFELSO ${p.ig}\nTSEED ${p.seed}`,
    seged: true,
    table: [['A generált jegymátrix', 'T', 'NUM_MTX', 'M'], ['Sorindex (hallgató)', 'S', 'Egész', 'M'], ['Oszlopindex (tantárgy)', 'O', 'Egész', 'M'],
      ['Volt-e 1-ese a hallgatónak', 'VAN1', 'Logikai', 'M'], ['A hallgató nem 0 jegyeinek összege', 'SOSSZ', 'Egész', 'M'], ['A hallgató nem 0 jegyeinek száma', 'SDB', 'Egész', 'M'],
      ['Egy hallgató átlaga', 'ATL', 'Valós', 'M'], ['A hallgatói átlagok összege', 'OSSZES', 'Valós', 'M'], ['A végeredmény', 'VEGSO', 'Valós', 'M,O']],
    code: `NUM_MTX_GEN(T, SOROK, OSZLOPOK, ALSO, FELSO, TSEED)
OSSZES <- 0
for S <- 1, SOROK
  VAN1 <- hamis
  SOSSZ <- 0
  SDB <- 0
  for O <- 1, OSZLOPOK
    if T[S,O] = 1
      VAN1 <- igaz
    if T[S,O] <> 0
      SOSSZ <- SOSSZ + T[S,O]
      SDB <- SDB + 1
  if VAN1
    ATL <- 1
  else
    ATL <- SOSSZ / SDB
  OSSZES <- OSSZES + ATL
VEGSO <- OSSZES / SOROK
Ki: VSTR(VEGSO, 1)`,
    steps: [
      `<b>Generálás:</b> a segédlet fejléce <code>NUM_MTX_GEN(A,N,M,TOL,IG,SEED)</code>. A sorrend: mátrix, sorok, oszlopok, alsó határ, felső határ, Seed. Mi a saját neveinkkel hívjuk: <code>NUM_MTX_GEN(T, SOROK, OSZLOPOK, ALSO, FELSO, TSEED)</code>.`,
      `<b>A trükk:</b> minden hallgatónál (sornál) három dolgot számolsz külön: volt-e 1-ese (<code>VAN1</code>), mennyi a nem 0 jegyeinek összege (<code>SOSSZ</code>), és hány nem 0 jegye van (<code>SDB</code>). Ezeket <b>minden sor elején nullázod</b>, különben az előző hallgató adata benne maradna.`,
      `<b>Belső ciklus (tárgyak):</b> ha a jegy 1, megjegyzed (<code>VAN1 <- igaz</code>). Ha a jegy nem 0, hozzáadod az összeghez, és eggyel növeled a darabszámot. A két <code>if</code> külön áll, mert egy 1-es egyszerre 1-es és nem 0 is.`,
      `<b>A sor végén jön ki a hallgató átlaga:</b> ha volt 1-ese, az átlag 1, különben <code>SOSSZ / SDB</code>. Ezt kerekítés nélkül adod hozzá az <code>OSSZES</code>-hez.`,
      `<b>A végén</b> <code>VEGSO <- OSSZES / SOROK</code>, és a <code>VSTR(VEGSO, 1)</code> egy tizedesre kerekítve írja ki. A PszKodIDE ponttal írja, beadáskor tizedesvesszőt használj.`,
      `<b>Futtatás:</b> ${rows.filter(r => r.has1).length} hallgatónak van 1-ese (átlaguk 1). Az átlagok összege ${f4(tot)}, ezt osztod ${p.n}-zel: ${f4(res)} → beadva: <b>${fmt1(res)}</b>.`,
    ],
    data: { kind: 'table', head: ['Hallgató', ...Array.from({ length: p.m }, (_, j) => `${j + 1}. tárgy`), 'Van 1-ese?', 'Átlag'],
      rows: rows.map(x => [x.i + '.', ...x.r, x.has1 ? 'igen' : 'nem', x.has1 ? '1' : `${x.sum}/${x.db} = ${f4(x.atl)}`]) },
    answer: fmt1(res), answerKind: 'real1',
  };
}

function buildMatrix(p) {
  const A = STR_MTX_GEN(p.n, p.m, p.len, p.seed);
  const orig = A.map(r => r.slice());
  const B = A.map(r => r.slice());
  for (let i = 0; i < p.n - 1; i++)
    for (let j = p.n - 1; j > i; j--) {
      const less = p.dir === 'asc' ? strLess(B[j][p.col - 1], B[j - 1][p.col - 1]) : strLess(B[j - 1][p.col - 1], B[j][p.col - 1]);
      if (less) { const t = B[j]; B[j] = B[j - 1]; B[j - 1] = t; }
    }
  const ans = B[p.row - 1][p.ocol - 1].slice(0, p.k);
  return {
    type: 't3', title: '3. feladat – sztringmátrix rendezése',
    text: `A STR_MTX_GEN szubrutin segítségével generáljon egy ${p.n} soros és ${p.m} oszlopos, ${p.len} karakter hosszú sztringeket tartalmazó mátrixot ${p.seed}-${sfx(p.seed)} Seed értékkel, majd rendezze a mátrix sorait a ${p.col}. oszlop szerint ${p.dir === 'asc' ? 'növekvő' : 'csökkenő'} sorrendbe! Adja meg az első ${p.k} db karakterét annak a sztringnek, amelyik az így előállt mátrix ${p.row}. sorának ${p.ocol}. oszlopába került!`,
    consts: `SOROK ${p.n}\nOSZLOPOK ${p.m}\nSZHOSSZ ${p.len}\nTSEED ${p.seed}\nRENDOSZ ${p.col}`,
    seged: true,
    table: [
      ['A generált mátrix', 'T', 'STR_MTX', 'M'],
      ['Csere segédváltozója', 'CS', 'STR_ELEM', 'M'],
      ['Külső ciklusváltozó', 'K', 'Egész', 'M'],
      ['Belső ciklusváltozó', 'L', 'Egész', 'M'],
      ['Oszlopindex a sorcseréhez', 'P', 'Egész', 'M'],
    ],
    code:
`STR_MTX_GEN(T, SOROK, OSZLOPOK, SZHOSSZ, TSEED)
/* Buborékrendezés a RENDOSZ. oszlop szerint, ${p.dir === 'asc' ? 'növekvő' : 'csökkenő'} sorrendben */
for K <- 1, SOROK-1
  for L <- SOROK, K+1, -1
    if T[L,RENDOSZ] ${p.dir === 'asc' ? '<' : '>'} T[L-1,RENDOSZ]
      /* A teljes sorok cseréje */
      for P <- 1, OSZLOPOK
        CS <- T[L,P]
        T[L,P] <- T[L-1,P]
        T[L-1,P] <- CS
Ki: COPY(T[${p.row},${p.ocol}], 1, ${p.k})`,
    steps: [
      `<b>Generálás:</b> <code>STR_MTX_GEN(T, SOROK, OSZLOPOK, SZHOSSZ, TSEED)</code> – egy hívás feltölti a ${p.n}×${p.m}-es mátrixot ${p.len} hosszú véletlen sztringekkel. A típusok (STR_MTX, STR_ELEM) a segédletből jönnek. (A, N, M, HOSSZ, SEED, I, J foglalt nevek a segédletben, ezért T, SOROK, OSZLOPOK, SZHOSSZ, TSEED, K, L a saját neveink.)`,
      `<b>Mi a „sorok rendezése oszlop szerint”?</b> A sorokat úgy rakjuk sorba, hogy a ${p.col}. oszlop értékei ${p.dir === 'asc' ? 'növekvők' : 'csökkenők'} legyenek – de a sorok <i>egyben</i> mozognak: ha két sort cserélünk, mind az ${p.m} elemüket cserélni kell (belső <code>for P</code> ciklus).`,
      `<b>Buborékrendezés (a gyakorlatok formája):</b> <code>for K <- 1, SOROK-1</code>, belül <code>for L <- SOROK, K+1, -1</code> (visszafelé), és a szomszédos L. és L−1. sort hasonlítjuk. Így minden menetben a legkisebb${p.dir === 'asc' ? '' : ' (csökkenőnél a legnagyobb)'} elem „felbuborékol” a K. helyre.`,
      `<b>Sztringek összehasonlítása:</b> a &lt; és &gt; sztringekre is működik, karakterkód szerint balról jobbra (a nagybetűk a kisbetűk előtt vannak, az ékezetes betűk a végén).`,
      `<b>Az eredmény kiolvasása:</b> <code>COPY(T[${p.row},${p.ocol}], 1, ${p.k})</code> – a sztring első ${p.k} karaktere (COPY(sztring, kezdőpozíció, hossz)).`,
      `<b>Eredmény:</b> a rendezett mátrix ${p.row}. sorának ${p.ocol}. eleme: <code>${esc(B[p.row - 1][p.ocol - 1])}</code> → <b>${esc(ans)}</b>. Figyelj a kis- és nagybetűkre, valamint a 0 (nulla) és O (betű) különbségére!`,
    ],
    data: { kind: 'mtx', before: orig, after: B, col: p.col, row: p.row, ocol: p.ocol },
    answer: ans, answerKind: 'str',
  };
}

function buildNeptun(p) {
  const nep = STR_VEKT_GEN(p.n, p.len, p.nseed), jegy = NUM_VEKT_GEN(p.n, 1, 5, p.jseed);
  const idx = nep.map((_, i) => i);
  for (let i = 0; i < p.n - 1; i++)
    for (let j = p.n - 1; j > i; j--) {
      const a = idx[j], b = idx[j - 1];
      if (jegy[a] > jegy[b] || (jegy[a] === jegy[b] && strLess(nep[a], nep[b]))) { idx[j] = b; idx[j - 1] = a; }
    }
  const ans = nep[idx[p.pos - 1]];
  const counts = [5, 4, 3, 2, 1].map(g => [g, jegy.filter(x => x === g).length]);
  return {
    type: 't3', title: '3. feladat – rendezés két kulcs szerint (Neptun)',
    text: `Egy hallgatói nyilvántartásban ${p.n} hallgató szerepel. Mindenkinek két adata van, az egyik a Neptun kód, a másik egy érdemjegy. Az adatokat véletlenszerűen generáljuk. A Neptun kódokat a STR_VEKT_GEN szubrutinnal (${p.n} db, ${p.len} karakter hosszú sztring, ${p.nseed}-${sfx(p.nseed)} Seed értékkel), az érdemjegyeket a NUM_VEKT_GEN szubrutinnal (${p.n} db egész szám 1-től 5-ig, ${p.jseed}-${sfx(p.jseed)} Seed értékkel)! A generált adatokat összetartozóknak tekintve (azaz pl. a tömbök első elemei az első hallgató két adata), készítsen olyan rendezett listát, amely az érdemjegyek szerint csökkenő, azon belül (azaz azonos jegyek esetén) pedig Neptun kódok szerint növekvő! Adja meg az így keletkezett lista ${p.pos}. helyére került hallgató Neptun kódját!`,
    consts: `DARAB ${p.n}\nKODHOSSZ ${p.len}\nNSEED ${p.nseed}\nJEGYALSO 1\nJEGYFELSO 5\nJSEED ${p.jseed}\nHELY ${p.pos}`,
    seged: true,
    table: [
      ['A hallgatók Neptun kódjai', 'NEPTUN', 'STR_VEKTOR', 'M,O'],
      ['A hallgatók érdemjegyei', 'JEGY', 'NUM_VEKTOR', 'M'],
      ['Csere segédváltozója (kód)', 'CSN', 'STR_ELEM', 'M'],
      ['Csere segédváltozója (jegy)', 'CSJ', 'Egész', 'M'],
      ['Külső ciklusváltozó', 'K', 'Egész', 'M'],
      ['Belső ciklusváltozó', 'L', 'Egész', 'M'],
    ],
    code:
`STR_VEKT_GEN(NEPTUN, DARAB, KODHOSSZ, NSEED)
NUM_VEKT_GEN(JEGY, DARAB, JEGYALSO, JEGYFELSO, JSEED)
/* Buborékrendezés: jegy szerint csökkenő, azon belül Neptun szerint növekvő */
for K <- 1, DARAB-1
  for L <- DARAB, K+1, -1
    if (JEGY[L] > JEGY[L-1]) OR ((JEGY[L] = JEGY[L-1]) AND (NEPTUN[L] < NEPTUN[L-1]))
      /* Az összetartozó adatokat együtt cseréljük */
      CSJ <- JEGY[L]
      JEGY[L] <- JEGY[L-1]
      JEGY[L-1] <- CSJ
      CSN <- NEPTUN[L]
      NEPTUN[L] <- NEPTUN[L-1]
      NEPTUN[L-1] <- CSN
Ki: NEPTUN[HELY]`,
    steps: [
      `<b>Két generálás, két tömb:</b> a kódok STR_VEKT_GEN-nel (STR_VEKTOR), a jegyek NUM_VEKT_GEN-nel (NUM_VEKTOR, 1-től 5-ig) készülnek. A K. hallgató adatai: NEPTUN[K] és JEGY[K] – ezek „összetartoznak”.`,
      `<b>Két rendezési kulcs:</b> elsődleges a jegy (csökkenő), másodlagos a Neptun kód (növekvő). Az L. elem akkor kerüljön az L−1. elé, ha <i>nagyobb a jegye</i>, VAGY <i>ugyanakkora a jegye és kisebb a kódja</i>.`,
      `<b>Együtt cserélünk!</b> Ha csak a jegyeket cserélnénk, a kódok „elválnának” a jegyüktől. Ezért mindkét tömbben cserélünk (két segédváltozóval, mert a típusuk különböző).`,
      `<b>Egy sorba írd a feltételt</b> és tegyél zárójeleket: <code>(JEGY[L] > JEGY[L-1]) OR ((JEGY[L] = JEGY[L-1]) AND (NEPTUN[L] < NEPTUN[L-1]))</code>. Itt a teljes kiértékelés nem gond, mert minden index érvényes.`,
      `<b>Ellenőrzés:</b> a jegyek eloszlása: ${counts.map(([g, c]) => `${g}-es: ${c} db`).join(', ')}. A ${p.pos}. hely ${(() => { let acc = 0; for (const [g, c] of counts) { if (p.pos <= acc + c) return `a ${g}-es jegyűek között van (${p.pos - acc}. a ${g}-esek közül)`; acc += c; } return ''; })()}.`,
      `<b>Eredmény:</b> <b>${esc(ans)}</b> (kis- és nagybetű számít!).`,
    ],
    data: { kind: 'neptun', rows: idx.map((k, i) => [i + 1, nep[k], jegy[k], k + 1]), pos: p.pos },
    answer: ans, answerKind: 'str',
  };
}

/* =====================================================================
   4. FELADATTÍPUS – bináris keresőfa, huszár útja
   ===================================================================== */
function bstBuild(seq) {
  const nodes = new Map(); let root = null; const log = [];
  for (const x of seq) {
    nodes.set(x, { v: x, l: null, r: null });
    if (root === null) { root = x; log.push({ x, path: [], side: null, parent: null }); continue; }
    let akt = root, szulo = null, path = [];
    while (akt !== null) {
      szulo = akt; const goLeft = x < akt; path.push([akt, goLeft ? 'bal' : 'jobb']);
      akt = goLeft ? nodes.get(akt).l : nodes.get(akt).r;
    }
    const side = x < szulo ? 'l' : 'r';
    nodes.get(szulo)[side] = x;
    log.push({ x, path, side, parent: szulo });
  }
  return { root, nodes, log };
}
function buildBST(p) {
  const t = bstBuild(p.seq);
  const sorted = [...p.seq].sort((a, b) => a - b);
  const kids = sorted.map(v => { const n = t.nodes.get(v); return [v, n.l, n.r]; });
  return {
    type: 't4', kind: 'bst', title: '4. feladat – bináris keresőfa',
    text: `Hozza létre a bináris keresőfát egy kezdetben üres fából az alábbi elemek megadott sorrendben történő beszúrásával!<br><br>Beszúrandó elemek: ${p.seq.join(', ')}.<br><br><span class="tag">SEGÍTSÉG</span> Rendelje hozzá az egyes csúcsokhoz azok közvetlen leszármazottait! Ha egy csúcsnak nincs leszármazottja, hagyja üresen a hozzá tartozó mezőt!`,
    seq: p.seq, tree: t, kids,
    answer: kids.map(([v, l, r]) => `${v}:${[l, r].filter(x => x !== null).join('|')}`).join(' '),
  };
}

/* Kupacrendezés kezdőkupaca (11. előadás: KUPACREND első ciklusa + SULLYESZT), MINIMUM-kupac */
function heapBuild(seq) {
  const A = [null, ...seq], N = seq.length, steps = [];
  for (let L = Math.floor(N / 2); L >= 1; L--) {
    const before = A.slice(1), moves = [];
    const X = A[L]; let I = L, J = 2 * I, vege = false;
    while (J <= N && !vege) {
      if (J < N && A[J + 1] < A[J]) J = J + 1;
      if (X <= A[J]) vege = true;
      else { moves.push({ from: J, to: I, v: A[J], kids: [A[2 * I], 2 * I + 1 <= N ? A[2 * I + 1] : null] }); A[I] = A[J]; I = J; J = 2 * I; }
    }
    A[I] = X;
    steps.push({ L, x: X, end: I, moves, before, after: A.slice(1) });
  }
  return { start: seq.slice(), steps, heap: A.slice(1) };
}
function buildHeap(p) {
  const r = heapBuild(p.seq), H = r.heap, N = H.length;
  const kids = [...H].sort((a, b) => a - b).map(v => { const i = H.indexOf(v) + 1; return [v, 2 * i <= N ? H[2 * i - 1] : null, 2 * i + 1 <= N ? H[2 * i] : null]; });
  return {
    type: 't4', kind: 'heap', title: '4. feladat – kezdőkupac (kupacrendezés)',
    text: `Adja meg bináris faként azt a kezdőkupacot, amelyet a tananyagban szereplő kupacrendező eljárás az alábbi elemekből épít!<br><br>A kiinduló tömb: ⟨${p.seq.join(', ')}⟩.<br><br><span class="tag">SEGÍTSÉG</span> Húzza a gyökér értékét a „Gyökér” mezőbe! Ezután rendelje hozzá az egyes csúcsokhoz azok közvetlen leszármazottait! Ha egy csúcsnak nincs gyermeke, hagyja üresen a hozzá tartozó mezőt!`,
    seq: p.seq, run: r, heap: H, root: H[0], kids,
    answer: 'gyökér ' + H[0] + ' ' + kids.map(([v, l, q]) => `${v}:${[l, q].filter(x => x !== null).join('|')}`).join(' '),
  };
}

const LEPS = [-2, -1, 1, 2, 2, 1, -1, -2];
const LEPO = [1, 2, 2, 1, -1, -2, -2, -1];
/* A jegyzet PROBAL eljárásának szimulációja; minden lépést naplóz. */
function knightTrace(N, sS, sO, maxEvents = 400) {
  const T = Array.from({ length: N + 1 }, () => new Array(N + 1).fill(0));
  T[sS][sO] = 1;
  const ev = [{ t: 'start', s: sS, o: sO, n: 1 }];
  let firstBack = -1, snapshot = null, vanmego = false;
  function probal(lepes, s, o) {
    let irany = 0;
    do {
      const ks = s + LEPS[irany], ko = o + LEPO[irany];
      if (ks >= 1 && ks <= N && ko >= 1 && ko <= N && T[ks][ko] === 0) {
        T[ks][ko] = lepes; ev.push({ t: 'step', s: ks, o: ko, n: lepes, dir: irany + 1, from: [s, o] });
        if (lepes < N * N) {
          probal(lepes + 1, ks, ko);
          if (!vanmego) {
            if (firstBack < 0) { firstBack = ev.length; snapshot = T.map(r => r.slice()); }
            T[ks][ko] = 0; ev.push({ t: 'back', s: ks, o: ko, n: lepes });
            if (ev.length > maxEvents) throw 'stop'; /* az animációhoz elég az eleje */
          }
        } else vanmego = true;
      }
      irany++;
    } while (!(vanmego || irany > 7));
  }
  try { probal(2, sS, sO); } catch (e) { /* stack */ }
  return { N, events: ev, firstBackAt: firstBack, snapshot };
}
function buildKnight(p) {
  const N = p.n;
  const start = { bl: [N, 1], tl: [1, 1], br: [N, N], tr: [1, N] }[p.corner || 'bl'];
  const tr = knightTrace(N, start[0], start[1]);
  const snap = tr.snapshot;
  const steps = snap ? Math.max(...snap.flat()) : 0;
  const cornerTxt = { bl: 'bal alsó', tl: 'bal felső', br: 'jobb alsó', tr: 'jobb felső' }[p.corner || 'bl'];
  return {
    type: 't4', kind: 'knight', title: '4. feladat – huszár útja',
    text: `Milyen megoldást ad az első visszalépésig a tanult „Huszár útja” problémát megoldó rekurzív szubrutin ${N}×${N}-${N === 5 ? 'ös' : N === 6 ? 'os' : 'es'} sakktáblán, a ${cornerTxt} mezőről indulva?<br><br><span class="tag">SEGÍTSÉG</span> Írja a táblázat megfelelő mezőibe a lépések sorszámát! Azokat a mezőket, amelyekre a huszár még nem lépett, hagyja üresen!`,
    N, start, trace: tr, snap, maxStep: steps,
    answer: snap ? snap.slice(1).map(r => r.slice(1).join(',')).join(';') : '',
  };
}


/* =====================================================================
   ÚJ TÍPUSOK (a vizsgán előfordult, a mintában nem szereplő feladatok)
   ===================================================================== */
/* --- palindrom számok megszámlálása --- */
function buildPalindrome(p) {
  let db = 0; const ex = [];
  for (let i = p.tol; i <= p.ig; i++) { const s = String(i); if (s === [...s].reverse().join('')) { db++; if (ex.length < 14) ex.push(i); } }
  return {
    type: 't1', title: '1. feladat – palindrom számok',
    text: `Hány olyan egész szám van a [${p.tol},${p.ig}] intervallumban, amely palindrom (azaz visszafelé olvasva is ugyanaz a szám, pl. 121, 3443)?`,
    consts: `TOL ${p.tol}\nIG ${p.ig}`,
    table: [
      ['Ciklusváltozó (a vizsgált szám)', 'I', 'Egész', 'M'],
      ['A szám még meg nem fordított része', 'SZ', 'Egész', 'M'],
      ['A szám megfordítva', 'FORD', 'Egész', 'M'],
      ['A palindrom számok darabszáma', 'DB', 'Egész', 'M,O'],
    ],
    code:
`DB <- 0
for I <- TOL, IG
  /* A szám megfordítása */
  SZ <- I
  FORD <- 0
  while SZ > 0
    FORD <- FORD * 10 + SZ MOD 10
    SZ <- SZ DIV 10
  if FORD = I
    DB <- DB + 1
Ki: DB`,
    steps: [
      `<b>Mi a palindrom?</b> Olyan szám, ami visszafelé olvasva ugyanaz: 121, 4554, 7. Tehát ha <b>megfordítjuk</b> a számot és ugyanazt kapjuk, akkor palindrom.`,
      `<b>Megszámlálás:</b> for ciklussal minden számot megnézünk ${p.tol}-tól ${p.ig}-ig, és <code>DB</code>-ben számoljuk a palindromokat.`,
      `<b>Megfordítás számjegyenként:</b> <code>FORD</code> 0-ról indul. Minden körben levesszük SZ utolsó jegyét (<code>SZ MOD 10</code>) és „hozzáragasztjuk” FORD végéhez: <code>FORD <- FORD * 10 + SZ MOD 10</code>. Utána levágjuk SZ-ből (<code>SZ DIV 10</code>).`,
      `<b>Példa – 123:</b> FORD = 0·10+3 = 3, SZ = 12 → FORD = 3·10+2 = 32, SZ = 1 → FORD = 32·10+1 = 321, SZ = 0. 321 ≠ 123, nem palindrom. 121-nél 121 = 121 → palindrom.`,
      `<b>Döntés:</b> ha <code>FORD = I</code>, a szám palindrom → <code>DB <- DB + 1</code>.`,
      `<b>Eredmény:</b> <b>${db}</b>. (Az első néhány: ${ex.join(', ')}…)`,
    ],
    answer: String(db), answerKind: 'int',
  };
}

/* --- sztringmátrix: angol kisbetűk soronként, minimum/maximum --- */
const CHARCLS = {
  lower: { set: "['a'..'z']", text: 'angol kisbetűket', cond: "(C >= 'a') AND (C <= 'z')", js: c => c >= 'a' && c <= 'z', note: "angol kisbetű = 'a'..'z' (ékezetes betűk NEM számítanak)" },
  upper: { set: "['A'..'Z']", text: 'angol nagybetűket', cond: "(C >= 'A') AND (C <= 'Z')", js: c => c >= 'A' && c <= 'Z', note: "angol nagybetű = 'A'..'Z' (ékezetesek nélkül)" },
  digit: { set: "['0'..'9']", text: 'számjegyeket', cond: "(C >= '0') AND (C <= '9')", js: c => c >= '0' && c <= '9', note: "számjegy = '0'..'9'" },
};
function buildLetterCount(p) {
  const A = STR_MTX_GEN(p.n, p.m, p.len, p.seed), cls = CHARCLS[p.cls], isMin = p.agg !== 'max';
  const per = A.map(r => r.reduce((s, x) => s + [...x].filter(cls.js).length, 0));
  const best = isMin ? Math.min(...per) : Math.max(...per);
  const row = per.indexOf(best) + 1;
  const id = isMin ? 'MIN' : 'MAX';
  return {
    type: 't3', title: '3. feladat – karakterek számolása a sztringmátrixban',
    text: `A STR_MTX_GEN szubrutin segítségével generáljon egy ${p.n} soros és ${p.m} oszlopos, ${p.len} karakter hosszú sztringeket tartalmazó mátrixot ${p.seed}-${sfx(p.seed)} Seed értékkel, majd számolja meg soronként a(z) ${cls.text}! Adja meg, hogy abban a sorban, amelyikben a ${isMin ? 'legkevesebb' : 'legtöbb'} van, hány ilyen karakter található!`,
    consts: `SOROK ${p.n}\nOSZLOPOK ${p.m}\nSZHOSSZ ${p.len}\nTSEED ${p.seed}`,
    seged: true,
    table: [
      ['A generált mátrix', 'T', 'STR_MTX', 'M'],
      ['Az aktuális sztring', 'SZO', 'STR_ELEM', 'M'],
      ['Az aktuális karakter', 'C', 'Karakter', 'M'],
      ['Az aktuális sorban talált karakterek száma', 'SZAML', 'Egész', 'M'],
      [isMin ? 'A legkisebb soronkénti darabszám' : 'A legnagyobb soronkénti darabszám', id, 'Egész', 'M,O'],
      ['Sorindex', 'K', 'Egész', 'M'],
      ['Oszlopindex', 'L', 'Egész', 'M'],
      ['Karakterpozíció', 'P', 'Egész', 'M'],
    ],
    code:
`STR_MTX_GEN(T, SOROK, OSZLOPOK, SZHOSSZ, TSEED)
for K <- 1, SOROK
  /* A K. sor karaktereinek megszámolása */
  SZAML <- 0
  for L <- 1, OSZLOPOK
    SZO <- T[K,L]
    for P <- 1, LENGTH(SZO)
      C <- SZO[P]
      if C IN ${cls.set}
        SZAML <- SZAML + 1
  /* ${isMin ? 'Minimum' : 'Maximum'}kiválasztás a sorok darabszámain */
  if K = 1
    ${id} <- SZAML
  else
    if SZAML ${isMin ? '<' : '>'} ${id}
      ${id} <- SZAML
Ki: ${id}`,
    steps: [
      `<b>Generálás:</b> <code>STR_MTX_GEN(T, SOROK, OSZLOPOK, SZHOSSZ, TSEED)</code> – ${p.n} sor, ${p.m} oszlop, minden cellában egy ${p.len} karakteres sztring.`,
      `<b>Mit számolunk?</b> Soronként az összes cella összes karakterét megnézzük, és megszámoljuk, hány ${cls.note}. Egy sorban így ${p.m}·${p.len} = ${p.m * p.len} karaktert vizsgálunk.`,
      `<b>Három egymásba ágyazott ciklus:</b> K a sorokon, L az oszlopokon, P egy sztring karakterein megy végig. A sztring P. karaktere: <code>SZO[P]</code>, a hossza: <code>LENGTH(SZO)</code>.`,
      `<b>Halmazzal egyszerű:</b> <code>C IN ${cls.set}</code> igaz, ha C benne van a halmazban. Az ékezetes betűk (á, é, ő…) nincsenek benne.`,
      `<b>SZAML nullázása a soron belül:</b> <code>SZAML <- 0</code> a sor-ciklus <i>belsejében</i>, de az L-ciklus <i>előtt</i> van – így minden sor 0-ról kezd számolni.`,
      `<b>${isMin ? 'Minimum' : 'Maximum'}kiválasztás – PszKodIDE-biztosan:</b> az első sornál (<code>K = 1</code>) eltesszük a darabszámot, a többinél egy <b>külön if</b>-ben hasonlítunk. Ha <code>(K = 1) OR (SZAML ${isMin ? '<' : '>'} ${id})</code> lenne, az első sornál hibát kapnánk, mert a PszKodIDE mindkét oldalt kiértékeli, és ${id}-nek ekkor még nincs értéke.`,
      `<b>Futtatás:</b> soronként: ${per.map((d, i) => `${i + 1}. sor: ${d}`).join(', ')}. A ${isMin ? 'legkevesebb' : 'legtöbb'} a(z) ${row}. sorban van → eredmény: <b>${best}</b>.`,
    ],
    data: { kind: 'lc', A, per, row, cls: p.cls },
    answer: String(best), answerKind: 'int',
  };
}

/* --- N királynő (a jegyzet PROBAL eljárása, minden megoldás) --- */
function queensAll(N) {
  const hol = new Array(N + 1).fill(0), oszl = new Array(N + 1).fill(false), fatl = new Array(2 * N).fill(false), matl = new Array(2 * N).fill(false);
  const sols = [], ev = [];
  function probal(s) {
    for (let o = 1; o <= N; o++) {
      if (!oszl[o] && !fatl[s - o + N] && !matl[s + o - 1]) {
        hol[s] = o; oszl[o] = fatl[s - o + N] = matl[s + o - 1] = true; ev.push({ t: 'put', s, o });
        if (s < N) probal(s + 1); else { sols.push(hol.slice(1)); ev.push({ t: 'sol', k: sols.length }); }
        oszl[o] = fatl[s - o + N] = matl[s + o - 1] = false; ev.push({ t: 'del', s, o });
      } else if (ev.length < 3000) ev.push({ t: 'try', s, o });
    }
  }
  probal(1);
  return { sols, ev };
}
function buildQueens(p) {
  const N = p.n, r = queensAll(N), which = p.which || 'last';
  const sol = which === 'first' ? r.sols[0] : r.sols[r.sols.length - 1];
  return {
    type: 't4', kind: 'queens', title: '4. feladat – N királynő',
    text: `Milyen megoldást ad ${which === 'first' ? 'elsőként' : 'utolsóként'} a tanult, a „8 királynő” problémát megoldó rekurzív szubrutin ${N}×${N}-${N === 5 ? 'ös' : N === 6 ? 'os' : 'es'} sakktáblán, ${N} királynő elhelyezésekor?<br><br><span class="tag">SEGÍTSÉG</span> Jelölje meg a táblán azokat a mezőket, ahová a királynők kerülnek!`,
    N, sols: r.sols, ev: r.ev, sol, which,
    answer: sol.join(','),
  };
}

/* =====================================================================
   A VIZSGAFELADATOK (képernyőfotókról) – fix paraméterekkel
   ===================================================================== */
const EXAM = [
  { id: 'e1a', group: 1, build: () => buildDigits({ tol: 123, ig: 4567, cond: 'allOdd' }), expect: '370' },
  { id: 'e1b', group: 1, build: () => buildStatements({ tol: 123, ig: 789, s1: 'odd', s2: 'tens5', logic: 'exact' }), expect: '333' },
  { id: 'e1c', group: 1, build: () => buildStatements({ tol: 123, ig: 789, s1: 'odd', s2: 'tens5', logic: 'least' }), expect: '632' },
  { id: 'e1d', group: 1, build: () => buildStatements({ tol: 123, ig: 789, s1: 'odd', s2: 'tens5', logic: 'both' }) },
  { id: 'e1e', group: 1, reported: true, build: () => buildPalindrome({ tol: 123, ig: 4567 }) },
  { id: 'e2a', group: 2, build: () => buildVector({ n: 80, tol: 0, ig: 5000, seed: 2, rel: '>', thr: 1000, agg: 'avg' }), expect: '2903,6' },
  { id: 'e2b', group: 2, build: () => buildVector({ n: 100, tol: 0, ig: 5000, seed: 1, rel: '<', thr: 2000, agg: 'sum' }), expect: '42442' },
  { id: 'e3a', group: 3, build: () => buildCircles({ n: 50, rtol: 1, rig: 100, rseed: 20, stol: 1, sig: 360, sseed: 30, what: 'per' }), expect: '258,2' },
  { id: 'e3b', group: 3, build: () => buildMatrix({ n: 10, m: 5, len: 25, seed: 1, col: 3, dir: 'asc', row: 1, ocol: 5, k: 5 }), expect: 'O3EI9' },
  { id: 'e3c', group: 3, build: () => buildNeptun({ n: 100, len: 6, nseed: 1, jseed: 2, pos: 25 }), expect: 'VxtG70' },
  { id: 'e3e', group: 3, build: () => buildGrades({ n: 10, m: 4, tol: 0, ig: 5, seed: 4 }), expect: '2,6' },
  { id: 'e3d', group: 3, reported: true, build: () => buildLetterCount({ n: 10, m: 5, len: 25, seed: 1, cls: 'lower', agg: 'min' }) },
  { id: 'e4a', group: 4, build: () => buildBST({ seq: [20, 12, 28, 8, 16, 25, 35, 10, 5, 14, 18, 30, 23, 27, 15] }) },
  { id: 'e4b', group: 4, build: () => buildBST({ seq: [18, 21, 24, 22, 10, 4, 33, 9, 5, 1, 17, 19, 25, 12, 14] }) },
  { id: 'e4c', group: 4, build: () => buildKnight({ n: 5, corner: 'bl' }) },
  { id: 'e4d', group: 4, build: () => buildKnight({ n: 5, corner: 'tr' }) },
  { id: 'e4e', group: 4, reported: true, build: () => buildQueens({ n: 5, which: 'last' }) },
  { id: 'e4f', group: 4, build: () => buildHeap({ seq: [7, 21, 9, 32, 6, 19, 1, 5, 33, 8, 12, 24, 3, 17, 28] }) },
];

/* =====================================================================
   Véletlen gyakorlófeladatok
   ===================================================================== */
function mulberry(seed) { let a = seed >>> 0; return () => { a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const GEN = {
  t1(rng) {
    if (rng() < 0.2) { const tol = rint(rng, 10, 900), ig = tol + rint(rng, 300, 9000); return buildPalindrome({ tol, ig }); }
    if (rng() < 0.4) {
      const tol = rint(rng, 10, 900), ig = tol + rint(rng, 300, 6000);
      return buildDigits({ tol, ig, cond: pick(rng, Object.keys(DIGIT_CONDS)) });
    }
    const keys = Object.keys(STATEMENTS); let s1 = pick(rng, keys), s2; do { s2 = pick(rng, keys); } while (s2 === s1 || (s1 === 'odd' && s2 === 'even') || (s1 === 'even' && s2 === 'odd'));
    const tol = rint(rng, 100, 500), ig = tol + rint(rng, 200, 900);
    return buildStatements({ tol, ig, s1, s2, logic: pick(rng, Object.keys(LOGIC)) });
  },
  t2(rng) {
    const n = pick(rng, [50, 60, 80, 100]), ig = pick(rng, [1000, 2000, 5000, 9999]);
    const thr = Math.round(ig * (0.2 + rng() * 0.6) / 100) * 100;
    return buildVector({ n, tol: 0, ig, seed: rint(rng, 1, 30), rel: pick(rng, ['>', '<', '>=', '<=']), thr, agg: pick(rng, ['avg', 'avg', 'sum', 'count', 'max', 'min']) });
  },
  t3(rng) {
    const r = rng();
    if (r < 0.15) { for (;;) { const n = pick(rng, [8, 10, 12]), m = pick(rng, [3, 4, 5]), seed = rint(rng, 1, 40); if (NUM_MTX_GEN(n, m, 0, 5, seed).every(row => row.some(x => x !== 0))) return buildGrades({ n, m, tol: 0, ig: 5, seed }); } }
    if (r < 0.32) { const n = rint(rng, 5, 10), m = rint(rng, 3, 6); return buildLetterCount({ n, m, len: pick(rng, [10, 15, 20, 25]), seed: rint(rng, 1, 20), cls: pick(rng, ['lower', 'lower', 'upper', 'digit']), agg: rng() < 0.6 ? 'min' : 'max' }); }
    if (r < 0.5) return buildCircles({ n: pick(rng, [30, 40, 50, 60]), rtol: 1, rig: pick(rng, [50, 100, 200]), rseed: rint(rng, 1, 40), stol: 1, sig: 360, sseed: rint(rng, 1, 40), what: rng() < 0.7 ? 'per' : 'area' });
    if (r < 0.75) { const n = rint(rng, 6, 10), m = rint(rng, 3, 6); return buildMatrix({ n, m, len: pick(rng, [10, 15, 20, 25]), seed: rint(rng, 1, 20), col: rint(rng, 1, m), dir: rng() < 0.7 ? 'asc' : 'desc', row: rint(rng, 1, n), ocol: rint(rng, 1, m), k: 5 }); }
    return buildNeptun({ n: pick(rng, [50, 80, 100]), len: 6, nseed: rint(rng, 1, 20), jseed: rint(rng, 1, 20), pos: rint(rng, 5, 45) });
  },
  bst(rng) {
    const set = new Set(); while (set.size < 15) set.add(rint(rng, 1, 40));
    return buildBST({ seq: [...set] });
  },
  heap(rng) {
    const set = new Set(), n = pick(rng, [10, 12, 15]); while (set.size < n) set.add(rint(rng, 1, 40));
    return buildHeap({ seq: [...set] });
  },
  queens(rng) { return buildQueens({ n: pick(rng, [4, 5, 5, 6]), which: rng() < 0.7 ? 'last' : 'first' }); },
  knight(rng) { return buildKnight({ n: pick(rng, [4, 5, 5, 5, 6]), corner: rng() < 0.6 ? 'bl' : pick(rng, ['tl', 'br', 'tr']) }); },
};

function checkAnswer(task, given) {
  const g = normAns(given), a = normAns(task.answer);
  if (task.answerKind === 'str') return String(given).trim() === String(task.answer);
  if (task.answerKind === 'real1') return g === a || (g.match(/^-?\d+(,\d+)?$/) && Math.abs(parseFloat(g.replace(',', '.')) - parseFloat(a.replace(',', '.'))) < 0.001);
  return g === a;
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

root.ALGO = { Rng, KARAKTEREK, KISBETUK, NAGYBETUK, SZAMJEGYEK, EGYEB, NUM_VEKT_GEN, NUM_MTX_GEN, STR_VEKT_GEN, STR_MTX_GEN,
  buildDigits, buildStatements, buildVector, buildCircles, buildMatrix, buildGrades, buildNeptun, buildBST, buildKnight, buildPalindrome, buildLetterCount, buildQueens, buildHeap, heapBuild, queensAll, bstBuild, knightTrace,
  EXAM, GEN, mulberry, checkAnswer, esc, fmt1, LEPS, LEPO, DIGIT_CONDS, STATEMENTS, LOGIC };
})(typeof window !== 'undefined' ? window : globalThis);
