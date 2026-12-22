# Code review — Gif Tower Defense 0.12.0

Review of the whole project (`src/`, `test/`, build and tooling configuration, the CI workflow and the docs) against good practices for a TypeScript + p5.js + Vite project. **No code was changed**: this document only lists findings and proposes an order to fix them.

## 0. Scope and method

- **Read in detail:** `src/index.ts`, `Game.ts`, `Config.ts`, `StateManager.ts`, `InstancesManager.ts`, `Obj.ts`, `player/Controls.ts`, `player/Wallet.ts`, `player/Player.ts`, `enemies/Enemy.ts`, `towers/Tower.ts`, `editor/Editor.ts`, `levels/tiles/TilesManager.ts`, `resources/Resources.ts`, the build/test/lint configuration and the docs.
- **Measured with tools:** the whole `src/` and `test/` trees (grep-based metrics), `pnpm test`, `pnpm build`, test coverage (V8), `prettier --check`, `eslint`, and `tsc` with stricter flags (temporary configs, not kept).
- **Confirmed with a throwaway test** (deleted afterwards): the state persistence described in CR-02.
- **Not reviewed:** gameplay feel and balance in a browser, visual assets, and the content of the 1591 levels (their integrity is covered by tests). Findings marked *(inferred)* come from reading the configuration or the code, not from running the game.

Reference numbers (version 0.12.0): about 11.5 k lines of TypeScript in `src/` without the level data (`AllLevels.ts` alone is 830 KB), 81 test files, 8611 tests (all passing, about 70 s), 153 modules in the bundle.

## 1. Summary

### What is already good

- **Strict TypeScript** (`strict: true`) and consistent use of ECMAScript `#private` fields, `as const` constant objects and explicit constructors, as `AGENTS.md` describes.
- **Pure logic is separated from p5 rendering** in the parts that matter most (`Path`, `PathMovement`, `EditorMap`, `EditorValidation`, `EditorLayout`, the level converter). That is why those parts are easy to test: `levels/` has 82 % line coverage, `utils/` 89 % and `constants/` 96 %.
- **Tests without mocks** (zero `vi.mock` / `vi.fn` / `vi.spyOn`), shared fixtures in `test/helpers/`, and data-integrity tests that run over all 1591 levels.
- **The update/draw rule is written down and mostly followed** (`AGENTS.md`: time-dependent logic lives in `update()`), and game speed is implemented on top of it.
- **Documentation is above average for a hobby project:** `AGENTS.md`, a detailed `ROADMAP.md`, a `CONTRIBUTING.md`, and a clear iteration/versioning scheme.
- Formatting is consistent: all of `src/` and `test/` pass Prettier once the line-ending setting is taken into account (CR-03).

### Priorities

| ID | Severity | Effort | Finding |
| --- | --- | --- | --- |
| CR-01 | High | S | The published build runs in `TESTING` mode (999999 money) |
| CR-02 | High | S–M | Per-level state is not reset: money, lives, score and wave leak between levels *(fixed in 0.12.2)* |
| CR-03 | Medium | S | ESLint is installed but not configured; Prettier fails on 268 files *(fixed in 0.13.0)* |
| CR-04 | Medium | S | `build` runs `tsc` without `--noEmit`, writing into `dist/` *(fixed in 0.14.0)* |
| CR-05 | Medium | S | Tests are not type-checked; their types come from Jest *(fixed in 0.14.0)* |
| CR-06 | Low | S | Leftovers of Jest, Parcel and React *(fixed in 0.14.0)* |
| CR-07 | Low | S | `package.json`: undeclared `jsdom`, missing `packageManager` / `private` *(fixed in 0.14.0)* |
| CR-08 | Low | S–M | Stricter `tsc` flags would find 9 unused declarations *(unused code fixed in 0.15.0)* |
| CR-09 | Medium | S | CI only deploys; no checks on pull requests *(fixed in 0.14.0)* |
| CR-10 | High | L | Global mutable state: 26 singletons, 241 `P5.p5` accesses, static instance lists |
| CR-11 | Medium | M | Wiring and event dispatch: order-dependent setup, 11-parameter constructors, duplicated `switch` |
| CR-12 | Low | M | Responsibility leaks (input class that draws, static buttons) |
| CR-13 | Medium | M | Type safety holes: 11 `any`, about 35 non-null assertions, loose equality *(`any` and `==` fixed in 0.15.0)* |
| CR-14 | Low | S | Naming inconsistencies and magic values |
| CR-15 | Medium | M–L | Coverage is 0 % exactly where the bugs of CR-02 live (`Game`, `Controls`, menus, `index`) |
| CR-16 | Low | S | Every test file pays for a `jsdom` environment |
| CR-17 | Low | S | Test fixtures live in `src/` |
| CR-18 | Medium | S | Node-only tooling and its data live next to browser code in `src/` |
| CR-19 | Medium | M | 830 KB of level data in the main chunk; the chunk-size warning is silenced |
| CR-20 | Low | S | HTML, manifest, icons and CSS are not wired for production *(fixed in 0.16.0)* |
| CR-21 | Low | S | Stale README, redundant scripts, mixed line endings |

