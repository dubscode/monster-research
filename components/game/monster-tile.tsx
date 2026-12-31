import type { BoardMonster, Floater } from './battle';
import { AbilityIcon } from './icons';
import Image from 'next/image';
import { PowerHealth, cardArt } from './game-card';
import { cn } from '@/lib/utils';
import type { Aim } from './choices';
import { getCard } from '@/lib/game/cards';

export function Floaters({ floaters }: { floaters: Floater[] }) {
  return floaters.map(({ n, text, good, delay }) => (
    <span
      key={n}
      aria-hidden
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        'border-plate font-display animate-floater pointer-events-none absolute top-1/3 left-1/2 z-30 rounded-lg border-2 px-2 py-1 text-xl leading-none whitespace-nowrap',
        good ? 'bg-wild text-plate' : 'bg-hurt text-panel'
      )}
    >
      {text}
    </span>
  ));
}

function stateWord(monster: BoardMonster, side: 'you' | 'foe', live: boolean) {
  if (monster.fallen) return null;
  if (monster.napping) return 'Asleep';
  if (side === 'foe' || !live) return null;
  return monster.ready ? 'Ready' : 'Resting';
}

export function MonsterTile({
  monster,
  side,
  live,
  selected,
  aim,
  floaters,
  onPick
}: {
  monster: BoardMonster;
  side: 'you' | 'foe';
  /** It is your turn, so ready and resting mean something. */
  live: boolean;
  selected: boolean;
  /** Set when the selected card can hit this monster: what the hit does. */
  aim: Aim | null;
  floaters: Floater[];
  onPick: () => void;
}) {
  const card = getCard(monster.card);
  const state = stateWord(monster, side, live);
  const guard = card.ability === 'guard';
  const facts = [
    aim
      ? `Pick ${[card.name, aim.hit, aim.back].filter(Boolean).join(', ')}.`
      : `${card.name}.`,
    `${monster.power} power, ${monster.health} health.`,
    guard ? 'Guard.' : '',
    monster.bubble ? 'Has a bubble.' : '',
    state ? `${state}.` : ''
  ];
  return (
    <li
      data-spot={monster.uid}
      aria-hidden={monster.fallen}
      className={cn(
        'relative w-(--card) shrink-0',
        monster.fallen && 'animate-fall',
        floaters.length > 0 && 'z-10'
      )}
    >
      <button
        type='button'
        data-ink={card.type}
        aria-pressed={selected}
        disabled={monster.fallen}
        onClick={onPick}
        className={cn(
          'border-plate text-plate animate-snap-in block w-full rounded-lg border-2 bg-(--ink) text-left transition-transform duration-200 motion-reduce:animate-none motion-reduce:transition-none',
          selected &&
            'outline-4 outline-offset-2 outline-(--color-plate) lg:-translate-y-2',
          aim && 'aim-mark'
        )}
      >
        <span className='sr-only'>{facts.filter(Boolean).join(' ')}</span>
        <span
          aria-hidden
          className='relative block aspect-square overflow-hidden rounded-t-[0.35rem]'
        >
          <Image
            src={cardArt(card.id)}
            alt=''
            fill
            loading='eager'
            sizes='170px'
            className={cn('object-cover', monster.napping && 'grayscale')}
          />
          {monster.bubble ? (
            <span className='border-panel absolute inset-1 rounded-full border-4' />
          ) : null}
          {guard ? (
            <span className='bg-plate text-panel absolute top-1 left-1 grid size-7 place-items-center rounded-sm'>
              <AbilityIcon ability='guard' className='size-5' />
            </span>
          ) : null}
          {aim ? (
            <span className='bg-plate text-panel absolute inset-x-0 bottom-0 text-center'>
              <span className='font-display block py-1 text-sm leading-none lg:text-xl'>
                {aim.hit}
              </span>
              {aim.back ? (
                <span className='bg-panel text-plate block py-0.5 text-xs leading-tight font-extrabold lg:text-sm'>
                  {aim.back}
                </span>
              ) : null}
            </span>
          ) : state ? (
            <span
              className={cn(
                'absolute inset-x-0 bottom-0 py-0.5 text-center text-xs leading-tight font-extrabold lg:text-sm',
                state === 'Ready'
                  ? 'bg-plate text-storm'
                  : 'bg-panel text-plate'
              )}
            >
              {state}
            </span>
          ) : null}
        </span>
        <PowerHealth
          aria-hidden
          power={monster.power}
          health={monster.health}
          hurt={monster.health < card.health}
          className='px-[8%] py-1 text-[clamp(1rem,calc(var(--card)*0.17),1.6rem)]'
        />
      </button>
      <Floaters floaters={floaters} />
    </li>
  );
}
