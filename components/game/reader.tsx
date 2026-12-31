import { ABILITIES, type Card } from '@/lib/game/cards';

import { AbilityMark } from './icons';
import { FullCard } from './game-card';
import { GameButton } from './button';
import { cn } from '@/lib/utils';

/**
 * The facts panel. It always says what to do next, and prints the whole card
 * that is selected.
 */
export function Reader({
  card,
  active,
  advice,
  matchUp,
  onPlay,
  className
}: {
  card: Card | null;
  /** Its ability can still do something: it is in hand, or it lasts. */
  active: boolean;
  advice: string;
  matchUp: string;
  /** Set when the selected card can be played without a target. */
  onPlay: (() => void) | null;
  className?: string;
}) {
  return (
    <section
      aria-label='Card facts'
      className={cn(
        'bg-panel border-plate text-plate flex items-center gap-3 rounded-lg border-2 px-3 py-2 lg:flex-col lg:items-stretch lg:p-3.5',
        className
      )}
    >
      <div className='min-w-0 grow lg:grow-0'>
        {card ? (
          <p className='truncate font-extrabold lg:hidden'>{card.name}</p>
        ) : null}
        <p className='leading-snug font-bold lg:text-lg'>{advice}</p>
        {card?.ability && active ? (
          <p className='text-sm leading-snug lg:hidden'>
            <AbilityMark ability={card.ability} className='mr-1 py-0' />
            {ABILITIES[card.ability].text}
          </p>
        ) : null}
        {card ? null : (
          <p className='lg:border-plate text-sm leading-snug lg:mt-3 lg:border-t-[6px] lg:pt-2.5 lg:text-base'>
            {matchUp}
          </p>
        )}
      </div>
      {onPlay ? (
        <GameButton className='shrink-0 max-lg:px-4' onClick={onPlay}>
          Play it
        </GameButton>
      ) : null}
      {card ? (
        <div className='max-lg:hidden'>
          <FullCard card={card} />
        </div>
      ) : null}
    </section>
  );
}