Effort: S = hours, M = a day or two, L = several days or a staged refactor.

## 2. Findings

### 2.1 Correctness and behaviour

#### CR-01 — The published build runs in `TESTING` mode (High, S)

- **Evidence:** `src/Config.ts:4` has `static gameMode = MODE.TESTING`, and `src/index.ts` passes it to `Game.getInstance(Config.gameMode, ...)`. In `Wallet`, `TESTING` mode replaces the level money with `MONEY_IN_TESTING_MODE` (999999). `Game.isGameModeTesting()` is also passed to the HUD.
- **Why it matters:** since 0.12.0 every push to `main` publishes that build, so the public game gives unlimited money. Before the deploy workflow this was only a developer default.
- **Recommendation:** derive the mode from the build instead of a hand-edited constant, for example `import.meta.env.DEV ? MODE.TESTING : MODE.NORMAL`, or an explicit `VITE_GAME_MODE` variable. Add a test that `NORMAL` is what a production configuration resolves to. `Config.gameMode` should also be `readonly`.

#### CR-02 — Per-level state is not reset between levels (High, S–M)

- **Evidence:** `Game.loadLevel()` calls `Wallet.getInstance(gameMode, levelMap.money)`. `getInstance` returns the existing wallet and ignores the new `money`. Nothing in `src/` calls `clearInstance()` (12 classes define it; the comment in `Wallet` says it is "for using in jest"). `Player` (lives, score, wave) has no reset at all.
- **Confirmed with a throwaway test:** creating a wallet with 100, spending 40 and asking for a second wallet with 500 returns the same instance with 60. After one lost life, 10 points and one wave, `Player.getInstance()` still reports 6 lives, score 10 and wave 2.
- **Probably the same problem *(inferred, not tested)*:** the static fields `Enemy.waveEnemies`, `Enemy.allowCreateEnemies`, `Enemy.createEnemyTime`, the static instance lists of `Missile`, `ExplosionEnemy`, `ExplosionMagicFireball`, `ExplosionMagicIceball` and `FlyIndicator`, and `Path.orders` / `speedFactors` / `jumps` / `teleports` (the last four are overwritten on every load, so they are fine).
- **Why it is easy to miss today:** in `TESTING` mode the wallet is always 999999 (CR-01), which hides the money part.
- **Recommendation:** short term, reset `Wallet`, `Player` and the static lists at the start of `loadLevel()`, and add a test that loads two levels in a row. Long term, build a fresh game session per level instead of resetting singletons (see CR-10).
- **Status: fixed in 0.12.2** (see `ROADMAP.md`). The fix also found something this review missed: `Game` created a single `TilesManager` in its constructor and every `loadLevel` kept adding tiles to it, so the tiles and towers of the previous levels stayed in the game. The known limitation of the review applies here: it was not reachable from the UI yet (there is no way back to the menu from a level, as `ROADMAP.md` already said under *Level lifecycle*).

