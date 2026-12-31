'use client';

import { AbilityList, Steps, TypeWheel } from './how-to-play';
import { PlayerName, Shelf, UnderShelf } from './shelf';
import { TYPE_INFO, deckCards } from '@/lib/game/cards';
import { useState } from 'react';

import { FullCard } from './game-card';
import { GameButton } from './button';
import { GamePage } from './game-page';
import { HostButton } from './host-button';
import Link from 'next/link';
import type { Level } from '@/lib/game/computer';
import type { Player } from '@/lib/game/rules';
import { useRouter } from 'next/navigation';
import { usePlayer } from './use-player';

const soloLink = ({ name, deck }: Player, level: Level) =>
  `/play?${new URLSearchParams({ name, deck, level })}`;

export function Home() {
  const { player, chooseDeck, shuffleName } = usePlayer();
  const { name, cereal, plan } = TYPE_INFO[player.deck];

  return (
    <GamePage ink={player.deck}>
      <h1 className='font-display pb-4 text-[clamp(1.75rem,5.2vw,3.5rem)] leading-[1.05] text-balance sm:pb-6'>
        <span className='block sm:inline'>Pick a box.</span> Beat your friend.
      </h1>
      <Shelf
        chosen={player.deck}
        onChoose={chooseDeck}
        className='h-[20rem] sm:h-[31rem]'
      />
      <PlayPanel player={player} onShuffle={shuffleName} />

      <section className='mt-16'>
        <h2 className='font-display text-3xl leading-tight sm:text-4xl'>
          What&rsquo;s inside {name} {cereal}
        </h2>
        <p className='mt-2 mb-6 max-w-[60ch] text-lg'>
          {plan} Most of these come twice, for 20 cards in all.
        </p>
        <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4'>
          {deckCards(player.deck).map((card) => (
            <li key={card.id} className='grid'>
              <FullCard card={card} />
            </li>
          ))}
        </ul>
      </section>

      <section className='bg-panel border-plate mt-16 rounded-xl border-2 p-5 sm:p-8'>
        <h2 className='font-display text-3xl leading-tight sm:text-4xl'>
          How to play
        </h2>
        <div className='border-plate mt-4 border-t-[10px] pt-6'>
          <Steps />
        </div>
        <div className='mt-10 grid gap-10 lg:grid-cols-2'>
          <div>
            <h3 className='border-plate mb-4 border-b-4 pb-2 text-xl font-extrabold'>
              Which type beats which
            </h3>
            <TypeWheel />
            <p className='mt-3'>
              Attack a type you beat for a super hit: 1 extra damage.
            </p>
          </div>
          <div>
            <h3 className='border-plate mb-2 border-b-4 pb-2 text-xl font-extrabold'>
              The 8 abilities
            </h3>
            <AbilityList />
          </div>
        </div>
      </section>
    </GamePage>
  );
}

function PlayPanel({
  player,
  onShuffle
}: {
  player: Player;
  onShuffle: () => void;
}) {
  return (
    <UnderShelf
      chosen={player.deck}
      side={
        <>
          <PlayerName name={player.name} onShuffle={onShuffle} />
          <CodeForm />
        </>
      }
    >
      <HostButton player={player} className='col-span-2' />
      <GameButton look='plain' asChild className='px-3'>
        <Link href={soloLink(player, 'easy')}>Easy computer</Link>
      </GameButton>
      <GameButton look='plain' asChild className='px-3'>
        <Link href={soloLink(player, 'tricky')}>Tricky computer</Link>
      </GameButton>
      <GameButton look='plain' asChild className='col-span-2'>
        <Link href='/learn'>First time? Practice with tips</Link>
      </GameButton>
    </UnderShelf>
  );
}

function CodeForm() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const ready = code.length === 6;
  return (
    <form
      className='flex max-w-sm items-end gap-2'
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) router.push(`/join/${code}`);
      }}
    >
      <label className='grid min-w-0 grow gap-1 font-bold'>
        <span className='text-sm'>Got a game code?</span>
        <input
          inputMode='numeric'
          autoComplete='off'
          pattern='[0-9]{6}'
          maxLength={6}
          placeholder='6 numbers'
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
          className='border-plate bg-panel placeholder:text-plate/65 focus-visible:outline-plate h-12 w-full min-w-0 rounded-lg border-2 px-3 text-lg font-extrabold tabular-nums outline-offset-2 focus-visible:outline-4'
        />
      </label>
      <GameButton look='plain' type='submit' disabled={!ready}>
        Join
      </GameButton>
    </form>
  );
}
