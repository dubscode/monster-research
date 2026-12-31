import { ABILITIES, type Card } from '@/lib/game/cards';
import { AbilityIcon, AbilityMark, TypeIcon } from './icons';
import { Heart, Sword } from 'lucide-react';

import Image from 'next/image';
import { cn } from '@/lib/utils';

export function cardArt(id: string) {
  return `/cards/${id}.webp`;
}

/** One sentence that says the whole card, for screen readers. */
export function describeCard(card: Card) {
  const ability = card.ability
    ? ` ${ABILITIES[card.ability].name}: ${ABILITIES[card.ability].text}`
    : '';
  return `${card.name}. Costs ${card.cost} energy. ${card.power} power, ${card.health} health.${ability}`;
}

export function PowerHealth({
  power,
  health,
  hurt = false,
  className,
  ...props
}: {
  power: number;
  health: number;
  hurt?: boolean;
} & React.ComponentProps<'span'>) {
  return (
    <span
      {...props}
      className={cn(
        'font-display flex items-center justify-between leading-none',
        className
      )}
    >
      <span className='flex items-center gap-[0.15em]'>
        <Sword aria-hidden strokeWidth={3} className='size-[0.8em]' />
        {power}
      </span>
      <span
        className={cn(
          'flex items-center gap-[0.15em]',
          hurt && 'bg-panel text-hurt -mx-[0.2em] rounded-[0.2em] px-[0.2em]'
        )}
      >
        {health}
        <Heart aria-hidden fill='currentColor' className='size-[0.8em]' />
      </span>
    </span>
  );
}

/**
 * A small card for a hand. The full text shows when a player selects it.
 * It is only a picture: put `describeCard` next to it for screen readers.
 */
export function HandCard({
  card,
  playable
}: {
  card: Card;
  playable: boolean;
}) {
  return (
    <span
      aria-hidden
      data-ink={card.type}
      className='border-plate text-plate relative block overflow-hidden rounded-lg border-2 bg-(--ink)'
    >
      <span className='relative block aspect-square'>
        <Image
          src={cardArt(card.id)}
          alt=''
          fill
          loading='eager'
          sizes='170px'
          className='object-cover'
        />
        <Cost value={card.cost} lit={playable} />
        {card.ability ? (
          <span className='bg-plate text-panel absolute bottom-1 left-1 grid size-6 place-items-center rounded-sm'>
            <AbilityIcon ability={card.ability} className='size-4' />
          </span>
        ) : null}
      </span>
      <PowerHealth
        power={card.power}
        health={card.health}
        className='px-1.5 py-1.5 text-base max-lg:flex-col max-lg:items-start max-lg:gap-0.5 max-lg:py-1 max-lg:text-[0.9375rem]'
      />
    </span>
  );
}

function Cost({ value, lit }: { value: number; lit: boolean }) {
  return (
    <span
      className={cn(
        'border-plate font-display absolute top-1 left-1 grid size-7 place-items-center rounded-full border-2 text-sm leading-none',
        lit ? 'bg-storm text-plate' : 'bg-panel text-plate'
      )}
    >
      {value}
    </span>
  );
}

/** The whole card, as printed: art, numbers, ability and its one funny line. */
export function FullCard({ card }: { card: Card }) {
  return (
    <article
      data-ink={card.type}
      className='border-plate bg-panel text-plate flex flex-col overflow-hidden rounded-xl border-2'
    >
      <div className='border-plate relative aspect-square border-b-2'>
        <Image
          src={cardArt(card.id)}
          alt=''
          fill
          sizes='(min-width: 1024px) 300px, 45vw'
          className='object-cover'
        />
        <Cost value={card.cost} lit />
        {card.legendary ? (
          <span className='bg-storm border-plate absolute top-1.5 right-1.5 rounded-sm border-2 px-1.5 py-0.5 text-xs font-extrabold'>
            Legendary
          </span>
        ) : null}
      </div>
      <PowerHealth
        power={card.power}
        health={card.health}
        className='border-plate border-b-2 bg-(--ink) px-3 py-2 text-xl'
      />
      <div className='flex grow flex-col gap-1.5 p-3'>
        <h3 className='flex items-start gap-1.5 text-base leading-tight font-extrabold text-balance'>
          <TypeIcon type={card.type} className='mt-0.5 size-4 shrink-0' />
          {card.name}
        </h3>
        {card.ability ? (
          <p className='text-sm leading-snug'>
            <AbilityMark ability={card.ability} className='mr-1.5' />
            {ABILITIES[card.ability].text}
          </p>
        ) : null}
        <p className='mt-auto pt-1 text-sm leading-snug text-pretty italic'>
          {card.line}
        </p>
      </div>
    </article>
  );
}