### 2.2 Tooling, build and dependencies

#### CR-03 — Lint is not working and Prettier fails on every file (Medium, S)

**Status: fixed in 0.13.0** (see `ROADMAP.md`): LF everywhere with `.gitattributes`, `.editorconfig` and Prettier `endOfLine`; ESLint 10 with a flat configuration (0 errors, 49 warnings that are the debt of CR-08 and CR-13); `lint`, `lint:strict`, `format` and `format:check` scripts; lint and format check in the CI. The original finding follows.

- **ESLint:** `eslint`, `@typescript-eslint/*` and `eslint-config-prettier` are in `devDependencies` but there is no ESLint configuration file, so `npx eslint src --ext .ts` stops with "Oops! Something went wrong!". No script runs it. ESLint 8 and `@typescript-eslint` 6 are also out of date.
- **Prettier:** `prettier --check` reports 268 files because the repository uses CRLF line endings and Prettier 3 defaults to LF. With `--end-of-line crlf` all files pass, so the style itself is consistent.
- **Recommendation:** add an ESLint configuration (ideally after upgrading to ESLint 9 and `typescript-eslint` 8, which use the flat config) with `no-explicit-any`, `eqeqeq`, `no-unused-vars` and `no-console` allowing `warn`/`error` and `lint` / `format:check` scripts, or remove the unused packages. For Prettier, either set `"endOfLine": "auto"` or pick LF, add `.gitattributes` (`* text=auto eol=lf`) and `.editorconfig`, and renormalise once in a single commit. Files added by the deploy workflow in 0.12.0 are LF, so the repository is currently mixed.

#### CR-04 — `build` emits JavaScript into `dist/` *(inferred)* (Medium, S)

**Status: fixed in 0.14.0:** `tsconfig.json` has `noEmit: true` and `moduleResolution: "bundler"`, and `build` is `pnpm run typecheck && vite build` (`typecheck` is `tsc --noEmit`). The original finding follows.

- **Evidence:** `"build": "tsc && vite build"`, and `tsconfig.json` has `outDir: "dist"` and no `noEmit`. `tsc` therefore writes JavaScript into `dist/` (including the Node-only converter scripts) and Vite then empties that folder.
- **Why it matters:** it works only because Vite wipes the folder by default. It wastes time, and if `emptyOutDir` is ever turned off, stale `tsc` output would be published.
- **Recommendation:** `"build": "tsc --noEmit && vite build"`, and set `"noEmit": true` in `tsconfig.json`. At the same time change `moduleResolution` from `node` to `bundler`, which is what Vite uses.

#### CR-05 — Tests are outside type checking (Medium, S)

**Status: fixed in 0.14.0:** `tsconfig.json` now includes `test/**/*.ts` with `types: ["vitest/globals", "node"]`, so `typecheck`, `build` and the CI check the tests too (a type error in a test fails the build). `@types/jest` was removed. **Two corrections to the text below:** the "2 errors" were an artifact of my temporary configuration, which also included `global.d.ts`; with the real file set the tests had no type errors. And `test.globals` is kept: many tests use `test` or `describe` without importing them, so dropping it would mean editing dozens of files for no gain; the globals are now typed by `vitest/globals` instead of Jest.

- **Evidence:** `tsconfig.json` includes only `src/**/*.ts`, so `tsc` in the build never sees `test/`. Checking them with a temporary config finds 2 errors, both in `test/utils/OldLevelConverterTiles.test.ts` (lines 40 and 85: a `() => void` passed where a `DESCRIBE_DISPLAY` option is expected).
- **Also:** `vite.config.ts` sets `test.globals: true`, but all 81 test files already `import { ... } from 'vitest'`, so globals are unnecessary. The global types come from `@types/jest`, which does not match the runner.
- **Recommendation:** add a `tsconfig.test.json` (or include `test/` with `types: ["vitest/globals"]`), run it in CI, fix the 2 errors, drop `test.globals` and `@types/jest`.

#### CR-06 — Leftovers of previous tooling (Low, S)

