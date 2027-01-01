# Gif Tower Defense Game

![git tower defense banner](https://github.com/darellanodev/gif-tower-defense/blob/main/img_github_readme/banner.png?raw=true)

This is an attempt to rewrite my old game Gif Tower Defense (2012) originally made with processingjs now using p5.js, TypeScript, Vitest and Vite, for learning purposes.

## THIS APPLICATION IS UNDER ACTIVE DEVELOPMENT, BUT STILL CONSIDERED BETA

## Github repository

- <https://github.com/darellanodev/gif-tower-defense>

## Technologies

[![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![p5.js](https://img.shields.io/badge/p5.js-ED225D?style=flat&logo=p5dotjs&logoColor=white)](https://p5js.org)
[![Vitest](https://img.shields.io/badge/Vitest-6E78FF?style=flat&logo=vitest&logoColor=white)](https://vitest.dev)
[![pnpm](https://img.shields.io/badge/pnpm-%234a4a4a.svg?style=flat&logo=pnpm&logoColor=f69220)](https://pnpm.io)
[![Prettier](https://img.shields.io/badge/Prettier-F7B93E?style=flat&logo=prettier&logoColor=black)](https://prettier.io)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev)

## Screenshots

![git tower defense screenshots](https://github.com/darellanodev/gif-tower-defense/blob/main/img_github_readme/screenshots.png?raw=true)

## Try it online

<https://darellanodev.github.io/tryitonline/giftowerdefense/index.html>

## Controls

### Mouse

- Click a tower button in the HUD to select that tower type, then left-click an empty orange tile to build the selected tower there.
- Left-click a tower you already built to upgrade it.
- Right-click a tower to sell it.
- Click a magic button in the HUD to use that magic (fireball, iceball or UFO).
- Click the pause button to pause or resume the game. While the game is paused, only the pause button responds to clicks.

### Keyboard

| Key | Action |
| --- | --- |
| `1` | Select the green tower |
| `2` | Select the red tower |
| `3` | Select the yellow tower |
| `P` | Pause or resume the game |
| `S` | Cycle to the next game speed |
| `Esc` | Ask to leave the level (after game over, leaves the level directly) |
| `Y` | Confirm leaving the level and return to the main menu |
| `N` | Cancel leaving the level and keep playing |

`Y`, `N` and `Esc` answer the exit confirmation shown after pressing `Esc` during a level; pressing `Esc` there also cancels leaving.

## Installation

Run the command `pnpm install`

## Execute the unit tests

- Execute `run_tests.sh`

## Code quality

- `pnpm run typecheck` checks the types of the source code and of the tests (`pnpm run build` does it too).
- `pnpm run lint` runs ESLint; it fails on any error or warning.
- `pnpm run format` formats the code with Prettier and `pnpm run format:check` only checks it.
- All the files use LF line endings on every operating system (`.gitattributes`, `.editorconfig`).

## Running in development mode

- Execute `run.sh` or `pnpm run dev`

## Build to web

- Execute `run_build.sh` or `pnpm run build` command.
- Wait until the process finish
- Open `dist/index.html` in VSCode and use Open with live server option (from Live Server VSCode extension)

## Deploy to GitHub Pages (automatic)

Every push to the `main` branch runs `.github/workflows/deploy-pages.yml`: it runs the checks of `.github/workflows/ci.yml` (lint, format, types, tests, build), builds the game and publishes `dist/` to GitHub Pages. It can also be run by hand from the **Actions** tab (*Run workflow*).

One-time setup: in the repository go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

The game is then published at <https://darellanodev.github.io/gif-tower-defense/>.

## Utility to convert old levels data to new levels data format

- Run `pnpm run oldlevelsconverter`.
  - Only the levels with a valid map, whose end tile is reached by the enemies and that are not already in the game (same id or same map and directions) are converted. The others stay in `oldLevels.txt`.
  - Processed levels are removed from `oldLevels.txt`.
  - New levels are added to `oldLevelsProcessed.txt`
  - New levels are added in JSON format to `oldLevelsConverted.json`. You can then add them to `AllLevels.ts` and run the utility to order levels by their ID, as explained in the next section.

## Utility to order levels by their ID

- Run `pnpm run sortlevels` or execute the `run_sorter_levels.sh` script.

This will generate a `AllLevelsSorted.ts` file with the same format as `AllLevels.ts` (only the new levels will differ). After that, you can delete the `AllLevels.ts` file and rename `AllLevelsSorted.ts` to `AllLevels.ts`.

## Roadmap

The plan to port the remaining features of the original game (level editor, special tiles, sound, ...) is in [ROADMAP.md](./ROADMAP.md).

## How to contribute

Thank you for considering contributing! Before you get started, please take a moment to star this repository 🌟. Your support helps us grow and reach more developers. To do this, simply visit the repository's main page and click the **Star** button located in the top right corner.

Please check out our detailed contribution guidelines [here](./CONTRIBUTING.md) to get started.

## Resources

<https://p5js.org/es/reference/>

## Customize keybindings.json in VSCode

You can use this settings into VSCode `keybindings.json`:

```json
  {
    "key": "ctrl+alt+t",
    "command": "workbench.action.terminal.sendSequence",
    "args": {
      "text": "./run_tests.sh\u000D"
    },
  },
  {
    "key": "ctrl+alt+r",
    "command": "workbench.action.terminal.sendSequence",
    "args": {
      "text": "./run.sh\u000D"
    },
  },
```
