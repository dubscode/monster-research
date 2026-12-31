'use client';

import { GameButton } from '@/components/game/button';
import { GamePage } from '@/components/game/game-page';

export default function GameError({ retry }: { retry: () => void }) {
  return (
    <GamePage ink='candy'>
      <h1 className='font-display text-3xl leading-tight text-balance sm:text-5xl'>
        Oops, that box was empty
      </h1>
      <p className='mt-4 mb-6 max-w-[50ch] text-lg'>
        Something went wrong on our side. A live match is saved, so you can pick
        up where you left off.
      </p>
      <GameButton onClick={retry}>Try again</GameButton>
    </GamePage>
  );
}
