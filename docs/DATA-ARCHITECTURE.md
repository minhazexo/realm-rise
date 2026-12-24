# Architecture — Data-Driven Kingdom Game

> Status: living document. The registry rollout (all content domains), the
> system extractions, `EntityFactory`, UI discipline, versioned saves and the
> `window.rise` debug console have **all landed**. See `MIGRATION_PLAN.md` for
> the phase history and `TODOs.md` for the open backlog. `Architecture.md`
> documents the runtime bridge and state shape; this file documents the
> data-driven layer. The code is TypeScript — file references below use `.ts`.

## 1. The big picture

```
┌────────────────────────────── DATA (pure, no Phaser) ──────────────────────┐
│ data/*.ts + world/nodeTypes + world/biomeTable → Registry-validated defs    │
│ core/Constants.ts (balance) · core/Registry.ts (strict lookup)              │
└───────────────────────────────┬─────────────────────────────────────────────┘
                                │  getX(id) → frozen def | null
┌────────────────────────────── SYSTEMS (pure logic) ────────────────────────┐
│ Inventory · Crafting · Progression · Quests · Kingdom · Factions · … (61)   │
│ Input: defs + GameState · Output: mutated GameState + Bus events            │
└───────────────────────────────┬─────────────────────────────────────────────┘
                                │  GameState.s (persistent) / .session (runtime)
┌────────────────────────────── PRESENTATION ────────────────────────────────┐
│ Phaser: WorldScene (coordination) · Player/Enemy (render+input) · assets/*  │
│ React:  HUD · Panels · Overlays (read via useGameState, write via systems) │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Rule of flow:** data → systems → state → presentation. Presentation never
owns balance numbers; systems never touch the DOM/canvas directly (they emit
`Bus` events or write floats through `session.floatRenderer`).

## 2. Layers and what lives where

| Layer | Path | May import | Must never import |
|---|---|---|---|
| Data defs | `game/data/*`, `game/world/nodeTypes.ts`, `biomeTable.ts` | `core/Registry`, sibling data, `utils/math` | Phaser, GameState, systems |
| Core | `game/core/*` (GameState, Registry, EventBus, Constants, validateContent) | utils, data (validate only) + accepted GameState↔SaveSystem/SettingsSystem live-binding cycle (runtime-deferred, tested) | Phaser, React |
| Systems | `game/systems/*` (61 files: sim + scene systems + factory) | core, data, utils (+ injected entity classes, never imports) | Phaser scenes, React (InputSystem is the documented browser-only exception) |
| Entities | `game/entities/*` | core, data, systems (read-only helpers) | React |
| Assets | `game/assets/*` | data (to enumerate), artCore | GameState |
| Scenes | `game/scenes/*` | everything except React | React |
| UI | `app/components/*` | core, systems (service fns), data (labels) | Phaser |
| Shared render | `game/world/mapRender.ts` | worldGen, biomeTable | Phaser, GameState |

## 3. Data-driven content model

Every content domain follows the same shape:

```
data/<domain>PartA.ts, data/<domain>PartB.ts   ← split authoring files
data/<domain>.ts                                ← aggregator: Registry + getters
```

- Authoring files export plain maps/arrays. They contain **no logic**.
- The aggregator merges sources with `Registry.defineSources()` — a key defined
  in two files **throws at load**.
- Lookups: `get(id)` → frozen def or `null`. Gameplay code uses `?.` with sane
  fallbacks; loading code uses `require(id)` which throws.
- Schemas are TS interfaces/types next to the data (`NodeTypeDef`, `BiomeEntry`, …).

Domains and their getters:

| Domain | Aggregator | Getter |
|---|---|---|
| Items | `data/items.ts` | `getItem(id)` / `newInstance(id)` |
| Enemies | `data/enemies.ts` | `getEnemyDef(key)` |
| Buildings | `data/buildings.ts` | `getBuildingDef(key)` |
| NPCs | `data/npcs.ts` | `getNpcDef(key)` |
| Nodes | `world/nodeTypes.ts` | `getNodeDef(type)` |
| Recipes | `data/recipes.ts` | `getRecipeById(id)` |
| Skills | `data/skills.ts` | `SKILL_MAP[id]` |
| Factions | `data/factions.ts` | `getFactionDef(key)` |
| Quests | `systems/QuestEngine` | `allDefs()` |

Instance construction always goes through `systems/EntityFactory.ts`
(`createEnemy` / `createResource` / `createNpc` / `createItem`), never `new Enemy()`.

## 4. Components (pragmatic composition, not ECS)

Entities compose small behaviors rather than inheriting giant bases:

- `Enemy` = health + movement + combat + AI states + loot table ref.
- A gather node = health pips + harvest yield + depletion/respawn state.
- A chest = interactable + lootable.
- `Player` = health/stamina + movement + combat + survival + equipment.

New mechanics go in **new files under `systems/`**, not in `WorldScene`.
`WorldScene` (~850 lines after the Phase-3 extractions, down from ~1770) only
*coordinates*: create → delegate → render. Extracted: `LootSystem`,
`BuildSystem`, `MinimapSystem`, `SpawnDirector`, `InputSystem`, `GatherSystem`,
plus `EntityFactory` for construction.

### Session-only navigation

`systems/NavigationSystem.ts` owns waypoint validation, map coordinate
conversion, compass snapshots and arrival checks. React calls its services;
`MinimapSystem` updates it at the minimap cadence. `CH.MINIMAP` refreshes the map
target and compass card. The target lives in `GameState.session.waypoint`, resets
on new game/load, and is never serialized. No save migration is needed.

## 5. Events

`core/EventBus.ts` (`Bus` + `CH` channels). Convention:

- **State channels** (`CH.PLAYER`, `CH.INVENTORY`, …): emitted via
  `GameState.notify(...)` after mutation; React re-renders.
- **Fire-and-forget** (`'play-sound'`, `'enemy-killed'`, `'crafted'`, …):
  consumed by `BridgeSystem` (→ quest engine), `AudioSystem`, `Toasts`.
- UI talks to the sim by calling **system functions or `sceneCommand()`**,
  never by reaching into entity internals. `tests/uidiscipline.mjs` enforces the
  rule (fails the build on any persistent-state write from `app/components`).

## 6. Save/load

`SaveSystem.serialize()` whitelists persistent branches; session junk never
persists. `meta.version` is stamped from `Constants.VERSION`. Versioned loading
(see `SAVE-SYSTEM.md`):

```
load() → check meta.version → run migrations[] → repair → normalise → play
```

Rules: never serialize Phaser objects; only IDs + counts + positions; cap
unbounded arrays (`exploredChunks` is capped in `WorldScene.updateChunks`).

## 7. Validation

`core/validateContent.ts` + `tests/content.mjs` (runs in `bun run test`):

- duplicate IDs across split sources,
- dangling refs: recipes→items, loot→items, nodes→items, biomes→nodes/**enemies**,
  skills→branches/prereqs, quests→items/enemies/buildings, raid pool→enemies,
  icons→drawers.

Errors fail the build. Runtime asset keys (textures) are validated warn-and-skip
at build time.

## 8. Performance stance

Chunk streaming + painter cache, pooled floaters/FX (auto-destroy), throttled
background ticks, distance-culled AI, capped arrays. No framework heavier than
this until profiling says so. World gen is deterministic (seeded value-noise/fbm);
runtime AI/particles may use `Math.random()`, but asset painters and world-gen
never do.