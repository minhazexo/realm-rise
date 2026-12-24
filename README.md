# Rise of the Realm

A 2D top-down kingdom-building adventure game for the browser. You begin as an ordinary
survivor with almost nothing — explore a procedural world, gather resources, fight enemies,
craft gear, recruit NPCs, build a settlement, and grow it into an empire.

Built with **React 19 + Phaser 4 + Vite + TypeScript**. Rendering and simulation live in
Phaser; the React layer owns the UI (menus, HUD, panels). All art, audio and animation are
procedural — there are no binary asset files.

## Quick start

```bash
bun install      # install dependencies
bun run dev      # start Vite dev server (http://localhost:3000)
bun run build    # production build into dist/
bun run preview  # preview the production build
bun run test     # run the full node test suite
bun run typecheck
```

## Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Vite dev server on port 3000 |
| `bun run build` | Production build to `dist/` |
| `bun run preview` | Serve the production build |
| `bun run test` | Run all node-based tests (`tests/*.mjs`) |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run graphify` | Regenerate `docs/dependency-graph.svg` (madge) |
| `bun run graphify:circular` | Circular-dependency graph |
| `bun run graphify:orphans` | List orphan modules |

## Project layout

```
src/
  app/            React UI — menus, HUD, panels, overlays, toasts
    components/     UI components (panels/ holds the game panels)
  game/
    core/         Persistent state shape, constants, event bus, content registry
    data/         Authored content tables (items, enemies, quests, regions, story…)
    entities/     Player, Enemy, BossEnemy
    scenes/       MenuScene, WorldScene (the Phaser scenes)
    systems/      All behaviour — one file, one job (combat, quests, building, audio…)
    world/        Procedural world generation and map rendering
    assets/       Procedural art generators (icons, props, character sheets)
  hooks/          React hooks (useGameState)
  utils/          Shared helpers (math)
  main.tsx        React bootstrap
tests/            Node test runner (.mjs) + browser E2E tests
docs/             Architecture, structure, systems, data, save-system docs
public/           Static assets served as-is
```

For the full file-level map and where new work goes, read
[`docs/STRUCTURE.md`](docs/STRUCTURE.md). For the runtime architecture, see
[`docs/Architecture.md`](docs/Architecture.md).

## Architecture in one paragraph

Data flows **data → systems → scene → React**. `game/core` and `game/data` are pure and
Phaser-free; `game/systems` holds all behaviour (each system owns one concern); `game/scenes`
is a thin coordinator that runs systems each frame and delegates; `src/app` is React UI that
reads state and never writes persistent state. Authored content lives only in `game/data`.

## Testing

Tests are plain Node scripts under `tests/` (no framework). `bun run test` runs the full
suite; individual files (e.g. `tests/save.mjs`) can be run directly with `node`. Browser E2E
and visual tests use Playwright and write screenshots to `tests/_artifacts/` (git-ignored).

## Documentation

- [`docs/Project.md`](docs/Project.md) — the full game design brief
- [`docs/Architecture.md`](docs/Architecture.md) — runtime architecture
- [`docs/STRUCTURE.md`](docs/STRUCTURE.md) — file-level map and contribution guide
- [`docs/Systems.md`](docs/Systems.md), [`docs/Data.md`](docs/Data.md),
  [`docs/SAVE-SYSTEM.md`](docs/SAVE-SYSTEM.md), [`docs/TYPESCRIPT.md`](docs/TYPESCRIPT.md)
- [`docs/ADDING-CONTENT.md`](docs/ADDING-CONTENT.md) — how to add items, enemies, quests…