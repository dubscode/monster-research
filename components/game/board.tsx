'use client';

import {
  type GameView,
  MAX_BOARD,
  type Move,
  START_HEARTS,
  type Target
} from '@/lib/game/rules';
import {
  LESSON_HEARTS,
  type Selection,
  adviceFor,
  heartsAfter,
  aimAtMonster,
  lessonFor,
  matchUpText,
  playableUids,
  selectedCard,
  targetsOf
} from './choices';
import {
  type Spot,
  animateBattle,
  lastEvent,
  readBattle,
  stillBattle
} from './battle';
import { useEffect, useRef, useState } from 'react';

import { GameButton } from './button';
import { HandCard, describeCard } from './game-card';
import { MonsterTile } from './monster-tile';
import { PlayerBar } from './player-bar';
import { Reader } from './reader';
import type { MatchSnapshot } from '@/lib/matches';
import { Scissors } from 'lucide-react';
import { ResultDialog } from './result-dialog';
import { cn } from '@/lib/utils';
import { getCard } from '@/lib/game/cards';

/**
 * The back of the box: two inks that meet at a tear line. It shows one
 * player's view and reports the moves that player picks.
 */
export function Board({
  view,
  onMove,
  busy = false,
  notice,
  lesson = false,
  reactions,
  controls,
  endActions
}: {
  view: GameView;
  onMove: (move: Move) => void;
  busy?: boolean;
  /** Replaces the last play in the middle strip, for example an error. */
  notice?: React.ReactNode;
  lesson?: boolean;
  reactions?: MatchSnapshot['reactions'];
  controls?: React.ReactNode;
  endActions: React.ReactNode;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const handRef = useRef<HTMLUListElement>(null);
  const resultRef = useRef<HTMLDialogElement>(null);
  const [selection, setSelection] = useState<Selection>(null);
  const [shown, setShown] = useState(() => ({
    view,
    battle: stillBattle(view)
  }));
  if (shown.view !== view) {
    // A reaction also brings a new view. Keep the last play on screen then.
    const played = lastEvent(view) !== lastEvent(shown.view);
    setShown({
      view,
      battle: played ? readBattle(shown.view, view) : shown.battle
    });
  }
  const { battle } = shown;

  useEffect(() => {
    if (rootRef.current) animateBattle(rootRef.current, battle.beats);
  }, [battle]);

  const { you, foe, yourTurn, result } = view;
  const card = selectedCard(view, selection);
  const targets = targetsOf(view, selection);
  const playable = playableUids(view);
  const canAct = playable.size > 0 || you.board.some(({ ready }) => ready);
  const floatersAt = (spot: Spot) =>
    battle.floaters.filter(({ at }) => at === spot);
  const picked = you.board.find(({ uid }) => uid === selection?.uid);

  const move = (next: Move) => {
    if (busy || !yourTurn) return;
    setSelection(null);
    onMove(next);
    handRef.current?.focus({ preventScroll: true });
  };
  const toggle = (zone: 'hand' | 'you' | 'foe', uid: number) =>
    setSelection(selection?.uid === uid ? null : { zone, uid });
  const aimed = (target: Target) => {
    if (!selection) return;
    const kind = selection.zone === 'hand' ? 'play' : 'attack';
    move({ kind, uid: selection.uid, target });
  };

  const playNow =
    selection?.zone === 'hand' &&
    playable.has(selection.uid) &&
    targets.length === 0
      ? () => move({ kind: 'play', uid: selection.uid })
      : null;

  const advice = (lesson ? lessonFor : adviceFor)(view, selection);

  return (
    <main
      ref={rootRef}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setSelection(null);
      }}
      className='text-plate relative grid h-dvh min-h-[37rem] grid-cols-1 grid-rows-[auto_1fr_auto_1fr_auto_auto_auto] overflow-hidden [--card:clamp(4rem,min(21.5vw,17.5dvh),10.5rem)] lg:min-h-[40rem] lg:grid-cols-[15rem_1fr_18rem] lg:grid-rows-[1fr_auto_1fr_auto]'
    >
      <h1 className='sr-only'>
        Match against {foe.name}. Turn {view.turnCount}.
      </h1>
      <div
        aria-hidden
        data-ink={foe.deck}
        className='col-span-full row-span-2 row-start-1 bg-(--ink) lg:row-span-1 lg:row-start-1'
      />
      <div
        aria-hidden
        data-ink={you.deck}
        className='col-span-full row-span-3 row-start-4 bg-(--ink) lg:row-span-1 lg:row-start-3'
      />

      <PlayerBar
        side={foe}
        spot='foe'
        hand={foe.handCount}
        reaction={reactions?.foe}
        floaters={floatersAt('foe')}
        aim={targets.includes('player') ? heartsAfter(view, selection) : null}
        onPick={() => aimed('player')}
        className='col-start-1 row-start-1 m-2 lg:m-3 lg:self-start'
      />
      <ul
        aria-label={`${foe.name}'s monsters`}
        className='col-start-1 row-start-2 flex items-center justify-center gap-1.5 px-2 lg:col-start-2 lg:row-start-1 lg:gap-4'
      >
        {battle.foeBoard.map((monster) => (
          <MonsterTile
            key={monster.uid}
            monster={monster}
            side='foe'
            live={yourTurn}
            selected={selection?.uid === monster.uid}
            aim={aimAtMonster(view, selection, monster)}
            floaters={floatersAt(monster.uid)}
            onPick={() =>
              targets.includes(monster.uid)
                ? aimed(monster.uid)
                : toggle('foe', monster.uid)
            }
          />
        ))}
        <EmptySpots used={battle.foeBoard.length} />
      </ul>

      <div className='relative col-span-full row-start-3 lg:row-start-2'>
        <div aria-hidden className='absolute inset-0 grid grid-rows-2'>
          <div data-ink={foe.deck} className='bg-(--ink)' />
          <div data-ink={you.deck} className='bg-(--ink)' />
        </div>
        <div
          aria-hidden
          className='tear-line absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2'
        />
        <Scissors
          aria-hidden
          strokeWidth={2.5}
          className='absolute top-1/2 left-24 size-9 -translate-y-1/2 max-lg:hidden'
        />
        <div className='relative flex min-h-14 items-center justify-between gap-2 px-2 lg:mr-[18rem] lg:ml-[15rem] lg:px-4'>
          <div
            role='status'
            className={cn(
              'bg-panel border-plate min-w-0 rounded-lg border-2 px-3 py-1.5 text-sm leading-snug font-bold lg:text-base',
              result && 'max-lg:hidden'
            )}
          >
            {notice ??
              (battle.lines.length > 0
                ? battle.lines.slice(-2).map((line, index) => (
                    <span key={index} className='block'>
                      {line}
                    </span>
                  ))
                : yourTurn
                  ? 'Your turn.'
                  : `${foe.name}'s turn.`)}
          </div>
          {result ? (
            <GameButton
              className='shrink-0 max-lg:mx-auto'
              onClick={() => resultRef.current?.showModal()}
            >
              See the result
            </GameButton>
          ) : (
            <GameButton
              look={canAct ? 'plain' : 'main'}
              aria-disabled={!yourTurn || busy}
              onClick={() => move({ kind: 'end' })}
              className={cn(
                'shrink-0',
                yourTurn &&
                  !canAct &&
                  'animate-ready motion-reduce:animate-none',
                !yourTurn && 'bg-panel text-plate/70 hover:bg-panel'
              )}
            >
              {yourTurn ? 'End turn' : 'Their turn'}
            </GameButton>
          )}
        </div>
      </div>

      <ul
        aria-label='Your monsters'
        className='col-start-1 row-start-4 flex items-center justify-center gap-1.5 px-2 lg:col-start-2 lg:row-start-3 lg:gap-4'
      >
        {battle.yourBoard.map((monster) => (
          <MonsterTile
            key={monster.uid}
            monster={monster}
            side='you'
            live={yourTurn}
            selected={selection?.uid === monster.uid}
            aim={null}
            floaters={floatersAt(monster.uid)}
            onPick={() => toggle('you', monster.uid)}
          />
        ))}
        <EmptySpots used={battle.yourBoard.length} />
      </ul>
      <PlayerBar
        side={you}
        spot='you'
        reaction={reactions?.you}
        floaters={floatersAt('you')}
        className='col-start-1 row-start-5 m-2 lg:row-start-3 lg:m-3 lg:self-end'
      >
        {controls}
      </PlayerBar>

      <Reader
        card={card}
        active={
          selection?.zone === 'hand' ||
          card?.ability === 'guard' ||
          picked?.bubble === true
        }
        advice={advice}
        matchUp={
          lesson
            ? `This is practice, so ${foe.name} starts with ${LESSON_HEARTS} hearts, not ${START_HEARTS}.`
            : matchUpText(you.deck, foe.deck)
        }
        onPlay={playNow}
        className='relative z-10 col-start-1 row-start-6 mx-2 mb-2 min-h-24 lg:col-start-3 lg:row-span-3 lg:row-start-1 lg:my-4 lg:mr-4 lg:ml-0 lg:self-center'
      />

      <ul
        ref={handRef}
        tabIndex={-1}
        aria-label='Your hand'
        className='bg-plate col-span-full row-start-7 flex min-h-[calc(var(--card)*1.4)] items-end justify-center px-2 pt-3.5 pb-1.5 outline-none [--focus:var(--color-panel)] lg:row-start-4 lg:gap-1 lg:px-6 lg:pt-4 lg:pb-2'
      >
        {you.hand.map(({ uid, card: id }) => {
          const held = getCard(id);
          const isPlayable = playable.has(uid);
          const isSelected = selection?.uid === uid;
          return (
            <li
              key={uid}
              className='animate-snap-in w-(--card) min-w-0 shrink last:shrink-0 motion-reduce:animate-none'
            >
              <button
                type='button'
                aria-pressed={isSelected}
                onClick={() => toggle('hand', uid)}
                className={cn(
                  'relative block w-(--card) rounded-lg text-left transition-transform duration-200 motion-reduce:transition-none',
                  isPlayable && '-translate-y-1.5',
                  isSelected &&
                    'outline-storm z-10 -translate-y-3 outline-4 outline-offset-0'
                )}
              >
                <span className='sr-only'>
                  {describeCard(held)}
                  {isPlayable ? ' You can play it.' : ''}
                </span>
                <HandCard card={held} playable={isPlayable} />
              </button>
            </li>
          );
        })}
      </ul>

      {result ? (
        <ResultDialog ref={resultRef} view={view}>
          {endActions}
        </ResultDialog>
      ) : null}
    </main>
  );
}

/** The printed spots of the box game. They show that 4 monsters is the most. */
function EmptySpots({ used }: { used: number }) {
  return Array.from({ length: Math.max(0, MAX_BOARD - used) }, (_, index) => (
    <li
      key={index}
      aria-hidden
      className='border-plate/45 aspect-[1/1.3] w-(--card) shrink-0 rounded-lg border-2 border-dashed'
    />
  ));
}
