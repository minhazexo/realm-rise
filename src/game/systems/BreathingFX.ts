// ─────────────────────────────────────────────────────────────────────────────
// BreathingFX — shared idle-breathing + secondary motion for all characters.
//
// Previously duplicated in Player.updateWalkAnim and Enemy.syncAnim with
// different conventions (public vs private accumulator, different gates).
// One helper now owns the policy: reduced motion off, sine oscillation,
// caller supplies the baseline scale and amplitude. Called per-frame from
// both entities' idle branches.
// ─────────────────────────────────────────────────────────────────────────────
import { reducedMotion } from './SettingsSystem.ts';

/** Minimal sprite interface for breathing (no Phaser dependency). */
export interface BreathingSprite {
  setScale(x: number, y: number): unknown;
}

/** Minimal sprite interface for quadruped motion. */
export interface QuadrupedSprite extends BreathingSprite {}

/** Minimal scene interface for tweens (no Phaser dependency). */
export interface TweenScene {
  tweens: {
    killTweensOf(target: unknown): void;
    add(config: TweenConfig): unknown;
  };
  time: {
    delayedCall(delay: number, callback: () => void, args?: unknown[], context?: unknown): unknown;
  };
  add: {
    image(x: number, y: number, key: string): ImageObject;
  };
  textures: {
    exists(key: string): boolean;
  };
  cameras: {
    main: CameraObject;
  };
}

export interface TweenConfig {
  targets: unknown;
  scaleX?: number;
  scaleY?: number;
  alpha?: number;
  scale?: number;
  y?: number;
  duration: number;
  ease?: string;
  yoyo?: boolean;
  hold?: number;
  repeat?: number;
  onComplete?: () => void;
}

export interface ImageObject {
  setDepth(depth: number): ImageObject;
  setBlendMode(mode: string | number): ImageObject;
  setScale(scale: number): ImageObject;
  setAlpha(alpha: number): ImageObject;
  setTint(tint: number): ImageObject;
  destroy(): void;
}

export interface CameraObject {
  shake(duration: number, intensity: number): void;
}

/** ADD blend mode constant (Phaser.BlendModes.ADD = 4). */
const BLEND_ADD = 4;

/**
 * Apply idle breathing to a sprite's scaleY around `baseScale`.
 *
 * @param acc      Caller-owned phase accumulator — advance it here so the
 *                 phase survives pauses (hitstop, panel-open) naturally.
 * @param dt       Frame delta (seconds).
 * @param base     Baseline scale (player: 1, enemy: its def scale).
 * @param rateHz   Breaths per second (big creatures breathe slower).
 * @param ampPct   Amplitude as a fraction of base (default 1.2%).
 * @returns true when breathing was applied (caller may skip other transforms).
 */
export function applyBreathing(
  sprite: BreathingSprite,
  acc: { value: number },
  dt: number,
  base: number,
  rateHz: number,
  ampPct = 0.012,
): boolean {
  if (reducedMotion()) return false;
  acc.value += dt;
  const breathe = Math.sin(acc.value * Math.PI * 2 * rateHz);
  sprite.setScale(base, base + breathe * ampPct * base);
  return true;
}

/**
 * Secondary idle motion for quadrupeds: head bob, ear twitch, tail sway.
 * Applied as a subtle scale/rotation offset on the sprite (or child parts).
 * Caller should invoke only when idle and not winding up.
 *
 * @param sprite    The enemy sprite (quadruped).
 * @param acc       Phase accumulator (shared or separate from breathing).
 * @param dt        Frame delta.
 * @param baseScale Baseline scale.
 * @param rateHz    Motion frequency (slower = heavier).
 * @param intensity Overall intensity multiplier (0.5 = subtle, 1.5 = pronounced).
 */
export function applyQuadrupedIdleMotion(
  sprite: QuadrupedSprite,
  acc: { value: number },
  dt: number,
  baseScale: number,
  rateHz: number = 0.5,
  intensity: number = 1.0,
): void {
  if (reducedMotion()) return;
  acc.value += dt;
  const phase = acc.value * Math.PI * 2 * rateHz;

  const headBob = Math.sin(phase) * 0.008 * intensity;
  const earTwitch = Math.sin(phase * 3.7) * 0.004 * intensity;
  const tailSway = Math.sin(phase * 0.7) * 0.006 * intensity;

  const sy = baseScale + headBob + earTwitch;
  const sx = baseScale + tailSway;

  sprite.setScale(sx, sy);
}