**Status: fixed in 0.14.0:** `jest.config.js`, `tests.sh`, `@types/jest` and `@vitejs/plugin-react` (with its use in `vite.config.ts`) were removed, `README.md` now says Vitest and Vite, and the comments "clearInstance is for using in jest" say "in the tests".

- `jest.config.js` (preset `ts-jest`, which is not installed) and `tests.sh` (`npx jest`) cannot work.
- `@types/jest` (see CR-05) and `@vitejs/plugin-react` are installed, and `vite.config.ts` loads the React plugin, but the project does not use React.
- `README.md` says the project uses "Jest and Parcel".
- **Recommendation:** delete or update all of these.

#### CR-07 — `package.json` metadata and dependency declarations (Low, S)

**Status: fixed in 0.14.0:** `jsdom` is declared (it is now version 31; all the tests pass with it), `p5` is in `dependencies` (kept at the locked 1.10.0, with range `^1.10.0`), and `private`, `packageManager` (`pnpm@10.34.10`), `engines` (`node >=22`) and a `description` were added and the wrong `main` removed. The workflows no longer set the pnpm version.

- `jsdom` is needed by the tests (`environment: 'jsdom'`) but is not declared. It is installed only because `vitest@3.0.7` lists it as an optional dependency in the lockfile. A Vitest upgrade could drop it. Declare it explicitly (or see CR-16 and avoid it for most tests).
- `p5` is a `devDependency` although it is the runtime library. It works because Vite bundles it, but `dependencies` states the intent.
- Missing fields: `"private": true` (prevents an accidental publish), `"packageManager": "pnpm@10.x"` (so local and CI use the same pnpm; the workflow currently hard-codes `version: 10`), `"engines"`. `main` points to a non-existent `index.js` and `description` is empty.
- **Recommendation:** fix the above. With `packageManager` set, the `version` input of `pnpm/action-setup` can be removed.

#### CR-08 — Stricter compiler flags *(optional)* (Low, S–M)

**Status (0.15.0):** the unused declarations were removed (or prefixed with `_` when they are parameters of a method that child classes override) and ESLint now rejects new ones, so the `noUnusedLocals` flag is not needed. `noUncheckedIndexedAccess` and the `target` remain as described.

- `--noUnusedLocals --noUnusedParameters` finds **9 errors**, for example `#isGameModeTesting` in `hud/HudSystem.ts:38`, `#player` in `levels/tiles/TileOrange.ts:18`, three parameters in `levels/tiles/creators/TileCreator.ts:29` and `#buttonsMiniMapsCreator` in `menus/MenuMain.ts:25`. Each is dead code or a signal of a missing feature.
- `--noUncheckedIndexedAccess` finds 67 errors. It is noisy for tile-grid code; treat it as optional and enable it only per area if wanted.
- `target: "es6"` with `#private` fields and `lib: es2022` looks inconsistent, but **do not change the target without checking**: Vite reads it to decide `useDefineForClassFields` (off for targets older than ES2022, on from ES2022), and flipping it changes how class fields are initialised at runtime. If the target is ever raised, set `useDefineForClassFields: false` explicitly or test the game in the browser. It was left unchanged in 0.14.0.

#### CR-09 — CI covers only the deploy (Medium, S)

**Status: fixed in 0.14.0** (except Dependabot, which is still optional): `.github/workflows/ci.yml` runs lint, format check, type check, tests and build on every pull request and by hand, with `timeout-minutes`; the deploy workflow calls it as its first job and then builds and publishes. A push to a branch that has no pull request is not checked. The original finding follows.

- The only workflow (`.github/workflows/deploy-pages.yml`) runs on pushes to `main`. A pull request or a push to another branch gets no feedback.
- **Recommendation:** add a second workflow on `pull_request` that runs `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm build`, and (once CR-03 and CR-05 are fixed) lint, `format:check` and the test type check. Add `timeout-minutes` to jobs, and Dependabot for `github-actions` and `npm`. Keep the deploy workflow limited to `main`. The test step in the deploy job could then be dropped or kept as a safety net.

