'use client';

import { GameButton } from './button';
import type { Player } from '@/lib/game/rules';
import { hostMatch } from '@/app/(game)/actions';
import { useTransition } from 'react';

/** Starts a live match and opens the page with its code. */
export function HostButton({
  player,
  className
}: {
  player: Player;
  className?: string;
}) {
  const [hosting, startHosting] = useTransition();
  return (
    <GameButton
      className={className}
      disabled={hosting}
      onClick={() => startHosting(() => hostMatch(player))}
    >
      {hosting ? 'Making your game...' : 'Play a friend'}
    </GameButton>
  );
}
