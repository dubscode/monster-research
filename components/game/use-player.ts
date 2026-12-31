'use client';

import { type MonsterType, isMonsterType } from '@/lib/game/cards';
import { isPlayerName, randomName } from '@/lib/game/names';
import { useEffect, useSyncExternalStore } from 'react';

import type { Player } from '@/lib/game/rules';

const KEY = 'monster-player';
const FALLBACK: Player = { name: 'Captain Wobble', deck: 'storm' };

let current: Player | null = null;
const listeners = new Set<() => void>();

function readSaved(): Player | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!isPlayerName(saved?.name) || !isMonsterType(saved?.deck)) return null;
    return { name: saved.name, deck: saved.deck };
  } catch {
    return null;
  }
}

function read(): Player {
  return (current ??= readSaved() ?? FALLBACK);
}

function write(player: Player) {
  current = player;
  try {
    localStorage.setItem(KEY, JSON.stringify(player));
  } catch {
    // Private windows can refuse storage. The choice then lasts for this visit.
  }
  for (const notify of listeners) notify();
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

const chooseDeck = (deck: MonsterType) => write({ ...read(), deck });
const shuffleName = () => write({ ...read(), name: randomName() });

/** The made-up name and deck, kept on this device only. */
export function usePlayer() {
  const player = useSyncExternalStore(subscribe, read, () => FALLBACK);

  useEffect(() => {
    if (read() === FALLBACK) shuffleName();
  }, []);

  return { player, chooseDeck, shuffleName };
}
