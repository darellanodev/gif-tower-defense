# AGENTS.md — Gif Tower Defense (p5.js)

## Project Overview

Tower defense game built with **TypeScript + p5.js**.

- **Stack**: TypeScript (strict), p5.js (rendering), Vite (build), Vitest (tests), pnpm (packages)
- **Game**: Place towers on orange tiles to defend against enemy waves. 3 tower types + 3 magic spells. Many levels.
- **Architecture**: Singleton controllers, state machine, systems pattern (EnemySystem, TowerSystem, MagicSystem, HudSystem)

---

## Commands

| Command                       | Description                   |
| ----------------------------- | ----------------------------- |
| `pnpm run dev`                | Start dev server (Vite HMR)   |
| `pnpm run typecheck`          | `tsc --noEmit` on `src/` and `test/` |
| `pnpm run build`              | Type-check + production build |
| `pnpm run test`               | Run all tests once            |
| `pnpm run test:watch`         | Run tests in watch mode       |
| `pnpm run test:coverage`      | Run tests with V8 coverage    |
| `pnpm run lint`               | ESLint (any error or warning fails) |
| `pnpm run format`             | Prettier, write the changes   |
| `pnpm run format:check`       | Prettier, only check (what the CI runs) |
| `pnpm run sortlevels`         | Sort AllLevels.ts by ID (writes `AllLevelsSorted.ts`, same format) |
| `pnpm run oldlevelsconverter` | Convert the valid, reachable and not duplicated legacy levels |

### Deploy

- `.github/workflows/ci.yml` runs lint, format check, type check, tests and build on every pull request (and by hand). `.github/workflows/deploy-pages.yml` publishes the game to GitHub Pages on every push to `main`: it calls `ci.yml` first, then builds and deploys, so a failing check stops the publication. The pnpm version comes from `packageManager` in `package.json`. Pages must be set to the *GitHub Actions* source in the repository settings.
- Files that must reach `dist/` as they are (favicons, icons, `site.webmanifest`) live in `public/`. `img/` is copied by the `copy-images` plugin because a test reads it from disk. The page style is `src/css/style.css`, linked from `index.html` (Vite bundles it)
- `dist/` must stay self-contained and independent of the URL it is served from (`base: './'`). The images are loaded at runtime with paths relative to the page (`img/...`, never `../img/...` or `/img/...`) and `vite.config.ts` copies `img/` into `dist/img/` when building.

---

## Code Style

- **No semicolons**, single quotes, trailing commas everywhere (Prettier: `.prettierrc.json`). Run `pnpm run format` before delivering
- **Line endings: LF in every file** (`.gitattributes`, `.editorconfig` and Prettier `endOfLine`). Never write `\r\n` in generated files
- **Lint and format scope:** `pnpm run lint` and `pnpm run format[:check]` only look at `src/`, `test/`, `.github/` and the config files of the root, so a folder created by a tool (`.opencode/`, `graphify-out/`...) cannot break the CI. If a new source folder is created (for example `tools/`), add it to those scripts in `package.json`
- **ESLint** (`eslint.config.js`): zero errors and zero warnings, the CI fails otherwise. No `any` (use a real type or `unknown`), `===` always, `const` unless the variable is reassigned, no unused variables or private members (a name that starts with `_` is unused on purpose, for example the parameters of a method that child classes override)
- **Classes**: PascalCase. Methods/properties: camelCase. Constants: UPPER_SNAKE
- **Private fields**: Use ECMAScript `#field` syntax (not TS `private` keyword)
- **Types**: Interfaces for data shapes, `as const` for constant objects, type unions for enums (`TowerType`, `MagicsType`)
- **Imports**: ES modules `import { X } from './path'`. No default exports (except p5)
- **No parameter properties** — explicit `this.field = field` in constructors

### Singleton Pattern

```typescript
export class Foo {
  static #instance: Foo | null = null

  constructor() {
    if (Foo.#instance !== null) {
      throw new Error('Foo is a singleton, use getInstance()')
    }
    Foo.#instance = this
  }

  static getInstance() {
    if (Foo.#instance === null) {
      Foo.#instance = new Foo()
    }
    return Foo.#instance
  }

  static clearInstance() {
    Foo.#instance = null
  }
}
```