### 2.3 Architecture

#### CR-10 — Global mutable state and direct p5 coupling (High, L)

- **Evidence:** 26 `static getInstance` singletons, 12 `static clearInstance`, 241 `P5.p5` accesses in 42 files, and mutable static state such as the instance lists of `Missile`, the three explosion classes and `FlyIndicator`, `Enemy.*`, `Path.*`, `HudPanel.mode`, `HudButtonsTowers.greenTowerButton` (and the red/yellow ones) and `HudButtonsMagics.magic*Button`.
- **Consequences:**
  - Hidden order dependencies: both `Game.loadLevel()` and `Game.#initializeAllSystems()` carry the comment "the order is important".
  - Bugs like CR-02, because "start a new level" is not a first-class operation.
  - Tests must call `clearInstance()` and can leak state between files.
  - The draw-layer cannot be tested without a real p5 (CR-15).
- **Recommendation (staged, each step keeps the tests green):**
  1. Introduce a `GameSession` object created by `loadLevel()` that owns the wallet, player, systems, instance lists and the enemy counters. Discarding the session replaces every reset.
  2. Pass a small `Renderer` interface (the p5 calls the game really uses: `image`, `rect`, `text`, `mouseX`...) instead of reading `P5.p5` everywhere. A fake renderer then makes `Game`, `Controls` and the menus testable.
  3. Keep `Config`, `Images` and other truly global read-only data as modules; singletons are not needed for them.

#### CR-11 — Wiring and event dispatch (Medium, M)

- **Constructors with many positional parameters:** `Controls` takes 11, and `HudButtonsMagics.handleMagicButtons` is called with 9 arguments (`player/Controls.ts`). A parameter object, or a session (CR-10), removes the risk of swapping two arguments of the same type (three `MagicInstancesManager` in a row).
- **Order-dependent setup:** `Game.#initializeAllSystems()` and `loadLevel()` rely on call order, and systems are declared with `!` and validated afterwards (`#validateSystems`). Building the systems in one function that returns an object makes them non-nullable by construction and removes about 35 `!` (CR-13).
- **`src/index.ts`:**
  - Module-level `let` variables are assigned inside `p.setup`.
  - The five handlers (`draw`, `keyPressed`, `mouseClicked`, ...) each repeat a `switch` over the state number.
  - Consider a `Screen` interface (`draw`, `keyPressed`, `mouseClicked`...) implemented by the menus, the game and the editor, and a single map from state to screen. This also makes adding a state a one-place change.
- **`StateManager`:** states are `static` numbers and the `state` getter returns a plain `number`, so the compiler cannot check that the `switch` statements in `index.ts` cover every state. Use a union type or an `as const` object, as `TowerType` / `MagicsType` already do. `Game` and `Wallet` take `gameMode: number` for the same reason (`MODE` is already `as const`, so `typeof MODE[keyof typeof MODE]` fits).

#### CR-12 — Responsibility leaks (Low, M)

- `player/Controls.ts` is the input handler but also draws (`drawInfluenceAreaWhenTowerExists`, `drawHudBackgroundWhenTowerExists`) and has an empty method with a `//TODO` (`drawHudBackgroundWhenTowerNotExists`). Drawing belongs to the HUD/tower systems; `Controls` should only translate input into commands.
- `Controls` reaches into the `Images` and `Path` statics to call the magic buttons, instead of receiving them.
- Dead instances are removed inside `draw()` (`Game.draw()` calls `Missile.removeDeadInstances()`, and the explosion and fly-indicator lists are cleaned in the same phase). `AGENTS.md` documents this as a cosmetic exception, but missiles are part of the game logic, so their lifecycle would be safer entirely in `update()`.

### 2.4 Type safety and code style

#### CR-13 — Holes in the type system (Medium, M)

**Status (0.15.0):** no `any` is left (the count was 21, not 11, because ESLint also counts the tests) and every `==` is `===`; ESLint rejects both from now on. Still open: the non-null assertions (`!`) and the symbols typed as plain `string`.

