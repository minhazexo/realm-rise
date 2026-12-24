# Campaign Walkthrough — Realm-Rise

A chapter-by-chapter guide to the main quest chain. Quests advance
automatically as gameplay events fire (gather, craft, build, kill, reach,
talk, flag, stage, territory, choice). Order is defined by `QUEST_ORDER`
in `src/game/data/questsMain.ts`.

## Chapter 1 — The Stranger
- **q_washed_ashore**: Gather 10 Wood + 6 Plant Fiber. Reward: 60 XP, 2 torches.

## Chapter 2 — The First Fire / Fangs in the Dark
- **q_first_fire**: Craft Stone Axe → build Campfire → cook meat. Reward: 90 XP, wooden sword (granted).
- **q_fangs_in_the_dark**: Slay 3 wolves, survive a night. Reward: 130 XP. Sets `met_hunter_hint`.

## Chapter 3 — Grendelfang / A Place to Call Home
- **q_the_alpha**: Reach the wolf den → defeat Grendelfang. Reward: 200 XP, 80 gold. Sets `alpha_slain`.
- **q_place_to_call_home**: Build Town Hall (Founder's Kit) → keep a campfire in settlement → rescue Tam. Reward: 220 XP. Sets `settlement_founded`.

## Chapter 4 — The Rising Banner / Iron in the Veins
- **q_rising_banner**: Grow to 3 citizens → plot a Farm → build a Storehouse Chest. Reward: 260 XP, 60 gold.
- **q_iron_in_the_veins**: Erect a Blacksmith Forge → forge an Iron Sword → stockpile 5 Iron Ingots. Reward: 300 XP. (Forge requires settlement rank.)

## Chapter 5 — War Comes / The Crown of Thorns
- **q_war_comes**: Drive off 4 Bandit Scouts → build a Watchtower → survive an Ashen night raid. Reward: 340 XP.
- **q_the_bandit_king**: March to Rhogar's fortress-camp → defeat the Bandit King. Reward: 450 XP, 300 gold. Sets `bandit_king_slain`.

## Chapter 6 — The Lost Civilization
- **q_lost_civilization**: Discover 3 Ancient Ruin sites → consult Old Hob → reforge the Ancient Core into Dawnbreaker. Reward: 550 XP. Sets `secrets_unsealed`.

## Chapter 7 — The Ancient Threat
- **q_ancient_threat**: Descend to the sunken amphitheater → silence the Ancient Guardian. Reward: 800 XP, 500 gold. Sets `guardian_slain`.

## Chapter 8 — Crown of the Realm (ending)
- **q_crown_of_realm**: Ascend realm to Kingdom status (stage 5) → control 40% of the realm → decide the fate of the realm at coronation.
  - Choice `coronation`: Conqueror / Diplomat / Sage. Sets `ending_<oath>` and `game_completed`.
  - Reward: 1200 XP. Epilogue text via `StorySystem.endingFor(oath)`.

## Stage gates
- Town Hall placement founds the settlement (unique; spawns Tam & Mira). Blocked once founded.
- Blacksmith Forge requires settlement rank (checked in `BuildSystem.placeBuild`). Enforced regardless of founding � a forge cannot be placed before the realm reaches Village rank (stage 2).
- Kingdom (stage 5) requires buildings/citizens/happiness/defense/territories per `KingdomSystem`. Coronation (chapter 8) requires stage 5 + 40% territory.

## Tutorial tips
Tips are context-sensitive: surface relevant guidance based on current quest step and settlement stage (`TutorialSystem` hint chain, evaluated every ~5s). Context hints cover: wood/fiber gathering (ch. 1), stone axe (ch. 2), Town Hall founding (ch. 3), forge stage gate (ch. 4), and coronation oath choice (ch. 8). The How To panel (main menu) also renders context-sensitive guidance keyed to the active quest and realm stage.
