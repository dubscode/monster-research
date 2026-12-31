'use client';

import { Check, Copy } from 'lucide-react';

import { CerealBox } from './cereal-box';
import { GameButton } from './button';
import { GamePage } from './game-page';
import { usePlayer } from './use-player';
import { useState } from 'react';

/** Shown to the host until a friend joins. The code is the whole page. */
export function WaitingRoom({
  code,
  problem
}: {
  code: string;
  problem: string | null;
}) {
  const { player } = usePlayer();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(`${location.origin}/join/${code}`);
    setCopied(true);
  };
  return (
    <GamePage
      ink={player.deck}
      className='grid content-start gap-x-10 lg:grid-cols-[1fr_20rem]'
    >
      <div>
        <h1 className='font-display text-3xl leading-tight text-balance sm:text-5xl'>
          Give your friend this code
        </h1>
        <p className='bg-panel border-plate font-display mt-6 rounded-xl border-2 px-4 py-8 text-center text-[clamp(2.75rem,13vw,6.5rem)] leading-none tabular-nums'>
          <span className='sr-only'>{code.split('').join(' ')}</span>
          <span aria-hidden>
            {code.slice(0, 3)} {code.slice(3)}
          </span>
        </p>
        <div className='mt-6 flex flex-wrap items-center gap-x-6 gap-y-3'>
          <GameButton onClick={copy}>
            {copied ? (
              <Check aria-hidden strokeWidth={3} className='size-5' />
            ) : (
              <Copy aria-hidden strokeWidth={2.5} className='size-5' />
            )}
            {copied ? 'Link copied' : 'Copy a link'}
          </GameButton>
          <p role='status' className='text-lg font-bold'>
            {problem ?? 'Waiting for your friend. The match starts by itself.'}
          </p>
        </div>
        <p className='mt-6 max-w-[55ch] text-lg'>
          They open monster-research.com, type the code, and pick a box. Keep
          this page open.
        </p>
      </div>
      <div className='h-[27rem] max-lg:hidden'>
        <CerealBox type={player.deck} chosen />
      </div>
    </GamePage>
  );
}
