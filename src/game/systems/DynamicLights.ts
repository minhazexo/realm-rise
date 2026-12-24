// ─────────────────────────────────────────────────────────────────────────────
// DynamicLights (spec §63 — "atmospheric lighting"):
//
// Adds Phaser point-light style glow around torches and campfires. Real
// Phaser 4 lights require the WebGL lights pipeline; for a lightweight
// cross-renderer solution we overlay a soft radial-gradient sprite on
// top of every light-emitting entity (campfire, torch, fire spell).
//
// Each light is a pre-baked radial-gradient texture that fades to
// transparent. We attach/detach lights by reading the settlement's
// buildings list and the player's equipped-offhand torch.
// ─────────────────────────────────────────────────────────────────────────────
import GameState from '../core/GameState.ts';
import { Bus } from '../core/EventBus.ts';
import { reducedMotion, photosensitiveMode } from './SettingsSystem.ts';

const TEX_KEY = 'fx_light_v2';
let _ready = false;

// Per-building lamp scale for completed residential/civic buildings. A lamp is
// a soft radial glow positioned at the building so it reads as a lit window at
// night and a faint warmth by day (refreshDynamicLights' dayDim handles that).
const LAMP_SCALE: Record<string, number> = {
  house: 1.3,
  hut: 1.15,
  townhall: 1.6,
  market: 1.3,
  temple: 1.5,
  library: 1.35,
  barracks: 1.3,
  watchtower: 1.4,
};
// Cap the lamp count so a sprawling settlement never spawns hundreds of
// additive sprites (each lamp is one ADD-blended radial-gradient image).
const MAX_LAMPS = 24;

/** A light that should exist right now (world position + radius scale). */
export interface WantedLight {
  x: number;
  y: number;
  scale: number;
  kind: 'fire' | 'torch' | 'lamp';
}

/** Live light entry owned by the scene. */
interface DynLightEntry {
  sprite: Phaser.GameObjects.Image;
  def: WantedLight;
  phase: number;
}

/** Minimal scene surface consumed by the dynamic-light layer. */
export type DynLightScene = Phaser.Scene & {
  _dynLights?: Map<string, DynLightEntry>;
};

/** Bake a softer, bigger radial gradient than the existing fx_light. */
export function ensureDynamicLightTexture(scene: Phaser.Scene): void {
  if (_ready) return;
  if (scene.textures.exists(TEX_KEY)) { _ready = true; return; }
  const size = 256;
  // Generate canvas locally to avoid a Node test-side 'document' error.
  if (typeof document === 'undefined') { _ready = true; return; }
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) { _ready = true; return; }
  const g = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  g.addColorStop(0.00, 'rgba(255,210,120,0.95)');
  g.addColorStop(0.18, 'rgba(255,180,80,0.55)');
  g.addColorStop(0.42, 'rgba(255,140,60,0.22)');
  g.addColorStop(0.75, 'rgba(255,110,40,0.06)');
  g.addColorStop(1.00, 'rgba(255,90,30,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  scene.textures.addCanvas(TEX_KEY, c);
  _ready = true;
}

/**
 * Attach dynamic lights to the scene based on current game state.
 * Called from WorldScene.update on a slow cadence (~every 30 frames).
 */
