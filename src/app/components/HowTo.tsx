// "How to Play" + "Credits" � with context-sensitive campaign guidance.
import { useState } from 'react';
import type { JSX } from 'react';
import GameState from '../../game/core/GameState.ts';
import { CH } from '../../game/core/EventBus.ts';
import { useGameState } from '../../hooks/useGameState.ts';
import { currentMainQuest, stepProgress } from '../../game/systems/QuestSystem.ts';

interface HowToProps {
  onBack?: () => void;
}

function contextTip(): JSX.Element | null {
  const S = GameState.s;
  if (!S) return null;
  const q = currentMainQuest();
  const stage: number = S.settlement.stageIndex || 0;
  const founded: boolean = !!S.settlement.founded;

  // Coronation (endgame)
  if (q && q.id === 'q_crown_of_realm') {
    const stageDone = (stepProgress(q.id, 0) || 0) >= 1;
    const terrDone = (stepProgress(q.id, 1) || 0) >= 1;
    return (
      <div className="howto-context">
        <h3>Chapter VIII � Crown of the Realm</h3>
        <p>Ascend to Kingdom status (stage 5) and control 40% of the realm, then choose your oath at coronation.</p>
        {!stageDone && <p className="howto-next">Next: raise your realm to Kingdom rank via the Kingdom panel (K).</p>}
        {stageDone && !terrDone && <p className="howto-next">Next: capture territory until you hold 40% of the realm.</p>}
        {stageDone && terrDone && <p className="howto-next">Ready: open your quest tracker and choose Conqueror, Diplomat or Sage.</p>}
      </div>
    );
  }
  // Iron in the Veins � forge stage gate
  if (q && q.id === 'q_iron_in_the_veins') {
    const forgeDone = (stepProgress(q.id, 0) || 0) >= 1;
    return (
      <div className="howto-context">
        <h3>Chapter IV � Iron in the Veins</h3>
        <p>Erect a Blacksmith Forge, forge an Iron Sword, and stockpile 5 Iron Ingots.</p>
        {!forgeDone && stage < 2 && <p className="howto-next">Stage gate: the Forge requires Village rank (stage 2). Build huts, a farm and a storehouse first.</p>}
        {!forgeDone && stage >= 2 && <p className="howto-next">Ready: press B ? Build ? Blacksmith Forge.</p>}
        {forgeDone && <p className="howto-next">Next: forge an Iron Sword at the forge station, then stockpile 5 Iron Ingots.</p>}
      </div>
    );
  }
  // A Place to Call Home � founding
  if (q && q.id === 'q_place_to_call_home') {
    return (
      <div className="howto-context">
        <h3>Chapter III � A Place to Call Home</h3>
        <p>Place your Town Hall, keep a campfire in your settlement, and rescue Tam.</p>
        {!founded && <p className="howto-next">Press B ? place a Town Hall using your Founder's Kit.</p>}
        {founded && <p className="howto-next">Add a campfire inside your settlement, then rescue Tam beyond the eastern pines.</p>}
      </div>
    );
  }
  // First Fire
  if (q && q.id === 'q_first_fire') {
    return (
      <div className="howto-context">
        <h3>Chapter II � The First Fire</h3>
        <p>Craft a stone axe, raise a campfire, and cook raw meat over it.</p>
        <p className="howto-next">Press C ? Tools ? stone axe, then B ? Campfire.</p>
      </div>
    );
  }
  // The Stranger
  if (q && q.id === 'q_washed_ashore') {
    return (
      <div className="howto-context">
        <h3>Chapter I � The Stranger</h3>
        <p>Gather 10 Wood and 6 Plant Fiber to start your journey.</p>
        <p className="howto-next">Approach trees and bushes and press E to gather.</p>
      </div>
    );
  }
  // Generic stage-based guidance when no quest matches
  if (!founded) {
    return (
      <div className="howto-context">
        <h3>Found Your Realm</h3>
        <p>Press B ? place a Town Hall. Citizens, taxes and armies follow.</p>
      </div>
    );
  }
  if (stage >= 5) {
    return (
      <div className="howto-context">
        <h3>Kingdom Rank Reached</h3>
        <p>Your realm is a Kingdom. Control 40% of the realm and prepare for coronation.</p>
      </div>
    );
  }
  return null;
}

export default function HowTo({ onBack }: HowToProps): JSX.Element {
  return (
    <div className="panel howto-panel">
      <h2>How to Survive & Rise</h2>
      <div className="howto-grid">
        <div><b>Keyboard</b><p>WASD/Arrows move � Mouse click attack � E gather � Shift sprint � Space dodge � Right-click block � Wheel/+/-/Z/X camera zoom</p></div>
        <div><b>Panels</b><p>I Inventory � C Crafting � B Build � M Map � J Journal � K Kingdom � P Skills � ESC Pause</p></div>
        <div><b>Loop</b><p>Gather ? Craft ? Fight ? Loot ? Recruit ? Build ? Protect ? Expand ? Crown</p></div>
        <div><b>Survival</b><p>Stay fed & watered. Nights are darker and hungrier. Craft torches and campfires.</p></div>
        <div><b>Your realm</b><p>Place a Town Hall to found your settlement. Huts house people, farms feed them.</p></div>
        <div><b>Progression</b><p>Combat grants XP; practice grows professions. Spend points in the skill tree (P).</p></div>
      </div>
      <div className="howto-context-wrap">{contextTip()}</div>
      {onBack && <button className="btn btn-menu btn-small" onClick={onBack}>BACK</button>}
    </div>
  );
}

interface CreditsInfoProps {
  onBack?: () => void;
}

export function Credits({ onBack }: CreditsInfoProps): JSX.Element {
  return (
    <div className="panel credits-panel">
      <h2>Credits</h2>
      <p>A solo-built kingdom adventure.</p>
      <p>All art, audio and music are <b>procedurally generated in-browser</b> � no stock assets.</p>
      <p>Built with React, Vite, Phaser & WebAudio.</p>
      {onBack && <button className="btn btn-menu btn-small" onClick={onBack}>BACK</button>}
    </div>
  );
}