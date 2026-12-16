# Handoff – `algo_vizsga` study site

Notes for the next agent (Codex) picking up this repo. Read this whole file before changing anything.

## What this is

A static, Hungarian-language study website for the university course **Algoritmusok és adatstruktúrák (GKNB_MSTM065)**. It prepares students for the practical exam, where tasks are solved in **PszKodIDE**, a pseudocode IDE.

- Live: https://coldxyz1.github.io/algo_vizsga/
- Repo: `coldxyz1/algo_vizsga`. GitHub Pages deploys from branch `main`, root folder. No build step and no framework: plain HTML/CSS/JS.
- Owner: a student who is an **absolute beginner**. They can do only the simplest task alone and struggled most with PszKodIDE mechanics: opening the support file, where and when to call subroutines, why code fails to run. Write every explanation step by step, assuming no prior knowledge.
- **The site's UI text is Hungarian.** Keep it Hungarian. Identifiers that are English in the course material stay English (e.g. `SEED`, not "MAG").

## The exam format (what the site teaches)

There are 4 task types per exam:
1. **Counting in an interval.** Digit conditions (all digits odd, palindromes…) or two statements joined with exactly-one / at-least-one / both. No data generation.
2. **Vector processing.** `NUM_VEKT_GEN` generates numbers, then you compute an average, sum, etc.
3. **Complex processing.** Two vectors (circle sectors); sorting the rows of a string matrix; sorting by two keys (Neptun code + grade); counting characters in a string matrix.
4. **Done by hand on paper.** Building a binary search tree, the knight's tour up to the first backtrack, or N queens (last solution).

For tasks 1–3 the student submits a **data-structure table** (Funkció | Azonosító | Típus | Jelleg I/M/O, with their own constants above it), the **algorithm**, and the **result**. Real-number results use a **decimal comma**, rounded to one decimal.

## Files

| File | Role |
|---|---|
| `index.html` | Shell: header, theme toggle, nav, `<main>`. Loads scripts with a `?v=N` cache-buster. **Bump N in every `src`/`href` whenever any JS/CSS changes** (currently `v=8`), because Pages and phones cache aggressively. |
| `engine.js` | The core. An exact port of the PszKodIDE random generator, the `Segedszubrutinok` generators, task "builders" that return `{title, text, consts, table, code, steps, data, answer, answerKind, seged}`, the `EXAM` list, and the `GEN` random practice generators. Works in Node and the browser (`globalThis.ALGO`). |
| `explain.js` | `EXPLAIN.explainLine(line)`: a regex-rule annotator that gives a Hungarian explanation for **every** code line the builders emit. `EXPLAIN.rowWhy(row)` explains a table row. If you add new code lines, add rules here (see Tests). |
| `app.js` | All UI: router (hash-based, `#page/sub`), pages, task cards, BST/knight/queens cards, the practice panel, the PszKodIDE pages, the guide pages, the quiz and the mock exam. Contains inline SVG icons in `I` (**no emojis anywhere**: the user explicitly asked for this). |
| `walk.js` | `WALK.buildWalk(task, parsedSeged)`: generates the click-by-click PszKodIDE walkthrough steps from any task object, plus `renderScreen` (an HTML drawing of the PszKodIDE window). |
| `eli5.js` | `window.ELI5`: hand-written "Mintha dedós lennék" explanations for each task type. Its code arrays must match the builders' code and use the same variable names. |
| `seged.js` | `window.SEGED_TXT`: the support file as a JS string (UTF-8). Regenerate it if `Segedszubrutinok.txt` changes. |
| `Segedszubrutinok.txt` | UTF-8 copy of the official support file, for display. |
| `Segedszubrutinok_PszKodIDE.txt` | **Windows-1250 + CRLF** copy, the one offered for download. PszKodIDE cannot read UTF-8. |
| `style.css` | Design tokens via CSS variables, `:root[data-theme=dark]` dark mode, mobile breakpoints at 880/700/420px. |

### Pages (hash routes)
`home`, `lepesek` (click-by-click walkthrough, `#lepesek/<examId>` or `custom`), `dedos` (simple explanations), `f1`–`f4` (worked exam tasks + practice), `import` (loading the support file), `pszkod` (using PszKodIDE), `iras` (writing the table + code), `seged` (the support file explained), `labor` (generator playground), `pszeudo` (cheat sheet), `kviz` (16-question quiz), `proba` (timed mock exam).

## Facts that must stay correct (verified – do not "fix" them)