export function refreshDynamicLights(scene: DynLightScene): void {
  ensureDynamicLightTexture(scene);
  if (!scene._dynLights) scene._dynLights = new Map<string, DynLightEntry>();
  const dynLights = scene._dynLights;

  const wanted: Map<string, WantedLight> = collectWantedLights();

  // Remove lights that no longer exist
  for (const [key, light] of dynLights) {
    if (!wanted.has(key)) {
      light.sprite.destroy();
      dynLights.delete(key);
    }
  }

  // Add / update active lights — with Phase B fire flicker (±12% at ~7Hz
  // with per-light phase, plus dimming at full day so torches read at night).
  const now = (typeof performance !== 'undefined' ? performance.now() : 0);
  let dayDim = 1;
  try {
    const t: number | undefined = GameState.s?.world?.timeOfDay;
    if (typeof t === 'number') {
      const isNight = t > 0.78 || t < 0.24;
      dayDim = isNight ? 1 : 0.45;
    }
  } catch { /* default full bright */ }
  for (const [key, def] of wanted) {
    let entry = dynLights.get(key);
    if (!entry) {
      const tex: string = scene.textures.exists(TEX_KEY) ? TEX_KEY : 'fx_light';
      const sprite: Phaser.GameObjects.Image = scene.add.image(def.x, def.y, tex)
        .setBlendMode('ADD')
        .setDepth(3850)
        .setScrollFactor(1)
        .setScale(def.scale);
      entry = { sprite, def, phase: Math.random() * Math.PI * 2 };
      dynLights.set(key, entry);
    } else {
      entry.sprite.setPosition(def.x, def.y);
      entry.def = def;
    }
    // Fire-light flicker (TODO V1): ~2.6 Hz, amplitude-capped at ±9%, with a
    // per-light phase so a settlement of fires never pulses in lockstep. Fully
    // steady when reduced-motion or photosensitive mode is on (no visible pulsing).
    let flicker = 1;
    if (!reducedMotion() && !photosensitiveMode()) {
      const omega = (2 * Math.PI * 2.6) / 1000; // radians per millisecond
      flicker = 1 + 0.09 * Math.sin(now * omega + (entry.phase || 0));
    }
    entry.sprite.setScale(def.scale * flicker * dayDim);
    // Day dimming must also fade the glow — scale alone left a full-bright
    // fire core hovering in the noon sun.
    entry.sprite.setAlpha(0.4 + 0.6 * dayDim);
  }
}

/**
 * Per-frame position sync for player-following lights (the held torch).
 * The structural refresh above only runs on a slow cadence — without this
 * the torch glow visibly trailed the player and snapped every ~30 frames.
 */
export function followPlayerLights(scene: DynLightScene, x: number, y: number): void {
  const dynLights = scene._dynLights;
  if (!dynLights) return;
  for (const [key, entry] of dynLights) {
    if (key.startsWith('player:')) {
      entry.sprite.setPosition(x, y - 4);
      entry.def.x = x;
      entry.def.y = y - 4;
    }
  }
}

/** Compute which dynamic lights should exist right now. Exported for NightLights. */
export function collectWantedLights(): Map<string, WantedLight> {
  const out = new Map<string, WantedLight>();
  const S = GameState.s;
  if (!S) return out;

  // 1. Campfires / hearths in the settlement
  if (S.settlement?.buildings) {
    for (const b of S.settlement.buildings) {
      if (!b.complete) continue;
      const isFire = b.key === 'campfire' || b.key === 'hearth' || b.key === 'forge';
      if (!isFire) continue;
      const k = `bld:${b.uid}`;
      out.set(k, { x: b.x, y: b.y - 8, scale: b.key === 'forge' ? 2.4 : 1.8, kind: 'fire' });
    }
  }

  // 2. Settlement lamps — warm window glow for completed residential/civic
  //    buildings. Only added once the settlement is founded and capped to
  //    MAX_LAMPS so a huge town doesn't spawn hundreds of additive sprites.
  //    dayDim in refreshDynamicLights fades these to a subtle noon presence
  //    and warms them at night (no extra flicker/day math here).
  if (S.settlement?.founded && S.settlement.buildings) {
    let lamps = 0;
    for (const b of S.settlement.buildings) {
      if (lamps >= MAX_LAMPS) break;
      if (!b.complete) continue;
      const scale = LAMP_SCALE[b.key];
      if (scale === undefined) continue;
      out.set(`bld-lamp:${b.uid}`, { x: b.x, y: b.y - 10, scale, kind: 'lamp' });
      lamps++;
    }
  }

  // 3. Player's equipped torch (off-hand or charm slot)
  const offhandId: string | undefined = S.player.equipment?.offhand?.id;
  if (offhandId && /torch/i.test(offhandId)) {
    const p = GameState._playerWorldXY;
    if (p) {
      out.set('player:torch', { x: p.x, y: p.y - 4, scale: 1.4, kind: 'torch' });
    }
  }

  return out;
}

/** Helper: world position update channel for player-following lights. */
Bus.on('player-pos', (xy: unknown) => {
  const p = xy as { x?: unknown; y?: unknown } | null;
  if (p && typeof p.x === 'number') {
    GameState._playerWorldXY.x = p.x;
    GameState._playerWorldXY.y = Number(p.y) || 0;
  }
});