- **11 `any`:**
  - `index.ts:36` — `(e: any)` and `<any>document.getElementsByClassName(...)`. Use `MouseEvent` and iterate the `HTMLCollectionOf<Element>`.
  - `InstancesManager.instances: any[]` — make the class generic: `InstancesManager<T extends { isAlive: boolean; draw(): void }>`.
  - `towers/Tower.ts:117` — `enemyTarget: any` should be `Enemy | null`.
  - `towers/InfluenceArea.ts:86, 91, 98` — `tower: any` should be `TowerType`.
  - `resources/Resources.ts:8, 20, 30, 40` — `any[]` for images, while `Images.ts` already uses an `Image` type.
  - `test/helpers/imagesResources.ts` uses `any` for `null` placeholder images; a typed `nullImage` helper would be cleaner.
- **About 35 non-null assertions** (`this.#hudSystem!`, `this.#wallet!`, `tileStart!`, ...). Most come from nullable fields initialised later (CR-11).
- **Loose equality:** about a dozen `==` / `!=` in `src/` (for example `this.#status == ENEMY_STATUS.ALIVE` in `Enemy.ts`). Use `===`; ESLint `eqeqeq` (CR-03) would enforce it.
- **Domain values typed as primitives:** the level symbols (`0`, `1`, `x`, `y`, `s`, `c`, `5`-`7`, `p`, `q`) are plain `string`s everywhere (for example `Config.availableTiles: string[]`). A union type of the symbols would let the compiler check the map parsing code.

#### CR-14 — Naming and magic values (Low, S)

- **Casing:** the private method `#AreAnySystemsNull` in `Game.ts` is PascalCase; `AGENTS.md` says methods are camelCase.
- **Getters named like methods:** `TilesManager.getAllOrangeTiles`, `getAllPathTiles`... are getters, so call sites read `tilesManager.getAllOrangeTiles.find(...)`. Name them `orangeTiles`, `pathTiles`, or make them methods.
- **`have` / `has`:** `Wallet.haveMoneyToBuyNewTower` and `hasMoneyToUpgradeTower` should use the same verb.
- **File and class names:** `enemies/EnemyEyesAnimator.ts` exports `EnemyAnimator`; `Obj` says nothing (`Positioned`, `GameObject`).
- **Duplicated constants and sentinels:** `Enemy.#width = 50` and `#height = 50` duplicate `ENEMY_SIZE`; `Wallet.#mode = 0` should use `MODE.NORMAL`; `Tower.selectTarget` uses `99999` as "infinite distance" (use `Infinity`).
- **Cost table rebuilt on each call:** `Wallet.hasMoneyToUpgradeTower` creates its cost object on every call and throws on a missing level; a module-level constant is cheaper and clearer.
- **Console output:** `console.log(code)` in `editor/Editor.ts` is an intentional fallback when the clipboard is unavailable and is announced to the player in a message; keep it, but route it through one small helper so it is easy to find.

### 2.5 Tests

#### CR-15 — Coverage is lowest where the risk is highest (Medium, M–L)

Line coverage from `vitest run --coverage` (level data and test fixtures excluded):

| Area | Lines covered | % |
| --- | --- | --- |
| `constants/` | 234 / 245 | 96 |
| `utils/` | 382 / 431 | 89 |
| `levels/` | 1378 / 1675 | 82 |
| `enemies/` | 334 / 454 | 74 |
| `magics/` | 531 / 721 | 74 |
| `editor/` | 520 / 835 | 62 |
| `towers/` | 478 / 824 | 58 |
| `hud/` | 638 / 1314 | 49 |
| `player/` | 124 / 344 | 36 |
| `resources/` | 43 / 247 | 17 |
| `particles/` | 45 / 274 | 16 |
| `src` root (`Game`, `index`...) | 109 / 610 | 18 |
| `menus/` | 65 / 459 | 14 |
| **Total** | **4881 / 8433** | **58** |

