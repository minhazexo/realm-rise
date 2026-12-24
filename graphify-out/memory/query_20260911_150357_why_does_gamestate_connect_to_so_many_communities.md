---
type: "query"
date: "2026-09-11T15:03:57.651709+00:00"
question: "Why does GameState connect to so many communities - healthy central store or god-object bottleneck?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["GameState", "game/core/GameState.js"]
---

# Q: Why does GameState connect to so many communities - healthy central store or god-object bottleneck?

## Answer

Expanded from original query via vocab: [game, state, store, save, player, kingdom, data, event, bus, inventory, economy, quest]. Traversed BFS from GameState (degree 53) and game/core/GameState.js (degree 47). Finding: fan-in 53, fan-out 0 - GameState.js imports only stateFactory, EventBus, items data, LegacyStore, SaveSystem, while 53 modules import it. Verdict: healthy central store by design (single source of truth per spec section 56), not a god-object. Caveat: 53 importers across 25 communities means high change-coupling surface.

## Outcome

- Signal: useful

## Source Nodes

- GameState
- game/core/GameState.js