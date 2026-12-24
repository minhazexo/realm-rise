// SavePanel — one panel, one file (split out of the Panels.tsx hub 2026-09-23).
import { useState } from 'react';
import type { JSX } from 'react';
import GameState from '../../../game/core/GameState.ts';
import { deleteSlot, importSlotJson, listSaves, loadFromSlot, saveToSlot, serializeSlot } from '../../../game/systems/SaveSystem.ts';
import type { SlotResult } from '../../../game/systems/SaveSystem.ts';
import type { SaveSummary } from './types.ts';

/* ── Save / Load + export / import ────────────────────────────────────── */

/** True only where browser download/file APIs exist (keeps node imports safe). */
function hasBrowserApis(): boolean {
  return typeof window !== 'undefined'
    && typeof document !== 'undefined'
    && typeof Blob !== 'undefined'
    && typeof URL !== 'undefined'
    && typeof URL.createObjectURL === 'function';
}

/** Trigger a client-side JSON download; no-ops outside a real browser. */
function downloadJson(json: string, filename: string): void {
  if (!hasBrowserApis()) return;
  try {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (err) {
    console.warn('[save] export download failed', err);
  }
}

export function SavePanel(): JSX.Element {
  const [saves, setSaves] = useState<Record<string, SaveSummary | undefined>>(() => listSaves() as Record<string, SaveSummary | undefined>);
  const refresh = (): void => setSaves(listSaves() as Record<string, SaveSummary | undefined>);
  const doSave = (slot: string): void => { saveToSlot(slot, GameState.s); refresh(); };
  const doLoad = (slot: string): void => {
    const data: any = loadFromSlot(slot);
        if (data) import('../../../game/main.ts').then((m: any) => m.loadGameIntoWorld(data));
    else refresh();
  };
  const doExport = (slot: string): void => {
    const r: SlotResult = serializeSlot(slot);
    if (!r.ok || !r.json) {
      GameState.toast({ title: 'Export failed', msg: r.msg || 'No save data', kind: 'warn', icon: undefined });
      return;
    }
    downloadJson(r.json, `rise-of-the-realm-${slot}.json`);
    GameState.toast({ title: 'Save exported', msg: `${slot} downloaded as JSON.`, kind: 'quest', icon: undefined });
  };
  const doImport = (file: File): void => {
    const finish = (text: string): void => {
      const r: SlotResult = importSlotJson(text, 'slot1');
      GameState.toast(r.ok
        ? { title: 'Save imported', msg: 'Loaded into Slot 1.', kind: 'quest', icon: undefined }
        : { title: 'Import failed', msg: r.msg || 'Invalid save file', kind: 'warn', icon: undefined });
      refresh();
    };
    try {
      if (typeof file.text === 'function') {
        file.text().then(finish).catch(() => finish(''));
      } else {
        const reader = new FileReader();
        reader.onload = () => finish(String(reader.result || ''));
        reader.onerror = () => finish('');
        reader.readAsText(file);
      }
    } catch {
      finish('');
    }
  };
  return (
    <div className="panel save-panel">
      <h2>Save / Load</h2>
      {['auto', 'slot1', 'slot2', 'slot3'].map((slot) => {
        const s = saves[slot];
        return (
          <div key={slot} className="save-row">
            <div className="save-meta">
              <b>{slot}</b> {s ? <span>· {s.name} · Lv {s.level} · Day {s.day}</span> : <em>Empty</em>}
            </div>
            <div className="save-actions">
              {slot !== 'auto' && <button onClick={() => doSave(slot)}>Save</button>}
              <button onClick={() => doLoad(slot)} disabled={!s}>Load</button>
              <button onClick={() => doExport(slot)} disabled={!s}>Export</button>
              {slot !== 'auto' && <button onClick={() => { deleteSlot(slot); refresh(); }} disabled={!s}>✕</button>}
            </div>
          </div>
        );
      })}
      <label className="import-row">Import save file (→ Slot 1):
        <input type="file" accept="application/json,.json" onChange={(e) => { const f = e.target.files?.[0]; if (f) doImport(f); e.target.value = ''; }} />
      </label>
    </div>
  );
}
// ==PANELS_D==