'use client';

import { PlayerName, Shelf, UnderShelf } from './shelf';
import { useState, useTransition } from 'react';

import { GameButton } from './button';
import { GamePage } from './game-page';
import type { Player } from '@/lib/game/rules';
import { TYPE_INFO } from '@/lib/game/cards';
import { enterMatch } from '@/app/(game)/actions';
import { matchUpText } from './choices';
import { usePlayer } from './use-player';

export function JoinMatch({ code, host }: { code: string; host: Player }) {
  const { player, chooseDeck, shuffleName } = usePlayer();
  const [joining, startJoining] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <GamePage ink={player.deck}>
      <h1 className='font-display text-[clamp(1.75rem,5.2vw,3.5rem)] leading-[1.05] text-balance'>
        {host.name} picked {TYPE_INFO[host.deck].name}. Your turn!
      </h1>
      <p className='mt-2 mb-4 text-lg font-bold sm:mb-6'>
        {matchUpText(player.deck, host.deck)}
      </p>
      <Shelf
        chosen={player.deck}
        onChoose={chooseDeck}
        className='h-[20rem] sm:h-[27rem]'
      />
      <UnderShelf
        chosen={player.deck}
        side={<PlayerName name={player.name} onShuffle={shuffleName} />}
      >
        <GameButton
          className='col-span-2'
          disabled={joining}
          onClick={() =>
            startJoining(async () => {
              const result = await enterMatch(code, player);
              setError(result.error);
            })
          }
        >
          {joining ? 'Joining...' : 'Start the match'}
        </GameButton>
      </UnderShelf>
      <p role='alert' className='mt-3 text-lg font-extrabold empty:hidden'>
        {error}
      </p>
    </GamePage>
  );
}
