# Data Reference

All authored content tables and where they live. Counts are exact as of this
revision; the files are the source of truth.

| Domain | Count | Source |
|---|---|---|
| Items | 110 | `data/itemsResources.ts`, `itemsGear.ts`, `itemsArmor.ts`, `items.ts` |
| Recipes | 49 | `data/recipesA.ts`, `recipesB.ts` → `recipes.ts` |
| Enemies | 21 | `data/enemiesWild.ts`, `enemiesHuman.ts` → `enemies.ts` |
| NPCs | 9 | `data/npcs.ts` |
| Buildings | 23 | `data/buildingsA.ts`, `buildingsB.ts` → `buildings.ts` |
| Skills | 30 (6 branches × 5) | `data/skills.ts` |
| Factions | 5 | `data/factions.ts` |
| Biomes | 8 | `world/biomeTable.ts` |
| Gather node types | 22 | `world/nodeTypes.ts` |
| Main quests | 12 | `data/questsMain.ts` (ordered by `QUEST_ORDER`) |

> Adding any of these: see [ADDING-CONTENT.md](./ADDING-CONTENT.md). The content
> validator (`tests/content.mjs` → `core/validateContent.ts`) fails the build on
> any dangling reference you introduce.

---

## Items (110)

Categories: `resource | consumable | tool | weapon | offhand | armor | trinket | special`.
Wearable slots: `weapon | offhand | helmet | chest | gloves | boots | ring | amulet`.

- **Resources** (`itemsResources.ts`): wood, stone, fiber, leather_hide, flint,
  herbs, mushrooms, berries, clay, raw_meat, raw_fish, wheat, feathers, bone,
  iron_ore, coal, silver, gold_nugget, steel_ingot, crystal, moonstone,
  ancient_core, ancient_relic, tar.
- **Tools & weapons** (`itemsGear.ts`): stone/iron/steel axe & pickaxe,
  wooden/iron/steel sword, dawnbreaker (legendary), hunting_bow, longbow,
  arrows, hammer, fishing_rod, knife_hunter, torch.
- **Armor & trinkets** (`itemsArmor.ts`): cloth/leather/iron/steel caps, helms,
  chest, boots, gloves; wooden/iron/tower shields; ring_ruby, ring_sapphire,
  amulet_ancient, robe_mage.
- **Consumables**: berries, waterskin, bread, cooked_meat, cooked_fish,
  herb_tea, hearty_stew, bandage, healing_salve, founders_kit.
- **Special**: treasure_map, repair_kit, quest items, chest tiers
  (`wooden_chest`, `iron_chest`, `royal_chest`, `ancient_chest`).

## Recipes (49)

Split across `recipesA.ts` (survival, cooking, basic tools) and `recipesB.ts`
(tools, armor, weapons, shields, mage robe). Shape:
`{ id, out, qty, cost {item:qty}, station, category, time }`. `cost`/`out`
must resolve to real items; bulk variants share `out` (e.g. `iron_ingot_x5`).

## Enemies (21)