- Files with **0 %**: `editor/Editor.ts` (315 lines), `Game.ts` (281), `player/Controls.ts` (186), `menus/MenuMain.ts` (170), `menus/MenuSurvival.ts` (147), `index.ts` (142), `hud/HudSystem.ts` (126), `towers/InfluenceArea.ts` (92), `levels/tiles/TileSystem.ts` (72), `magics/MagicSystem.ts` (45).
- **Why:** no test initialises `P5` (zero test files call `P5.init`), so everything that draws or reads the mouse is untestable. These are exactly the places where CR-01 and CR-02 live: nothing tests "load level A, play, load level B".
- The branch figure of the report (93 %) is not meaningful on its own: V8 only counts branches of code that was loaded.
- **Recommendation:** after the `Renderer` seam of CR-10, add tests for `Game.loadLevel` called twice, `Controls` click handling (buy, upgrade, sell) and the menu paging. Add a coverage threshold per directory in CI so the number cannot silently drop.

#### CR-16 — `jsdom` for every test file (Low, S)

- `vite.config.ts` sets `environment: 'jsdom'` for all 81 files. In the full run, environment setup accounts for about 25–29 s of summed worker time out of a 70 s run, while the tests themselves take about 8–10 s.
- Most files test pure logic and probably need no DOM (to be checked file by file).
- **Recommendation:** make `node` the default environment and use `// @vitest-environment jsdom` only in the files that really need it. This also removes the undeclared-dependency risk of CR-07 for most of the suite.

#### CR-17 — Test fixtures live in `src/` (Low, S)

- `levels/LevelsDataTesting.ts` (798 lines), `levels/LevelsDataSortingTesting.ts` and `menus/news/NewsDataTesting.ts` are test data inside production source folders. They are not bundled today (nothing in the game imports them), but they are compiled by `tsc` with the rest of `src/` and count as source in every metric.
- **Recommendation:** move them to `test/fixtures/`.

### 2.6 Project layout and web delivery

#### CR-18 — Node-only tooling and its data live inside `src/` (Medium, S)

- `src/oldLevelsConverter.ts`, `src/sortLevels.ts` and `src/utils/OldLevelConverter*.ts` import `fs` and are run with `tsx`, but sit in the browser source tree and are compiled with the DOM `lib`. `src/levels/levelsData/oldLevels.txt` (74 KB) and `oldLevelsProcessed.txt` (407 KB) are tooling data, not game data. The `Config.oldLevelsConverterLimit` option is also a tooling setting inside the game `Config`.
- **Recommendation:** move them to `tools/` (or `scripts/`) with their own `tsconfig.json` (`types: ["node"]`), keep only what the game imports in `src/`, and keep the existing tests pointing at the moved code.

#### CR-19 — Bundle size and level loading (Medium, M)

- Build output: `index` chunk **612 KB** (126 KB gzip) and `vendor` (all of p5) **1,044 KB** (265 KB gzip). `AllLevels.ts` (830 KB of source) is what makes `index` large (it was 228 KB before 0.11.0). `vite.config.ts` raises `chunkSizeWarningLimit` to 1100 to silence the warning.
- This is already on the roadmap ("Scalable level menu and lazy level data"). Two additions:
  - Level data as JSON (or one chunk per group of 100 levels) loaded with `fetch`/dynamic `import()`, plus a small index (id, title, author, size) for the menu.
  - Remove the `chunkSizeWarningLimit` override once the level data is out of the main chunk, so the warning can do its job again.
- p5 is imported whole. There is no cheap fix, but it is worth knowing it is about two thirds of the JavaScript the browser downloads.

#### CR-20 — HTML, manifest, icons and CSS are not wired for production (Low, S)

**Status: fixed in 0.16.0** (see `ROADMAP.md`), except the extra canvas: reading p5 1.10.0 shows that a `defaultCanvas1` can only come from a second p5 instance, and `index.ts` creates only one (running it in jsdom gives a single `defaultCanvas0`), so the removal hack looks like dead code. It was kept and documented in the source, because it could not be tested in a real browser. The original finding follows.