1. **PszKodIDE's RNG = Delphi `Random`:** `seed = (seed*134775813 + 1) mod 2^32`; `RANDOM(x) = (seed*x) >> 32`. Implemented with BigInt in `Rng`. Every exam answer checked in step 8 below reproduces exactly with this generator.
2. **`KARAKTEREK`** = KISBETUK + NAGYBETUK + SZAMJEGYEK + EGYEB, exactly as in `engine.js` (107 chars; includes ő/ű/Ő/Ű; `<` appears twice in EGYEB). Strings compare by character code.
3. **Name clashes:** in PszKodIDE, main-program variables are visible project-wide and identifiers must be unique in scope. The support file already uses `A, N, M, TOL, IG, SEED, DB, I, J, HOSSZ, ST, SZ`. So task 2/3 solutions use `T, K, L, P, SZAML, SZO, DARAB, ALSO, FELSO, TSEED/RSEED/SZSEED/NSEED/JSEED, SOROK, OSZLOPOK, SZHOSSZ, RENDOSZ…`. Task 1 is done in a new project, so `I, DB, TOL, IG` are fine there.
4. **AND/OR are fully evaluated in PszKodIDE** (not short-circuit), so never write `if (K = 1) OR (SZAML < MIN)`; use nested `if`/`else` instead.
5. Averages are printed with `Ki: VSTR(ATLAG, 1)`. That output uses a dot, and the student types it with a comma.
6. Identifiers: uppercase English letters, digits and `_`, at most 12 chars. Indent 2 spaces per level, never tabs. `<-` is assignment, so `X < -5` is a trap.
7. **Segedszubrutinok.txt is itself a PszKodIDE project file.** At the exam: Fájl → Megnyitás, then press Ctrl+F9 once before adding anything (so `NUM_VEKTOR` etc. appear in the type list), then write on the Főprogram tab. `STR_VEKT_GEN`/`STR_MTX_GEN` depend on `STR_GEN`. Shortcuts: Ctrl+F9 syntax check, F9 run, F8 step, Ctrl+F10 clear error highlights, Ctrl+F2 stop, Ctrl+W watch window.
8. Exam answers, all verified: e1a 370, e1b 333, e1c 632, e1d 299, e2a 2903,6, e2b 42442, e3a 258,2, e3b O3EI9, e3c VxtG70. Plus the BST children on the f4 page, knight 5×5 from bottom-left (21 squares) and from top-right (20), queens 5×5 last solution 5,3,1,4,2. The 4×4 queens and 4×4 knight results match the course's practice-sheet examples.
9. `EXAM` entries with `reported: true` (e1e palindromes, e3d letter count, e4e queens) came from classmates' recollection. Their **parameters are assumed**, and the UI says so.
10. Course pseudocode conventions come from the lecture/practice PDFs: bubble sort is `for I <- 1, N-1` / `for J <- N, I+1, -1`; knight move order uses `LEPS=(-2,-1,1,2,2,1,-1,-2)`, `LEPO=(1,2,2,1,-1,-2,-2,-1)` with row 1 at the top; queens are placed row by row, columns left to right, and all solutions are enumerated.

## Tests and checks (run before every push)

There is no test framework. Recreate these small Node/Playwright checks (the originals lived outside the repo):

```bash
# 1) answers still match
node -e "require('./engine.js');const A=globalThis.ALGO;for(const e of A.EXAM){const t=e.build();console.log(e.id,t.answer,e.expect?(A.checkAnswer(t,e.expect)?'OK':'FAIL'):'')}"
# 2) every generated code line has an explanation (run over EXAM + ~500 GEN tasks of t1/t2/t3); expect no missing lines
# 3) no task 2/3 identifier is in the support-file identifier set above; length <= 12
# 4) Playwright: load every hash route at 1280px and at 390px; expect no page errors and document.scrollWidth <= viewport width
node --check app.js walk.js engine.js explain.js
```

Common layout pitfalls: grid children need `minmax(0,1fr)` / `min-width:0`, otherwise long `<pre>` or `<select>` content overflows on mobile. Dark mode overrides `button` text colour: special buttons need `:not(...)` exclusions (see `.opt`).

## Deploy

```bash
git add -A && git commit -m "..." && git push origin main
# Pages rebuilds in ~30–90 s; verify with curl, e.g.:
curl -s https://coldxyz1.github.io/algo_vizsga/engine.js | grep -q "<something new>"
```
Keep commit messages short and in Hungarian, like the existing history.

## User preferences
- Wants minimal chat replies and the work just done. Asks questions only when something is truly unclear.
- No basic emojis in the site, and a polished, responsive UI with light/dark themes.
- Keep English course identifiers English (`SEED`).
- When adding exam tasks from new screenshots: **skip exact repeats; include ones whose numbers or conditions differ.**

## Possible next steps (not started)
- Confirm the PszKodIDE-specific claims against the real program: the name-clash behaviour, and whether "A táblázat vágólapra másolása" output matches the exam field's expected format.
- If the student sends real exam parameters for the `reported` tasks, update those `EXAM` entries and remove `reported`.
- More worked tasks would also extend the walkthrough automatically, because `buildWalk` works from any builder output.

## Arculat (2026-12)
- `theme.css` a `style.css` fölött: kockás füzetlap / PszKodIDE éjjel, kék ceruza + sárga kiemelő. `fx.js`: betöltő, oldalváltás (View Transitions), fénypont, címkeverés, kurzor, konfetti, kezdőlapi futó program. PWA: `manifest.webmanifest`, `sw.js` (hálózat-első).
