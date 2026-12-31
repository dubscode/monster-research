'use client';

import {
  type ActionResult,
  claimWin,
  rematch,
  sendMove,
  sendReaction
} from '@/app/(game)/actions';
import { Flag, Smile } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';

import { Board } from './board';
import { GameButton } from './button';
import Link from 'next/link';
import type { MatchSnapshot } from '@/lib/matches';
import { REACTIONS } from '@/lib/game/reactions';
import { WaitingRoom } from './waiting-room';
import { lastEvent } from './battle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

const FAST_MS = 1000;
const SLOW_MS = 3000;
/** A little over the server's limit, so the button works when it shows. */
const QUIET_MS = 125_000;
const LOST_MOVE = 'That did not go through. Try it again.';

type Live = { snapshot: MatchSnapshot; round: number; movedAt: number };

/** Takes a snapshot only when it is newer than the one on screen. */
function advance(live: Live, next: MatchSnapshot): Live {
  const { snapshot, round, movedAt } = live;
  if (next.version <= snapshot.version) return live;
  const before = lastEvent(snapshot.view);
  const after = lastEvent(next.view);
  return {
    snapshot: next,
    round: after < before ? round + 1 : round,
    movedAt: after === before ? movedAt : Date.now()
  };
}

function useLiveMatch(initial: MatchSnapshot) {
  const [live, setLive] = useState<Live>(() => ({
    snapshot: initial,
    round: 1,
    movedAt: Date.now()
  }));
  const [problem, setProblem] = useState<string | null>(null);
  const [quiet, setQuiet] = useState(false);
  const { snapshot, movedAt } = live;
  const { id, version, view } = snapshot;
  // Only a reaction or a rematch can arrive here, so ask less often.
  const pace = view?.yourTurn || view?.result ? SLOW_MS : FAST_MS;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const stop = new AbortController();
    const poll = async () => {
      if (!document.hidden) {
        try {
          const response = await fetch(`/api/matches/${id}?seen=${version}`, {
            signal: stop.signal
          });
          if (response.status === 200) {
            const next: MatchSnapshot = await response.json();
            setLive((current) => advance(current, next));
          }
          setProblem(
            response.status === 404
              ? 'This match is gone. Start a new one from the shelf.'
              : null
          );
        } catch {
          if (stop.signal.aborted) return;
          setProblem('No connection. Trying again...');
        }
        setQuiet(Date.now() - movedAt > QUIET_MS);
      }
      timer = setTimeout(poll, pace);
    };
    timer = setTimeout(poll, pace);
    return () => {
      stop.abort();
      clearTimeout(timer);
    };
  }, [id, version, pace, movedAt]);

  const accept = (result: ActionResult) => {
    if (result.snapshot) {
      const next = result.snapshot;
      setLive((current) => advance(current, next));
    }
    setProblem(result.error ?? null);
  };
  return { ...live, problem, quiet, accept };
}

export function LiveMatch({ initial }: { initial: MatchSnapshot }) {
  const { snapshot, round, problem, quiet, accept } = useLiveMatch(initial);
  const [busy, startMove] = useTransition();
  const [, startReaction] = useTransition();
  const { id, code, view, reactions } = snapshot;

  if (!view) return <WaitingRoom code={code} problem={problem} />;

  const settle = async (request: Promise<ActionResult>) =>
    accept(await request.catch(() => ({ error: LOST_MOVE })));
  const ask = (request: Promise<ActionResult>) =>
    startMove(() => settle(request));
  const gone = quiet && !view.yourTurn && !view.result;

  return (
    <Board
      key={round}
      view={view}
      busy={busy}
      reactions={reactions}
      onMove={(move) => ask(sendMove(id, move))}
      notice={
        problem ??
        (gone ? (
          <span className='flex flex-wrap items-center gap-x-3'>
            {view.foe.name} has gone quiet.
            <button
              type='button'
              className='min-h-11 underline decoration-2 underline-offset-4'
              onClick={() => ask(claimWin(id))}
            >
              Take the win
            </button>
          </span>
        ) : null)
      }
      controls={
        <>
          <ReactionMenu
            onPick={(text) =>
              startReaction(() => settle(sendReaction(id, text)))
            }
          />
          {view.result ? null : (
            <QuitMenu onQuit={() => ask(sendMove(id, { kind: 'concede' }))} />
          )}
        </>
      }
      endActions={
        <>
          <GameButton disabled={busy} onClick={() => ask(rematch(id))}>
            Play again
          </GameButton>
          <GameButton look='plain' asChild>
            <Link href='/'>Change box</Link>
          </GameButton>
        </>
      }
    />
  );
}

const iconButton =
  'hover:bg-storm data-[state=open]:bg-storm inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-md px-1.5 text-sm font-bold';
const menu =
  'game font-label border-plate bg-panel text-plate rounded-lg border-2 p-1 shadow-none';
const menuItem =
  'focus:bg-storm focus:text-plate min-h-11 cursor-pointer rounded-md px-3 text-base font-bold';

function ReactionMenu({
  onPick
}: {
  onPick: (text: (typeof REACTIONS)[number]) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={iconButton}>
        <Smile aria-hidden strokeWidth={2.5} className='size-5' />
        <span className='max-lg:sr-only'>Say</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent side='top' className={menu}>
        {REACTIONS.map((text) => (
          <DropdownMenuItem
            key={text}
            className={menuItem}
            onSelect={() => onPick(text)}
          >
            {text}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function QuitMenu({ onQuit }: { onQuit: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={iconButton}>
        <Flag aria-hidden strokeWidth={2.5} className='size-5' />
        <span className='max-lg:sr-only'>Quit</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent side='top' className={menu}>
        <DropdownMenuItem className={menuItem}>Keep playing</DropdownMenuItem>
        <DropdownMenuItem className={menuItem} onSelect={onQuit}>
          Quit and lose this match
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