- `index.html` has no `<title>` and no `<link rel="icon">`. The icons and `site.webmanifest` sit in the repository root, so they are **not copied to `dist/`** even if linked. The manifest has empty `name` / `short_name` and absolute icon paths (`/android-chrome-192x192.png`) that would break under `/gif-tower-defense/`.
- `css/style.css` (the file linked from `index.html`) is empty and Vite drops the link; the real stylesheet is `src/css/style.css` and nothing links or imports it (already noted in the 0.12.0 roadmap entry).
- `index.ts` removes an extra canvas (`defaultCanvas1`) on `load` with the comment "ugly hack". The cause should be found (for example a second p5 instance, or p5 starting in global mode) instead of deleting the element afterwards.
- **Recommendation:** move icons and manifest to Vite's `public/` folder (copied as is), link them with relative paths, fill in the manifest names, add a `<title>` and a `<meta name="description">`, import `src/css/style.css` from `index.ts`, and delete the empty `css/` folder. Later, `img/` can move to `public/img` as well (the editor panel test reads those files from disk and would need its path updated), replacing the small copy plugin added in 0.12.0.

#### CR-21 — Documentation and housekeeping (Low, S)

- `README.md` is out of date: it mentions Jest and Parcel, points to `run_tests.sh`, and "Open `dist/index.html` with live server" no longer matches how the game is published.
- `run.sh`, `run_build.sh`, `run_tests.sh`, `run_tests_coverage.sh`, `run_sorter_levels.sh` and `run_old_levels_converter.sh` each wrap a single `pnpm run ...` line and duplicate `package.json` scripts. Keep one source of truth (the scripts) and document it.
- Line endings are mixed (CRLF in the project, LF in the files added for deployment) and there is no `.gitattributes` or `.editorconfig` (CR-03).
- `AGENTS.md` and `ROADMAP.md` are valuable, but both are long (`ROADMAP.md` is about 38 KB). Splitting the per-iteration history into `docs/changelog.md` would keep the roadmap focused on what is pending.

## 3. Suggested order of work

1. **Quick fixes (a few hours, no design decisions):** CR-01 (mode from the build), CR-04, CR-05, CR-06, CR-07, CR-03 (choose one line-ending policy, add ESLint config), CR-09 (pull request workflow), CR-20, CR-17. Together they make the published game correct and give the next steps a safety net.
2. **Fix the level-reset bug (CR-02)** with the short-term reset and a regression test.
3. **Type safety pass (CR-13, CR-08, CR-14):** mechanical, low-risk, and enforced by the ESLint rules from step 1.
4. **Layout (CR-18, CR-21, CR-16):** move tooling and fixtures, switch tests to the `node` environment.
5. **Architecture (CR-10, CR-11, CR-12), in the staged order given in CR-10:** `GameSession` first (it replaces the short-term reset of step 2), then the `Renderer` seam, then the `Screen` interface. Add the tests of CR-15 as each seam appears.
6. **Performance (CR-19)** together with the "lazy level data" roadmap item.

Every step should keep `pnpm run test` and `pnpm run build` green, as the definition of done in `ROADMAP.md` already requires.

## Appendix — How the numbers were obtained

| Metric | Command / method |
| --- | --- |
| Tests and duration | `pnpm run test` |
| Coverage | `vitest run --coverage --coverage.include='src/**/*.ts'`, excluding `src/levels/levelsData/**` and the `*Testing.ts` fixtures |
| Prettier | `npx prettier --check "src/**/*.ts" "test/**/*.ts"`, then again with `--end-of-line crlf` |
| ESLint | `npx eslint src --ext .ts` |
| Unused code | `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` |
| Indexed access | `npx tsc --noEmit --noUncheckedIndexedAccess` |
| Tests type check | temporary `tsconfig` extending the project one, `types: ["vitest/globals", "node"]`, including `test/` |
| `any`, `==`, `!`, `console` | `grep -rn` over `src/` without `levelsData/` (counts can include a few false positives) |
| Singletons / p5 | `grep -rn "static getInstance"`, `"static clearInstance"`, `"P5\.p5"` over `src/` |
| Bundle sizes | output of `pnpm run build` |