/**
 * Apply hit reaction: directional squash/stretch with hitstop support.
 *
 * @param sprite       Target sprite.
 * @param baseScale    Baseline scale.
 * @param direction    'horizontal' | 'vertical' | 'knockback' - hit direction.
 * @param intensity    Damage intensity (0.5 = light, 1 = normal, 2 = heavy/crit).
 * @param scene        Scene for tweens (minimal interface).
 * @param hitstopMs    Optional hitstop duration in milliseconds.
 * @returns Promise resolving when reaction completes.
 */
export function applyHitReaction(
  sprite: BreathingSprite,
  baseScale: number,
  direction: 'horizontal' | 'vertical' | 'knockback',
  intensity: number,
  scene: TweenScene,
  hitstopMs: number = 0,
): Promise<void> {
  return new Promise((resolve) => {
    const s = baseScale;
    let targetSx = s;
    let targetSy = s;
    const mult = Math.min(2, Math.max(0.5, intensity));

    switch (direction) {
      case 'horizontal':
        targetSx = s * (1 + 0.15 * mult);
        targetSy = s * (1 - 0.12 * mult);
        break;
      case 'vertical':
        targetSx = s * (1 - 0.1 * mult);
        targetSy = s * (1 + 0.18 * mult);
        break;
      case 'knockback':
        targetSx = s * 1.1;
        targetSy = s * 0.85;
        break;
    }

    scene.tweens.killTweensOf(sprite);

    scene.tweens.add({
      targets: sprite,
      scaleX: targetSx,
      scaleY: targetSy,
      duration: 60,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (hitstopMs > 0) {
          scene.time.delayedCall(hitstopMs, () => {
            recover();
          });
        } else {
          recover();
        }
      },
    });

    function recover() {
      scene.tweens.add({
        targets: sprite,
        scaleX: s,
        scaleY: s,
        duration: 140,
        ease: 'Back.easeOut',
        onComplete: () => resolve(),
      });
    }
  });
}

/**
 * Apply death fade: dissolve + particle burst + optional corpse persistence.
 *
 * @param sprite       Target sprite.
 * @param scene        Scene for tweens.
 * @param opts         Options for death style.
 * @returns Promise resolving when fade completes.
 */
export interface DeathFadeOptions {
  duration?: number;
  dissolve?: boolean;
  particleBurst?: string;
  corpseDuration?: number;
  scaleDown?: boolean;
  glowColor?: number;
}

export function applyDeathFade(
  sprite: BreathingSprite & { x: number; y: number; depth: number; scaleX: number; scaleY: number; alpha: number; destroy(): void; setVisible(v: boolean): void; },
  scene: TweenScene,
  opts: DeathFadeOptions = {},
): Promise<void> {
  return new Promise((resolve) => {
    const {
      duration = 400,
      dissolve = false,
      particleBurst = 'fx_ring',
      corpseDuration = 0,
      scaleDown = true,
      glowColor,
    } = opts;

    const x = sprite.x;
    const y = sprite.y;
    const baseScaleX = sprite.scaleX;
    const baseScaleY = sprite.scaleY;

    if (particleBurst && scene.textures.exists(particleBurst)) {
      const burst = scene.add.image(x, y, particleBurst)
        .setDepth(sprite.depth + 1)
        .setBlendMode(BLEND_ADD)
        .setScale(0.8)
        .setAlpha(0.8);
      scene.tweens.add({
        targets: burst,
        alpha: 0,
        scale: 1.8,
        duration: 300,
        ease: 'Quad.easeOut',
        onComplete: () => burst.destroy(),
      });
    }

    if (glowColor && scene.textures.exists('fx_light')) {
      const glow = scene.add.image(x, y, 'fx_light')
        .setDepth(sprite.depth)
        .setBlendMode(BLEND_ADD)
        .setScale(0.5)
        .setAlpha(0.6)
        .setTint(glowColor);
      scene.tweens.add({
        targets: glow,
        alpha: 0,
        scale: 2.2,
        duration: 350,
        ease: 'Quad.easeOut',
        onComplete: () => glow.destroy(),
      });
    }

    if (corpseDuration > 0) {
      scene.time.delayedCall(corpseDuration * 1000, () => {
        doFade();
      });
    } else {
      doFade();
    }

    function doFade() {
      scene.tweens.add({
        targets: sprite,
        alpha: 0,
        scaleX: scaleDown ? baseScaleX * 0.85 : baseScaleX,
        scaleY: scaleDown ? baseScaleY * 0.85 : baseScaleY,
        y: sprite.y + 6,
        duration,
        ease: 'Quad.easeIn',
        onComplete: () => {
          sprite.destroy();
          resolve();
        },
      });
    }
  });
}


