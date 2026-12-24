# Game Systems — Reference

The game is built from **61 system modules** under `src/game/systems/` (plus the
`Region*` authored-region family). Each system is one file with one job and one
owner of its state; they are Phaser-free wherever possible so node tests can
import them. For the exhaustive per-module "what it owns" table and the layer
rules, see [STRUCTURE.md](./STRUCTURE.md) — this file is the index.

> Source of truth is the code. If a row here disagrees with the file, the file wins.

## Core state & plumbing (`src/game/core/`)
| Module | Role |
|---|---|
| `GameState.ts` | The single mutable state root (`s` = persistent, `session` = runtime) + notify/toast helpers |
| `stateFactory.ts` | `createStateDefaults()` — every persistent field is declared here |
| `EventBus.ts` | `Bus` channels + `CH` channel-name constants |
| `Constants.ts` | Central balance tunables (player, world, difficulty, settlement, military, trade) |
| `Registry.ts` / `validateContent.ts` | Strict content registries + cross-domain reference validation |
| `BridgeSystem.ts` | Routes gameplay events (kills, crafts, discoveries) into quests/achievements |

## Progression, inventory & crafting
| Module | Role |
|---|---|
| `ProgressionSystem.ts` | Derived-stat engine (`recompute`), XP/levels, reputation, `skillFx` |
| `ProgressionXP.ts` | XP curve, level-ups, stat/skill allocation, professions, `healToFull` |
| `InventorySystem.ts` | Item add/remove/spend, equip/unequip, durability, storage, UI list |
| `CraftingSystem.ts` | Recipe validation (stations/knowledge), craft execution, `idleReason` |
| `LootSystem.ts` | Ground drops: spawn, magnet drift, pickup, expiry |
| `GatherSystem.ts` | Resource nodes: regrow, proximity, gathering hits, depletion |
| `WeaponSpecials.ts` | Named legendary abilities resolved from data |
| `ElementalSystem.ts` | Elements, resistances, status effects (pure) |

## World streaming, regions & population
| Module | Role |
|---|---|
| `SpawnDirector.ts` | Deterministic chunk population (nodes + enemies), elite rolls |
| `EntityFactory.ts` | Single construction point for enemies/resources/NPCs/items |
| `WorldEvents.ts` | Dynamic-event scheduler (pure: roll, cooldown, one live) |
| `WorldEventRuntime.ts` | Scene side of world events: build, tick, cleanup |
| `RaidSystem.ts` | Raid parties, hostile factions, open wars |
| `RegionRegistry.ts` | Every authored region in registration order; safe-zone/POI lookups |
| `RegionSystem.ts` | Streams the registered regions over the procedural world |
| `RegionLayout.ts` | Pure placement/cadence math for a region |
| `RegionState.ts` | Per-scene runtime for regions |
| `RegionEncounters.ts` | The region's designed fights |
| `RegionInteractables.ts` | Places region clickables and dispatches by kind |
| `RegionStory.ts` | Narrative spine's world interactions (Realm Shard, Fivefold Anchor) |
| `RegionArena.ts` | Region hostile ground + boss-arena aftermath |
| `RegionForeground.ts` | Near-camera foreground band |
| `ShardSystem.ts` | Pure rules of the shard chain |

## Narrative, quests & voices
| Module | Role |
|---|---|
| `QuestEngine.ts` | Quest reducer: event → step progress → completion + rewards |
| `QuestSystem.ts` | Quest facade: snapshots, offers, `canOfferSideQuest`, choices |
| `StorySystem.ts` | Drives the chapter arc from quest progress |
| `VoiceSystem.ts` | Where prose shows: dialogue modal + boss toasts |
| `TutorialSystem.ts` | Guided first minutes |
| `LegacyStore.ts` | localStorage payload that survives new games (NG+) |
| `AchievementSystem.ts` | Achievement evaluation + toasts |

## Settlement, economy & factions
| Module | Role |
|---|---|
| `BuildSystem.ts` | Construction: sprites, placement validation, upgrades, demolition |
| `KingdomSystem.ts` | Kingdom orchestration: snapshot, happiness, recruits, stages |
| `kingdomSim.ts` | Pure kingdom simulation math |
| `KingdomEconomy.ts` | Periodic production/consumption tick, overflow, starvation |
| `EconomySystem.ts` | Sole owner of `player.gold`; trade pricing, buy/sell, taxes |
| `FactionSystem.ts` | Five-faction standing and its consequences |

## Input, camera, feel, audio & lighting
| Module | Role |
|---|---|
| `InputSystem.ts` | Keyboard/mouse wiring, remappable binds, pause/panel keys |
| `CameraSystem.ts` | Camera zoom policy (pure) |
| `SettingsSystem.ts` | Applies user settings — single source of truth |
| `EnvSystem.ts` | Day/night curve, dynamic weather, per-area audio moods |
| `AudioSystem.ts` | Procedural WebAudio music beds + SFX bus |
| `audioSfx.ts` | SFX synthesis table (pure) |
| `ambientSounds.ts` | Procedural biome ambience |
| `AmbientParticles.ts` | Fireflies, leaves, ambient particle layers |
| `particleThrottle.ts` | Respects the player's `particles` setting |
| `NightLights.ts` | 2D darkness-with-holes night lighting |
| `DynamicLights.ts` | Light sources that follow the player/world |
| `PostFXSystem.ts` | Bloom, vignette and the post stack |
| `ScreenOverlays.ts` | Single owner of screen-space overlays (UI camera) |
| `BreathingFX.ts` | Shared idle-breathing helper |
| `CelebrationFX.ts` | Milestone ceremonies (level-up, discovery) |
| `GrassField.ts` | Living grass overlay (wind/trample) |
| `FogCards.ts` | World-space drifting fog banks |
| `WaterSystem.ts` | Animated water: waves, shore foam, sparkles |
| `MinimapSystem.ts` | Player-centred tactical map on the React canvas |
| `NavigationSystem.ts` | Session-only waypoint validation, compass, arrival |
| `BossUISystem.ts` | Boss bar state, HP refresh, intro/defeat lines |
| `NpcSystem.ts` | NPC spawning, dialogue, recruit/trade, wander AI |

## Persistence
| Module | Role |
|---|---|
| `SaveSystem.ts` | 3 manual slots + autosave, versioned + corruption-tolerant |

## Per-frame orchestration
`scenes/WorldScene.ts` is the coordinator: it creates systems, runs them in
`update()` in a fixed order, and exposes thin delegates (`spawnEnemy`,
`interactNpc`, …). It owns no policy — see [STRUCTURE.md](./STRUCTURE.md#the-scene-is-a-coordinator-not-a-home-for-logic).