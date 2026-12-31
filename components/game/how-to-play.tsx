import {
  ABILITIES,
  type Ability,
  TYPES,
  TYPE_INFO,
  beats
} from '@/lib/game/cards';
import { AbilityMark, TypeIcon } from './icons';
import { ArrowRight } from 'lucide-react';

const STEPS = [
  {
    title: 'Pay energy to play a monster',
    text: 'You get 1 more energy every turn. The number on a card is its cost.'
  },
  {
    title: 'Let it rest, then attack',
    text: 'A new monster waits one turn. After that it can attack once each turn.'
  },
  {
    title: 'Hit monsters or hit the player',
    text: 'When two monsters fight, both get hurt. Damage stays on them.'
  },
  {
    title: 'Get their hearts to 0',
    text: 'You both start with 20 hearts. First one out of hearts loses.'
  }
];

export function Steps() {
  return (
    <ol className='grid gap-x-8 gap-y-5 sm:grid-cols-2'>
      {STEPS.map(({ title, text }, index) => (
        <li key={title} className='flex gap-3'>
          <span className='font-display bg-plate text-panel grid size-9 shrink-0 place-items-center rounded-full text-lg leading-none'>
            {index + 1}
          </span>
          <span>
            <strong className='block text-lg leading-snug font-extrabold'>
              {title}
            </strong>
            {text}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function TypeWheel() {
  return (
    <ul className='grid gap-1.5'>
      {TYPES.map((type) => {
        const loser = TYPES.find((other) => beats(type, other))!;
        return (
          <li
            key={type}
            className='grid grid-cols-2 items-stretch sm:grid-cols-[1fr_1fr_1.6fr]'
          >
            <span
              data-ink={type}
              className='flex items-center gap-2 bg-(--ink) px-3 py-2.5 font-extrabold'
            >
              <TypeIcon type={type} className='size-5 shrink-0' />
              {TYPE_INFO[type].name}
              <ArrowRight
                aria-label='beats'
                role='img'
                strokeWidth={3}
                className='ml-auto size-5 shrink-0'
              />
            </span>
            <span
              data-ink={loser}
              className='flex items-center gap-2 bg-(--ink) px-3 py-2.5 font-extrabold'
            >
              <TypeIcon type={loser} className='size-5 shrink-0' />
              {TYPE_INFO[loser].name}
            </span>
            <span className='bg-panel col-span-2 px-3 py-2 sm:col-span-1'>
              {TYPE_INFO[type].beatsBecause}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function AbilityList() {
  return (
    <dl className='divide-plate/25 divide-y'>
      {(Object.keys(ABILITIES) as Ability[]).map((ability) => (
        <div
          key={ability}
          className='grid grid-cols-[6rem_1fr] items-baseline gap-3 py-2'
        >
          <dt>
            <AbilityMark ability={ability} />
          </dt>
          <dd className='leading-snug'>{ABILITIES[ability].text}</dd>
        </div>
      ))}
    </dl>
  );
}
