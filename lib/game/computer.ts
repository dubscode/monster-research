import { getCard } from './cards.ts';
import {
  type Game,
  type Move,
  type Seat,
  type Side,
  applyMove,
  attackTargets,
  playBlock,
  playTargets
} from './rules.ts';

export type Level = 'easy' | 'tricky';

function legalMoves(game: Game, seat: Seat): Move[] {
  const you = game.sides[seat];
  const foe = game.sides[seat === 0 ? 1 : 0];
  const plays = you.hand.flatMap(({ uid, card: id }): Move[] => {
    const card = getCard(id);
    if (playBlock(you, card)) return [];
    const targets = playTargets(card, foe.board);
    if (targets.length === 0) return [{ kind: 'play', uid }];
    return targets.map((target) => ({ kind: 'play', uid, target }));
  });
  const attacks = you.board
    .filter((monster) => monster.ready)
    .flatMap(({ uid }) =>
      attackTargets(foe.board).map((target): Move => ({
        kind: 'attack',
        uid,
        target
      }))
    );
  return [...plays, ...attacks];
}

function boardValue(side: Side) {
  return side.board.reduce((total, monster) => {
    const asleep = monster.napping ? monster.power * 0.5 : 0;
    const bubble = monster.bubble ? 2 : 0;
    return total + 1 + monster.power * 1.2 + monster.health + bubble - asleep;
  }, 0);
}

/** Hearts matter more as they run out. */
function heartsValue(hearts: number) {
  return hearts * 0.7 - 24 / (hearts + 1);
}

/** Scores only what a player at the table could see. */
function score(game: Game, seat: Seat) {
  if (game.winner !== null) return game.winner === seat ? 1000 : -1000;
  const you = game.sides[seat];
  const foe = game.sides[seat === 0 ? 1 : 0];
  return (
    boardValue(you) -
    boardValue(foe) +
    heartsValue(you.hearts) -
    heartsValue(foe.hearts) +
    you.hand.length * 1.2
  );
}

const MISTAKES: Record<Level, number> = { easy: 9, tricky: 0 };

export function pickMove(
  game: Game,
  seat: Seat,
  level: Level = 'tricky',
  random: () => number = Math.random
): Move {
  const before = score(game, seat);
  let best: { move: Move; gain: number } = { move: { kind: 'end' }, gain: 0 };
  for (const move of legalMoves(game, seat)) {
    const gain =
      score(applyMove(game, seat, move), seat) -
      before +
      (random() - 0.5) * MISTAKES[level];
    if (gain > best.gain) best = { move, gain };
  }
  return best.move;
}
