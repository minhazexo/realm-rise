# Graph Report - Rise Kingdom Game  (2026-09-26)

## Corpus Check
- 317 files · ~454,094 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: .err 2, (none) 2, .lock 1)

## Summary
- 2492 nodes · 6117 edges · 175 communities (106 shown, 69 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 47 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c0a52097`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Rise of the Realm Dependency Graph (docs/dependency-graph.svg)
- settings.mjs
- audio/AudioSystem.ts
- App.tsx
- environment/ScreenOverlays.ts
- world/WorldEventRuntime.ts
- narrative/VoiceSystem.ts
- structure.mjs
- weapons-elements.mjs
- Architecture Doc
- GameState
- Enemy
- WorldScene
- systems.mjs
- stateFactory.ts
- src/game/data/regionAshen.ts
- world/RegionInteractables.ts
- autoattack.mjs
- economy/KingdomSystem.ts
- validateContent.ts
- circ
- iconPrims.ts
- Registry
- narrative/QuestSystem.ts
- artCore.ts
- combat/EntityFactory.ts
- src/game/data/items.ts
- narrative/AchievementSystem.ts
- world/RegionSystem.ts
- smoke.mjs
- recipes.ts
- src/game/systems/combat/InventorySystem.ts
- world/RaidSystem.ts
- ref_node_fs
- economy/BuildSystem.ts
- shade
- world/RegionLayout.ts
- compilerOptions
- phaser
- economy/EconomySystem.ts
- WorldScene.ts
- environment/SettingsSystem.ts
- Character Creator Who Survives The Storm
- audio/ambientSounds.ts
- enemies.ts
- narrative/StorySystem.ts
- world/AmbientParticles.ts
- math.ts
- package.json
- src/game/main.ts
- world/KingdomEconomy.ts
- world/FogCards.ts
- combat/NpcSystem.ts
- iid-verify.mjs
- shards-verify.mjs
- Constants.ts
- screens/MainMenu.tsx
- .create
- MapPanel.tsx
- chunkPainter.ts
- environment/PostFXSystem.ts
- narrative/TutorialSystem.ts
- GrassField
- Weapon
- narrative/QuestEngine.ts
- .update
- environment/InputSystem.ts
- ashen-frontier.mjs
- npcs.ts
- combat/ProgressionXP.ts
- ambient.mjs
- game/core/GameState.js
- scripts
- SettingsPanel.tsx
- audio/audioSfx.ts
- events-verify.mjs
- refactor-smoke.mjs
- item-art-browser.mjs
- devDependencies
- combat/ProjectileSystem.ts
- RegionHost
- elites-boss.mjs
- arch-verify.mjs
- Material
- hud/HUD.tsx
- src/game/core/GameState.ts
- Circular Dependencies Diagram (Graphviz SVG, dark theme, red nodes)
- assets/index.ts
- EnvSystem
- combat/KillReward.ts
- worldEventSnapshot
- Story Bible Doc
- Consumable
- .discoverPoi
- Material
- MiniEmitter
- combat/LootSystem.ts
- playwright
- StubEnemy
- Accessory
- Smoke Region - Ragged Hollow Camp Combat Quest
- Combos Parry and Feel Tiers
- Stylesheet Codemap Doc
- 496 Pixel Art Icons Collection
- Potion
- global.d.ts
- Run Doc Realm Rise
- Chunk Streaming
- Gathering Tier Juice
- TypeScript Workflow Doc
- Visual Direction Doc
- React App Entry
- Hitstop
- Level-Up Ceremony
- Ground Relight
- Goblin Cowardly Flee Bug
- Batch Craft and Salvage
- Goal Ladder
- Tutorial Hint Chain
- Night Mask Lighting
- ElementalSystem
- Elite Enemies
- Warden of Ash Boss Encounter
- Five Realm Shards
- Bun JavaScript Runtime
- browser-e2e.mjs
- uidiscipline.mjs
- Idle Breathing
- Kill Reward Beat
- GrassField Living Grass Overlay
- Weapon Style Identity (Slash Crush Pierce)
- Enemy FSM
- Night Danger Scaling
- Parry Reward Balance
- Recipe Coverage and Loot-Only Flag
- Chunk Texture Memory
- Floater Text Pooling
- Death Penalty Redesign
- Weather and Ambient Particles
- Verification Gates
- Missing Panels Crash Fix
- Death Respawn Rebuild
- Key Rebinding System
- Red Deer Prey Fauna
- Boss Phase-Lock Bug
- Encounter Trigger Polarity Defect
- RegionSystem Runtime
- Event Restraint Rules
- Improvements Knowledge Passes
- Rise Kingdom Game Project
- Supabase Database Credential
- Floater
- WaterSystem
- graphify.js

## God Nodes (most connected - your core abstractions)
1. `Rise of the Realm Dependency Graph (docs/dependency-graph.svg)` - 98 edges
2. `GameState` - 85 edges
3. `WorldScene` - 77 edges
4. `getItem()` - 54 edges
5. `CH` - 52 edges
6. `game/core/GameState.js` - 47 edges
7. `useGameState()` - 40 edges
8. `game/core/EventBus.js` - 39 edges
9. `game/scenes/WorldScene.js` - 38 edges
10. `biomeAt()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Menu After Split - Rise of the Realm Main Menu` --semantically_similar_to--> `Character Check - Main Menu Night Scene`  [INFERRED] [semantically similar]
  .freebuff/menu-after-split.png → character-check.png
- `Character Game Check - Intro Narrative Modal` --semantically_similar_to--> `World Live - Intro With Location Discovery Toasts`  [INFERRED] [semantically similar]
  character-game-check.png → world-live.png
- `Debug Newgame - Character Creator Who Survives The Storm` --semantically_similar_to--> `Newgame Live - Character Creator Front View`  [INFERRED] [semantically similar]
  debug-newgame.png → newgame-live.png
- `New Game Check - Character Creator With Personality` --references--> `Character Creator Who Survives The Storm`  [EXTRACTED]
  new-game-check.png → debug-newgame.png
- `Newgame Live - Character Creator Front View` --references--> `Character Creator Who Survives The Storm`  [EXTRACTED]
  newgame-live.png → debug-newgame.png

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Central Truth Fifth Bearer Anchors** — docs_story_bible_fivefold_anchor, docs_story_bible_crown_ember, docs_story_bible_ashen_reliquary [EXTRACTED 1.00]
- **High-Level Data Flow GameState Bus UI** — docs_architecture_gamestate, docs_architecture_eventbus, docs_architecture_worldscene, docs_architecture_phaser_react_bridge [EXTRACTED 1.00]
- **Survival to kingdom progression loop** — docs_project_gameplay_loop, docs_project_kingdom_management, docs_systems_progression_xp, docs_data_content_domains [INFERRED 0.75]
- **Combat feel stack (telegraph, impact, shake, hitstop)** — docs_improvements_02_attacks_weapons_hold_heavy, docs_improvements_02_attacks_weapons_style_identity, docs_improvements_02_attacks_weapons_combo_parry [INFERRED 0.85]
- **Craft wear repair salvage loop** — docs_improvements_03_craft_system_recipe_coverage, docs_improvements_03_craft_system_armor_wear, docs_improvements_03_craft_system_batch_salvage, docs_improvements_05_phase_c_craft_queue_ui [INFERRED 0.85]

## Communities (175 total, 69 thin omitted)

### Community 0 - "Rise of the Realm Dependency Graph (docs/dependency-graph.svg)"
Cohesion: 0.08
Nodes (99): app/App.jsx, app/components/CharacterCreation.jsx, app/components/Credits.jsx, app/components/DeathOverlay.jsx, app/components/DebugPanel.jsx, app/components/HowTo.jsx, app/components/HUD.jsx, app/components/IntroOverlay.jsx (+91 more)

### Community 1 - "settings.mjs"
Cohesion: 0.10
Nodes (17): SETTINGS_DEFAULTS, SETTINGS_LIMITS, SETTINGS_VERSION, afterClear, allKeys, camNorm, col, dawn (+9 more)

### Community 2 - "audio/AudioSystem.ts"
Cohesion: 0.11
Nodes (25): initAmbient(), setAmbientVolume(), setCtx(), ambient(), applyVolumes(), bassVoice(), close(), createAudioContext() (+17 more)

### Community 3 - "App.tsx"
Cohesion: 0.07
Nodes (35): App(), AppUiSnapshot, select(), SessionExtras, uiSession, DebugPanel(), DebugPanelProps, ResourceGridItem (+27 more)

### Community 4 - "environment/ScreenOverlays.ts"
Cohesion: 0.18
Nodes (13): ensureMask(), maskDims(), addScreenOverlay(), applyFit(), Entry, fitScreenLayer(), isDestroyed(), layerLocal() (+5 more)

### Community 5 - "world/WorldEventRuntime.ts"
Cohesion: 0.07
Nodes (51): EncounterMember, AmbushRoster, ELITE_EVENT, EVENT_AMBUSHES, EVENT_RULES, EventRules, MERCHANT_EVENT, RESCUE_EVENT (+43 more)

### Community 6 - "narrative/VoiceSystem.ts"
Cohesion: 0.19
Nodes (10): BookDef, BOOKS, BOSS_VOICE, bossVoice, SHARD_PROGRESS_VOICE, speak(), speakBossDefeat(), speakBossIntro() (+2 more)

### Community 7 - "structure.mjs"
Cohesion: 0.12
Nodes (19): BUDGETS, codeOnly(), components, dataImportingSystems, doc, fails, headerless, PERSISTENT (+11 more)

### Community 8 - "weapons-elements.mjs"
Cohesion: 0.05
Nodes (29): Element, ElementInfo, ELEMENTS, RESIST_MULT, StatusInstance, StatusKind, StatusState, WEAK_MULT (+21 more)

### Community 9 - "Architecture Doc"
Cohesion: 0.05
Nodes (44): Window Rise Debug Console, EntityFactory Single Construction Point, Adding Content Step-by-Step Guide, Deterministic Procedural Art, AI Rules for Coding Agents, UI Discipline Rule, Architecture Doc, EventBus Bus CH (+36 more)

### Community 10 - "GameState"
Cohesion: 0.09
Nodes (36): react, DeathOverlay(), DeathOverlayProps, TouchControls(), BuildPanel(), BY_NAME, CharacterSnapshot, JournalPanel() (+28 more)

### Community 13 - "systems.mjs"
Cohesion: 0.05
Nodes (35): src_game_systems_combat_progressionsystem_learnskill, badR, boss, buyRes, center, corner, fboss, floated (+27 more)

### Community 14 - "stateFactory.ts"
Cohesion: 0.05
Nodes (58): SavePanel(), DifficultyKey, INVENTORY_BASE_SLOTS, VERSION, GameStore, AppearanceState, CharOpts, createStateDefaults() (+50 more)

### Community 15 - "src/game/data/regionAshen.ts"
Cohesion: 0.07
Nodes (32): AmbienceSpec, Hazard, Interactable, Landmark, PropSpec, Puzzle, RegionNpc, RegionPoi (+24 more)

### Community 16 - "world/RegionInteractables.ts"
Cohesion: 0.12
Nodes (25): puzzleStep(), BARRIER, SHARD_FLAGS, SHARD_ORDER, shardById(), ShardDef, ShardGuardian, SHARDS (+17 more)

### Community 17 - "autoattack.mjs"
Cohesion: 0.08
Nodes (29): autoAttackEnabled(), autoAttackTick(), AutoState, E_STATE, notifyPlayerHit(), pickTarget(), playerBusy(), scoreTarget() (+21 more)

### Community 18 - "economy/KingdomSystem.ts"
Cohesion: 0.13
Nodes (30): SettlementBuilding, SettlementCitizen, setScreen(), aggregateDefense(), assignWorker(), checkStageAdvance(), citizenLeaves(), defensePowerTotal() (+22 more)

### Community 19 - "validateContent.ts"
Cohesion: 0.10
Nodes (25): BIOME_MAP, BiomeEnemyLike, BiomeLike, BiomeResourceLike, collisionScan(), ContentValidation, KNOWN_CATS, KNOWN_SLOTS (+17 more)

### Community 20 - "circ"
Cohesion: 0.25
Nodes (27): circ(), ell(), rr(), single(), tri(), buildAshenProps(), drawAshPile(), drawBlood() (+19 more)

### Community 21 - "iconPrims.ts"
Cohesion: 0.14
Nodes (24): O, blade(), blobShape(), bowlAndSteam(), crossguard(), diamond(), handle(), headTri() (+16 more)

### Community 22 - "Registry"
Cohesion: 0.11
Nodes (6): Registry, RegistryOpts, warned, { errors, warnings }, r, r2

### Community 23 - "narrative/QuestSystem.ts"
Cohesion: 0.21
Nodes (21): checkCompletion(), completeQuest(), completeQuestOnce(), currentMainQuest(), handleEvent(), isQuestActive(), progKey(), recheckActive() (+13 more)

### Community 24 - "artCore.ts"
Cohesion: 0.12
Nodes (25): CanvasPair, CH_FRAME_H, CH_FRAME_W, DIR_ROWS, DirRow, DrawCallback, makeCanvas(), OUTLINE (+17 more)

### Community 25 - "combat/EntityFactory.ts"
Cohesion: 0.09
Nodes (28): ELITE_FOR_BASE, getEnemyDef(), configureEntities(), CreatedItem, createEnemy(), createResource(), EnemyCtor, EnemyEntity (+20 more)

### Community 26 - "src/game/data/items.ts"
Cohesion: 0.11
Nodes (22): def(), finalizeItems(), ITEM_CATS, ItemCat, ItemDef, ItemDefInput, ItemGearInstance, ItemIconHint (+14 more)

### Community 27 - "narrative/AchievementSystem.ts"
Cohesion: 0.07
Nodes (43): CharacterCreation(), CharacterPortrait(), CharacterPortraitProps, HAIR_COLORS, HAIR_STYLES, HeirloomBoon, PERSONALITIES, PersonalityOption (+35 more)

### Community 28 - "world/RegionSystem.ts"
Cohesion: 0.17
Nodes (21): RegionArena, RegionDef, placeHazardVisuals(), recordArenaOutcome(), tickArena(), tickHazards(), liveMemberCount(), tickAlarms() (+13 more)

### Community 29 - "smoke.mjs"
Cohesion: 0.12
Nodes (32): ALL_ENEMY_DEFS, canBuildAt(), BiomeEnemyEntry, BiomeEntry, BiomeResourceEntry, BIOMES, drawMapTerrain(), DrawMapTerrainOpts (+24 more)

### Community 30 - "recipes.ts"
Cohesion: 0.26
Nodes (8): LOOT_ONLY, RECIPE_REGISTRY, RECIPES, RecipeDef, RECIPES_A, RECIPE_CATS, RECIPES_B, RecipeRow

### Community 31 - "src/game/systems/combat/InventorySystem.ts"
Cohesion: 0.13
Nodes (39): CraftingPanel(), InventoryPanel(), newInstance(), RARITY, getItem(), src_game_data_items_rarity, blockReason(), compareVsEquipped() (+31 more)

### Community 32 - "world/RaidSystem.ts"
Cohesion: 0.11
Nodes (26): FACTION_REGISTRY, FactionDef, FactionLikes, FactionPerks, FACTIONS, REL_STAGES, RelStage, rollRaidParty() (+18 more)

### Community 33 - "ref_node_fs"
Cohesion: 0.12
Nodes (10): logs, nb, out, page, ref_node_fs, errs, log(), shot() (+2 more)

### Community 34 - "economy/BuildSystem.ts"
Cohesion: 0.17
Nodes (21): BUILD_RADIUS_FROM_HALL, getBuildingDef(), addBuildingSprite(), animateConstruction(), authoredStations, buildingTexture(), destroyBuilding(), enterBuildMode() (+13 more)

### Community 35 - "shade"
Cohesion: 0.24
Nodes (21): _mulberry32(), registerImage(), seededRandom(), shade(), barkGrain(), buildNatureProps(), drawTreeStump(), dropShadow() (+13 more)

### Community 36 - "world/RegionLayout.ts"
Cohesion: 0.11
Nodes (20): Encounter, EncounterRole, applyRole(), spawnEncounter(), tickForeground(), BACKGROUND_DEPTH, encounterPlan(), EncounterSeat (+12 more)

### Community 37 - "compilerOptions"
Cohesion: 0.09
Nodes (22): compilerOptions, allowImportingTsExtensions, allowJs, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+14 more)

### Community 38 - "phaser"
Cohesion: 0.20
Nodes (16): phaser, resetRandom(), birdWing(), buildFxProps(), buildMenuProps(), crescent(), BirdEntry, buildMenuBackdrop() (+8 more)

### Community 39 - "economy/EconomySystem.ts"
Cohesion: 0.17
Nodes (18): TradePanel(), InventoryEntry, TradeOffer, AFFINITY, biomeMult(), buyPrice(), earnGold(), gold() (+10 more)

### Community 40 - "WorldScene.ts"
Cohesion: 0.13
Nodes (13): Bus, AUTOSAVE_INTERVAL_MS, BossScene, BossUI, onBossDeath(), refreshBossBar(), clearDynamicLights(), DynLightEntry (+5 more)

### Community 41 - "environment/SettingsSystem.ts"
Cohesion: 0.11
Nodes (18): AUTOSAVE_INTERVAL_SEC, DIFFICULTY, PLAYER_CONFIG, BossEnemy, Dir, STATE, AttackOpts, Dir (+10 more)

### Community 42 - "Character Creator Who Survives The Storm"
Cohesion: 0.13
Nodes (20): Character Check - Main Menu Night Scene, Character Game Check - Intro Narrative Modal, Ashen Village Location, Character Creator Who Survives The Storm, Chop and Mine Gathering Tutorial Toast, Onboarding Controls Hint Bar WASD E Shift Space, Top-Down Gameplay HUD with Vitals Minimap Hotbar, Intro Narrative The Sea Should Have Taken You (+12 more)

### Community 43 - "audio/ambientSounds.ts"
Cohesion: 0.13
Nodes (20): activeNodes, AmbientVoice, BIOME_VOICES, chirpTimers, connectAmbient(), fadeOutThen(), loopNoise(), loopTone() (+12 more)

### Community 44 - "enemies.ts"
Cohesion: 0.21
Nodes (13): ELITES, ENEMY_REGISTRY, BANDITS, BOSSES, ENEMIES, EnemyDef, EnemyLootDrop, EnemyPalette (+5 more)

### Community 45 - "narrative/StorySystem.ts"
Cohesion: 0.15
Nodes (16): ChapterInfo, CHAPTERS, INTRO_SLIDES, IntroSlide, JOURNAL_LORE, STORY_INTRO_SLIDES, addJournal(), CHAPTER_AT_CHAIN (+8 more)

### Community 46 - "world/AmbientParticles.ts"
Cohesion: 0.15
Nodes (18): isGoldenAt(), isNightAt(), relightChunks(), src_game_systems_environment_envsystem_isgoldenat, reducedMotion(), AmbientScene, destroyAmbientParticles(), Emitter (+10 more)

### Community 47 - "math.ts"
Cohesion: 0.14
Nodes (14): clamp(), damp(), dist(), dist2(), easeOutCubic(), hash2(), lerp(), noise2() (+6 more)

### Community 48 - "package.json"
Cohesion: 0.12
Nodes (16): dependencies, phaser, react, react-dom, description, name, private, type (+8 more)

### Community 49 - "src/game/main.ts"
Cohesion: 0.11
Nodes (26): react-dom, PausePanel(), applyFpsCap(), createGame(), currentSceneKey, FpsCapSettings, game, loadGameIntoWorld() (+18 more)

### Community 50 - "world/KingdomEconomy.ts"
Cohesion: 0.21
Nodes (16): MILITARY_CONFIG, SETTLEMENT_CONFIG, src_game_systems_combat_progressionsystem_addgold, claimRadius(), canRecruitUnit(), cap(), claimOverflow(), collectTaxesIfDawn() (+8 more)

### Community 51 - "world/FogCards.ts"
Cohesion: 0.17
Nodes (12): src_game_systems_environment_envsystem_isnightat, particleMultiplier(), FogCard, FogScene, updateFogCards(), wantedCount(), windFor(), WindVec (+4 more)

### Community 52 - "combat/NpcSystem.ts"
Cohesion: 0.17
Nodes (17): getNpcDef(), npcLines(), createNpc(), NpcRecord, defOf(), interactNpc(), npcActions(), npcRequirementsMet() (+9 more)

### Community 53 - "iid-verify.mjs"
Cohesion: 0.15
Nodes (15): bootContinue(), carried, dismissIntro(), dupsA, dupsB, errors, EVAL(), fail() (+7 more)

### Community 54 - "shards-verify.mjs"
Cohesion: 0.20
Nodes (10): clickShardObject(), clickWorld(), dismiss(), enterWorld(), errs, EVAL(), page, results (+2 more)

### Community 55 - "Constants.ts"
Cohesion: 0.06
Nodes (38): DAWN, DAYNIGHT_CONFIG, DifficultyDef, DUSK, GatherConfig, MAX_PLAYER_LEVEL, MilitaryConfig, MilitaryUnitDef (+30 more)

### Community 56 - "screens/MainMenu.tsx"
Cohesion: 0.15
Nodes (10): CreditEntry, Credits(), CreditsProps, entries, CreditsInfoProps, HowTo(), HowToProps, MainMenu() (+2 more)

### Community 58 - "MapPanel.tsx"
Cohesion: 0.12
Nodes (23): Minimap(), MapPanel(), MapPanelData, MM_LEGEND, FactionInfo, PoiInfo, territoryPct(), updateMinimap() (+15 more)

### Community 59 - "chunkPainter.ts"
Cohesion: 0.10
Nodes (33): add(), bakeChunkTexture(), ChunkStreamingScene, ensureChunkPlaceholder(), flushChunkQueue(), flushFogRefreshQueue(), queueFogRefresh(), removeChunkTexture() (+25 more)

### Community 60 - "environment/PostFXSystem.ts"
Cohesion: 0.23
Nodes (9): baseStrength(), graphicsQualityAtLeast(), graphicsQualityNum(), POSTFX_BASE_STRENGTH, PostFXSystem, qNum(), QUALITY_NUM, QUALITY_ORDER (+1 more)

### Community 61 - "narrative/TutorialSystem.ts"
Cohesion: 0.27
Nodes (12): earlyWinTick(), FirstStep, FirstStepDone, firstSteps(), flags(), hasAxe(), hasTool(), HINTS (+4 more)

### Community 63 - "Weapon"
Cohesion: 0.14
Nodes (14): Axe 001, Axe 002, Axe 003, Axe 004, Bow 01, Bow 02, Dagger 001, Gold Sword (+6 more)

### Community 64 - "narrative/QuestEngine.ts"
Cohesion: 0.16
Nodes (12): ALL_QUEST_DEFS, QUEST_REGISTRY, MAIN_QUESTS, QUEST_ORDER, QuestChoice, QuestDef, QuestRewards, QuestStep (+4 more)

### Community 66 - "environment/InputSystem.ts"
Cohesion: 0.14
Nodes (18): BuildScene, applyCamZoom(), nudgeCamZoom(), setZoom(), ZoomScene, bindCode(), BoundAction, buildBindKeys() (+10 more)

### Community 67 - "ashen-frontier.mjs"
Cohesion: 0.14
Nodes (11): areaIds, crystals, gated, home, KINDS, p, pyre, SPAWN (+3 more)

### Community 68 - "npcs.ts"
Cohesion: 0.12
Nodes (14): FIRST, LAST, NPC_REGISTRY, NpcDef, NpcDialogueBlock, NpcRequirement, NPCS, DEFS (+6 more)

### Community 69 - "combat/ProgressionXP.ts"
Cohesion: 0.11
Nodes (25): CharacterPanel(), SkillsPanel(), GATHER_CONFIG, xpForLevel(), breakNode(), doGather(), GatherFloats, GatherScene (+17 more)

### Community 70 - "ambient.mjs"
Cohesion: 0.25
Nodes (7): bird, created, destroyed, makeEmitter(), makeScene(), plainsScene, pollen

### Community 71 - "game/core/GameState.js"
Cohesion: 0.18
Nodes (12): healthy central store, high change-coupling surface across 25 communities, EventBus, game/core/GameState.js, GameState, god-object bottleneck, items data, LegacyStore (+4 more)

### Community 72 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, dev, graphify, graphify:circular, graphify:dot, graphify:json, graphify:orphans (+4 more)

### Community 73 - "SettingsPanel.tsx"
Cohesion: 0.10
Nodes (20): BIND_LABELS, eventToCodeName(), KeybindList(), KeybindListProps, OnOffButtonProps, PillSelectProps, RowProps, SectionProps (+12 more)

### Community 75 - "audio/audioSfx.ts"
Cohesion: 0.29
Nodes (10): chim(), ChimOpts, ensureFxSend(), env(), noiseBurst(), NoiseOpts, route(), SFX_LIBRARY (+2 more)

### Community 76 - "events-verify.mjs"
Cohesion: 0.22
Nodes (6): errs, EVAL(), finishKind(), page, results, startKind()

### Community 77 - "refactor-smoke.mjs"
Cohesion: 0.26
Nodes (8): clickWorld(), dismiss(), errs, EVAL(), page, results, settleCamera(), waitIn()

### Community 78 - "item-art-browser.mjs"
Cohesion: 0.18
Nodes (3): ref_node_assert, vite, @vitejs/plugin-react

### Community 79 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, graphviz, madge, playwright, ts-graphviz, @types/bun, @types/react, @types/react-dom (+3 more)

### Community 80 - "combat/ProjectileSystem.ts"
Cohesion: 0.20
Nodes (7): destroyProjectile(), ELEMENT_TINT, Projectile, ProjectileScene, ProjectileSpawn, NOTE: takeDamage already floats the number — no second floater (was double)., updateProjectiles()

### Community 83 - "elites-boss.mjs"
Cohesion: 0.18
Nodes (8): blade, BOSS_MOVES, elara, ELITE_KEYS, pois, PROJECTILE_KINDS, pyre, warden

### Community 84 - "arch-verify.mjs"
Cohesion: 0.20
Nodes (3): errs, page, results

### Community 85 - "Material"
Cohesion: 0.20
Nodes (10): Material, E Wood01, E Wood02, I Bone, I Coal, I Crystal01, I Feather01, I Key01 (+2 more)

### Community 86 - "hud/HUD.tsx"
Cohesion: 0.14
Nodes (10): HUD(), HudSnapshot, select(), timeStr(), weatherIcon(), xpNeed(), Player, hasInfiniteEnergy() (+2 more)

### Community 87 - "src/game/core/GameState.ts"
Cohesion: 0.08
Nodes (25): STAT_LABEL, BranchDef, SkillDef, ActiveBossInfo, FloatRenderer, LastAchievement, PendingBuild, SessionDialogue (+17 more)

### Community 88 - "Circular Dependencies Diagram (Graphviz SVG, dark theme, red nodes)"
Cohesion: 0.47
Nodes (9): game/systems/AudioSystem.js - audio leaf depending on GameState, game/core/GameState.js - central state hub in cycle, Circular Dependencies Diagram (Graphviz SVG, dark theme, red nodes), Horizontal single-row Graphviz layout with dark background and red pill nodes, game/systems/ProgressionSystem.js - progression logic in mutual cycle, game/systems/ProgressionXP.js - XP helper in mutual cycle, Purpose to surface GameState-centered circular imports for Rise of the Realm refactor, game/systems/SettingsSystem.js - settings bridge in cycle (+1 more)

### Community 89 - "assets/index.ts"
Cohesion: 0.36
Nodes (8): buildAllAssets(), buildEnemySheet(), ENEMY_VARIANT_MAP, EnemyDef, EnemyPalette, makePlayerSheet(), PlayerAppearance, makeHumanoidSheet()

### Community 90 - "EnvSystem"
Cohesion: 0.20
Nodes (3): EnvSystem, screenPoint(), setSunPosition()

### Community 92 - "combat/KillReward.ts"
Cohesion: 0.13
Nodes (13): difficultyTier(), grantKillReward(), KILL_STAMINA, KillRewardScene, KillTarget, rollLoot(), src_game_systems_combat_progressionsystem_awardxp, src_game_systems_combat_progressionsystem_profxp (+5 more)

### Community 94 - "Story Bible Doc"
Cohesion: 0.32
Nodes (8): Ashen Reliquary, Cozy-Dark Survival Kingdom RPG, Crown Ember, Story Bible Doc, Three Ending Policies, Five Factions Choice System, Fivefold Anchor, The Veil

### Community 95 - "Consumable"
Cohesion: 0.25
Nodes (8): Consumable, I C Bread, I C Fish, I C Meat, I C Mulberry, I C Mushroom, I C RawFish, I C RawMeat

### Community 98 - "Material"
Cohesion: 0.33
Nodes (6): Opal, Rock 01, Silver Bar, Torch 01, Wolf Fur, Material

### Community 101 - "combat/LootSystem.ts"
Cohesion: 0.23
Nodes (9): iconFrame(), dropLoot(), dropLootGold(), LootDrop, LootFloats, LootScene, pickLoot(), RARE (+1 more)

### Community 102 - "playwright"
Cohesion: 0.09
Nodes (14): { chromium }, { chromium }, errs, page, logs, nb, page, errs (+6 more)

### Community 103 - "StubEnemy"
Cohesion: 0.33
Nodes (3): DeadStub, StubBoss, StubEnemy

### Community 104 - "Accessory"
Cohesion: 0.40
Nodes (5): Ac Necklace04, Ac Necklace05, Ac Ring01, Ac Ring02, Accessory

### Community 106 - "Smoke Region - Ragged Hollow Camp Combat Quest"
Cohesion: 0.50
Nodes (4): Ragged Hollow Camp Enemy Camp, The Executioner Boss Guard Encounter, The Hearth Shard First Fragment Quest, Smoke Region - Ragged Hollow Camp Combat Quest

### Community 107 - "Combos Parry and Feel Tiers"
Cohesion: 0.50
Nodes (4): Combos Parry and Feel Tiers, Hold-to-Heavy Attack, Armor Wear and Repair Loop, Photosensitivity-Safe Mode Principle

### Community 108 - "Stylesheet Codemap Doc"
Cohesion: 0.50
Nodes (4): Stylesheet Codemap Doc, SettingsPanel Style Consumer, Design Tokens Glass Gold, Stylesheet Reference Doc

### Community 109 - "496 Pixel Art Icons Collection"
Cohesion: 0.50
Nodes (4): Henrique Lazarini Artist, 496 Pixel Art Icons Collection, CC0 1.0 Universal License, Item Artwork Mapping

### Community 110 - "Potion"
Cohesion: 0.50
Nodes (4): Blue Potion 01, Green Potion 01, Red Potion 01, Potion

### Community 111 - "global.d.ts"
Cohesion: 0.50
Nodes (3): RiseAudioStash, RiseDebugCommand, Window

### Community 112 - "Run Doc Realm Rise"
Cohesion: 0.67
Nodes (3): Debug Console window rise, Vite Dev Server localhost 3000, Run Doc Realm Rise

### Community 113 - "Chunk Streaming"
Cohesion: 0.67
Nodes (3): Biome Blending, Chunk Streaming, Faction Raids and Building Siege

### Community 114 - "Gathering Tier Juice"
Cohesion: 0.67
Nodes (3): Rarity-Graded Loot Presentation, World-Space Combat and Gather Bursts, Gathering Tier Juice

### Community 115 - "TypeScript Workflow Doc"
Cohesion: 0.67
Nodes (3): TypeScript Workflow Doc, Erasable Syntax Only Rule, TS Extension Import Rule

### Community 116 - "Visual Direction Doc"
Cohesion: 0.67
Nodes (3): Visual Direction Doc, Keep Phaser Engine Decision, CC0 Item Artwork Foundation

### Community 117 - "React App Entry"
Cohesion: 0.67
Nodes (3): React App Entry, PWA Mobile Shell Config, Cinzel Spectral Font Theme

### Community 132 - "browser-e2e.mjs"
Cohesion: 0.25
Nodes (6): errors, failedRequests, log(), shot(), summary, warnings

### Community 133 - "uidiscipline.mjs"
Cohesion: 0.25
Nodes (7): ref_node_path, ref_node_url, EXTS, files, PERSISTENT, root, walk()

### Community 162 - "graphify.js"
Cohesion: 0.40
Nodes (3): IMPORTANT: keep the reminder string free of backticks and $(...) constructs., ref_fs, ref_path

## Knowledge Gaps
- **746 isolated node(s):** `page`, `errs`, `results`, `page`, `errs` (+741 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1007 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **69 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `phaser` connect `phaser` to `environment/ScreenOverlays.ts`, `world/WorldEventRuntime.ts`, `narrative/VoiceSystem.ts`, `world/RegionInteractables.ts`, `circ`, `iconPrims.ts`, `artCore.ts`, `world/RegionSystem.ts`, `shade`, `world/RegionLayout.ts`, `WorldScene.ts`, `environment/SettingsSystem.ts`, `world/AmbientParticles.ts`, `package.json`, `src/game/main.ts`, `environment/InputSystem.ts`, `combat/ProjectileSystem.ts`, `assets/index.ts`, `combat/KillReward.ts`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Why does `GameState` connect `GameState` to `settings.mjs`, `audio/AudioSystem.ts`, `App.tsx`, `world/WorldEventRuntime.ts`, `narrative/VoiceSystem.ts`, `systems.mjs`, `stateFactory.ts`, `world/RegionInteractables.ts`, `autoattack.mjs`, `economy/KingdomSystem.ts`, `narrative/QuestSystem.ts`, `combat/EntityFactory.ts`, `narrative/AchievementSystem.ts`, `world/RegionSystem.ts`, `src/game/systems/combat/InventorySystem.ts`, `world/RaidSystem.ts`, `economy/BuildSystem.ts`, `world/RegionLayout.ts`, `phaser`, `economy/EconomySystem.ts`, `WorldScene.ts`, `environment/SettingsSystem.ts`, `narrative/StorySystem.ts`, `world/AmbientParticles.ts`, `src/game/main.ts`, `world/KingdomEconomy.ts`, `world/FogCards.ts`, `combat/NpcSystem.ts`, `Constants.ts`, `screens/MainMenu.tsx`, `MapPanel.tsx`, `chunkPainter.ts`, `environment/PostFXSystem.ts`, `narrative/TutorialSystem.ts`, `narrative/QuestEngine.ts`, `environment/InputSystem.ts`, `combat/ProgressionXP.ts`, `ambient.mjs`, `SettingsPanel.tsx`, `combat/ProjectileSystem.ts`, `hud/HUD.tsx`, `src/game/core/GameState.ts`, `combat/KillReward.ts`, `combat/LootSystem.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `WorldScene` connect `WorldScene` to `iconPrims.ts`, `.enterBuildMode`, `.offerableQuest`, `.spawnNode`, `.openTradeFor`, `.npcRequirementsMet`, `.destroyBuilding`, `.bindCode`, `WorldScene.ts`, `.recruitNpcFrom`, `.buildingTexture`, `.registerActionBinds`, `.npcActions`, `.rollEnemy`, `.spawnProjectile`, `.togglePause`, `src/game/main.ts`, `.create`, `GrassField`, `.update`, `.addBuildingSprite`, `.dropLoot`, `hud/HUD.tsx`, `.populateChunk`, `worldEventSnapshot`, `.discoverPoi`, `.breakNode`, `.canBuildAt`, `.dropLootGold`, `.pickLoot`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `page`, `errs`, `results` to the rest of the system?**
  _746 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Rise of the Realm Dependency Graph (docs/dependency-graph.svg)` be split into smaller, more focused modules?**
  _Cohesion score 0.08451865594722738 - nodes in this community are weakly interconnected._
- **Should `settings.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `audio/AudioSystem.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10752688172043011 - nodes in this community are weakly interconnected._