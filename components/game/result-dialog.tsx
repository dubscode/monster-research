'use client';

import { type RefObject, useEffect } from 'react';

import type { GameView } from '@/lib/game/rules';
import Image from 'next/image';
import { TypeIcon } from './icons';
import { cardArt } from './game-card';
import { lastHit } from './battle';

const PIECES = Array.from({ length: 18 }, (_, index) => ({
  left: `${(index * 37) % 97}%`,
  delay: `${(index * 130) % 900}ms`,
  size: 28 + ((index * 17) % 30)
}));

function explain({ result, you, foe }: GameView, finisher?: string) {
  const loser = result === 'won' ? foe : you;
  if (loser.hearts > 0) {
    return result === 'won' ? `${foe.name} left the match.` : 'You left early.';
  }
  if (finisher) return `${finisher} landed the last hit.`;
  return result === 'won'
    ? `${foe.name} ran out of cards.`
    : 'You ran out of cards.';
}

/** The end of a match. A win pours your own cereal over the screen. */
export function ResultDialog({
  ref,
  view,
  children
}: {
  ref: RefObject<HTMLDialogElement | null>;
  view: GameView;
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Leave the last hit on screen for a moment before the result covers it.
    const timer = setTimeout(() => ref.current?.showModal(), 1100);
    return () => clearTimeout(timer);
  }, [ref]);

  const { result, you } = view;
  const finisher = lastHit(view);

  return (
    <dialog
      ref={ref}
      data-ink={you.deck}
      aria-labelledby='result-title'
      className='font-label text-plate backdrop:bg-plate/60 h-dvh max-h-none w-screen max-w-none place-items-center overflow-hidden bg-transparent open:grid'
    >
      {result === 'won' ? (
        <div
          aria-hidden
          className='pointer-events-none absolute inset-0 motion-reduce:hidden'
        >
          {PIECES.map(({ left, delay, size }) => (
            <span
              key={left + delay}
              className='animate-pour absolute top-0'
              style={{ left, animationDelay: delay }}
            >
              <span
                className='border-plate grid place-items-center rounded-full border-2 bg-(--ink)'
                style={{ width: size, height: size }}
              >
                <TypeIcon type={you.deck} className='size-3/5' />
              </span>
            </span>
          ))}
        </div>
      ) : null}
      <div className='animate-snap-in border-plate relative w-[min(26rem,calc(100vw-2rem))] overflow-hidden rounded-xl border-2 bg-(--ink) motion-reduce:animate-none'>
        {finisher ? (
          <div className='border-plate relative h-[min(15rem,32dvh)] border-b-2'>
            <Image
              src={cardArt(finisher.id)}
              alt=''
              fill
              sizes='416px'
              className='object-cover'
            />
          </div>
        ) : null}
        <div className='px-6 pt-5 pb-5'>
          <h2
            id='result-title'
            className='font-display text-5xl leading-none text-balance'
          >
            {result === 'won' ? 'You won!' : 'Good try!'}
          </h2>
          <p className='mt-2 text-lg leading-snug'>
            {explain(view, finisher?.name)}
          </p>
        </div>
        <div className='bg-panel border-plate grid gap-2 border-t-2 p-5'>
          {children}
        </div>
      </div>
    </dialog>
  );
}
