'use client';

import {
  type Game,
  type Move,
  type Player,
  applyMove,
  createGame,
  viewFor
} from '@/lib/game/rules';
import { type Level, pickMove } from '@/lib/game/computer';
import { useEffect, useMemo, useState } from 'react';

import { Board } from './board';
import { GameButton } from './button';
import { HostButton } from './host-button';
import { LESSON_HEARTS } from './choices';
import Link from 'next/link';
import { X } from 'lucide-react';
import { seededRandom } from '@/lib/game/random';
import { usePlayer } from './use-player';

const THINKING_MS = 1300;

/** A match against the computer. It runs in the browser on the same rules. */
export function SoloMatch({
  you,
  foe,
  level,
  seed,
  lesson = false
}: {
  you: Player;
  foe: Player;
  level: Level;
  /** From the server, so both renders shuffle the same way. */
  seed: number;
  lesson?: boolean;
}) {
  const { player } = usePlayer();
  const deal = (from: number): Game => {
    const random = seededRandom(from);
    const youStart = lesson || random() < 0.5;
    const game = createGame([you, foe], youStart ? 0 : 1, random);
    if (lesson) game.sides[1].hearts = LESSON_HEARTS;
    return game;
  };
  const [{ game, round }, setMatch] = useState(() => ({
    game: deal(seed),
    round: 1
  }));
  const view = useMemo(() => viewFor(game, 0), [game]);

  const setGame = (next: Game) => setMatch({ game: next, round });
  const again = () =>
    setMatch({
      game: deal(Math.floor(Math.random() * 2 ** 31)),
      round: round + 1
    });

  useEffect(() => {
    if (game.winner !== null || game.turn !== 1) return;
    const timer = setTimeout(
      () =>
        setMatch({ game: applyMove(game, 1, pickMove(game, 1, level)), round }),
      THINKING_MS
    );
    return () => clearTimeout(timer);
  }, [game, round, level]);

  return (
    <Board
      key={round}
      view={view}
      onMove={(move: Move) => setGame(applyMove(game, 0, move))}
      lesson={lesson}
      controls={
        <Link
          href='/'
          className='inline-flex min-h-11 items-center gap-1 px-1 text-sm font-bold underline-offset-4 hover:underline'
        >
          <X aria-hidden strokeWidth={3} className='size-4' />
          Leave
        </Link>
      }
      endActions={
        <>
          {lesson ? <HostButton player={player} /> : null}
          <GameButton look={lesson ? 'plain' : 'main'} onClick={again}>
            {lesson ? 'Practice again' : 'Play again'}
          </GameButton>
          <GameButton look='plain' asChild>
            <Link href='/'>{lesson ? 'Pick a box' : 'Change box'}</Link>
          </GameButton>
        </>
      }
    />
  );
}
