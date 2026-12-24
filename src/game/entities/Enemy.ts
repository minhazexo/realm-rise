// ─────────────────────────────────────────────────────────────────────────────
// Enemy entity (spec §19, §53): data-driven behaviour via style, clean FSM.
// States: IDLE/PATROL/DETECT/CHASE/ATTACK/RETREAT/SEARCH/DEAD.
// Styles: melee | pounce | charger | brute | kiter | boss.
// ─────────────────────────────────────────────────────────────────────────────
// Enemy entity (spec §19, §53): data-driven behaviour via style, clean FSM.
// ─────────────────────────────────────────────────────────────────────────────
// Enemy entity (spec §19, §53): data-driven behaviour via `style`, clean FSM.
// States: IDLE/PATROL/DETECT/CHASE/ATTACK/RETREAT/SEARCH/DEAD.
// Styles: melee | pounce | charger | brute | kiter | boss.
// ─────────────────────────────────────────────────────────────────────────────
import Phaser from 'phaser';
import GameState from '../core/GameState.ts';
import { Bus } from '../core/EventBus.ts';
import { shakeAllowed } from '../systems/SettingsSystem.ts';
import { applyBreathing, applyQuadrupedIdleMotion, applyHitReaction, applyDeathFade, type DeathFadeOptions } from '../systems/BreathingFX.ts';
import { DIFFICULTY } from '../core/Constants.ts';
import { getEnemyDef } from '../data/enemies.ts';
import { awardXP, profXP } from '../systems/ProgressionSystem.ts';
import { BIOMES } from '../world/biomeTable.ts';
import { biomeAt } from '../world/worldGen.ts';
import * as ElementalSystem from '../systems/ElementalSystem.ts';
import { faunaRoam } from '../systems/EnvSystem.ts';

const STATE = Object.freeze({ IDLE: 0, PATROL: 1, DETECT: 2, CHASE: 3, ATTACK: 4, RETREAT: 5, SEARCH: 6, DEAD: 7 });

const HOME_SAFE_R = 420;

type Dir = 'down' | 'up' | 'left' | 'right';

export default class Enemy {
  scene: Phaser.Scene;
  def: any;
  key!: string;
  sprite!: Phaser.Physics.Arcade.Sprite;
  scale: number = 1;
  statuses: import('../systems/ElementalSystem.ts').StatusState = ElementalSystem.newStatusState();
  shadow!: Phaser.GameObjects.Image | null;
  maxHp: number = 0;
  hp: number = 0;
  atk: number = 0;
  atkSpd: number = 0;
  aggro: number = 0;
  dead: boolean = false;
  state: number = STATE.IDLE;
  stateTimer: number = 0;
  patrolTarget: { x: number; y: number } | null = null;
  attackCd: number = 0;
  windingUp: boolean = false;
  fleeUnderHpPct: number = 0;
  boss: boolean = false;
  dir: Dir = 'down';
  walkPhase: number = 0;
  _walkTimer: number = 0;
  _walkSpeed: number = 0;
  moveCd: Record<string, number> = {};
  chargeCd: number = 0;
  pounceCd: number = 0;
  _daylightAcc: number = 0;
  _grazeTrampleAcc: number = 0;
  _breathAcc = { value: 0 };
  _idleMotionAcc = { value: 0 };
  _hpBarTimer: number = 0;
  _hpBarAlpha: number = 0;
  _hpBarW: number = 0;
  _hpBarH: number = 0;
  _hpBarY: number = 0;
  hpBar!: Phaser.GameObjects.Graphics | null;
  elite: boolean = false;
  eliteAura: Phaser.GameObjects.Ellipse | null = null;
  eliteTag: Phaser.GameObjects.Text | null = null;
  _hitstopTimer: number = 0;
  _landingRecovery: number = 0;
  _windupFrame: boolean = false;

