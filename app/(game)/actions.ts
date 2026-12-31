'use server';

import {
  type MatchSnapshot,
  changeMatch,
  createMatch,
  isIdle,
  joinMatch,
  newRound
} from '@/lib/matches';
import { type Move, type Player, RuleError, applyMove } from '@/lib/game/rules';

import { isMonsterType } from '@/lib/game/cards';
import { isPlayerName } from '@/lib/game/names';
import { isReaction } from '@/lib/game/reactions';
import { redirect } from 'next/navigation';

export type ActionResult =
  | { snapshot: MatchSnapshot; error?: undefined }
  | { snapshot?: undefined; error: string };

const GONE = 'This match is gone. Start a new one from the shelf.';

function checkPlayer({ name, deck }: Player): Player {
  if (!isPlayerName(name) || !isMonsterType(deck)) {
    throw new Error('Unknown player name or deck');
  }
  return { name, deck };
}

export async function hostMatch(player: Player) {
  redirect(`/match/${await createMatch(checkPlayer(player))}`);
}

export async function enterMatch(code: string, player: Player) {
  const id = await joinMatch(code, checkPlayer(player));
  if (id) redirect(`/match/${id}`);
  return { error: 'Somebody already took that seat. Ask for a new code.' };
}

async function change(
  ...args: Parameters<typeof changeMatch>
): Promise<ActionResult> {
  try {
    const snapshot = await changeMatch(...args);
    return snapshot ? { snapshot } : { error: GONE };
  } catch (error) {
    if (error instanceof RuleError) return { error: error.message };
    throw error;
  }
}

export async function sendMove(id: string, move: Move) {
  return change(id, ({ game }, seat) => ({
    game: applyMove(game, seat, move)
  }));
}

export async function sendReaction(id: string, text: string) {
  return change(id, ({ reactions }, seat) => {
    if (!isReaction(text))
      throw new RuleError('Pick a reaction from the list.');
    const next: typeof reactions = [...reactions];
    next[seat] = { text, n: (reactions[seat]?.n ?? 0) + 1 };
    return { reactions: next };
  });
}

/** Ends a match when the other player has walked away on their turn. */
export async function claimWin(id: string) {
  return change(id, (match, seat) => {
    const { game } = match;
    if (game.winner !== null || game.turn === seat || !isIdle(match)) {
      throw new RuleError('They are still playing.');
    }
    return {
      game: applyMove(game, game.turn, { kind: 'concede' })
    };
  });
}

export async function rematch(id: string) {
  return change(id, (match) =>
    // The other player may have asked first. Then this round is already new.
    match.game.winner === null ? {} : { game: newRound(match) }
  );
}
