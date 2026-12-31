import { ArrowRight, Heart, Layers, Square } from 'lucide-react';

import type { Floater } from './battle';
import { Floaters } from './monster-tile';
import type { FoeView, OwnView } from '@/lib/game/rules';
import type { Reactions } from '@/lib/game/reactions';
import { TypeIcon } from './icons';
import { cn } from '@/lib/utils';

/** An empty deck hurts, so a phone warns when it gets this low. */
const LOW_DECK = 4;

function Count({
  icon: Icon,
  value,
  label,
  className
}: {
  icon: typeof Layers;
  value: number;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'flex items-center gap-1 font-extrabold whitespace-nowrap tabular-nums',
        className
      )}
    >
      <Icon aria-hidden strokeWidth={2.5} className='size-4 shrink-0' />
      {value} {label}
    </span>
  );
}

/** Energy as coins, the same coin that prints the cost on a card. */
function Coins({ energy, max }: { energy: number; max: number }) {
  const slots = Math.max(energy, max);
  return (
    <span className='flex items-center gap-1'>
      <span className='sr-only'>{`${energy} of ${max} energy`}</span>
      <span
        aria-hidden
        className='flex items-center gap-1 text-sm font-extrabold tabular-nums lg:hidden'
      >
        <span className='border-plate bg-storm size-3.5 rounded-full border-2' />
        {energy}/{max}
      </span>
      {Array.from({ length: slots }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className={cn(
            'border-plate size-[1.15rem] rounded-full border-2 max-lg:hidden',
            index < energy ? 'bg-storm' : 'bg-plate/25'
          )}
        />
      ))}
    </span>
  );
}

export function PlayerBar({
  side,
  spot,
  hand,
  reaction,
  floaters,
  aim,
  onPick,
  children,
  className
}: {
  side: OwnView | FoeView;
  spot: 'you' | 'foe';
  hand?: number;
  reaction?: Reactions[0];
  floaters: Floater[];
  /** Set when the selection can hit this player: the hearts left after it. */
  aim?: number | null;
  onPick?: () => void;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      data-spot={spot}
      aria-label={spot === 'you' ? 'You' : side.name}
      className={cn(
        'bg-panel border-plate text-plate relative flex min-h-9 items-center gap-x-3 rounded-lg border-2 px-2.5 py-0.5 lg:flex-col lg:items-start lg:gap-y-2 lg:p-3',
        aim != null && 'aim-mark',
        className
      )}
    >
      <span className='flex min-w-0 items-center gap-1.5 text-sm leading-tight font-extrabold lg:text-base'>
        <TypeIcon type={side.deck} className='size-4 shrink-0 lg:size-5' />
        <span className={cn('truncate', spot === 'you' && 'max-lg:sr-only')}>
          {side.name}
        </span>
      </span>
      <span
        className={cn(
          'font-display flex items-center gap-1 text-2xl leading-none lg:text-4xl',
          side.hearts <= 5 && 'text-hurt',
          spot === 'foe' && 'max-lg:ml-auto'
        )}
      >
        <Heart aria-hidden fill='currentColor' className='size-[0.85em]' />
        {side.hearts}
        <span className='sr-only'> hearts</span>
      </span>
      <Coins energy={side.energy} max={side.maxEnergy} />
      <span className='flex items-center gap-3 text-sm max-lg:grow lg:w-full'>
        {hand === undefined ? null : (
          <Count icon={Square} value={hand} label='in hand' />
        )}
        <Count
          icon={Layers}
          value={side.drawCount}
          label='left'
          className={cn(side.drawCount > LOW_DECK && 'max-lg:sr-only')}
        />
        <span className='ml-auto flex items-center'>{children}</span>
      </span>
      {aim != null ? (
        <button
          type='button'
          onClick={onPick}
          className='bg-plate text-panel font-display absolute -inset-0.5 z-10 flex items-center justify-center gap-x-4 rounded-lg px-3 text-base leading-tight lg:flex-col lg:gap-y-2 lg:text-xl'
        >
          <span>Hit {side.name}</span>
          <span className='flex items-center gap-1.5'>
            <Heart aria-hidden fill='currentColor' className='size-[0.9em]' />
            {side.hearts}
            <ArrowRight
              aria-label='to'
              strokeWidth={4}
              className='size-[0.9em]'
            />
            {aim}
          </span>
        </button>
      ) : null}
      {reaction ? (
        <span
          key={reaction.n}
          className={cn(
            'bg-plate text-panel animate-speech pointer-events-none absolute left-3 z-30 rounded-lg px-3 py-2 text-base font-extrabold',
            spot === 'foe' ? 'top-full mt-2' : 'bottom-full mb-2'
          )}
        >
          {reaction.text}
        </span>
      ) : null}
      <Floaters floaters={floaters} />
    </section>
  );
}