| Key | Name | HP | Notes |
|---|---|---|---|
| wolf | Wolf | 42 | forest/plains |
| dire_wolf | Dire Wolf | 88 | frozen/mountains |
| boar | Wild Boar | 60 | forest/plains |
| bear | Cave Bear | 160 | forest/mountains |
| deer | Red Deer | 34 | prey (hunting) |
| goblin | Goblin Scavenger | 30 | swamp/forest/mountains |
| skeleton | Restless Bones | 48 | volcanic |
| swamp_beast | Bog Lurker | 76 | swamp/riverlands |
| bandit_scout | Bandit Scout | 55 | plains/forest/desert |
| bandit_archer | Bandit Archer | 46 | riverlands |
| bandit_swordsman | Bandit Swordsman | 84 | bandit camps |
| bandit_brute | Bandit Brute | 140 | desert/volcanic |
| bandit_captain | Captain Vex, Blade of the Roads | 260 | **boss** |
| alpha_wolf | Grendelfang, Alpha of the Deepwood | 520 | **boss** (wolf_den) |
| bandit_king | Rhogar the Bandit King | 900 | **boss** (king's camp) |
| ancient_guardian | The Ancient Guardian | 1250 | **boss** (great ruins) |
| warden_of_ash | The Warden of Ash | 700 | **boss** (Ashen Frontier) |
| bloodfang_alpha | Bloodfang Alpha | 240 | elite |
| grave_knight | Grave Knight | 260 | elite |
| executioner | The Executioner | 340 | elite |
| void_stalker | Void Stalker | 240 | elite |

Boss keys route to `BossEnemy`; the rest use `Enemy`. Elites are promoted from
base spawns via `ELITE_FOR_BASE`.

## NPCs (9)

| Key | Name | Role |
|---|---|---|
| tam | Tam | survivor / companion |
| mara | Mara | survivor |
| corvin | Corvin the Pedlar | merchant |
| elara | Elara the Hunter | hunter / guide |
| borin | Borin Stonebeard | miner |
| mira | Mira | farmer |
| kara | Kara Emberfall | blacksmith |
| torvald | Torvald Goldtongue | merchant |
| hob | Old Hob | scholar |

## Buildings (23)

| Category | Buildings |
|---|---|
| survival | campfire, tent |
| residential | hut, house |
| resource | storage_chest, farm, woodcutter, mine |
| production | forge, tannery, kitchen, workshop |
| government | townhall (multi-tier) |
| military | watchtower, barracks, archery_range, stable, fortress |
| defense | wall, gate |
| special | market, temple, library |

Settlement stages: Camp → Homestead → Village → Town → City → Kingdom → Empire
(see `SETTLEMENT_CONFIG` in `core/Constants.ts`).

## Skills (30 — 6 branches × 5)

- **survival**: Keen Harvesting, Iron Stomach, Master Hunter, Herbal Lore, Wilderness Instincts
- **warrior**: Sword Mastery, Heavy Strikes, Shield Discipline, Critical Strikes, Berserker
- **ranger**: Bow Mastery, Precision, Tracker, Stealth Walker, Longshot
- **craftsman**: Careful Hands, Quick Crafting, Advanced Weaponry, Master Armorer, Grandmaster Smith
- **leader**: Force Multiplier, Inspiring Presence, Battle Command, Kingdom Efficiency, Living Legend
- **ruler**: Fair Tithes, Royal Charter, Silver Tongue, Banner Roads, Royal Authority

Each skill has `branch`, `maxRank`, `fx` (consumed by `ProgressionSystem.skillFx`)
and optional `req` (prerequisite skill ids).

## Factions (5)

`iron` (military), `verdant` (nature), `league` (trade), `ashen` (aggressive),
`ancient` (mystic). Standing: war → hostile → neutral → cordial → allied.

## Biomes (8)

| Biome | Label | Nodes | Enemies | Danger |
|---|---|---|---|---|
| plains | Sunlit Plains | berry, herb, tree_oak, tree_birch, rock_small, reed | deer, boar, bandit_scout, wolf | 1.0 |
| forest | The Deepwood | tree_oak, tree_pine, tree_birch, berry, mushroom, herb, rock_small, rock_mossy, fiber | deer, wolf, boar, goblin, bandit_scout | 1.0 |
| riverlands | Riverlands | reed, tree_pine, berry, clay_node, rock_small | boar, swamp_beast, bandit_archer | 1.0 |
| swamp | Murkfen Swamp | herb, mushroom, dead_tree, reed, clay_node, rock_mossy | swamp_beast, goblin | 1.25 |
| mountains | Grayfang Mountains | rock_small, ore_stone, ore_iron, ore_coal, ore_silver, tree_pine | bear, dire_wolf, goblin | 1.35 |
| desert | Ashen Dunes | cactus, rock_small, ore_flint, clay_node | bandit_scout, bandit_brute | 1.2 |
| frozen | Frozen North | ice_shard, tree_pine, ore_silver, moonstone_node | dire_wolf, bear | 1.45 |
| volcanic | Emberwaste | ore_coal, ore_iron, crystal_node, rock_small | bandit_brute, skeleton, dire_wolf | 1.6 |

Biome resolution & climate thresholds live in `world/worldGen.ts`
(`biomeAt`); visuals/colors/spawn tables in `world/biomeTable.ts`.

## Main quests (12, in order)

1. q_washed_ashore — The Stranger
2. q_first_fire — The First Fire
3. q_fangs_in_the_dark — Fangs in the Dark
4. q_the_alpha — Grendelfang
5. q_place_to_call_home — A Place to Call Home
6. q_rising_banner — The Rising Banner
7. q_iron_in_the_veins — Iron in the Veins
8. q_war_comes — War Comes
9. q_the_bandit_king — The Crown of Thorns
10. q_lost_civilization — The Lost Civilization
11. q_ancient_threat — The Ancient Threat
12. q_crown_of_realm — Crown of the Realm