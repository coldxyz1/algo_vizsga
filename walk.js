/* =====================================================================
   Teljes végigvezetés – egy feladat minden kattintása a PszKodIDE-ben,
   a program ablakának rajzával. A lépéseket a feladat adataiból
   (konstansok, táblázat, algoritmus) állítjuk elő.
   ===================================================================== */
(function () {
'use strict';
const CONST_WHY = {
  DARAB: 'hány elemet kell generálni (a feladat szövegében: „… darab / db”)',
  ALSO: 'az intervallum alsó határa (a [ ] zárójelben az első szám)', FELSO: 'az intervallum felső határa (a [ ] zárójelben a második szám)',
  TSEED: 'a Seed érték (a szövegben: „…-es Seed értékkel”)', HATAR: 'a feltételben szereplő szám (pl. „1000-nél nagyobb”)',
  PI: 'a feladat által megadott Pi érték – tizedesPONTtal', RALSO: 'a sugarak alsó határa', RFELSO: 'a sugarak felső határa', RSEED: 'a sugarak Seed értéke',
  SZALSO: 'a szögek alsó határa', SZFELSO: 'a szögek felső határa', SZSEED: 'a szögek Seed értéke',
  SOROK: 'a mátrix sorainak száma', OSZLOPOK: 'a mátrix oszlopainak száma', SZHOSSZ: 'egy sztring hossza (hány karakteres)', RENDOSZ: 'melyik oszlop szerint kell rendezni',
  KODHOSSZ: 'a Neptun kódok hossza', NSEED: 'a Neptun kódok Seed értéke', JEGYALSO: 'a legkisebb jegy', JEGYFELSO: 'a legnagyobb jegy', JSEED: 'a jegyek Seed értéke', HELY: 'hányadik hely kell a rendezett listából',
  TOL: 'az intervallum alsó határa', IG: 'az intervallum felső határa',
};
const GEN_PARAMS = {
  NUM_VEKT_GEN: ['A (a tömb, ide kerülnek a számok)', 'N (hány darab)', 'TOL (alsó határ)', 'IG (felső határ)', 'SEED'],
  STR_VEKT_GEN: ['A (a tömb)', 'N (hány darab)', 'HOSSZ (egy sztring hossza)', 'SEED'],
  STR_MTX_GEN: ['A (a mátrix)', 'N (sorok)', 'M (oszlopok)', 'HOSSZ (sztringhossz)', 'SEED'],
  NUM_MTX_GEN: ['A (a mátrix)', 'N (sorok)', 'M (oszlopok)', 'TOL', 'IG', 'SEED'],
};

function tableText(rows) {
  const H = ['Funkció', 'Azonosító', 'Típus', 'Jelleg'];
  const w = [0, 1, 2].map(c => Math.max(H[c].length, ...rows.map(r => r[c].length)) + 3);
  const line = r => r.map((x, i) => i < 3 ? x.padEnd(w[i]) : x).join('');
  return [line(H), '_'.repeat(w[0] + w[1] + w[2] + 8), ...rows.map(line)].join('\n');
}

function buildWalk(t, segP) {
  const seg = !!t.seged, A = window.ALGO, E = window.EXPLAIN;
  const consts = t.consts ? t.consts.split('\n') : [], rows = t.table, code = t.code.split('\n');
  const gens = seg ? [...new Set(code.map(l => (l.trim().match(/^(NUM_VEKT_GEN|STR_VEKT_GEN|STR_MTX_GEN|NUM_MTX_GEN)\(/) || [])[1]).filter(Boolean))] : [];
  const needStrGen = gens.some(g => g.startsWith('STR'));
  const subTabs = seg ? segP.subs.map(s => s.name) : [];
  const out = t.answerKind === 'real1' ? t.answer.replace(',', '.') : (t.answer ?? '');
  const S = []; /* lépések */
  const st = { loaded: false, nConst: 0, nVar: 0, nCode: 0, top: 'Konstansok', alg: 'Főprogram', out: '', dialog: null, msg: null, hl: null, menu: null };
  const push = (o) => S.push(Object.assign({}, JSON.parse(JSON.stringify(st)), o.state || {}, { title: o.title, body: o.body, type: o.type || '', see: o.see || '', key: o.key || '' }));

  push({ title: 'Indítsd el a PszKodIDE-t', body: `Kattints duplán a <b>PszKodIDE</b> ikonra. A vizsgán jelszót kér: a <b>feladatlapon</b> lévő aktuális jelszót írd be, és nyomj OK-t. (Ha újraindítod a programot, újra kéri.)`, see: 'Megnyílik a program üres projekttel: fent az adatszerkezet (Konstansok, Típusok, Változók fülek), középen az algoritmus (Főprogram lap), alul az Input/Output.' });
  if (seg) {
    push({ title: 'Töltsd le a segédletet', body: `A vizsgafeladatlap tetején (a „FONTOS” részben) kattints a <b>Segedszubrutinok.txt</b> linkre, és mentsd az <b>Asztalra</b>. Ne nyisd meg Jegyzettömbbel és ne mentsd újra – a PszKodIDE csak az eredeti kódolású fájlt tudja jól beolvasni.`, see: 'A fájl ott van az Asztalon.' });
    st.loaded = true; st.menu = 'Fájl → Megnyitás';
    push({ title: 'Nyisd meg a segédletet projektként', key: 'Ctrl+O', body: `Menü: <b>Fájl → Megnyitás</b> (vagy <kbd>Ctrl</kbd>+<kbd>O</kbd>). Keresd meg az <b>Asztalon</b> a <b>Segedszubrutinok.txt</b>-t, és nyisd meg.<br><br><b>Miért így?</b> Ez a fájl egy kész PszKodIDE-projekt: benne vannak a generáló szubrutinok (NUM_VEKT_GEN, STR_MTX_GEN…), a konstansaik és a típusaik. Ha megnyitod, a te programod (a Főprogram) <b>meghívhatja</b> ezeket. Ez az „importálás”: nem kell semmit átmásolnod.`, see: `A Konstansok fülön megjelennek a segédlet konstansai (NMAX_NUM_1D 100…), és az algoritmus résznél a Főprogram lap mellett új lapok: ${subTabs.join(', ')}.` });
    st.menu = null; st.alg = gens[0] || 'NUM_VEKT_GEN'; st.hl = 'algtabs';
    push({ title: `Nézd meg a(z) ${gens[0]} lapot (csak megnézni!)`, body: `Kattints az algoritmus rész <b>${gens[0]}</b> lapjára. Ez a szubrutin, amit használni fogsz. Az első (nem megjegyzés) sora a <b>fejléc</b>: <code>${segP.subs.find(s => s.name === gens[0]).header}</code>.<br><br>A zárójelben lévő nevek a szubrutin <b>bemenetei és kimenete</b>, ebben a sorrendben: ${GEN_PARAMS[gens[0]].map((p, i) => `<b>${i + 1}.</b> ${p}`).join(', ')}.<br><br>Ezen a lapon <b>semmit ne írj át</b>. A szubrutin olyan, mint egy gép: te csak megmondod neki, mit adjon, és ő megcsinálja.${needStrGen ? ' (A STR_GEN lapot ez a szubrutin magától használja – azzal sincs dolgod.)' : ''}`, see: 'A szubrutin kódja: RANDOMSEED(SEED), majd egy for ciklus, ami feltölti az A tömböt.' });
    st.alg = 'Főprogram'; st.hl = null; st.msg = 'A projekt szintaktikailag helyes.';
    push({ title: 'Ellenőrizd a betöltést', key: 'Ctrl+F9', body: `Nyomj <kbd>Ctrl</kbd>+<kbd>F9</kbd>-et (Projekt → Szintaktikai ellenőrzés), <b>mielőtt bármit írnál</b>.<br><br>Két okból: (1) ha most nincs hiba, akkor később minden hiba a te részedben lesz; (2) a segédlet típusai (NUM_VEKTOR, STR_MTX, STR_ELEM…) <b>csak ezután</b> jelennek meg a Változók ablak „Típus” listájában.`, see: 'Egy üzenet: a projekt szintaktikailag helyes. (Ha sok hibát jelez a konstansoknál, a fájl kódolása elromlott – töltsd le újra.)' });
    st.msg = null;
    push({ title: 'Mentsd el más néven', body: `Fájl → <b>Mentés másként</b>, pl. <code>feladat.txt</code> néven. Így az eredeti segédlet érintetlen marad a következő feladathoz (ahhoz újra az eredetit nyisd meg).`, see: 'Az ablak fejlécében az új név látszik.' });
  } else {
    st.menu = 'Fájl → Új projekt';
    push({ title: 'Új projekt', key: 'Ctrl+N', body: 'Válaszd a <b>Fájl → Új projekt</b> menüpontot (<kbd>Ctrl</kbd>+<kbd>N</kbd>). Ehhez a megoldáshoz elég az üres projekt.', see: 'Minden fül és lap üres.' });
    st.menu = null;
  }
  if (t.setup) push({ title: 'Készítsd elő a bemenetet', body: esc(t.setup) });
  /* konstansok */
  if (consts.length) {
  st.top = 'Konstansok'; st.hl = 'top';
  push({ title: 'Kattints a Konstansok fülre', body: `Fent, az adatszerkezet részen kattints a <b>Konstansok</b> fülre${seg ? ', és menj a szöveg legvégére (kattints az utolsó sor után, vagy <kbd>Ctrl</kbd>+<kbd>End</kbd>), majd nyomj Entert, hogy új sorban kezdj' : ''}.<br><br><b>Mi az a konstans?</b> Egy név egy fix számhoz. A feladat szövegében lévő számokat (darab, határok, Seed…) itt adjuk meg névvel, hogy az algoritmusban nevek szerepeljenek.`, see: seg ? 'A segédlet konstansai, alattuk üres sor – ide írsz.' : 'Üres szövegmező.' });
  consts.forEach((c, i) => {
    st.nConst = i + 1;
    const [nm, val] = [c.split(' ')[0], c.slice(c.indexOf(' ') + 1)];
    push({ title: `Konstans: ${nm}`, type: c, body: `Írd be új sorba, <b>a sor elején</b> (behúzás nélkül): <code>${esc(c)}</code><br><br><b>${nm}</b> = ${CONST_WHY[nm] || 'a feladatból vett érték'}. A név és az érték között <b>egy szóköz</b> van, egyenlőségjel nem kell.${nm === 'TSEED' || /SEED$/.test(nm) ? ' Miért nem csak „SEED”? Mert a segédlet szubrutinjainak van <code>SEED</code> nevű paramétere, és a PszKodIDE-ben egy név csak egyszer szerepelhet.' : ''}`, see: `A Konstansok fülön ${i + 1}. saját sorként: ${esc(c)}` });
  });
  }
  if (t.types) {
    st.top = 'Típusok'; st.hl = 'top'; st.showTypes = true;
    push({ title: 'Vedd fel a saját típusokat', type: t.types, body: 'A <b>Típusok</b> fülön írd be a deklarációkat. A rekord behúzott sorai az egy rekordhoz tartozó mezők. Nyomj <kbd>Ctrl</kbd>+<kbd>F9</kbd>-et, mielőtt ezeket a típusokat a Változók fülön kiválasztod.', see: 'A deklarációk a Típusok fülön jelennek meg.' });
  }
  /* változók */
  st.top = 'Változók'; st.hl = 'top';
  push({ title: 'Kattints a Változók fülre', body: `Most a <b>Változók</b> fül jön. Ez az adatszerkezeti táblázat: minden változó (ami értéket kap az algoritmusban) egy sor. Nem gépeled, hanem egy ablakban töltöd ki.<br><br>Ezt a ${rows.length} változót kell felvenned: ${rows.map(r => `<code>${r[1]}</code>`).join(', ')}.`, see: 'Egy táblázat fejléccel (Funkció, Azonosító, Típus, Jelleg) és egy üres sorral.' });
  rows.forEach((r, i) => {
    st.dialog = r; st.nVar = i;
    push({ title: `Változó: ${r[1]} – ablak kitöltése`, body: `Kattints a táblázat <b>utolsó, üres sorára</b>, és nyomj <kbd>Enter</kbd>-t (vagy kattints rá duplán). Megnyílik a változó ablaka. Töltsd ki:<br>• <b>Funkció:</b> ${esc(r[0])}<br>• <b>Azonosító:</b> ${r[1]}<br>• <b>Típus:</b> a legördülő listából: <b>${r[2]}</b>${/^(NUM|STR)_/.test(r[2]) ? ' (a lista végén van – ha nincs ott, előbb Ctrl+F9!)' : ''}<br>• <b>Jelleg:</b> ${r[3]}<br><br><b>Miért?</b> ${E.rowWhy(r) || esc(r[0]) + '.'}`, see: 'A kitöltött ablak – utána OK.' });
    st.dialog = null; st.nVar = i + 1;
    push({ title: `Változó: ${r[1]} – OK`, body: `Nyomd meg az <b>OK</b> gombot. A változó bekerül a táblázatba.`, see: `A táblázatban ${i + 1} sor van.` });
  });
  if (t.subroutine) {
    const sub = t.subroutine;
    st.alg = sub.name; st.hl = 'algtabs'; st.customTab = true;
    st.nVar = 0;
    push({ title: `Hozd létre a(z) ${sub.name} szubrutint`, body: 'Hozz létre egy új szubrutint a projektben. A saját lapján vedd fel az alábbi változókat, majd a következő lépésben írd be a szubrutin kódját.' + codeBlockW(tableText(sub.table), 'A szubrutin változói') });
    st.customCode = true;
    push({ title: 'Írd be a szubrutin kódját', type: sub.code, body: 'A két paraméter az átadott szám és a RANDOM felső határa. A <code>return</code> visszaadja a kiszámított értéket a Főprogramnak.' });
    st.nVar = rows.length;
  }
  /* algoritmus */
  st.top = 'Változók'; st.alg = 'Főprogram'; st.hl = 'alg';
  push({ title: 'Kattints a Főprogram lapra', body: `Középen, az algoritmus részen kattints a <b>Főprogram</b> lapra (az első lap). Ide írod a programot.<br><br><b>Behúzás:</b> ami egy <code>for</code>, <code>if</code>, <code>while</code> vagy <code>else</code> alá tartozik, azt <b>2 szóközzel</b> beljebb kezded. Tabulátort soha ne használj!`, see: 'Üres szövegmező.' });
  code.forEach((l, i) => {
    st.nCode = i + 1;
    const g = (l.trim().match(/^(NUM_VEKT_GEN|STR_VEKT_GEN|STR_MTX_GEN|NUM_MTX_GEN)\((.*)\)$/));
    const ind = l.match(/^ */)[0].length;
    const explanation = t.archive ? esc(E.archiveLine(l)) : E.explainLine(l);
    let body = `Írd be: <code>${esc(l.trim())}</code>${ind ? ` – <b>${ind} szóközzel</b> beljebb (${ind / 2}. szint)` : ' – a sor elején, behúzás nélkül'}.${explanation ? '<br><br>' + explanation : ''}`;
    if (g) {
      const args = g[2].split(',').map(x => x.trim()), names = GEN_PARAMS[g[1]];
      body = `<b>Ez a szubrutin meghívása.</b> Írd be a Főprogram ${i === 0 ? 'legelső' : i + 1 + '.'} sorába, behúzás nélkül: <code>${esc(l.trim())}</code><br><br><b>Mikor?</b> Mielőtt bármit csinálnál a számokkal – ezért ${i === 0 ? 'ez az első sor' : 'ilyen korán'}. <b>Hova?</b> A Főprogramba, egy saját sorba (nem Ki:-be, nem értékadásba).<br><br><b>Mi történik, amikor ez a sor lefut?</b> A program „átugrik” a ${g[1]} lapra, és a te értékeidet adja a szubrutin paramétereinek – sorrend szerint:<div class="map">${args.map((a, k) => `<div><code>${a}</code><span>→</span><b>${names[k]}</b></div>`).join('')}</div>A szubrutin feltölti a(z) <code>${args[0]}</code> ${/MTX/.test(g[1]) ? 'mátrixot' : 'tömböt'}, majd visszatér a Főprogram következő sorára. Innentől <code>${args[0]}</code> tele van adatokkal.`;
    }
    if (t.notes?.[i]) body += `<p><b>Ebben a feladatban:</b> ${esc(t.notes[i])}</p>`;
    push({ title: g ? `${i + 1}. sor – a ${g[1]} meghívása` : `${i + 1}. sor`, type: l, body, see: `A Főprogramban ${i + 1} sor van.` });
  });
  /* futtatás */
  st.hl = 'menu'; st.msg = 'A projekt szintaktikailag helyes.'; st.menu = 'Projekt → Szintaktikai ellenőrzés';
  push({ title: 'Szintaktikai ellenőrzés', key: 'Ctrl+F9', body: `Nyomj <kbd>Ctrl</kbd>+<kbd>F9</kbd>-et. A program ellenőrzi, hogy mindent jól írtál-e (nevek, behúzás, zárójelek).<br><br><b>Ha hibát jelez:</b> a hibás sor piros. Jobb klikk rajta → <b>„Hiba megtekintés”</b> megmondja, mi a baj. Javítás előtt nyomj <kbd>Ctrl</kbd>+<kbd>F10</kbd>-et (hibakiemelések törlése), különben nem tudsz szerkeszteni. Leggyakoribb hibák: elírt név, kimaradt változó a Változók fülről, tabulátor a behúzásban.`, see: 'Üzenet: a projekt szintaktikailag helyes.' });
  st.msg = null; st.menu = 'Végrehajtás → Futtatás'; st.out = out; st.hl = 'out';
  push({ title: 'Futtatás', key: 'F9', body: 'Nyomj <kbd>F9</kbd>-et (Végrehajtás → Futtatás). A <code>Ki:</code> utasítások eredményét az Input/Output lapon látod.', see: out ? `Ellenőrző eredmény: <code>${esc(out)}</code>` : 'Futtasd a választott bemenettel, és ellenőrizd az Input/Output lapot és az esetleg létrejött fájlokat.' });
  if (t.archive) return S;
  st.menu = null; st.hl = 'out';
  push({ title: 'Az eredmény beírása', body: `A kiírt értéket írd be a vizsga <b>Eredmény</b> mezőjébe: <span class="answer">${esc(t.answer)}</span>${t.answerKind === 'real1' ? ' – a pontot cseréld <b>vesszőre</b>!' : t.answerKind === 'str' ? ' – pontosan, kis- és nagybetűkkel.' : '.'}`, see: '' });
  st.hl = 'top'; st.top = 'Változók';
  push({ title: 'A táblázat bemásolása a vizsgába', body: `A Változók fülön kattints <b>jobb gombbal</b> a táblázatra → <b>„A táblázat vágólapra másolása”</b>. A vizsga „Az Ön által készített adatszerkezeti táblázat” mezőjébe: először másold be a <b>konstansokat</b> (a Konstansok fülről a saját soraidat kijelölve, Ctrl+C), alá egy üres sort, majd illeszd be a táblázatot (Ctrl+V). Ez kerül a mezőbe:${codeBlockW(consts.join('\n') + '\n\n' + tableText(rows), 'a vizsga táblázat-mezőjébe')}`, see: '' });
  st.hl = 'alg';
  push({ title: 'Az algoritmus bemásolása a vizsgába', body: `A Főprogram lapon <kbd>Ctrl</kbd>+<kbd>A</kbd> (mindent kijelöl), <kbd>Ctrl</kbd>+<kbd>C</kbd>, majd a vizsga „Az Ön által készített algoritmus” mezőjébe <kbd>Ctrl</kbd>+<kbd>V</kbd>. Kész!`, see: '' });
  return S;
}

function esc(s) { return window.ALGO.esc(s); }
let codeBlockW = c => `<pre class="code">${esc(c)}</pre>`;

function renderScreen(s, t, segP) {
  const seg = !!t.seged;
  const consts = (t.consts ? t.consts.split('\n') : []).slice(0, s.nConst), rows = t.table.slice(0, s.nVar), code = t.code.split('\n').slice(0, s.nCode);
  const subTabs = s.loaded ? segP.subs.map(x => x.name) : [];
  if (s.customTab) subTabs.push(t.subroutine.name);
  const topTabs = ['Konstansok', 'Típusok', 'Változók'];
  const lastConst = s.title.startsWith('Konstans:'), lastCode = /^\d+\. sor/.test(s.title);
  let topBody = '';
  if (s.top === 'Konstansok') topBody = `<pre class="pk-text">${s.loaded ? '<span class="pk-dim">/* … a segédlet konstansai … */\nKISBETUK "aábcd…"\nKARAKTEREK KISBETUK+NAGYBETUK+…</span>\n' : ''}${consts.map((c, i) => `<span class="${lastConst && i === consts.length - 1 ? 'pk-new' : ''}">${esc(c)}</span>`).join('\n')}<span class="pk-cur">▏</span></pre>`;
  else if (s.top === 'Változók') topBody = `<table class="pk-grid"><tr><th>Funkció</th><th>Azonosító</th><th>Típus</th><th>Jelleg</th></tr>${rows.map((r, i) => `<tr class="${s.title.includes('– OK') && i === rows.length - 1 ? 'pk-new' : ''}"><td>${esc(r[0])}</td><td>${r[1]}</td><td>${esc(r[2])}</td><td>${r[3]}</td></tr>`).join('')}<tr class="pk-empty"><td colspan="4">&nbsp;</td></tr></table>`;
  else topBody = `<pre class="pk-text">${s.loaded ? '<span class="pk-dim">NUM_ELEM Egész\nNUM_VEKTOR Egydimenziós NUM_ELEM típusú…\n…</span>' : ''}${s.showTypes ? esc(t.types) : ''}</pre>`;
  let algBody;
  if (s.alg === 'Főprogram') algBody = `<pre class="pk-text pk-code">${code.map((l, i) => `<span class="${lastCode && i === code.length - 1 ? 'pk-new' : ''}">${esc(l) || ' '}</span>`).join('\n')}<span class="pk-cur">▏</span></pre>`;
  else {
    const custom = s.alg === t.subroutine?.name;
    const subCode = custom ? (s.customCode ? t.subroutine.code : '') : (segP.subs.find(x => x.name === s.alg)?.code || '');
    algBody = `<pre class="pk-text pk-code">${esc(subCode)}</pre>`;
  }
  const dlg = s.dialog ? `<div class="pk-dialog"><div class="pk-dh">Változó</div>
    <label>Funkció<input value="${esc(s.dialog[0])}" readonly></label><label>Azonosító<input value="${s.dialog[1]}" readonly></label>
    <label>Típus<select disabled><option>${esc(s.dialog[2])}</option></select></label><label>Jelleg<input value="${s.dialog[3]}" readonly></label>
    <div class="pk-btns"><span class="pk-btn hot">OK</span><span class="pk-btn">Mégse</span></div></div>` : '';
  const msg = s.msg ? `<div class="pk-msg"><div class="pk-dh">Információ</div><p>${s.msg}</p><span class="pk-btn hot">OK</span></div>` : '';
  return `<div class="pk">
    <div class="pk-title">PszKodIDE – ${s.loaded ? (s.title.includes('Mentsd') || S_saved(s) ? 'Feladat' : 'Segedszubrutinok') : 'Új projekt'}</div>
    <div class="pk-menu"><span class="${s.menu && s.menu.startsWith('Fájl') ? 'on' : ''}">Fájl</span><span>Szerkesztés</span><span class="${s.menu && s.menu.startsWith('Projekt') ? 'on' : ''}">Projekt</span><span class="${s.menu && s.menu.startsWith('Végrehajtás') ? 'on' : ''}">Végrehajtás</span><span>Súgó</span>${s.menu ? `<em>${s.menu}</em>` : ''}</div>
    <div class="pk-pane ${s.hl === 'top' ? 'hl' : ''}"><div class="pk-tabs">${topTabs.map(x => `<span class="${x === s.top ? 'on' : ''}">${x}</span>`).join('')}${subTabs.map(x => `<span class="sub">${x}</span>`).join('')}</div><div class="pk-body">${topBody}</div></div>
    <div class="pk-pane ${s.hl === 'alg' || s.hl === 'algtabs' ? 'hl' : ''}"><div class="pk-tabs"><span class="${s.alg === 'Főprogram' ? 'on' : ''}">Főprogram</span>${subTabs.map(x => `<span class="${x === s.alg ? 'on' : ''} sub">${x}</span>`).join('')}</div><div class="pk-body tall">${algBody}</div></div>
    <div class="pk-pane ${s.hl === 'out' ? 'hl' : ''}"><div class="pk-tabs"><span class="on">Input/Output</span><span>Output 40x80</span></div><div class="pk-body short"><pre class="pk-text">${esc(s.out)}</pre></div></div>
    ${dlg}${msg}
  </div>`;
}
function S_saved(s) { return !s.title.startsWith('Nyisd') && !s.title.startsWith('Nézd') && !s.title.startsWith('Ellenőrizd') && !s.title.startsWith('Töltsd'); }

window.WALK = { buildWalk, renderScreen, tableText, setCodeBlock: f => { codeBlockW = f; } };
})();
