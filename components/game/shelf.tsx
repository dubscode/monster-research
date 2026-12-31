'use client';

import { type MonsterType, TYPES, TYPE_INFO } from '@/lib/game/cards';

import { CerealBox } from './cereal-box';
import { cn } from '@/lib/utils';

/** Five decks as five cereal boxes. Choosing one turns it face-out. */
export function Shelf({
  chosen,
  onChoose,
  className
}: {
  chosen: MonsterType;
  onChoose: (type: MonsterType) => void;
  className?: string;
}) {
  return (
    <fieldset className='min-w-0'>
      <legend className='sr-only'>Pick your deck</legend>
      <div className={cn('flex items-stretch gap-1.5 sm:gap-3', className)}>
        {TYPES.map((type) => (
          <label
            key={type}
            className={cn(
              'has-focus-visible:outline-plate ease-snap relative min-w-0 basis-0 cursor-pointer rounded-md outline-offset-4 transition-[flex-grow,transform] duration-300 has-focus-visible:outline-4 motion-reduce:transition-none',
              type === chosen
                ? 'grow-[5.2] sm:grow-[2.6]'
                : 'grow hover:-translate-y-2'
            )}
          >
            <input
              type='radio'
              name='deck'
              value={type}
              checked={type === chosen}
              onChange={() => onChoose(type)}
              aria-label={`${TYPE_INFO[type].name} deck. ${TYPE_INFO[type].plan}`}
              className='absolute inset-0 size-full cursor-pointer opacity-0'
            />
            <CerealBox type={type} chosen={type === chosen} />
          </label>
        ))}
      </div>
      <div aria-hidden className='bg-plate h-3 rounded-b-sm' />
    </fieldset>
  );
}

/**
 * The row under the shelf. On a wide screen the actions stand right below the
 * chosen box, and the rest goes to the side with more room.
 */
export function UnderShelf({
  chosen,
  side,
  children
}: {
  chosen: MonsterType;
  side: React.ReactNode;
  children: React.ReactNode;
}) {
  const before = TYPES.indexOf(chosen);
  const leftIsWider = before >= TYPES.length / 2 - 0.5;
  // The shelf shares its width as 1 part for each side and 2.6 for the front.
  const part = '(100% - 3rem) / 6.6';
  return (
    <div
      className='mt-4 grid gap-y-4 lg:grid-cols-(--under)'
      style={
        {
          '--under': `calc((${part} + 0.75rem) * ${before}) calc(${part} * 2.6) 1fr`
        } as React.CSSProperties
      }
    >
      <div className='grid grid-cols-2 content-start gap-2 lg:col-start-2 lg:row-start-1'>
        {children}
      </div>
      <div
        className={cn(
          'grid content-start gap-2 lg:row-start-1',
          leftIsWider ? 'lg:col-start-1 lg:pr-6' : 'lg:col-start-3 lg:pl-6'
        )}
      >
        {side}
      </div>
    </div>
  );
}

export function PlayerName({
  name,
  onShuffle
}: {
  name: string;
  onShuffle: () => void;
}) {
  return (
    <p className='flex flex-wrap items-center gap-x-2 text-base'>
      <span>
        You play as <strong className='font-extrabold'>{name}</strong>
      </span>
      <button
        type='button'
        onClick={onShuffle}
        className='min-h-11 px-1 font-bold underline decoration-2 underline-offset-4'
      >
        New name
      </button>
    </p>
  );
}