  constructor(scene: Phaser.Scene, defKey: string, x: number, y: number) {
    this.scene = scene;
    this.def = getEnemyDef(defKey);
    if (!this.def) { console.warn('unknown enemy', defKey); this.dead = true; return; }
    this.key = defKey;
    const diff = (DIFFICULTY as any)[GameState.s.settings.difficulty] || (DIFFICULTY as any).normal;

    this.sprite = scene.physics.add.sprite(x, y, this.def.sheetKey, 'down_1').setDepth(50);
    this.scale = this.def.scale || 1;
    this.sprite.setScale(this.scale);
    this.shadow = scene.add.image(x, y + 3, 'fx_shadow')
      .setDepth(49)
      .setScale(0.95 * (this.def.scale || 1))
      .setAlpha(Math.min(0.55, 0.3 + 0.2 * (this.def.scale || 1)))
      .setBlendMode(Phaser.BlendModes.MULTIPLY);

    const isQuad: boolean = ['wolf', 'boar', 'bear', 'direwolf', 'alphawolf'].some((k: string) => (this.def.key as string).includes(k));
    if (isQuad) this.sprite.setSize(this.sprite.width * 0.6, this.sprite.height * 0.48).setOffset(this.sprite.width * 0.2, this.sprite.height * 0.42);
    else this.sprite.setSize(16, 14).setOffset(5, 20);
    (this.sprite.body as Phaser.Physics.Arcade.Body).setCircle(this.def.radius);
    this.sprite.setCollideWorldBounds(true);

    this.maxHp = Math.round((this.def.hp || 50) * (diff.enemyHpMult ?? 1));
    this.hp = this.maxHp;
    this.atk = (this.def.atk || 5) * diff.enemyDmg;
    this.atkSpd = (this.def.speed || 100) * diff.enemySpd;
    this.aggro = (this.def.detect || 250) * diff.aggro;
    this.dead = false;
    this.state = STATE.IDLE;
    this.stateTimer = 1 + Math.random() * 2;
    this.patrolTarget = null;
    this.attackCd = 0;
    this.windingUp = false;
    this.fleeUnderHpPct = this.def.fleeBelowHpPct ?? 0;
    this.boss = !!this.def.boss;
    this.elite = !!this.def.elite;
    if (this.elite) {
      const r: number = this.def.radius || 14;
      this.eliteAura = scene.add.ellipse(x, y + 6, r * 4.6, r * 2.8, 0xff4d4d, 0.16)
        .setDepth(49).setBlendMode(Phaser.BlendModes.ADD);
      scene.tweens.add({ targets: this.eliteAura, alpha: { from: 0.09, to: 0.24 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.eliteTag = scene.add.text(x, y - 30, this.def.name, {
        fontFamily: 'Georgia, serif', fontSize: '11px', color: '#ffb3a0', stroke: '#1a0f0c', strokeThickness: 3
      }).setOrigin(0.5).setDepth(201);
    }
    this.dir = 'down';
    this.walkPhase = 0;
    this._walkTimer = 0;
    this._walkSpeed = 0;
    this.moveCd = {};
    this.chargeCd = 0;
    this.pounceCd = 0;
    this._hpBarTimer = 0;
    this._hpBarAlpha = 0;
    this._hpBarW = this.boss ? 56 : this.elite ? 48 : (isQuad ? 44 : 34);
    this._hpBarH = this.boss ? 6 : 4.5;
    this._hpBarY = isQuad ? -14 : -18;
    this.setupHealthBar();
    Bus.emit('enemy-spawned', { key: defKey });
  }

  get player(): any {
    return (this.scene as any).player;
  }

  setupHealthBar(): void {
    this.hpBar = this.scene.add.graphics().setDepth(200);
    this.hpBar.setVisible(false);
    this.hpBar.setScrollFactor(1);
  }

  refreshHealthBar(): void {
    if (!this.hpBar || this.dead) return;
    const w: number = this._hpBarW;
    const h: number = this._hpBarH;
    const x: number = this.sprite.x;
    const y: number = this.sprite.y + this._hpBarY;
    const g = this.hpBar;
    const pct: number = Math.max(0, Math.min(1, this.hp / this.maxHp));

    g.clear();
    g.fillStyle(0x000000, 0.55);
    g.fillRoundedRect(x - w / 2 - 1, y - 1, w + 2, h + 2, 2);
    const col: number = pct > 0.55 ? 0x5cc45c : pct > 0.28 ? 0xd8a53a : 0xdc5050;
    g.fillStyle(0x11151e, 1);
    g.fillRoundedRect(x - w / 2 + 1, y + 1, w - 2, h - 2, 1.5);
    g.fillStyle(col, 1);
    g.fillRoundedRect(x - w / 2 + 1, y + 1, Math.max(0, (w - 2) * pct), h - 2, 1.5);
    g.lineStyle(1, 0x000000, 0.8);
    g.strokeRoundedRect(x - w / 2, y, w, h, 2);

    g.setVisible(true);
    g.setAlpha(this._hpBarAlpha * 0.92);
  }

  update(dt: number, ctx: any): void {
    if (this.dead) return;

    if (this._hitstopTimer > 0) {
      this._hitstopTimer -= dt;
      return;
    }

    if (this._landingRecovery > 0) {
      this._landingRecovery -= dt;
      (this.sprite.body as Phaser.Physics.Arcade.Body | null)?.setVelocity(0, 0);
      return;
    }

    if (this.eliteAura) {
      this.eliteAura.setPosition(this.sprite.x, this.sprite.y + 6);
      this.eliteTag?.setPosition(this.sprite.x, this.sprite.y - 30);
    }
    const S = GameState.s;
    const p = this.player;
    if (!p || !p.sprite || S.session_dead) {
      (this.sprite.body as Phaser.Physics.Arcade.Body | null)?.setVelocity(0, 0);
      this.sprite.setFrame("${this.dir}_1");
      this.sprite.clearTint();
      this.windingUp = false;
      this._windupFrame = false;
      return;
    }
    if (this.def.nightOnly) {
      if (this.isDay()) {
        this._daylightAcc = (this._daylightAcc || 0) + dt;
        (this.sprite.body as Phaser.Physics.Arcade.Body | null)?.setVelocity(0, 0);
        if (this._daylightAcc > 0.6) {
          this.sprite.setAlpha(Math.max(0, this.sprite.alpha - dt * 1.4));
          this.shadow?.setAlpha(Math.max(0, (this.shadow.alpha || 0) - dt * 1.4));
          if (this.sprite.alpha <= 0.02) {
            this.dead = true;
            this.state = STATE.DEAD;
            this.hpBar?.destroy();
            this.hpBar = null;
            this.eliteAura?.destroy();
            this.eliteAura = null;
            this.eliteTag?.destroy();
            this.eliteTag = null;
            this.shadow?.destroy();
            this.shadow = null;
            this.sprite.destroy();
            return;
          }
        }
        return;
      }
      this._daylightAcc = 0;
    }

    const d: number = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, p.sprite.x, p.sprite.y);
    const detect: number = this.boss ? this.def.detect : this.aggro * (1 - (S.player.derived?.stealth || 0));
    this.attackCd = Math.max(0, (this.attackCd || 0) - dt);
    this.windingUp = this.windingUp && this.attackCd > 0;

    const roam = faunaRoam(
      S?.world?.activeWeather || 'clear',
      S?.world?.timeOfDay ?? 0.5,
      !!this.def.prey
    );

    let homeSafe: boolean = false;
    try {
      const home: { x: number; y: number } | null = (S?.settlement?.founded && S.settlement.pos) ? S.settlement.pos : null;
      if (home) {
        const dxh: number = p.sprite.x - home.x, dyh: number = p.sprite.y - home.y;
        homeSafe = (dxh * dxh + dyh * dyh) < HOME_SAFE_R * HOME_SAFE_R;
      }
    } catch { }
    if (homeSafe && !this.boss &&
        (this.state === STATE.CHASE || this.state === STATE.ATTACK || this.state === STATE.SEARCH)) {
      this.state = STATE.IDLE;
      this.stateTimer = 1 + Math.random() * 2;
      this.patrolTarget = null;
      this.windingUp = false;
      this._windupFrame = false;
      this.sprite.clearTint();
    }

    if (this.windingUp) {
      this.sprite.setTint(0xff4444);
      if (!this._windupFrame) {
        this._windupFrame = true;
        this.sprite.setFrame("${this.dir}_0");
      }
    } else if (this._windupFrame) {
      this._windupFrame = false;
    }

    switch (this.state) {
      case STATE.IDLE:
        this.stateTimer -= dt;
        this.sprite.setFrame("${this.dir}_1");
        if (this.stateTimer <= 0) {
          this.state = STATE.PATROL;
          const ang: number = Math.random() * Math.PI * 2;
          const rr: number = roam.radius;
          this.patrolTarget = { x: this.sprite.x + Math.cos(ang) * (60 + Math.random() * 90) * rr, y: this.sprite.y + Math.sin(ang) * (60 + Math.random() * 90) * rr };
          this.stateTimer = 3 + Math.random() * 2;
        }
        if (d < detect && !homeSafe) this.enterChase();
        break;
      case STATE.PATROL:
        this.stateTimer -= dt;
        if (!this.patrolTarget || Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, this.patrolTarget.x, this.patrolTarget.y) < 14) {
          this.state = STATE.IDLE;
        } else this.moveToward(this.patrolTarget.x, this.patrolTarget.y, this.atkSpd * 0.55 * roam.speed, dt);
        if (d < detect && !homeSafe) this.enterChase();
        if (this.stateTimer <= 0) { this.state = STATE.IDLE; this.stateTimer = 1 + Math.random() * 2; }
        break;
      case STATE.DETECT:
        this.stateTimer -= dt;
        this.faceTarget(p.sprite);
        if (this.def.prey) {
          this.sprite.setTint(0xfff2c9);
          if (this.stateTimer <= 0) {
            this.state = STATE.RETREAT; this.sprite.clearTint();
            Bus.emit('play-sound', 'deer_bleat');
            try {
              if (Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, p.sprite.x, p.sprite.y) < 520) {
                (this.scene as any).spawnBurst?.(this.sprite.x, this.sprite.y + 8, 'fx_hitflash');
              }
            } catch { }
          }
          break;
        }
        this.sprite.setTint(0xffd08a);
        if (d > detect * 1.5 && !this.boss) { this.state = STATE.IDLE; this.sprite.clearTint(); break; }
        if (this.stateTimer <= 0) { this.state = STATE.CHASE; this.sprite.setTint(0xff9a6a); }
        break;
      case STATE.CHASE: {
        this.chargeCd = Math.max(0, (this.chargeCd || 0) - dt);
        this.pounceCd = Math.max(0, (this.pounceCd || 0) - dt);
        const style = this.def.style;
        const pref = this.def.preferredRange;
        if ((style === 'kiter' || this.def.ranged) && pref) {
          if (d < pref - 40) this.moveAway(p.sprite.x, p.sprite.y, this.atkSpd, dt);
          else if (d > pref + 60) this.moveToward(p.sprite.x, p.sprite.y, this.atkSpd, dt);
          else {
            const ang: number = Math.atan2(this.sprite.y - p.sprite.y, this.sprite.x - p.sprite.x) + Math.PI / 2;
            (this.sprite.body as Phaser.Physics.Arcade.Body | null)?.setVelocity(Math.cos(ang) * this.atkSpd * 0.4, Math.sin(ang) * this.atkSpd * 0.4);
          }
          this.faceTarget(p.sprite);
          if (d < this.def.attackRange) this.tryAttack(p);
          if (d > detect * 2.6 && !this.boss) { this.state = STATE.SEARCH; this.stateTimer = 4; }
          break;
        }
        if (style === 'charger' && this.chargeCd <= 0 && d < (this.def.chargeDist || 260) && d > this.def.attackRange * 1.5) {
          this.chargeCd = 3;
          this.sprite.setTint(0xff4444);
          (this.sprite.body as Phaser.Physics.Arcade.Body | null)?.setVelocity(0, 0);
          const tx: number = p.sprite.x, ty: number = p.sprite.y;
          Bus.emit('play-sound', 'wolf_growl');
          this.scene.time.delayedCall(400, () => {
            if (this.dead) return;
            this.sprite.clearTint();
            const a: number = Math.atan2(ty - this.sprite.y, tx - this.sprite.x);
            const mult: number = this.def.chargeSpeedMult || 2;
            (this.sprite.body as Phaser.Physics.Arcade.Body | null)?.setVelocity(Math.cos(a) * this.atkSpd * mult, Math.sin(a) * this.atkSpd * mult);
            this.scene.time.delayedCall(350, () => {
              if (this.dead || !this.sprite.body) return;
              const dd: number = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, p.sprite.x, p.sprite.y);
              if (dd < this.def.attackRange + 18) p.takeDamage(this.atk * 1.1, this.sprite.x, this.sprite.y);
              this._landingRecovery = 0.25;
            });
          });
          break;
        }
        if (style === 'pounce' && this.pounceCd <= 0 && d < (this.def.pounceRange || 200) && d > this.def.attackRange * 1.3) {
          this.pounceCd = 2.5;
          const tx: number = p.sprite.x, ty: number = p.sprite.y;
          this.scene.tweens.add({ targets: this.sprite, x: tx, y: ty, duration: 320, ease: 'Quad.out' });
          this.scene.time.delayedCall(300, () => {
            if (this.dead) return;
            const dd: number = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, p.sprite.x, p.sprite.y);
            if (dd < this.def.attackRange + 14) p.takeDamage(this.atk, this.sprite.x, this.sprite.y);
            this._landingRecovery = 0.3;
          });
          break;
        }
        if (d > this.def.attackRange * 0.85) {
          this.sprite.setTint(0xff9a6a);
          this.moveToward(p.sprite.x, p.sprite.y, this.atkSpd, dt);
        } else { this.sprite.clearTint(); this.state = STATE.ATTACK; }
        this.faceTarget(p.sprite);
        if (d > detect * 2.6 && !this.boss) { this.state = STATE.SEARCH; this.stateTimer = 4; }
        break;
      }
      case STATE.ATTACK:
        this.faceTarget(p.sprite);
        if (d > this.def.attackRange * 1.25) { this.state = STATE.CHASE; break; }
        this.tryAttack(p);
        break;
      case STATE.RETREAT:
        this.moveAway(p.sprite.x, p.sprite.y, this.atkSpd * 1.1, dt);
        if (this.def.prey) {
          if (d > detect * 2.2) { this.state = STATE.SEARCH; this.stateTimer = 3; }
        } else if (this.hp > this.maxHp * (this.fleeUnderHpPct + 0.12) || d > detect) {
          this.state = STATE.SEARCH; this.stateTimer = 4;
        }
        break;
      case STATE.SEARCH:
        this.stateTimer -= dt;
        if (d < detect * 1.2) this.enterChase();
        if (this.stateTimer <= 0) { this.state = STATE.IDLE; this.stateTimer = 2; }
        break;
    }
    if (this.fleeUnderHpPct > 0 && (this.hp / this.maxHp) < this.fleeUnderHpPct && this.state !== STATE.RETREAT && !this.boss) {
      this.state = STATE.RETREAT;
    }
    this.sprite.setDepth(Math.round(this.sprite.y));
    this.shadow!.setPosition(this.sprite.x, this.sprite.y + 3).setDepth(this.sprite.depth - 1);
    this.syncAnim(dt);
    this.updateGrazeTrample(dt);
    this.tickStatuses(dt);
    this.updateHealthBar(dt);
  }

  updateHealthBar(dt: number): void {
    if (!this.hpBar) return;
    this._hpBarTimer = Math.max(0, this._hpBarTimer - dt);
    if (this._hpBarTimer <= 0 && this._hpBarAlpha > 0) {
      this._hpBarAlpha = Math.max(0, this._hpBarAlpha - dt * 1.2);
      if (this._hpBarAlpha <= 0) this.hpBar.setVisible(false);
    }
    if (this._hpBarAlpha > 0) this.refreshHealthBar();
  }

  evade(): boolean {
    if (this.dead || this.boss) return false;
    this.hp = this.maxHp;
    this.state = STATE.IDLE;
    this.stateTimer = 2 + Math.random() * 2;
    this.attackCd = 1;
    this.windingUp = false;
    this._windupFrame = false;
    this.chargeCd = 0;
    this.pounceCd = 0;
    (this.sprite.body as Phaser.Physics.Arcade.Body | null)?.setVelocity(0, 0);
    this.sprite.clearTint();
    this._hpBarAlpha = 0;
    this.hpBar?.setVisible(false);
    return true;
  }

  enterChase(): void {
    if (this.state === STATE.DETECT || this.state === STATE.CHASE || this.state === STATE.RETREAT) return;
    this.state = STATE.DETECT;
    this.stateTimer = 0.35;
    this.sprite.setTint(0xffd08a);
    try { (this.scene as any).floats?.add(this.sprite.x, this.sprite.y - 30, '!', '#ffd66b', 1.1); } catch { }
  }

  faceTarget(t: { x: number; y: number }): void {
    const dx: number = t.x - this.sprite.x, dy: number = t.y - this.sprite.y;
    this.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
  }

  moveToward(tx: number, ty: number, speed: number, _dt?: number): void {
    if (!this.sprite?.body) return;
    speed *= ElementalSystem.statusMoveMult(this.statuses);
    const ang: number = Math.atan2(ty - this.sprite.y, tx - this.sprite.x);
    (this.sprite.body as Phaser.Physics.Arcade.Body).setVelocity(Math.cos(ang) * speed, Math.sin(ang) * speed);
    this.dir = Math.abs(Math.cos(ang)) > 0.5 ? (Math.cos(ang) > 0 ? 'right' : 'left') : (Math.sin(ang) > 0 ? 'down' : 'up');
  }
  moveAway(tx: number, ty: number, speed: number, dt?: number): void {
    this.moveToward(2 * this.sprite.x - tx, 2 * this.sprite.y - ty, speed, dt);
  }

  syncAnim(dt: number): void {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body | null;
    const speed = body?.velocity.length() ?? 0;
    const moving = speed > 20;
    const isQuad = ['wolf', 'boar', 'bear', 'direwolf', 'alphawolf'].some((k: string) => (this.def.key as string).includes(k));

    if (moving) {
      if (this.sprite.scaleY !== this.scale) this.sprite.setScale(this.scale);
      this._walkSpeed = Phaser.Math.Linear(this._walkSpeed, speed, 0.15);
      this._walkTimer += dt;
      const stride = Math.max(0.07, Math.min(0.22, 14 / Math.max(60, this._walkSpeed)));
      if (this._walkTimer > stride) {
        this._walkTimer = 0;
        this.walkPhase = (this.walkPhase + 1) % 3;
      }
      this.sprite.setFrame("${this.dir}_${this.walkPhase}");
    } else {
      this.sprite.setFrame("${this.dir}_1");
      if (!this.windingUp) {
        const breathRate = 0.6 / Math.max(0.7, this.scale || 1);
        applyBreathing(this.sprite, this._breathAcc, dt, this.scale, breathRate, 0.012);
        if (isQuad) {
          const motionRate = 0.45 / Math.max(0.7, this.scale || 1);
          applyQuadrupedIdleMotion(this.sprite, this._idleMotionAcc, dt, this.scale, motionRate, 1.0);
        }
      }
    }
  }

  updateGrazeTrample(dt: number): void {
    if (!this.def.prey) return;
    const body = this.sprite?.body as Phaser.Physics.Arcade.Body | null;
    if (!body || body.velocity.length() < 20) { this._grazeTrampleAcc = 0; return; }
    this._grazeTrampleAcc += dt;
    if (this._grazeTrampleAcc < 0.16) return;
    this._grazeTrampleAcc = 0;
    try { (this.scene as any).grassField?.trampleAt?.(this.sprite.x, this.sprite.y); } catch { }
  }

  tryAttack(p: any): void {
    const def = this.def;
    if (this.attackCd > 0 || def.prey) return;
    this.attackCd = def.attackCd;
    this.windingUp = true;
    this._windupFrame = true;
    Bus.emit('play-sound', 'sword');
    const isBrute: boolean = def.style === 'brute' || def.aoeSlam;
    this.scene.time.delayedCall((def.windupSec || 0.4) * 1000, () => {
      if (this.dead) return;
      this.windingUp = false;
      this._windupFrame = false;
      const dmg: number = this.atk * (0.85 + Math.random() * 0.25);
      const dNow: number = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, p.sprite.x, p.sprite.y);
      const effRange: number = def.ranged ? def.attackRange : def.attackRange + def.radius * 0.5;
      if (isBrute) {
        const slamR: number = (def.slamRadius || 70) + 30;
        (this.scene as any).spawnBurst?.(this.sprite.x, this.sprite.y, 'fx_ring');
        if (shakeAllowed()) this.scene.cameras.main.shake(120, 0.004);
        if (dNow > slamR) return;
        p.takeDamage(dmg * 1.1, this.sprite.x, this.sprite.y);
        return;
      }
      if (dNow > effRange) return;
      if (def.ranged) {
        (this.scene as any).spawnProjectile({
          kind: def.projectileKind || 'arrow', x: this.sprite.x, y: this.sprite.y - 12,
          angle: Math.atan2(p.sprite.y - this.sprite.y, p.sprite.x - this.sprite.x),
          speed: def.projectileSpeed || 480, maxDist: def.attackRange, dmg, crit: 0.05, owner: 'enemy', enemy: this
        });
      } else {
        p.takeDamage(dmg, this.sprite.x, this.sprite.y);
      }
    });
  }

  takeDamage(amount: number, srcX?: number | null, srcY?: number | null, floaters?: any, crit?: boolean, element?: string, special?: import('../systems/WeaponSpecials.ts').SpecialResult | null): number {
    if (this.dead) return 0;
    if (this.state === STATE.IDLE || this.state === STATE.PATROL) this.enterChase();
    let elColor: string | null = null;
    try {
      const E = ElementalSystem;
      const el: string = element || 'physical';
      if (E.isElement(el)) {
        amount *= E.damageTakenMult(this.statuses);
        const adj = E.elementalDamage(amount, el, this.def as any);
        amount = Math.max(1, Math.round(adj.dmg));
        elColor = E.ELEMENTS[el].color;
        if (adj.mult > 1) elColor = '#ff5a5a';
        else if (adj.mult < 1) elColor = '#8fa3b8';
        const inst = E.statusFor(el as any, amount, { force: !!crit });
        if (inst && !this.boss) E.applyStatus(this.statuses, inst);
      }
    } catch { }
    if (special && special.lifesteal > 0) {
      try {
        const S = GameState.s;
        const heal = Math.max(1, Math.round(amount * special.lifesteal));
        S.player.hp = Math.min(S.player.derived?.maxHp || S.player.hp, S.player.hp + heal);
        floaters?.add(this.sprite.x, this.sprite.y - 42, "+${heal}", '#8aff9f', 0.95);
      } catch { }
    }
    this.hp -= amount;
    this._hpBarTimer = 3.2;
    this._hpBarAlpha = Math.min(1, this._hpBarAlpha + 0.5);
    this.refreshHealthBar();
    this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.scene.time.delayedCall(90, () => !this.dead && this.sprite.clearTint());

    try {
      const s: number = this.scale || 1;
      this.scene.tweens.killTweensOf(this.sprite);
      let direction: 'horizontal' | 'vertical' | 'knockback' = 'knockback';
      if (srcX != null && srcY != null) {
        const dx = this.sprite.x - srcX;
        const dy = this.sprite.y - srcY;
        if (Math.abs(dx) > Math.abs(dy) * 1.5) direction = 'horizontal';
        else if (Math.abs(dy) > Math.abs(dx) * 1.5) direction = 'vertical';
      }
      const intensity = crit ? 1.8 : 1.0;
      const hitstopMs = crit ? 60 : 30;
      applyHitReaction(this.sprite, s, direction, intensity, this.scene, hitstopMs);
      this._hitstopTimer = hitstopMs / 1000;
    } catch { }

    try {
      if (srcX != null && srcY != null && this.sprite?.body && !this.boss) {
        const a: number = Math.atan2(this.sprite.y - srcY, this.sprite.x - srcX);
        const push: number = crit ? 170 : 90;
        const eb = this.sprite.body as Phaser.Physics.Arcade.Body;
        eb.velocity.x += Math.cos(a) * push;
        eb.velocity.y += Math.sin(a) * push;
      }
    } catch { }
    floaters?.add(this.sprite.x, this.sprite.y - 30, "${amount}", crit ? '#ffd66b' : (elColor || '#ffe9c9'), crit ? 1.2 : 1);
    if (this.hp <= 0) this.die(srcX, srcY);
    return amount;
  }

  tickStatuses(dt: number): void {
    try {
      const { dot, kind } = ElementalSystem.tickStatuses(this.statuses, dt);
      if (dot > 0 && !this.dead) {
        this.hp -= dot;
        (this.scene as any).floats?.add(this.sprite.x, this.sprite.y - 24, "${dot}", kind === 'burn' ? '#ff8a4a' : '#9fe86b', 0.85);
        if (this.hp <= 0) this.die(null, null);
      }
    } catch { }
  }

  async die(_srcX?: number | null, _srcY?: number | null): Promise<void> {
    if (this.dead) return;
    this.dead = true;
    this.state = STATE.DEAD;
    (this.sprite.body as Phaser.Physics.Arcade.Body).enable = false;

    const isQuad = ['wolf', 'boar', 'bear', 'direwolf', 'alphawolf'].some((k: string) => (this.def.key as string).includes(k));
    const isBoss = this.boss;
    const isElite = this.elite;

    let deathOpts: DeathFadeOptions = {
      duration: isBoss ? 800 : isElite ? 600 : 400,
      particleBurst: isBoss ? 'fx_ring' : isElite ? 'fx_hitflash' : 'fx_ring',
      corpseDuration: isQuad ? 2.5 : isBoss ? 3.0 : 0,
      scaleDown: true,
      glowColor: isBoss ? 0xff6a4a : isElite ? 0xffb3a0 : undefined,
    };

    if (this.shadow) { this.shadow.setVisible(false); this.shadow.destroy(); this.shadow = null; }
    if (this.hpBar) { this.hpBar.setVisible(false); this.hpBar.destroy(); this.hpBar = null; }
    if (this.eliteAura) { this.eliteAura.destroy(); this.eliteAura = null; }
    if (this.eliteTag) { this.eliteTag.destroy(); this.eliteTag = null; }

    (this.scene as any).fxDeath?.(this.sprite.x, this.sprite.y);
    if (this.elite) (this.scene as any).spawnBurst?.(this.sprite.x, this.sprite.y, 'fx_ring');

    await applyDeathFade(this.sprite, this.scene, deathOpts);
    this.sprite = null as any;

    for (const item of this.rollLoot()) (this.scene as any).dropLoot(this.sprite?.x ?? 0, this.sprite?.y ?? 0, item.id, item.qty);
    const goldMult: number = (DIFFICULTY as any)[GameState.s.settings.difficulty]?.loot || 1;
    if (this.def.goldDrop) (this.scene as any).dropLootGold(this.sprite?.x ?? 0, this.sprite?.y ?? 0, Math.round(this.def.goldDrop * goldMult));

    let xpGain: number = this.def.xp;
    try {
      const bId: string = biomeAt(this.sprite?.x ?? 0, this.sprite?.y ?? 0);
      const dm: number = BIOMES[bId]?.dangerMult || 1;
      xpGain = Math.round(xpGain * dm);
    } catch { }
    awardXP(xpGain, 'kill');
    profXP('combat', 6);
    try {
      import('../systems/CelebrationFX.ts').then((c) =>
        c.killRewardBeat(this.scene as any, this.sprite?.x ?? 0, this.sprite?.y ?? 0, xpGain, this.boss));
    } catch { }
    const killStamina: number = this.boss ? 25 : this.elite ? 14 : 6;
    GameState.s.player.stamina = Math.min(
      GameState.s.player.derived?.maxStamina || 100,
      GameState.s.player.stamina + killStamina
    );
    Bus.emit('enemy-killed', { defKey: this.key, isBoss: this.boss, x: this.sprite?.x ?? 0, y: this.sprite?.y ?? 0 });
    Bus.emit('play-sound', 'hit_flesh');
    if (this.boss) Bus.emit('boss-defeated', this.key);
    (this.scene as any).onEnemyDeath?.(this);
  }

  rollLoot(): { id: string; qty: number }[] {
    const diff = (DIFFICULTY as any)[GameState.s.settings.difficulty] || (DIFFICULTY as any).normal;
    const hunt: number = GameState.s.player.derived?.huntLoot || 1;
    const out: { id: string; qty: number }[] = [];
    for (const l of this.def.loot || []) {
      const isHunt: boolean = (l.id as string).includes('meat') || (l.id as string).includes('hide') || (l.id as string).includes('pelt');
      if (Math.random() < (l.chance as number) * (isHunt ? hunt : 1) * (diff.loot as number)) {
        out.push({ id: l.id, qty: Math.max(l.min, Math.round(l.min + Math.random() * (l.max - l.min))) });
      }
    }
    return out;
  }

  isDay(): boolean {
    const t: number = GameState.s.world.timeOfDay;
    return t > 0.28 && t < 0.72;
  }
}