### Constants Pattern

```typescript
export const FOO = {
  BAR: 42,
  BAZ: 'hello',
} as const
```

---

## Architecture

### Game Loop (src/index.ts)

- Fixed update-then-draw: `game.updateFrame()` → `game.draw()`. `updateFrame()` runs `game.update()` as many times as the game speed says (`GameSpeed`, key `S` or the HUD speed button: ×1, ×2, ×4, see `constants/gameSpeed.ts`), stopping if the game is no longer playing.
- **Anything that depends on time must live in `update()`, never in `draw()`**, otherwise it will not follow the game speed (and would keep running while paused). Explosions, fly indicators and enemy eye animations are the only cosmetic exceptions.
- Dead instances must not be updated again before being removed (see `Missile.updateInstances`), because several updates can run before the next `draw()`.
- State machine dispatches per state: MENU_MAIN, MENU_SURVIVAL, PLAY_SURVIVAL, PAUSE, GAME_OVER

### Systems (orchestrated by Game)

- `EnemySystem` — spawn, path movement, dying/winning
- `TowerSystem` — targeting (enemies and crystals), tower updates, drawing
- `CrystalSystem` — rewards and replaces the destroyed crystals with buildable tiles
- `MagicSystem` — spell updates
- `HudSystem` — all UI (panel, buttons, indicators, progress bars)
- `TileSystem` — create tiles from level map data

### Factory Pattern

Creators follow: `TowerGreenCreator`, `MagicFireballCreator`, `TileOrangeCreator`, `EnemyCreator`, etc. Each has `create()` and/or static methods.

### Level Data Format (10×16 grid)

```typescript
{
  id: number
  title: string
  author: string
  comments: string
  rowsMap: string[]         // 16 strings of 16 chars each
  money: number
  startDirection: string
  endDirection: string
}
```

Symbols: `x`=start, `y`=end, `0`=buildable (orange), `1`=path, `2`=blocked (black), `s`=ice path (walkable, enemies move at ×2 speed leaving it), `c`=crystal (fixed target of the green towers: 500 health, 75 money and score when destroyed; the tile becomes orange afterwards), `5` `6` `7`=jumpers (walkable; the enemies jump straight over 2, 3 or 4 tiles when they arrive, they can not be shot by the green towers in the air), `p` `q`=teleport in / out (walkable; an enemy that arrives at `p` waits 300 updates and appears at `q`, the magics are moved at once; a `p` without `q` is a normal tile; one pair per level)

`x` is where the enemies enter and `y` where they leave. The legacy game was the other way round (it spawned enemies at `y`), so `OldLevelConverter` swaps both symbols and uses the legacy directions as they are: `startDirection` is the direction in which the enemies enter the map through `x`, `endDirection` the one in which they leave through `y`.

### Level data workflow

- `src/levels/levelsData/AllLevels.ts` (1591 levels, sorted by id, ~830 KB) is the game's level list. Its format is the one of `formatLevelAsCode` (editor export) inside `formatAllLevelsFile`; a test checks that the file is exactly what `sortlevels` writes, so keep that format (paste the new entries and run `sortlevels`, then replace the file with `AllLevelsSorted.ts`).
- `oldLevels.txt` has the legacy levels that are **not** imported, `oldLevelsProcessed.txt` the ones that are. `pnpm run oldlevelsconverter` converts the pending levels that have a valid map, whose end tile is reached by the enemies (`reachesEnd`) and whose map and directions are not in the game yet (`mapKey`); the others stay in `oldLevels.txt`. It writes the converted entries to `oldLevelsConverted.json` (git-ignored, paste them in `AllLevels.ts`).
- `OldLevelConverter` reads the SQL tuple with `splitOldLevelFields` (texts can have commas, `@` and escaped apostrophes), removes legacy backslashes and repairs mojibake (`LegacyText`).

Enemies follow the legacy turning rule (`src/levels/path/PathDirection.ts`): straight while possible, otherwise the first walkable neighbour in the order left, right, up, down without going back; in a dead end they turn back.

---

## Testing (Vitest)

