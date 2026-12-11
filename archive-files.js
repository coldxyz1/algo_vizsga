/* Fájlkezelés és összetett gyakorlás a vizsgaarchívumhoz. */
(function fileTasks(root) {
'use strict';
const { add, v, val, str, loop, result } = root.ARCHIVE;
const textFile = { url: 'ArchiveAdatok.txt', name: 'Adatok.txt', label: 'Adatok.txt letöltése' };
const typedFile = { url: 'ArchiveAdatok.dat', name: 'Adatok.dat', label: 'Adatok.dat letöltése' };
const readText = 'Töltsd le az Adatok.txt-t, és mentsd el. A FAJL konstans értékébe írd be a saját fájlod teljes elérési útját, idézőjelben.';
const readTyped = 'Töltsd le az Adatok.dat-ot. A FAJL konstans értékébe írd be a saját fájlod teljes elérési útját, idézőjelben. A fájl bináris, a PszKodIDE olvassa be a rekordokat.';
const record = 'ADATREK Rekord\n  DATUM Sztring[10]\n  ADAT Valós';
function quarter(id, title, file, matrix) {
  add(3,id,title,'Olvasd be a dátumot és mért értéket soronként. A második negyedévhez (április–június) tartozó mérések átlaga kell egy tizedesre.', file, {
    data:textFile, setup:readText, consts:'FAJL "Adatok.txt"',
    types:matrix ? 'MERES_T Kétdimenziós Valós típusú adatokból álló tömb[100,2]' : undefined,
    table:[v('F','Bemeneti fájl','Szövegfájl','I'),v('SOR','A beolvasott sor',str),v('HNAP','A dátum hónapja'),v('ERTEK','A sor mért értéke',val),v('SZUM','A figyelembe vett értékek összege',val),v('DARAB','A figyelembe vett sorok száma'),...(matrix ? [v('T','Hónap és érték páronként','MERES_T'),v('HELY','Következő mátrixsor'),loop()] : []),result('ATLAG','A második negyedév átlaga',val)],
    code:`NYIT(F, FAJL, "I") | Az I mód olvasásra nyitja meg a fájlt.
SZUM <- 0
DARAB <- 0
${matrix ? 'HELY <- 1\n' : ''}while NOT FAJLVEGE(F)
  Be F: SOR | Minden olvasás egy új dátum–érték sort ad.
  HNAP <- VAL(COPY(SOR, 6, 2)) | Az éééé.hh.nn formában a hónap a 6. karakteren kezdődik.
  ERTEK <- VAL(COPY(SOR, 12, LENGTH(SOR)-11)) | A 11. karakter a szóköz. Utána a sor végéig olvasd a mérési értéket, a mínuszjelet is beleértve.
${matrix ? '  T[HELY,1] <- HNAP | Az 1. oszlop a hónap, a 2. oszlop ugyanennek a mérésnek az értéke.\n  T[HELY,2] <- ERTEK\n  HELY <- HELY + 1\nZAR(F)\nfor K <- 1, HELY-1\n  if (T[K,1] >= 4) AND (T[K,1] <= 6)\n    SZUM <- SZUM + T[K,2]\n    DARAB <- DARAB + 1\n' : '  if (HNAP >= 4) AND (HNAP <= 6) | Csak április, május és június számít.\n    SZUM <- SZUM + ERTEK\n    DARAB <- DARAB + 1\nZAR(F)\n'}if DARAB > 0
  ATLAG <- SZUM / DARAB
  Ki: VSTR(ATLAG, 1) | A VSTR egy tizedesre formázza az eredményt, a szöveg kézi vágása nélkül.
else
  Ki: "Nincs megfelelő mérés"`,
    answer:()=> '7,2', kind:'real1',
  });
}
quarter('szovegfajl-atlag','Szövegfájl: második negyedéves átlag','szovegfajl meresi adatok.txt',false);
quarter('szovegfajl-kerekites','Szövegfájl: az átlag kerekítése','beta szovegfajl meresi adatok kerekitessel.txt',false);
quarter('szovegfajl-matrix','Szövegfájl: átlag mátrixba gyűjtve','mtx szovegfajl meresi adatok.txt',true);

add(3,'tipusos-julius','Típusos fájl: a legnagyobb júliusi mérés','Az ADATREK rekordok közül válaszd ki a júliusiakat és írd ki a legnagyobb mérést. Ha nincs júliusi rekord, jelezd.', 'tipusos fajl meresi adatok.txt', {
  data:typedFile,setup:readTyped,consts:'FAJL "Adatok.dat"',types:record,
  table:[v('F','Bemeneti fájl','ADATREK típusú adatokból álló típusos fájl','I'),v('SOR','A beolvasott rekord','ADATREK'),v('VAN','Volt júliusi rekord','Logikai'),result('MAX','Legnagyobb júliusi mérés',val)],
  code:`NYIT(F, FAJL, "I")
VAN <- hamis
while NOT FAJLVEGE(F)
  Be F: SOR | Egy olvasással a dátumot és az értéket együtt kapod meg.
  if COPY(SOR.DATUM, 6, 2) = "07"
    if NOT VAN
      MAX <- SOR.ADAT | Az első találatból indulj ki, mert az összes mérés lehet negatív is.
      VAN <- igaz
    else
      if SOR.ADAT > MAX
        MAX <- SOR.ADAT
ZAR(F)
if VAN
  Ki: VSTR(MAX, 2)
else
  Ki: "Nincs júliusi mérés"`,
  answer:()=> '98.74',
});

function annual(id,title,file,rank,sourceNote) {
  const minimum=rank===0;
  add(3,id,title,`Csoportosítsd a 2000 és 2020 közötti méréseket év szerint. Csak azokat az éveket rangsorold, amelyekhez tartozik mérés. ${minimum?'A legkisebb éves átlag és a hozzá tartozó év kell.':`A ${rank}. legnagyobb éves átlag kell.`} ${sourceNote}`,file,{
    data:typedFile,setup:readTyped,consts:'FAJL "Adatok.dat"\nELSOEV 2000\nUTOLSOEV 2020\nEVDB 21'+(minimum?'':`\nHELY ${rank}`),
    types:record+'\nEVREK Rekord\n  EV Egész\n  SZUM Valós\n  DARAB Egész\n  ATLAG Valós\nEVSOR Egydimenziós EVREK típusú adatokból álló tömb[EVDB]',
    table:[v('F','Bemeneti fájl','ADATREK típusú adatokból álló típusos fájl','I'),v('SOR','Beolvasott rekord','ADATREK'),v('T','Évenkénti összeg és átlag','EVSOR'),v('EV','Mérés éve'),v('HELYEV','Az évhez tartozó tömbindex'),loop(),loop('L'),v('HASZNALT','A méréssel rendelkező évek száma'),v('CS','Egy éves rekord a csere idejére','EVREK')],
    code:`for K <- 1, EVDB
  T[K].EV <- ELSOEV + K - 1
  T[K].SZUM <- 0
  T[K].DARAB <- 0
NYIT(F, FAJL, "I")
while NOT FAJLVEGE(F)
  Be F: SOR
  EV <- VAL(COPY(SOR.DATUM, 1, 4))
  if (EV >= ELSOEV) AND (EV <= UTOLSOEV)
    HELYEV <- EV - ELSOEV + 1 | 2000 az első, 2020 a 21. helyre kerül.
    T[HELYEV].SZUM <- T[HELYEV].SZUM + SOR.ADAT
    T[HELYEV].DARAB <- T[HELYEV].DARAB + 1
ZAR(F)
HASZNALT <- 0
for K <- 1, EVDB
  if T[K].DARAB > 0 | A hiányzó évek kimaradnak, és elkerülöd a nullával osztást.
    HASZNALT <- HASZNALT + 1
    T[K].ATLAG <- T[K].SZUM / T[K].DARAB
    T[HASZNALT] <- T[K] | Az érvényes rekordokat a tömb elejére gyűjtöd.
for K <- 1, HASZNALT-1
  for L <- HASZNALT, K+1, -1
    if T[L].ATLAG ${minimum?'<':'>'} T[L-1].ATLAG
      CS <- T[L] | A teljes rekordot cseréld, így az év és az átlag együtt marad.
      T[L] <- T[L-1]
      T[L-1] <- CS
if HASZNALT >= ${minimum?'1':'HELY'}
  Ki: ${minimum?'T[1].EV, " / ", VSTR(T[1].ATLAG, 3)':'VSTR(T[HELY].ATLAG, 3)'}
else
  Ki: "Nincs elég mérés"`,
    answer:()=> minimum ? '2019 / -54.090' : rank===3 ? '44.290' : '42.856',
  });
}
annual('eves-min','Típusos fájl: a legkisebb éves átlag','tipusos fajl [2000,2020] evenkenti min atlag.txt',0,'');
annual('eves-harmadik','Típusos fájl: 3. legnagyobb éves átlag','tipusos fajl [2000,2020] 3-as legnagyobb ertek.txt',3,'');
annual('eves-negyedik','Típusos fájl: 4. legnagyobb éves átlag','tipusos_atlag_ev_2021-01-05.txt',4,'');
annual('eves-negyedik-v3','A 4. legnagyobb éves átlag – V3 forrásváltozat','V3_2000_2020_átlag_rendezés_cleaned.txt',4,'A V3 szerzője másik bemeneti fájlt használt. Az itt közölt ellenőrző érték a mellékelt Adatok.dat-hoz tartozik.');

add(4,'buborekrendezes','Buborékrendezés vektoron és mátrixon','Generálj számokat, rendezd a vektort növekvően, a kétoszlopos mátrix sorait pedig a 2. oszlop szerint csökkenően. Mindkét esetben keresd a különböző értékeket.', 'bubirendezes gyakorlo.txt', {
  setup:'Próbához adj meg 5 elemű vektort és 10-es felső határt, hogy könnyű legyen követni a cseréket. Darabszámnak és határnak 1–255 közötti egész számot adj meg.',
  types:'VEKT Egydimenziós Egész típusú adatokból álló tömb[255]\nMTXT Kétdimenziós Egész típusú adatokból álló tömb[255,2]',
  table:[v('DARAB','Hány elem legyen',undefined,'I'),v('HATAR','RANDOM felső határa',undefined,'I'),v('T','A vektor','VEKT'),v('MTX','A mátrix','MTXT'),v('GY','Értékek gyakorisága','VEKT'),loop(),loop('L'),loop('P'),v('CS','Csere segédváltozója')],
  code:`Ki: "Darabszám (1–255):"
Be: DARAB
Ki: "Véletlen határ (1–255):"
Be: HATAR
for K <- 1, DARAB
  T[K] <- RANDOM(HATAR) | HATAR itt felső határ; a RANDOM 0 és HATAR-1 közötti számot ad.
for K <- 1, DARAB-1
  for L <- DARAB, K+1, -1
    if T[L] < T[L-1]
      CS <- T[L]
      T[L] <- T[L-1]
      T[L-1] <- CS
for K <- 1, DARAB
  Ki: T[K] | Ez a rendezett vektor, ismétlésekkel együtt.
Ki: T[1]
for K <- 2, DARAB
  if T[K] <> T[K-1] | A rendezés után az ismétlődő értékek szomszédosak.
    Ki: T[K]
for K <- 1, HATAR
  GY[K] <- 0
for K <- 1, DARAB
  for L <- 1, 2
    MTX[K,L] <- RANDOM(HATAR)
    GY[MTX[K,L]+1] <- GY[MTX[K,L]+1] + 1 | A 0 érték az 1-es tömbhelyre kerül.
for K <- 1, DARAB-1
  for L <- DARAB, K+1, -1
    if MTX[L,2] > MTX[L-1,2]
      for P <- 1, 2 | Mindkét oszlop értékét cseréled; a sor két mezője együtt marad.
        CS <- MTX[L,P]
        MTX[L,P] <- MTX[L-1,P]
        MTX[L-1,P] <- CS
for K <- 1, DARAB
  Ki: MTX[K,1], " / ", MTX[K,2]
for K <- 1, HATAR
  if GY[K] > 0
    Ki: K-1`,
});

add(4,'osszetett-gyakorlo','Összetett gyakorlat: statisztika, rendezés és fájlkezelés',
  'Kérj be egy sztringet és két számot. Számold meg a karakterfajtákat, rendezz és írj ki generált adatokat, olvasd vissza, majd keress számjegyeket az átalakított értékekben.', 'ultimate gyakorlo.txt', {
  setup:'Első próbához adj meg 4-et, 10-et és az Ab1! szöveget. A program két kimeneti fájlt ír a választott mappába. A két fájlnévhez használj új nevet, vagy adj meg teljes elérési utat.',
  consts:'SZOVEGFAJL "gyakorlo.txt"\nTIPFAJL "gyakorlo.dat"',
  subroutine: {
    name: 'SZAM_R_PLUS',
    table: [v('BEMENET','Átadott egész szám',undefined,'I'),v('HAT','Véletlen határa',undefined,'I'),v('KIMENET','Visszaadott szám',undefined,'O')],
    code: 'SZAM_R_PLUS(BEMENET, HAT)\nKIMENET <- BEMENET + RANDOM(HAT) + 69\nreturn KIMENET',
  },
  types:'SZAMOK Egydimenziós Egész típusú adatokból álló tömb[255]\nSTATISZTIKA Egydimenziós Egész típusú adatokból álló tömb[4]',
  table:[v('DARAB','Adatok száma',undefined,'I'),v('HATAR','Véletlen számok határa',undefined,'I'),v('SZO','Felhasználó szövege',str,'I'),v('STAT','Számjegy, kisbetű, nagybetű, egyéb','STATISZTIKA'),v('T','Adatok vektora','SZAMOK'),v('F','Szövegfájl','Szövegfájl','I,O'),v('G','Típusos fájl','Egész típusú adatokból álló típusos fájl','O'),loop(),loop('L'),v('CS','Csere segédváltozója'),v('ERTEK','Beolvasott szám'),v('SZAMSTR','Szám szövegként',str),v('NULLAK','Nullák darabszáma'),v('KICSI','0–5 közötti számjegyek száma')],
  code:`Ki: "Adj meg egy darabszámot 1 és 255 között:"
Be: DARAB
Ki: "Adj meg egy pozitív felső határt:"
Be: HATAR
Ki: "Adj meg egy szöveget:"
Be: SZO
for K <- 1, 4
  STAT[K] <- 0
for K <- 1, LENGTH(SZO)
  if SZO[K] IN ['0'..'9']
    STAT[1] <- STAT[1] + 1
  else
    if SZO[K] IN ['a'..'z']
      STAT[2] <- STAT[2] + 1
    else
      if SZO[K] IN ['A'..'Z']
        STAT[3] <- STAT[3] + 1
      else
        STAT[4] <- STAT[4] + 1 | Az egymásba ágyazott feltételek minden karaktert pontosan egy csoportba tesznek.
Ki: STAT[1], " / ", STAT[2], " / ", STAT[3], " / ", STAT[4]
for K <- 1, DARAB
  T[K] <- RANDOM(HATAR)
for K <- 1, DARAB-1
  for L <- DARAB, K+1, -1
    if T[L] > T[L-1]
      CS <- T[L]
      T[L] <- T[L-1]
      T[L-1] <- CS
NYIT(F, SZOVEGFAJL, "O")
for K <- 1, DARAB
  Ki F: T[K] | Az O mód a fájlba ír, a Ki F: az F fájlváltozót használja.
ZAR(F)
VARAKOZAS | Ha kipróbálnád az újraolvasást, most átírhatsz egy számot a szövegfájlban. A sorok darabszáma maradjon ugyanannyi.
NYIT(F, SZOVEGFAJL, "I")
K <- 0
while NOT FAJLVEGE(F)
  Be F: ERTEK
  K <- K + 1
  T[K] <- ERTEK - LENGTH(SZO) + STAT[1] - STAT[2] + STAT[3] - STAT[4]
ZAR(F)
for K <- 1, DARAB-1
  for L <- DARAB, K+1, -1
    if T[L] < T[L-1]
      CS <- T[L]
      T[L] <- T[L-1]
      T[L-1] <- CS
NYIT(G, TIPFAJL, "O")
for K <- 1, DARAB
  Ki G: T[K]
ZAR(G)
NULLAK <- 0
KICSI <- 0
for K <- 1, DARAB
  SZAMSTR <- STR(LENGTH(SZO) - SZAM_R_PLUS(T[K], HATAR)) | A saját szubrutin egyszer fut le minden számra; a visszakapott értéket alakítod szöveggé a vizsgálathoz.
  Ki: POS("0", SZAMSTR) | A 0 válasz azt jelenti, hogy az aktuális számban nincs nulla.
  for L <- 1, LENGTH(SZAMSTR)
    if SZAMSTR[L] = "0"
      NULLAK <- NULLAK + 1
    if SZAMSTR[L] IN ['0'..'5']
      KICSI <- KICSI + 1
Ki: NULLAK, " / ", KICSI`,
});
})(globalThis);
