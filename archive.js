/* Kidolgozott példák a nyilvános Vizsgafeladatok gyűjteményből. */
(function archiveData(root) {
'use strict';
const A = root.ALGO;
const entries = [];
const source = 'https://github.com/MrHumanRebel/sze_algo_pszeudokod/blob/22f2d887054f8bb3caa6473209ceac676ef9ec81/Vizsgafeladatok/';
const groups = ['Intervallumok', 'Számvektorok és pontok', 'Sztringek és mátrixok', 'Mérési fájlok', 'Összetett gyakorlás'];
const eg = 'Egész', val = 'Valós', str = 'Sztring';
const v = (id, name, type = eg, role = 'M') => [name, id, type, role];
const loop = (id = 'K') => v(id, 'Ciklusváltozó');
const result = (id, name, type = eg) => v(id, name, type, 'M,O');
const vector = (id, name, type = 'NUM_VEKTOR') => v(id, name, type);
const lines = text => text.trimEnd().replace(/^\n/, '').split('\n');
const fmt = A.fmt1;
const ascii = s => [...s].filter(c => /[a-z]/i.test(c)).length;
const round = n => n.toFixed(1).replace('.', ',');
function add(group, id, title, prompt, file, options) {
  function build() {
    if (options.exam) {
      const t = A.EXAM.find(e => e.id === options.exam).build();
      return { ...t, title, archive: true };
    }
    const rows = lines(options.code).map(line => line.split(' | '));
    return {
      title, text: A.esc(prompt), archive: true, seged: !!options.seged,
      consts: options.consts || '', types: options.types, table: options.table,
      code: rows.map(row => row[0]).join('\n'), notes: rows.map(row => row[1] || ''),
      setup: options.setup, subroutine: options.subroutine, answer: options.answer?.(), answerKind: options.kind || 'str',
    };
  }
  entries.push({ id, group, title, prompt, build, href: source + encodeURIComponent(file), data: options.data });
}

function interval(id, title, lo, hi, condition, conditionCode, file, digits = false) {
  add(0, id, title, `Számold meg a [${lo}, ${hi}] intervallumban a feltételnek megfelelő egész számokat. ${condition}`, file, {
    consts: `ALSO ${lo}\nFELSO ${hi}`,
    table: [loop(), ...(digits ? [v('SZO', 'Az aktuális szám karakterei', str)] : []), result('DARAB', 'Megfelelő számok darabszáma')],
    code: `DARAB <- 0 | Induláskor még egy megfelelő számot sem találtál.
for K <- ALSO, FELSO | Az alsó és a felső határ is beleszámít.
${digits ? '  SZO <- STR(K) | A számot szöveggé alakítod, így a számjegyek sorszám alapján elérhetők.\n' : ''}  if ${conditionCode} | ${condition}
    DARAB <- DARAB + 1 | Az aktuális szám egyszer növeli a számlálót.
Ki: DARAB`,
  });
  return entries.at(-1);
}
function withAnswer(entry, value, answerKind = 'str') {
  const build = entry.build;
  entry.build = () => ({ ...build(), answer: String(value()), answerKind });
}
function count(lo, hi, predicate) {
  let total = 0;
  for (let n = lo; n <= hi; n++) if (predicate(n)) total++;
  return total;
}
const unique = n => new Set(String(n)).size === String(n).length;
for (const [lo, hi, file] of [
  [123, 345, '[123,345] intervallum.txt'],
  [234, 567, '[234,567] intervallum szamjegyek külonbozőek.txt'],
]) {
  const e = interval(`kulonbozo-${lo}`, `Különböző számjegyek (${lo}–${hi})`, lo, hi,
    'Mindhárom számjegy páronként különbözzön.', '(SZO[1] <> SZO[2]) AND (SZO[1] <> SZO[3]) AND (SZO[2] <> SZO[3])', file, true);
  withAnswer(e, () => count(lo, hi, unique));
}
withAnswer(interval('pontosan-egy', 'Pontosan egy oszthatósági állítás', 1234, 3456,
  'Pontosan az egyik legyen igaz: a szám nem osztható 5-tel, illetve osztható 7-tel.',
  '(K MOD 5 <> 0) <> (K MOD 7 = 0)', '[1234,3456] intervallum.txt'),
() => count(1234, 3456, n => (n % 5 !== 0) !== (n % 7 === 0)));
withAnswer(interval('mindketto', 'Két helyiérték-feltétel egyszerre', 1234, 6543,
  'A százas számjegy 5, a tízes számjegy pedig 3-tól különbözik.',
  '(SZO[2] = "5") AND (SZO[3] <> "3")', '[1234,6543] intervallum.txt', true),
() => count(1234, 6543, n => String(n)[1] === '5' && String(n)[2] !== '3'));
withAnswer(interval('paros-osszeg', 'Páros számjegyösszeg', 234, 567,
  'Alakítsd a három karaktert külön-külön számmá, add össze őket, és vizsgáld a maradékot.',
  '(VAL(SZO[1]) + VAL(SZO[2]) + VAL(SZO[3])) MOD 2 = 0', '[234,567] intervallum szamjegyek osszege paros.txt', true),
() => count(234, 567, n => [...String(n)].reduce((a,c) => a + Number(c), 0) % 2 === 0));
withAnswer(interval('tizes-egyes', 'A tízes legfeljebb akkora, mint az egyes', 253, 687,
  'Hasonlítsd össze a második és a harmadik számjegyet.', 'SZO[2] <= SZO[3]', '[253,687] intervallum.txt', true),
() => count(253, 687, n => String(n)[1] <= String(n)[2]));
withAnswer(interval('nulla', 'Legalább egy nulla a számban', 123, 456,
  'A POS az első nulla helyét adja, vagy 0-t, ha nincs nulla a számban.', 'POS("0", STR(K)) > 0', 'van e benne nulla.txt'),
() => count(123, 456, n => String(n).includes('0')));

add(1, 'vektor-80', '80 számból az 1000-nél nagyobbak átlaga', '80 egész szám a [0, 5000] intervallumból, 2-es Seed. Számold ki az 1000-nél nagyobb értékek átlagát.', 'num_vekt_gen 80db.txt', { exam: 'e2a' });
add(1, 'vektor-100', 'Az 1500-nál nagyobb számok összege', 'Generálj 100 egész számot 1000 és 2000 között 2-es Seed értékkel. Add össze az 1500-nál nagyobbakat.', 'num_vekt_gen 100db 1500nagyobb.txt', {
  seged: true, consts: 'DARAB 100\nALSO 1000\nFELSO 2000\nTSEED 2\nHATAR 1500',
  table: [vector('T', 'Generált számok'), loop(), result('OSSZ', 'A kiválasztott számok összege')],
  code: `NUM_VEKT_GEN(T, DARAB, ALSO, FELSO, TSEED)
OSSZ <- 0
for K <- 1, DARAB
  if T[K] > HATAR | Az 1500 pontosan nem számít bele.
    OSSZ <- OSSZ + T[K] | Az új értéket hozzáadod az addigi összeghez.
Ki: OSSZ`,
  answer: () => A.NUM_VEKT_GEN(100, 1000, 2000, 2).filter(n => n > 1500).reduce((a,n) => a+n,0),
});
add(1, 'vektor-23', 'A 23. elem első helye rendezés után', 'Generálj 100 egész számot −100 és 100 között 1-es Seed értékkel. Növekvő sorrendben keresd az eredetileg 23. szám első előfordulását.', 'num_vekt_gen 100db 23aselem.txt', {
  seged: true, table: [vector('T', 'Generált számok'), loop(), loop('L'), v('CS', 'Csere ideiglenes értéke'), v('KERES', 'A rendezés előtti 23. elem'), result('HELY', 'Első hely a rendezett tömbben')],
  code: `NUM_VEKT_GEN(T, 100, -100, 100, 1)
KERES <- T[23] | A rendezés előtt mentsd el az értéket, mert a 23. hely tartalma meg fog változni.
for K <- 1, 99
  for L <- 100, K+1, -1
    if T[L] < T[L-1] | Ha a jobb oldali kisebb, felcseréled a szomszédokat.
      CS <- T[L]
      T[L] <- T[L-1]
      T[L-1] <- CS
HELY <- 1
while T[HELY] <> KERES | Balról indulsz, így az első egyezésnél állsz meg. A keresett érték biztosan létezik a tömbben.
  HELY <- HELY + 1
Ki: HELY`,
  answer: () => { const t = A.NUM_VEKT_GEN(100,-100,100,1), x = t[22]; return t.filter(n => n < x).length + 1; },
});
function points(id, title, file, size, range, xs, ys, mode) {
  const min = mode === 'near', coord = mode === 'x';
  add(1, id, title, `${size} síkbeli pont, koordináták [−${range}, ${range}] között. X Seed: ${xs}, Y Seed: ${ys}. ${coord ? 'Add meg a legtávolabbi pont X koordinátáját. Holtversenynél az elsőt válaszd.' : min ? 'Add meg az origóhoz legközelebbi pont Y koordinátáját.' : 'Add meg a legtávolabbi pont origótól mért távolságát egy tizedesre.'}`, file, {
    seged: true, consts: `DARAB ${size}\nALSO -${range}\nFELSO ${range}\nXSEED ${xs}\nYSEED ${ys}`,
    table: [vector('PONTX', 'X koordináták'), vector('PONTY', 'Y koordináták'), loop(), v('TAV2', 'Aktuális négyzetes távolság', val), v('JO', 'A legjobb négyzetes távolság', val), v('HELY', 'A kiválasztott pont indexe')],
    code: `NUM_VEKT_GEN(PONTX, DARAB, ALSO, FELSO, XSEED)
NUM_VEKT_GEN(PONTY, DARAB, ALSO, FELSO, YSEED) | Az azonos indexű két koordináta alkot egy pontot.
HELY <- 1
JO <- SQR(PONTX[1]) + SQR(PONTY[1])
for K <- 2, DARAB
  TAV2 <- SQR(PONTX[K]) + SQR(PONTY[K]) | A négyzetes távolságok sorrendje megegyezik a távolságok sorrendjével.
  if TAV2 ${min ? '<' : '>'} JO | Egyenlőségnél a korábbi pont marad.
    JO <- TAV2
    HELY <- K
Ki: ${coord ? 'PONTX[HELY]' : min ? 'PONTY[HELY]' : 'VSTR(SQRT(JO), 1)'}`,
    kind: coord || min ? 'str' : 'real1',
    answer: () => {
      const x = A.NUM_VEKT_GEN(size,-range,range,xs), y = A.NUM_VEKT_GEN(size,-range,range,ys);
      const d = x.map((n,i) => n*n + y[i]*y[i]);
      const best = min ? Math.min(...d) : Math.max(...d);
      return coord ? x[d.indexOf(best)] : min ? y[d.indexOf(best)] : round(Math.sqrt(best));
    },
  });
}
points('pont-20-x', '20 pont: a legtávolabbi pont X koordinátája', 'num_vekt_gen 20db sikbeli pontok.txt', 20, 500, 2, 1, 'x');
points('pont-20-y', '20 pont: a legközelebbi pont Y koordinátája', 'num_vekt_gen 20db sikbeli pontok.txt', 20, 500, 2, 1, 'near');
points('pont-20-tav', '20 pont: a legnagyobb origótávolság', 'num_vekt_gen_20db_sikbeli_pontok_v2.0_tavmeghattal.txt', 20, 500, 2, 1, 'distance');
points('pont-50-tav', '50 pont: a legnagyobb origótávolság', 'num_vekt_gen 50db sikbeli pontok.txt', 50, 1000, 1, 2, 'distance');
add(1, 'dobokocka', 'Két kocka dobásösszegeinek gyakorisága', 'Generálj 100-100 dobást 1-es és 2-es Seed értékkel. Add meg a legritkább és a leggyakoribb összeget és gyakoriságát.', 'dobokocka.txt', {
  seged:true, types:'GYAK_T Egydimenziós Egész típusú adatokból álló tömb[12]',
  table:[vector('ELSO','Első kocka'),vector('MASODIK','Második kocka'),v('GY','Az összegek gyakorisága','GYAK_T'),loop(),v('SZUM','A két kocka összege'),v('RITKA','Legritkább összeg'),v('GYAKORI','Leggyakoribb összeg')],
  code:`NUM_VEKT_GEN(ELSO, 100, 1, 6, 1)
NUM_VEKT_GEN(MASODIK, 100, 1, 6, 2)
for K <- 2, 12
  GY[K] <- 0 | A lehetséges dobásösszegek 2-től 12-ig tartanak.
for K <- 1, 100
  SZUM <- ELSO[K] + MASODIK[K]
  GY[SZUM] <- GY[SZUM] + 1 | Az összeget használod a hozzá tartozó számláló indexeként.
RITKA <- 2
GYAKORI <- 2
for K <- 3, 12
  if GY[K] < GY[RITKA]
    RITKA <- K
  if GY[K] > GY[GYAKORI]
    GYAKORI <- K
Ki: RITKA, " / ", GY[RITKA], " ; ", GYAKORI, " / ", GY[GYAKORI]`,
  answer:()=>{const x=A.NUM_VEKT_GEN(100,1,6,1),y=A.NUM_VEKT_GEN(100,1,6,2),g=Array(13).fill(0);x.forEach((n,i)=>g[n+y[i]]++);const f=g.slice(2),r=f.indexOf(Math.min(...f))+2,m=f.indexOf(Math.max(...f))+2;return `${r} / ${g[r]} ; ${m} / ${g[m]}`;},
});

add(2, 'matrix-rendezes', 'Sztringmátrix rendezése a 3. oszlop szerint', '10×5 mező, 25 karakter, 1-es Seed. Rendezés után az 1. sor 5. oszlopából kell az első öt karakter.', 'str_mtx_gen 10sor 5oszl 25kar.txt', { exam:'e3b' });
add(2, 'matrix-angol', 'Melyik oszlopban van a legtöbb angol betű?', '5 sor, 10 oszlop, 20 karakter, 2-es Seed. Add meg a legtöbb angol betűt tartalmazó oszlop betűinek számát.', 'angol betuk szama.txt', {
  seged:true, table:[vector('T','Sztringmátrix','STR_MTX'),loop(),loop('L'),loop('P'),v('AKT','Az aktuális oszlop betűinek száma'),result('MAXDB','A legtöbb angol betű')],
  code:`STR_MTX_GEN(T, 5, 10, 20, 2)
MAXDB <- 0
for L <- 1, 10
  AKT <- 0 | Minden oszlop számlálója nulláról indul.
  for K <- 1, 5
    for P <- 1, LENGTH(T[K,L])
      if T[K,L][P] IN ['A'..'Z','a'..'z'] | Csak a két angol betűtartomány számít.
        AKT <- AKT + 1
  if AKT > MAXDB
    MAXDB <- AKT
Ki: MAXDB`,
  answer:()=>{const t=A.STR_MTX_GEN(5,10,20,2); return Math.max(...t[0].map((_,j)=>t.reduce((n,r)=>n+ascii(r[j]),0)));},
});
add(2, 'sztring-30', 'A legkevesebb nem számjegy 30 sztring között', '30 sztring, egyenként 20 karakter, 2-es Seed. Keresd a legkisebb darabszámot.', 'str_vekt_gen 30db.txt', {
  seged:true, table:[vector('T','Generált sztringek','STR_VEKTOR'),loop(),loop('L'),v('AKT','Nem számjegyek száma ebben a sztringben'),result('MINDB','Legkisebb darabszám')],
  code:`STR_VEKT_GEN(T, 30, 20, 2)
MINDB <- 20 | Egy 20 karakteres szövegben legfeljebb 20 nem számjegy lehet.
for K <- 1, 30
  AKT <- 0
  for L <- 1, LENGTH(T[K])
    if NOT (T[K][L] IN ['0'..'9']) | A betű, írásjel és minden egyéb nem számjegy beleszámít.
      AKT <- AKT + 1
  if AKT < MINDB
    MINDB <- AKT
Ki: MINDB`,
  answer:()=>Math.min(...A.STR_VEKT_GEN(30,20,2).map(s=>[...s].filter(c=>!/^[0-9]$/.test(c)).length)),
});
add(2, 'sztring-25', '25 sztring rendezése az angol betűk száma szerint', '25 sztring, egyenként 50 karakter, 1-es Seed. Rendezd csökkenően az angol betűk száma szerint, majd a 3. sztring elejéről adj meg öt karaktert.', 'str_vekt_gen 25db.txt', {
  seged:true, types:'DARAB_T Egydimenziós Egész típusú adatokból álló tömb[25]',
  table:[vector('T','Generált sztringek','STR_VEKTOR'),v('SZAML','Angol betűk száma sztringenként','DARAB_T'),loop(),loop('L'),v('SZO','Csere idejére eltett sztring','STR_ELEM'),v('CS','Csere idejére eltett darabszám')],
  code:`STR_VEKT_GEN(T, 25, 50, 1)
for K <- 1, 25
  SZAML[K] <- 0
  for L <- 1, 50
    if T[K][L] IN ['A'..'Z','a'..'z']
      SZAML[K] <- SZAML[K] + 1
for K <- 1, 24
  for L <- 25, K+1, -1
    if SZAML[L] > SZAML[L-1] | Csökkenő sorrend. Egyenlő darabszámnál megmarad az eredeti sorrend.
      CS <- SZAML[L]
      SZAML[L] <- SZAML[L-1]
      SZAML[L-1] <- CS
      SZO <- T[L] | A sztring ugyanazt a helycserét kapja, mint a hozzá tartozó darabszám.
      T[L] <- T[L-1]
      T[L-1] <- SZO
Ki: COPY(T[3], 1, 5)`,
  answer:()=>A.STR_VEKT_GEN(25,50,1).sort((a,b)=>ascii(b)-ascii(a))[2].slice(0,5),
});
root.ARCHIVE = { entries, groups, add, source, v, eg, val, str, loop, result, round };
})(globalThis);
