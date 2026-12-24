// World-generation regression tests.
//
// Guards the fixes that made the world playable:
//   • every biome actually appears (mountains once collapsed to ~0.4%)
//   • the frozen north no longer swallows a third of the map (was ~33%)
//   • no POI is ever dropped in a lake (markers were unreachable)
//   • generation is deterministic (same seed ⇒ same world)
//
// Pure logic — runs under `node tests/world-gen.mjs` like the other suites.
import { setWorldSeed, biomeAt, isWaterAt, allPois, tempAt } from '../src/game/world/worldGen.ts';
import { footstepSoundFor, SFX_LIBRARY } from '../src/game/systems/audioSfx.ts';
import { WORLD_CONFIG } from '../src/game/core/Constants.ts';

let failures = 0;
const ok = (cond, msg) => {
  if (!cond) { failures++; console.error('  ✗ ' + msg); }
};

const SEED = 1337;
setWorldSeed(SEED);

// ── Temperature gradient orientation ────────────────────────────────────────
// North is −Y and must be colder than the south (+Y).
const northT = tempAt(0, -12000);
const southT = tempAt(0, 12000);
ok(northT < southT, `north (${northT.toFixed(2)}) should be colder than south (${southT.toFixed(2)})`);

// ── Biome coverage over the whole world ─────────────────────────────────────
const H = WORLD_CONFIG.worldHalfExtent;
const N = 160;
const step = (H * 2) / N;
const counts = {};
let total = 0;
for (let j = 0; j < N; j++) {
  for (let i = 0; i < N; i++) {
    const b = biomeAt(-H + i * step, -H + j * step);
    counts[b] = (counts[b] || 0) + 1;
    total++;
  }
}
const pct = (k) => ((counts[k] || 0) / total) * 100;

const ALL_BIOMES = ['plains', 'forest', 'riverlands', 'mountains', 'desert', 'volcanic', 'frozen', 'swamp'];
for (const b of ALL_BIOMES) {
  ok(pct(b) >= 3, `biome "${b}" should cover ≥3% (got ${pct(b).toFixed(1)}%)`);
}
// Regression: mountains were 0.4% (threshold 0.78 unreachable); frozen was 33%.
ok(pct('mountains') >= 3, `mountains must be present (was a 0.4% bug), got ${pct('mountains').toFixed(1)}%`);
ok(pct('frozen') <= 22, `frozen north should not dominate (was 33%), got ${pct('frozen').toFixed(1)}%`);

// ── POIs are always reachable ───────────────────────────────────────────────
const pois = allPois();
ok(pois.length > 0, 'world has POIs');
const wetPois = pois.filter((p) => isWaterAt(p.x, p.y));
ok(wetPois.length === 0, `${wetPois.length} POI(s) in water: ${wetPois.map((p) => p.id).join(', ')}`);

// ── Determinism ─────────────────────────────────────────────────────────────
const a1 = biomeAt(4321, -8765);
ok(a1 === biomeAt(4321, -8765), 'biomeAt is deterministic');

const sig = (list) => list.map((p) => `${p.id}:${p.x},${p.y}`).join('|');
const sigA = sig(allPois());
setWorldSeed(999);
void allPois(); // different seed, different cache
setWorldSeed(SEED);
const sigB = sig(allPois());
ok(sigA === sigB, 'same seed rebuilds the identical POI layout');

// ── Terrain-aware footsteps (TODO A2) ───────────────────────────────────────
ok(footstepSoundFor('plains', false) === 'footstep_grass', 'plains → grass step');
ok(footstepSoundFor('frozen', false) === 'footstep_snow', 'frozen → snow step');
ok(footstepSoundFor('desert', false) === 'footstep_sand', 'desert → sand step');
ok(footstepSoundFor('mountains', false) === 'footstep_stone', 'mountains → stone step');
ok(footstepSoundFor('volcanic', false) === 'footstep_stone', 'volcanic → stone step');
ok(footstepSoundFor('plains', true) === 'footstep_splash', 'water overrides biome');
for (const k of ['footstep_grass', 'footstep_snow', 'footstep_sand', 'footstep_stone', 'footstep_splash']) {
  ok(typeof SFX_LIBRARY[k] === 'function', `SFX_LIBRARY has ${k}`);
}
// Animal voices (TODO A1): deer bleat + wolf howl are synthesised.
for (const k of ['deer_bleat', 'wolf_howl']) {
  ok(typeof SFX_LIBRARY[k] === 'function', `SFX_LIBRARY has ${k}`);
}

if (failures === 0) {
  console.log('✅ WORLD GEN PASS — biomes balanced, POIs reachable, deterministic.');
} else {
  console.error(`❌ ${failures} failure(s)`);
  process.exit(1);
}