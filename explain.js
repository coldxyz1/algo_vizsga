/* ===================================================================
   Soronkénti magyarázat az algoritmusokhoz + "Miért így?" az
   adatszerkezeti táblázat soraihoz.
   =================================================================== */
(function (root) {
'use strict';
const GEN = {
  NUM_VEKT_GEN: ['tömb', 'darabszám', 'alsó határ', 'felső határ', 'Seed'],
  STR_VEKT_GEN: ['tömb', 'darabszám', 'sztringhossz', 'Seed'],
  STR_MTX_GEN: ['mátrix', 'sorok száma', 'oszlopok száma', 'sztringhossz', 'Seed'],
  NUM_MTX_GEN: ['mátrix', 'sorok száma', 'oszlopok száma', 'alsó határ', 'felső határ', 'Seed'],
};
const RULES = [
  [/^OSSZES <- 0$/, () => `Az összes hallgatói átlag összege 0-ról indul.`],
  [/^for S <- 1, SOROK$/, () => `Külső ciklus: végigmegyünk minden soron, vagyis minden hallgatón.`],
  [/^VAN1 <- hamis$/, () => `Minden hallgató elején: még nem láttunk nála 1-est.`],
  [/^SOSSZ <- 0$/, () => `Minden hallgató elején nullázzuk a jegyei összegét, különben az előző hallgatóé benne maradna.`],
  [/^SDB <- 0$/, () => `Minden hallgató elején nullázzuk a nem 0 jegyei darabszámát.`],
  [/^for O <- 1, OSZLOPOK$/, () => `Belső ciklus: az adott hallgató összes tárgyán (oszlopán) végigmegyünk.`],
  [/^if T\[S,O\] = 1$/, () => `Ha ebből a tárgyból 1-est kapott…`],
  [/^VAN1 <- igaz$/, () => `…megjegyezzük. Így a sor végén tudjuk, hogy az átlaga 1 lesz.`],
  [/^if T\[S,O\] <> 0$/, () => `A 0 azt jelenti, hogy nem tanulja a tárgyat, ezért csak a nem 0 jegyekkel számolunk.`],
  [/^SOSSZ <- SOSSZ \+ T\[S,O\]$/, () => `A jegyet hozzáadjuk a hallgató jegyeinek összegéhez.`],
  [/^SDB <- SDB \+ 1$/, () => `Eggyel több jegye van, amivel átlagolni kell.`],
  [/^if VAN1$/, () => `A sor végén: volt 1-ese?`],
  [/^ATL <- 1$/, () => `Ha volt 1-ese, a szabály szerint az átlaga 1.`],
  [/^ATL <- SOSSZ \/ SDB$/, () => `Ha nem volt 1-ese, az átlag a nem 0 jegyek összege osztva a darabszámukkal. A „/” valós eredményt ad, nem kerekítünk.`],
  [/^OSSZES <- OSSZES \+ ATL$/, () => `A hallgató átlagát kerekítés nélkül hozzáadjuk az összeghez.`],
  [/^VEGSO <- OSSZES \/ SOROK$/, () => `Az átlagok átlaga: az összeget elosztjuk a hallgatók számával.`],
  [/^Ki: VSTR\(VEGSO, 1\)$/, () => `Kiírás egy tizedesre kerekítve. Ponttal írja ki, beadáskor tizedesvesszőt használj.`],
  [/^NUM_MTX_GEN\(T, SOROK, OSZLOPOK, ALSO, FELSO, TSEED\)$/, () => `A segédlet legenerálja a jegymátrixot a T-be: sorok, oszlopok, alsó és felső határ, Seed, ebben a sorrendben.`],
  /* --- PszKodIDE-biztos nevekkel írt sorok --- */
  [/^SZAML <- 0$/, () => `A számlálót (SZAML) nullázzuk. Nem DB-nek hívjuk, mert a DB név már szerepel a Segedszubrutinok.txt-ben (a NUM_VEKT_GEN-ben), és a PszKodIDE-ben minden névnek egyedinek kell lennie.`],
  [/^for K <- 1, (DARAB|SOROK)$/, m => `Végigmegyünk az 1..${m[1]} indexeken (${m[1] === 'DARAB' ? 'a tömb elemein' : 'a mátrix sorain'}). A ciklusváltozó K – az I foglalt a segédletben.`],
  [/^for K <- 1, (DARAB|SOROK)-1$/, m => `A buborékrendezés külső ciklusa: ${m[1]}−1 menet kell, mert az utolsó elem a végén magától a helyére kerül. A K. menet után a K. hely már végleges.`],
  [/^for L <- (DARAB|SOROK), K\+1, -1$/, () => `Belső ciklus <b>visszafelé</b> (a harmadik szám a lépésköz: −1). A végéről indulva a szomszédos L. és L−1. elemet hasonlítjuk, így a „legkisebb” elem felbuborékol a K. helyre.`],
  [/^for P <- 1, OSZLOPOK$/, () => `Sorcsere: a két sor <b>minden</b> oszlopát ki kell cserélni, különben a sorok „szétesnének”.`],
  [/^for L <- 1, OSZLOPOK$/, () => `Az aktuális sor minden oszlopán (cellájában) végigmegyünk.`],
  [/^if T\[K\] (>=|<=|>|<) HATAR$/, m => `Feltétel (szűrés): csak a <code>T[K] ${m[1]} HATAR</code> elemekkel foglalkozunk, a többit átugorjuk. A HATAR egy saját konstans.`],
  [/^OSSZ <- OSSZ \+ T\[K\]$/, () => `Összegzés: az eddigi összeghez hozzáadjuk az aktuális elemet.`],
  [/^SZAML <- SZAML \+ 1$/, () => `Megszámlálás: eggyel több megfelelő elem.`],
  [/^if SZAML > 0$/, () => `Védelem: ha egyetlen elem sem felelt meg, SZAML = 0, és nullával osztanánk.`],
  [/^ATLAG <- OSSZ \/ (SZAML|DARAB)$/, m => `Átlag = összeg / darab. A <code>/</code> osztás eredménye mindig <b>valós</b>, ezért ATLAG típusa Valós.${m[1] === 'DARAB' ? ' Itt minden elem számít, ezért DARAB-bal osztunk.' : ''}`],
  [/^Ki: VSTR\(ATLAG, 1\)$/, () => `<code>VSTR(szám, tizedesek)</code> a valós számot egy tizedesre kerekítve írja ki (pl. 2903.6). A PszKodIDE <b>ponttal</b> írja – a vizsgán tizedes<b>vesszővel</b> add be: 2903,6.`],
  [/^Ki: (SZAML|MIN|MAX)$/, m => `Az eredmény kiírása – ezt írod be az „Eredmény” mezőbe.`],
  [/^(MAX|MIN) <- T\[K\]$/, m => `Megjegyezzük az eddigi ${m[1] === 'MAX' ? 'legnagyobb' : 'legkisebb'} elemet.`],
  [/^if T\[K\] (>|<) (MAX|MIN)$/, m => `Külön if-ben hasonlítunk az eddigi ${m[2] === 'MAX' ? 'legnagyobbal' : 'legkisebbel'} (nem „else if”-ben és nem OR-ral), mert a PszKodIDE a logikai kifejezés minden részét kiértékeli – így sosem hasonlítunk még üres változóval.`],
  [/^if T\[L,RENDOSZ\] (<|>) T\[L-1,RENDOSZ\]$/, m => `Az L. és a fölötte lévő L−1. sort a rendezési oszlop szerint hasonlítjuk. Ha rossz sorrendben vannak, cserélni kell. Sztringeknél is működik a &lt; és &gt;.`],
  [/^CS <- T\[L,P\]$/, () => `Csere 1. lépés: az L. sor P. elemét elmentjük a segédváltozóba (különben felülírnánk).`],
  [/^T\[L,P\] <- T\[L-1,P\]$/, () => `Csere 2. lépés: a felső elemet lehozzuk.`],
  [/^T\[L-1,P\] <- CS$/, () => `Csere 3. lépés: az elmentett elem kerül fel.`],
  [/^if \(JEGY\[L\] > JEGY\[L-1\]\) OR \(\(JEGY\[L\] = JEGY\[L-1\]\) AND \(NEPTUN\[L\] < NEPTUN\[L-1\]\)\)$/, () => `Két kulcsos összehasonlítás: az L. hallgató kerüljön előre, ha <b>nagyobb a jegye</b>, VAGY ha <b>egyenlő a jegye, de kisebb a kódja</b>. A zárójelek kötelezőek, mert az AND/OR erősebb, mint az összehasonlítás.`],
  [/^CSJ <- JEGY\[L\]$/, () => `A jegyek cseréje (3 lépés) – egész segédváltozóval.`],
  [/^JEGY\[L\] <- JEGY\[L-1\]$/, () => `…`],
  [/^JEGY\[L-1\] <- CSJ$/, () => `…jegyek cseréje kész.`],
  [/^CSN <- NEPTUN\[L\]$/, () => `A hozzájuk tartozó Neptun kódokat is cseréljük, különben a kód és a jegy „elválna”. Sztring (STR_ELEM) segédváltozó kell.`],
  [/^NEPTUN\[L\] <- NEPTUN\[L-1\]$/, () => `…`],
  [/^NEPTUN\[L-1\] <- CSN$/, () => `…kódok cseréje kész – a hallgató két adata együtt mozgott.`],
  [/^SZO <- T\[K,L\]$/, () => `A K. sor L. cellájában lévő sztringet egy segédváltozóba tesszük (SZO – az ST név foglalt a segédletben).`],
  [/^for P <- 1, LENGTH\(SZO\)$/, () => `A sztring minden karakterén végigmegyünk: <code>LENGTH(SZO)</code> a sztring hossza.`],
  [/^C <- SZO\[P\]$/, () => `A sztring P. karaktere (a sztringet is lehet indexelni). C típusa Karakter.`],
  [/^if C IN \[(.*)\]$/, m => `Benne van-e C a <code>[${m[1]}]</code> karakterhalmazban? Az <code>IN</code> halmazba tartozást vizsgál. Az ékezetes betűk nincsenek benne.`],
  [/^if K = 1$/, () => `Az első sornál még nincs mihez hasonlítani: ennek a darabszáma lesz a kezdőérték.`],
  [/^(MIN|MAX) <- SZAML$/, m => `Elmentjük az új ${m[1] === 'MIN' ? 'legkisebb' : 'legnagyobb'} darabszámot.`],
  [/^if SZAML (<|>) (MIN|MAX)$/, m => `A többi sornál: ha ${m[1] === '<' ? 'kevesebb' : 'több'} karaktert találtunk, mint az eddigi ${m[1] === '<' ? 'legkevesebb' : 'legtöbb'}, felülírjuk. (Külön if-ben, mert a PszKodIDE minden feltételrészt kiértékel – az első sornál ${m[2]} még üres lenne.)`],
  /* --- régi (eredeti jelölésű) sorok --- */
  [/^\/\*(.*)\*\/$/, m => `Megjegyzés: nem hajtódik végre, csak az olvasónak (és a javítónak) segít. Érdemes a nagyobb részek elé írni.`],
  [/^(NUM_VEKT_GEN|STR_VEKT_GEN|STR_MTX_GEN|NUM_MTX_GEN)\((.*)\)$/, m => {
    const args = m[2].split(',').map(s => s.trim()), names = GEN[m[1]];
    return `A segédlet szubrutinjának hívása. A paraméterek <b>sorrendje kötött</b>: ${args.map((a, i) => `<code>${a}</code> = ${names[i]}`).join(', ')}. Az első paraméterbe kerül az eredmény (ezért annak a típusa a segédlet ${m[1].startsWith('NUM') ? (m[1].includes('MTX') ? 'NUM_MTX' : 'NUM_VEKTOR') : (m[1].includes('MTX') ? 'STR_MTX' : 'STR_VEKTOR')} típusa).`; }],
  [/^(DB|OSSZ) <- 0$/, m => `Kezdőérték: a ${m[1] === 'DB' ? 'számlálót' : 'gyűjtőváltozót'} a ciklus <b>előtt</b> nullázzuk. Ha kimarad, ismeretlen értékről indulna – ez a leggyakoribb hiba.`],
  [/^JO <- igaz$/, () => `Feltételezzük, hogy a szám jó. Ha a vizsgálat közben rossz számjegyet találunk, hamisra állítjuk. (A ciklus <i>belsejében</i> van, mert minden számnál újra igazról kell indulni!)`],
  [/^VAN <- hamis$/, () => `Jelző: még nem találtunk megfelelő elemet. Ez kell ahhoz, hogy tudjuk, mikor jön az első.`],
  [/^for I <- TOL, IG$/, () => `Számlálós ciklus: <code>I</code> sorban felveszi a TOL, TOL+1, …, IG értékeket – így minden számot megvizsgálunk az intervallumban (a határokat is).`],
  [/^for I <- 1, N$/, () => `Végigmegyünk az 1..N indexeken (a tömb elemein, illetve a mátrix sorain). Az indexelés 1-től indul.`],
  [/^for I <- 1, N-1$/, () => `A buborékrendezés külső ciklusa: N-1 menet kell, mert az utolsó elem a végén magától a helyére kerül. Az I. menet után az I. hely már végleges.`],
  [/^for J <- N, I\+1, -1$/, () => `Belső ciklus <b>visszafelé</b> (a harmadik szám a lépésköz: −1). A végéről indulva a szomszédos J. és J−1. elemet hasonlítjuk, így a „legkisebb” elem felbuborékol az I. helyre.`],
  [/^for K <- 1, M$/, () => `Sorcsere: a két sor <b>minden</b> oszlopát (1..M) ki kell cserélni, különben a sorok „szétesnének”.`],
  [/^SZ <- I$/, () => `Másolatot készítünk, mert a számjegyekre bontás tönkreteszi a számot – I-t (a ciklusváltozót) tilos módosítani.`],
  [/^while \(SZ > 0\) AND JO$/, () => `Elöltesztelő ciklus: addig fut, amíg van még számjegy (<code>SZ > 0</code>) <b>és</b> még nem találtunk rosszat (<code>JO</code>). Ha bármelyik hamis, leáll – fölösleges tovább nézni.`],
  [/^if \(SZ MOD 10\) MOD 2 = (\d)$/, m => `<code>SZ MOD 10</code> az utolsó számjegy, ennek <code>MOD 2</code>-je mutatja a paritást (0 = páros, 1 = páratlan). Ha ${m[1] === '0' ? 'páros' : 'páratlan'}, a szám nem jó.`],
  [/^if SZ MOD 10 = (\d)$/, m => `<code>SZ MOD 10</code> a szám utolsó számjegye. Ha ez ${m[1]}, a szám nem jó.`],
  [/^JO <- hamis$/, () => `Rossz számjegyet találtunk → a szám nem felel meg. Emiatt a while feltétele hamis lesz, és a ciklus leáll.`],
  [/^SZ <- SZ DIV 10$/, () => `Levágjuk az utolsó jegyet: egészosztás 10-zel (pl. 4567 → 456). A következő körben az eggyel előbbi jegy lesz az utolsó.`],
  [/^FORD <- 0$/, () => `A megfordított szám 0-ról indul – ehhez „ragasztjuk” hozzá a jegyeket. A ciklus <i>belsejében</i> van, mert minden számnál újra kell kezdeni.`],
  [/^while SZ > 0$/, () => `Addig ismétlünk, amíg van még jegy a számban (SZ > 0).`],
  [/^FORD <- FORD \* 10 \+ SZ MOD 10$/, () => `A megfordítás lényege: FORD-ot eggyel balra toljuk (·10), és a végére írjuk SZ utolsó jegyét. Pl. FORD=32, SZ=1 → 321.`],
  [/^if FORD = I$/, () => `Ha a megfordított szám egyenlő az eredetivel, a szám palindrom.`],
  [/^for J <- 1, M$/, () => `Az aktuális sor minden oszlopán (cellájában) végigmegyünk.`],
  [/^ST <- A\[I,J\]$/, () => `Az I. sor J. cellájában lévő sztringet egy segédváltozóba tesszük, így könnyebb a karaktereit elérni.`],
  [/^for K <- 1, LENGTH\(ST\)$/, () => `A sztring minden karakterén végigmegyünk: <code>LENGTH(ST)</code> a sztring hossza.`],
  [/^C <- ST\[K\]$/, () => `A sztring K. karaktere (sztringet is lehet indexelni, mint egy tömböt).`],
  [/^if \(C >= '(.)'\) AND \(C <= '(.)'\)$/, m => `A karakter '${m[1]}' és '${m[2]}' közé esik-e? Karaktereket is össze lehet hasonlítani (a kódjuk szerint). Az ékezetes betűk (á, é, ő…) kódja nagyobb, ezért ezek nem számítanak bele.`],
  [/^if \(I = 1\) OR \(DB (<|>) (MIN|MAX)\)$/, m => `Az első sornál (I = 1) még nincs mihez hasonlítani, ezért azt mindenképp eltesszük; utána csak akkor, ha ${m[1] === '<' ? 'kevesebb' : 'több'} karaktert találtunk, mint az eddigi ${m[1] === '<' ? 'legkevesebb' : 'legtöbb'}.`],
  [/^(MIN|MAX) <- DB$/, m => `Az új ${m[1] === 'MIN' ? 'legkisebb' : 'legnagyobb'} darabszám elmentése.`],
  [/^else$/, () => `<b>else</b> = különben: ez az ág akkor fut, ha a fölötte lévő (vele egy szinten álló) if feltétele hamis volt.`],
  [/^if JO$/, () => `A while után: ha JO még mindig igaz, egyetlen rossz jegyet sem találtunk, tehát a szám megfelel.`],
  [/^DB <- DB \+ 1$/, () => `Megszámlálás: eggyel több megfelelő elem. (Az új érték = régi érték + 1.)`],
  [/^Ki: (DB|OSSZ|ATLAG|MAX|MIN)$/, m => `Az eredmény kiírása. ${m[1] === 'ATLAG' ? 'A PszKodIDE több tizedest ír ki – a beadásnál kerekítsd egy tizedesre, tizedesvesszővel!' : 'Ezt a számot írod be az „Eredmény” mezőbe.'}`],
  [/^A1 <- (.*)$/, m => `Az 1. állítást logikai változóba tesszük: <code>${m[1]}</code> egy összehasonlítás, aminek az értéke igaz vagy hamis – ez közvetlenül értékül adható.`],
  [/^A2 <- (.*)$/, m => `A 2. állítás ugyanígy. <code>(I DIV 10) MOD 10</code> a tízes helyi érték (pl. 457 → 45 → 5), <code>(I DIV 100) MOD 10</code> a százas.`],
  [/^if A1 <> A2$/, () => `„Pontosan az egyik igaz”: két logikai érték akkor különböző (<code>&lt;&gt;</code>), ha az egyik igaz, a másik hamis.`],
  [/^if A1 OR A2$/, () => `„Legalább az egyik igaz”: OR (vagy) – akkor igaz, ha az egyik vagy mindkettő igaz.`],
  [/^if A1 AND A2$/, () => `„Mindkettő igaz”: AND (és) – csak akkor igaz, ha mindkét állítás igaz.`],
  [/^if NOT A1 AND NOT A2$/, () => `„Egyik sem igaz”: mindkettőt tagadjuk (NOT), és mindkét tagadásnak igaznak kell lennie.`],
  [/^if A\[I\] (>=|<=|>|<) HATAR$/, m => `Feltétel (szűrés): csak az <code>A[I] ${m[1]} HATAR</code> elemekkel foglalkozunk, a többit átugorjuk. A HATAR egy saját konstans.`],
  [/^OSSZ <- OSSZ \+ A\[I\]$/, () => `Összegzés: az eddigi összeghez hozzáadjuk az aktuális elemet.`],
  [/^if DB > 0$/, () => `Védelem: ha egyetlen elem sem felelt meg, DB = 0, és nullával osztanánk. (Vizsgán ez plusz pontot érhet.)`],
  [/^ATLAG <- OSSZ \/ (DB|N)$/, m => `Átlag = összeg / darab. A <code>/</code> osztás eredménye mindig <b>valós</b>, ezért ATLAG típusa Valós.${m[1] === 'N' ? ' Itt minden elem számít, ezért N-nel osztunk.' : ''}`],
  [/^Ki: "(.*)"$/, () => `Szöveg kiírása idézőjelek között – ha nincs megfelelő elem.`],
  [/^if NOT VAN$/, () => `Ez az első megfelelő elem? (VAN még hamis.) Ha igen, ő lesz az eddigi legjobb.`],
  [/^(MAX|MIN) <- A\[I\]$/, m => `Megjegyezzük az eddigi ${m[1] === 'MAX' ? 'legnagyobb' : 'legkisebb'} elemet.`],
  [/^VAN <- igaz$/, () => `Mostantól tudjuk, hogy van már megfelelő elem.`],
  [/^else if A\[I\] (>|<) (MAX|MIN)$/, m => `Ha nem az első, összehasonlítjuk az eddigi ${m[2] === 'MAX' ? 'legnagyobbal' : 'legkisebbel'}; ha ${m[1] === '>' ? 'nagyobb' : 'kisebb'}, ő lesz az új.`],
  [/^if VAN$/, () => `Csak akkor írunk ki számot, ha volt megfelelő elem.`],
  [/^KER <- (.*)$/, () => `Egy körcikk kerülete: körív (2·r·π·α/360 – a teljes kerület α/360 része) + a két sugár (2·r). R[I] és SZOG[I] ugyanahhoz a körcikkhez tartozik.`],
  [/^TER <- (.*)$/, () => `Egy körcikk területe: a teljes kör területének (r²·π) α/360 része.`],
  [/^OSSZ <- OSSZ \+ (KER|TER)$/, m => `Összegzés: hozzáadjuk az aktuális körcikk ${m[1] === 'KER' ? 'kerületét' : 'területét'}.`],
  [/^if A\[J,OSZLOP\] (<|>) A\[J-1,OSZLOP\]$/, m => `A J. és a fölötte lévő J−1. sort a rendezési oszlop szerint hasonlítjuk. Ha rossz sorrendben vannak (${m[1] === '<' ? 'növekvőnél a lentebbi kisebb' : 'csökkenőnél a lentebbi nagyobb'}), cserélni kell. Sztringeknél is működik a &lt; és &gt;.`],
  [/^CS <- A\[J,K\]$/, () => `Csere 1. lépés: a J. sor K. elemét elmentjük a segédváltozóba (különben felülírnánk).`],
  [/^A\[J,K\] <- A\[J-1,K\]$/, () => `Csere 2. lépés: a felső elemet lehozzuk.`],
  [/^A\[J-1,K\] <- CS$/, () => `Csere 3. lépés: az elmentett elem kerül fel. Így a három lépéses csere kész.`],
  [/^Ki: COPY\((.*), 1, (\d+)\)$/, m => `<code>COPY(sztring, honnan, hány)</code>: a keresett elem első ${m[2]} karaktere. Ezt írod be eredménynek.`],
  [/^if \(JEGY\[J\] > JEGY\[J-1\]\) OR$/, () => `Két kulcsos összehasonlítás, 1. fele: ha a lentebbi jegye <b>nagyobb</b>, előre kell kerülnie (csökkenő a jegy szerint)…`],
  [/^\(\(JEGY\[J\] = JEGY\[J-1\]\) AND \(NEPTUN\[J\] < NEPTUN\[J-1\]\)\)$/, () => `…VAGY ha a jegyük egyenlő, de a lentebbi Neptun kódja <b>kisebb</b> (azon belül növekvő). A hosszú feltétel több sorba írható.`],
  [/^CSJ <- JEGY\[J\]$/, () => `A jegyek cseréje (3 lépés) – egész segédváltozóval.`],
  [/^JEGY\[J\] <- JEGY\[J-1\]$/, () => `…`],
  [/^JEGY\[J-1\] <- CSJ$/, () => `…jegyek cseréje kész.`],
  [/^CSN <- NEPTUN\[J\]$/, () => `A hozzájuk tartozó Neptun kódokat is cseréljük, különben a kód és a jegy „elválna”. Sztring segédváltozó kell.`],
  [/^NEPTUN\[J\] <- NEPTUN\[J-1\]$/, () => `…`],
  [/^NEPTUN\[J-1\] <- CSN$/, () => `…kódok cseréje kész – a hallgató két adata együtt mozgott.`],
  [/^Ki: NEPTUN\[HELY\]$/, () => `A rendezett lista HELY. eleme – ezt kell beadni (kis- és nagybetű számít).`],
];
function explainLine(line) {
  const t = line.trim();
  if (!t) return '';
  for (const [re, fn] of RULES) { const m = t.match(re); if (m) return fn(m); }
  return '';
}
function archiveLine(line) {
  const text = line.trim();
  if (/^NYIT\(/.test(text)) return 'Megnyitja a fájlt. Az „I” bemenetet, az „O” kimenetet jelöl.';
  if (/^ZAR\(/.test(text)) return 'Lezárja a fájlt. Ezután más módban is újra megnyithatod.';
  if (/^Be\b/.test(text)) return 'Beolvas egy értéket a megadott változóba. Ha a kettőspont előtt fájlváltozó áll, abból a fájlból olvas.';
  if (/^Ki\b/.test(text)) return 'Kiírja a kettőspont utáni értékeket az ablakba vagy a megadott fájlba.';
  if (/^while\b/.test(text)) return 'A behúzott rész addig ismétlődik, amíg a feltétel igaz.';
  if (/^for\b/.test(text)) return 'A ciklusváltozó felveszi a megadott tartomány értékeit. A behúzott sorok minden lépésben lefutnak.';
  if (/^if\b/.test(text)) return 'A következő behúzott sorok csak igaz feltétel esetén futnak le.';
  if (/^else\b/.test(text)) return 'Ez az ág akkor fut le, ha a hozzá tartozó feltétel hamis.';
  const target = text.split('<-')[0].trim();
  if (text.includes('<-')) return `Kiszámítja a nyíl jobb oldalát, és az eredményt a bal oldalon álló ${target} helyre írja.`;
  if (/^VARAKOZAS$/.test(text)) return 'A program megáll, és a folytatásig megvárja a felhasználót.';
  return '';
}
/* ---- a táblázat sorainak indoklása ---- */
const TYPE_WHY = {
  'Egész': 'Egész: csak egész értéket vesz fel.',
  'Valós': 'Valós: tört is lehet (pl. osztás eredménye).',
  'Logikai': 'Logikai: igaz/hamis jelző.',
  'Karakter': 'Karakter: egyetlen betű/jel.',
  'NUM_VEKTOR': 'NUM_VEKTOR: a segédletben definiált egész vektor – a NUM_VEKT_GEN ilyet tölt fel, ezért nem kell újra deklarálni.',
  'STR_VEKTOR': 'STR_VEKTOR: a segédlet sztringvektor-típusa, ezt tölti fel a STR_VEKT_GEN.',
  'STR_MTX': 'STR_MTX: a segédlet sztringmátrix-típusa, ezt tölti fel a STR_MTX_GEN.',
  'STR_ELEM': 'STR_ELEM: egyetlen sztringelem típusa a segédletből – a csere segédváltozója ugyanolyan típusú, mint a cserélt elem.',
};
const JELLEG_WHY = {
  'I': 'I (input): kívülről kapott, bemenő adat.',
  'M': 'M (munka): csak a számolás közben kell, nem eredmény.',
  'O': 'O (output): ez a kimenet.',
  'M,O': 'M,O: számolás közben is használjuk, és ez az eredmény, amit kiírunk.',
  'I,M,O': 'I,M,O: bemenet, közben módosul, és kimenet is.',
};
const ID_WHY = {
  VAN1: 'Jelző: volt-e 1-ese az aktuális hallgatónak. Igaz/hamis, ezért Logikai.', SOSSZ: 'Egy hallgató nem 0 jegyeinek összege; egész jegyek összege, ezért Egész.', SDB: 'Egy hallgató nem 0 jegyeinek száma.', ATL: 'Egy hallgató átlaga; osztás eredménye, ezért Valós.', OSSZES: 'Az átlagok összege; valós számokat adunk össze, ezért Valós.', VEGSO: 'Az átlagok átlaga, ezt írjuk ki, ezért O is.', O: 'A belső ciklus változója (oszlop = tantárgy).',
  I: 'A for ciklus változója – minden ciklushoz kell egy.', J: 'A belső ciklus változója (egymásba ágyazott ciklusnál külön változó kell).', K: 'A (külső) ciklus változója – az I név foglalt a segédletben.',
  SZ: 'Az I másolata, amit számjegyekre bontunk.', JO: 'Jelző: megfelel-e az aktuális szám.', DB: 'Számláló.', OSSZ: 'Gyűjtőváltozó az összeghez.',
  ATLAG: 'Osztás eredménye, ezért Valós.', A1: 'Az 1. állítás értéke.', A2: 'A 2. állítás értéke.', VAN: 'Jelző: volt-e már megfelelő elem.',
  CS: 'A háromlépéses cseréhez kell.', CSJ: 'A jegyek cseréjéhez.', CSN: 'A kódok cseréjéhez (más típus, ezért külön változó).',
  A: 'Ide generáljuk az adatokat.', R: 'A sugarak – külön vektor, mert külön Seed-del generáljuk.', SZOG: 'A szögek – külön vektor, saját Seed-del.',
  KER: 'Körönként változik, és tört szám (π miatt).', TER: 'Körönként változik, és tört szám (π miatt).', MAX: 'Az eddigi legnagyobb.', MIN: 'Az eddigi legkisebb.',
  FORD: 'A szám megfordítva – ezzel hasonlítjuk az eredetit.', ST: 'Egy cella sztringje, hogy a karaktereit vizsgálhassuk.', C: 'Egyetlen karakter a sztringből.',
  T: 'Ide generáljuk az adatokat (az A név a segédletben foglalt).', L: 'Belső ciklus változója (a J név foglalt a segédletben).', P: 'A legbelső ciklus változója.', SZAML: 'Számláló (a DB név foglalt a segédletben).', SZO: 'Egy cella sztringje (az ST név foglalt a segédletben).',
  NEPTUN: 'A rendezés után ebből olvassuk ki az eredményt.', JEGY: 'A rendezés kulcsa.',
};
function rowWhy(r) { return [ID_WHY[r[1]] || '', TYPE_WHY[r[2]] || '', JELLEG_WHY[r[3]] || ''].filter(Boolean).join(' '); }
root.EXPLAIN = { explainLine, archiveLine, rowWhy };
})(typeof window !== 'undefined' ? window : globalThis);