- **Globals enabled**: `test`, `describe`, `expect` are global (no import needed). Their types come from `vitest/globals` (`types` in `tsconfig.json`); the tests are type-checked by `pnpm run typecheck` and by the build
- **Singletons**: Call `clearInstance()` before each test that uses a singleton
- **Helpers**: Located in `test/helpers/` — factory functions for enemies, towers, tiles, etc.
- **Flags**: `test/flags.ts` — `disableExplosion`, `disableImageLoading`, `instant_upgrading`
- **Test data**: `LevelsDataTesting.ts` for level map fixtures
- **Mock images**: Arrays of `null` (no real p5 canvas needed)

---

## Conventions

- Write everything in English
- Imperative present tense for commit messages, following Conventional Commits.
- TDD encouraged: write failing test → implement → refactor
- Use `tsx` for running TS scripts directly (utility scripts)
- Comments are sparse; prefer self-documenting code
- File structure mirrors domain: `src/enemies/`, `src/towers/`, `src/magics/`, etc.

## Roadmap and Iteration Workflow

The plan to port the legacy game (processing.js, 2012) lives in [`ROADMAP.md`](./ROADMAP.md). Read it before starting a feature: it has the legacy reference values, the iteration order and open decisions.

- One feature per iteration. Each iteration is delivered as `gif-tower-defense-v0.N.0.zip` and `package.json` `version` is `0.N.0` (minor +1 per iteration; `1.0.0` = parity with the legacy game). Current version: see `package.json`.
- Before delivering: `pnpm run lint`, `pnpm run format:check`, `pnpm run test` and `pnpm run build` (which includes `typecheck`) must pass. Do not include `node_modules/` or `dist/` in the zip.
- Update `ROADMAP.md` (tick the iteration, adjust the plan) and this file when the architecture changes.
- All the files use LF line endings (see Code Style), so the zip can be copied over the working tree without noise in `git diff`.

### Known gaps (details and plan in ROADMAP.md)

- `STATE_PLAY_SURVIVAL_GAME_OVER` is set but never drawn (`src/index.ts` has no case for it).
- `Wallet`, `Player` and several static counters are not reset by `Game.loadLevel`.
- All the tile symbols of the legacy game are supported (`Config.availableTiles`: `0 1 2 x y s c 5 6 7 p q`). The teleports are drawn with circles until `teleportin.png` / `teleportout.png` exist.
- 32 imported levels never reach the end tile, exactly as in the legacy game (no route, or intentional loops). They are listed in `test/levels/AllLevelsPaths.test.ts`; do not import a new level that does not reach the end unless it is a known case (the converter skips them: 255 legacy levels like that are still in `oldLevels.txt`).
- All the level data (1591 levels) is in the main bundle (no lazy loading yet) and the survival menu has 107 pages.
- Levels 198, 263, 267 and 289 have a title or an author broken by the old converter (commas, backslashes); see ROADMAP 0.11.0.
- `Config.gameMode` is committed as `MODE.TESTING`.
- No sound. The editor (`src/editor/`) can paint, validate and export, but it cannot test-play, save or import levels yet. The *Today's* menu button is disabled.

## Level editor (`src/editor/`)

- `STATE_EDITOR`; `Editor` (p5: mouse, keyboard and drawing) is the only part that is not unit tested. Everything else is pure: `EditorMap` (the rules), `EditorValidation` (`validateMap`, with the real `Path` through `createPathFromMap`), `LevelCode` (`formatLevelAsCode`, an entry for `AllLevels.ts`), `EditorLayout` (geometry), `EditorKeys`, `EdgeDirections`.
- The map is drawn with `createTilesManagerFromMap`, the same tiles as the game and the mini-maps.
- The toolbar is the image of the legacy panel (`img/editor/panel_editorv2_p1.png` / `_p2.png`, two pages of tools). The clickable zones are in `EditorLayout` and were measured on the images: if the images change, check them again (a test only checks the size of the PNG files).
- The action buttons act on `mouseClicked` (the last event of a click) to avoid click-through between states.
- A new tile type needs: its symbol in `EDITOR_TOOLS`/`EditorMap`, and nothing else for validation if `createPathFromMap` and the creators know it.

## Maintenance

Whenever making changes to the project, review this file and update it to stay coherent with the current state of the codebase.
