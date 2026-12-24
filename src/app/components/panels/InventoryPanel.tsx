// InventoryPanel — modern bag UI (limitless slots).
import { useState } from 'react';
import type { CSSProperties, JSX } from 'react';
import { createPortal } from 'react-dom';
import GameState from '../../../game/core/GameState.ts';
import { CH } from '../../../game/core/EventBus.ts';
import { useGameState } from '../../../hooks/useGameState.ts';
import { RARITY, getItem } from '../../../game/data/items.ts';
import { equip, sortedInventory, unequip, useConsumable, capacity, usedSlots } from '../../../game/systems/InventorySystem.ts';
import { craft } from '../../../game/systems/CraftingSystem.ts';
import type { InventoryEntry } from './types.ts';
import type { EquippedItem } from './types.ts';
import { Icon } from './shared.tsx';

/* ── Inventory ─────────────────────────────────────────────────────────── */
interface TipState {
  def: any;
  dur: number | null;
  maxDur: number | null;
  rect: { top: number; left: number; right: number; bottom: number; width: number; height: number };
}

const CATS: Array<string | 'all'> = ['all', 'resource', 'tool', 'weapon', 'offhand', 'armor', 'trinket', 'consumable', 'special'];

export function InventoryPanel(): JSX.Element {
  const [sort, setSort] = useState<string>('rarity');
  const [cat, setCat] = useState<string>('all');
  const [q, setQ] = useState<string>('');
  const [tip, setTip] = useState<TipState | null>(null);
  const inv = useGameState([CH.INVENTORY, CH.EQUIPMENT, CH.SETTLEMENT], () => ({
    list: (sortedInventory as (...args: any[]) => InventoryEntry[])(sort, cat, q),
    eq: { ...GameState.s?.player?.equipment },
    gold: GameState.s?.player?.gold
  })) as { list: InventoryEntry[]; eq: Record<string, EquippedItem | undefined>; gold?: number };
  const R: any = RARITY;
  const cap = capacity();
  const limitless = !Number.isFinite(cap);

  const showTip = (el: HTMLElement, def: any, dur: number | null, maxDur: number | null): void => {
    const r: DOMRect = el.getBoundingClientRect();
    setTip({
      def, dur, maxDur,
      rect: { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height }
    });
  };
  const hideTip = (): void => setTip(null);

  const handleClick = (e: InventoryEntry): void => {
    const ref: string = e.iid || e.id;
    if (e.qty === undefined) {
      // stacked resource/consumable — use if consumable else info toast
      const d: any = getItem(e.id);
      if (d?.use) {
        const u: any = useConsumable(e.id, GameState.s.player.derived?.healPower);
                import('../../../game/main.ts').then((m: any) => m.worldScene()?.player?.applyConsumableEffects?.(u));
                if (d.id === 'treasure_map') import('../../../game/systems/QuestEngine.ts').then((q2: any) => q2.handleEvent({ type: 'useItem', itemId: 'treasure_map' }));
        return;
      }
    }
    // gear → equip (equip() itself validates the entry exists)
    import('../../../game/systems/InventorySystem.ts').then((I: any) => {
      I.equip(ref);
    });
    import('../../../game/systems/ProgressionSystem.ts').then((P: any) => P.recompute());
    import('../../../game/main.ts').then((m: any) => m.worldScene()?.refreshPlayerSkin?.());
  };

  const handleUnequip = (slot: string): void => {
    unequip(slot);
    import('../../../game/systems/ProgressionSystem.ts').then((P: any) => P.recompute());
    import('../../../game/main.ts').then((m: any) => m.worldScene()?.refreshPlayerSkin?.());
  };

  const tipBody = (d: any, dur: number | null, maxDur: number | null): JSX.Element => (
    <>
      <b className="rn">{d.name}</b><br />
      <span className="rd">{R[d.rarity]?.label || 'Common'} {d.cat}</span>
      {d.desc && <><br /><span>{d.desc}</span></>}
      {d.weapon && <><br /><span className="stat-line">⚔ Damage: {d.weapon.dmg}{d.weapon.reachBonusVsAnimals ? ' (+vs animals)' : ''}</span></>}
      {d.armor != null && d.armor > 0 && <><br /><span className="stat-line">🛡 Armor: +{d.armor}</span></>}
      {d.shieldBlock && <><br /><span className="stat-line">🛡 Block: {Math.round(d.shieldBlock * 100)}%</span></>}
      {d.tool && <><br /><span className="stat-line">🔧 Tool: {d.tool} (Tier {d.tier || 1})</span></>}
      {d.gatherMult != null && d.gatherMult > 1 && <><br /><span className="stat-line">📦 Gather: ×{d.gatherMult}</span></>}
      {dur != null
        ? <><br /><span className="stat-line">♻ Durability: {dur}/{maxDur ?? d.durability}</span></>
        : d.durability != null && <><br /><span className="stat-line">♻ Durability: {d.durability}</span></>}
      {d.value > 0 && <><br /><span className="stat-line">🪙 Value: {d.value}g</span></>}
      {d.warmth != null && d.warmth > 0 && <><br /><span className="stat-line">🔥 Warmth: +{d.warmth}</span></>}
      {d.movePenalty != null && d.movePenalty > 0 && <><br /><span className="stat-line">🐌 Speed: -{Math.round(d.movePenalty * 100)}%</span></>}
      {d.use && <><br /><span className="stat-line">✨ Click to use</span></>}
    </>
  );

  let tipStyle: CSSProperties | undefined;
  if (tip) {
    const cx: number = tip.rect.left + tip.rect.width / 2;
    const half: number = 120;
    const clampedX: number = Math.min(Math.max(cx, half + 8), window.innerWidth - half - 8);
    tipStyle = tip.rect.top < 160
      ? { left: clampedX, top: tip.rect.bottom + 8, transform: 'translateX(-50%)' }
      : { left: clampedX, top: tip.rect.top - 8, transform: 'translate(-50%, -100%)' };
  }

  return (
    <div className="panel inventory-panel">
      <div className="inv-header">
        <div className="inv-title">
          <span className="bag-icon">🎒</span>
          <h2>Bag <span className="limitless-badge">{limitless ? '∞ limitless' : `${usedSlots()}/${cap}`}</span></h2>
        </div>
        <span className="gold">🪙 {inv.gold}</span>
      </div>
      <div className="inv-toolbar">
        <div className="cat-chips">
          {CATS.map((c) => (
            <button
              key={c}
              className={`chip ${c === cat ? 'active' : ''}`}
              onClick={() => setCat(c === 'all' ? 'all' : String(c))}
              title={c === 'all' ? 'All items' : c}
            >
              {c === 'all' ? 'All' : c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="rarity">Rarity</option><option value="name">Name</option>
          <option value="type">Type</option><option value="value">Value</option>
        </select>
        <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="equip-strip">
        {['weapon', 'offhand', 'helmet', 'chest', 'gloves', 'boots', 'ring', 'amulet'].map((slot) => {
          const eq: EquippedItem | undefined = inv.eq[slot];
          const def: any = eq ? getItem(eq.id) : null;
          return (
            <button
              key={slot}
              className="eq-slot"
              onClick={() => eq && handleUnequip(slot)}
              onMouseEnter={(ev) => def && showTip(ev.currentTarget, def, eq?.dur ?? null, def.durability ?? null)}
              onMouseLeave={hideTip}
              onFocus={(ev) => def && showTip(ev.currentTarget, def, eq?.dur ?? null, def.durability ?? null)}
              onBlur={hideTip}
            >
              <span className="eq-slot-label">{slot.slice(0, 3).toUpperCase()}</span>
              {def && eq ? <Icon id={eq.id} size={30} /> : <span className="eq-empty">—</span>}
            </button>
          );
        })}
      </div>
      <div className="inv-empty-state">
        {inv.list.length === 0 && (
          <div className="empty">
            <span className="empty-icon">📭</span>
            <p>Your bag is empty.</p>
            <p className="empty-sub">Gather, loot, or craft to fill it. It holds everything.</p>
          </div>
        )}
      </div>
      <div className="grid">
        {inv.list.map((e) => {
          const d: any = getItem(e.id);
          const isGear: boolean = !!(e.iid || d?.durability || d?.weapon || d?.slot);
          const entryDur: number | null = typeof (e as any).dur === 'number' ? (e as any).dur : null;
          return (
            <button
              key={e.iid || e.id}
              className="cell"
              style={{ '--rar': R[d.rarity].color } as CSSProperties}
              onClick={() => handleClick(e)}
              onMouseEnter={(ev) => showTip(ev.currentTarget, d, entryDur, d.durability ?? null)}
              onMouseLeave={hideTip}
              onFocus={(ev) => showTip(ev.currentTarget, d, entryDur, d.durability ?? null)}
              onBlur={hideTip}
            >
              <Icon id={e.id} size={32} />
              {(e.qty ?? 0) > 1 && <span className="qty">{e.qty}</span>}
              {isGear && (
                <span
                  className="salvage-btn"
                  title="Salvage for 50% materials (needs forge nearby)"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    import('../../../game/systems/CraftingSystem.ts').then((C: any) => {
                      const r: any = C.salvage(e.iid || e.id);
                      GameState.toast(r.ok
                        ? { title: `Salvaged ${d.name}`, msg: Object.entries(r.refund || {}).map(([id, n]) => `${getItem(id)?.name}×${n}`).join(', ') || 'Scrap.', kind: 'craft', icon: undefined }
                        : { title: 'Cannot salvage', msg: r.reason, kind: 'warn', icon: undefined });
                    });
                  }}
                >♻</span>
              )}
            </button>
          );
        })}
      </div>
      {tip && createPortal(
        <div className="inv-tooltip" role="tooltip" style={tipStyle}>
          {tipBody(tip.def, tip.dur, tip.maxDur)}
        </div>,
        document.body
      )}
    </div>
  );
}
