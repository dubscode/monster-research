import {
  type Card,
  type MonsterType,
  beats,
  deckCards,
  getCard
} from './cards.ts';

export const START_HEARTS = 20;
const MAX_ENERGY = 8;
/** The second player gets this once, to make up for going second. */
const SECOND_PLAYER_ENERGY = 2;
export const MAX_BOARD = 4;
export const SUPER_BONUS = 1;
export const ZAP_DAMAGE = 2;
const HEAL_HEARTS = 3;
const TIRED_DAMAGE = 2;
const START_HAND = [4, 5] as const;

export type Seat = 0 | 1;
/** A monster's uid, or the other player. */
export type Target = number | 'player';

export type HandCard = { uid: number; card: string };
export type Monster = HandCard & {
  power: number;
  health: number;
  ready: boolean;
  bubble: boolean;
  napping: boolean;
};
export type Side = {
  name: string;
  deck: MonsterType;
  hearts: number;
  energy: number;
  maxEnergy: number;
  hand: HandCard[];
  draw: HandCard[];
  board: Monster[];
};

type EventDetail =
  | { kind: 'turn'; seat: Seat }
  | { kind: 'draw'; seat: Seat }
  | { kind: 'tired'; seat: Seat; amount: number }
  | { kind: 'play'; seat: Seat; uid: number; card: string }
  | { kind: 'attack'; seat: Seat; uid: number; target: Target }
  | { kind: 'zap'; seat: Seat; uid: number; target: Target }
  | { kind: 'hit'; seat: Seat; target: Target; amount: number; super: boolean }
  | { kind: 'pop'; uid: number }
  | { kind: 'ko'; uid: number }
  | { kind: 'heal'; seat: Seat; amount: number }
  | { kind: 'cheer'; uids: number[] }
  | { kind: 'nap'; uid: number };
export type GameEvent = EventDetail & { n: number };

export type Game = {
  sides: [Side, Side];
  turn: Seat;
  turnCount: number;
  winner: Seat | null;
  events: GameEvent[];
};

export type Move =
  | { kind: 'play'; uid: number; target?: Target }
  | { kind: 'attack'; uid: number; target: Target }
  | { kind: 'end' }
  | { kind: 'concede' };

export class RuleError extends Error {}

export type Player = { name: string; deck: MonsterType };

const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0);

function shuffle<T>(items: T[], random: () => number) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function createGame(
  players: [Player, Player],
  first: Seat,
  random: () => number = Math.random
): Game {
  let uid = 1;
  const seatSide = ({ name, deck }: Player, seat: Seat): Side => {
    const draw = shuffle(
      deckCards(deck).flatMap((card) =>
        Array.from({ length: card.copies }, () => ({
          uid: uid++,
          card: card.id
        }))
      ),
      random
    );
    const hand = draw.splice(0, START_HAND[seat === first ? 0 : 1]);
    return {
      name,
      deck,
      hearts: START_HEARTS,
      energy: 0,
      maxEnergy: 0,
      hand,
      draw,
      board: []
    };
  };
  const game: Game = {
    sides: [seatSide(players[0], 0), seatSide(players[1], 1)],
    turn: first,
    turnCount: 0,
    winner: null,
    events: []
  };
  startTurn(game, first);
  return game;
}

function copyGame(game: Game): Game {
  const copySide = (side: Side): Side => ({
    ...side,
    hand: [...side.hand],
    draw: [...side.draw],
    board: side.board.map((monster) => ({ ...monster }))
  });
  return {
    ...game,
    sides: [copySide(game.sides[0]), copySide(game.sides[1])],
    events: [...game.events]
  };
}

const KEPT_EVENTS = 60;

function record(game: Game, event: EventDetail) {
  const n = (game.events.at(-1)?.n ?? 0) + 1;
  game.events.push({ ...event, n });
  if (game.events.length > KEPT_EVENTS) game.events.shift();
}

function drawCard(game: Game, seat: Seat) {
  const side = game.sides[seat];
  const card = side.draw.shift();
  if (!card) return;
  side.hand.push(card);
  record(game, { kind: 'draw', seat });
}

function hurtPlayer(game: Game, seat: Seat, amount: number) {
  const side = game.sides[seat];
  side.hearts = Math.max(0, side.hearts - amount);
  if (side.hearts === 0) game.winner = other(seat);
}

function startTurn(game: Game, seat: Seat) {
  const side = game.sides[seat];
  game.turn = seat;
  game.turnCount += 1;
  side.maxEnergy = Math.min(MAX_ENERGY, side.maxEnergy + 1);
  side.energy =
    side.maxEnergy + (game.turnCount === 2 ? SECOND_PLAYER_ENERGY : 0);
  for (const monster of side.board) {
    monster.ready = !monster.napping;
    monster.napping = false;
  }
  record(game, { kind: 'turn', seat });
  if (side.draw.length === 0) {
    record(game, { kind: 'tired', seat, amount: TIRED_DAMAGE });
    hurtPlayer(game, seat, TIRED_DAMAGE);
  } else {
    drawCard(game, seat);
  }
}

function hit(
  game: Game,
  seat: Seat,
  target: Target,
  amount: number,
  isSuper: boolean
) {
  if (target === 'player') {
    record(game, { kind: 'hit', seat, target, amount, super: false });
    hurtPlayer(game, seat, amount);
    return;
  }
  const side = game.sides[seat];
  const monster = side.board.find(({ uid }) => uid === target)!;
  if (amount <= 0) return;
  if (monster.bubble) {
    monster.bubble = false;
    record(game, { kind: 'pop', uid: target });
    return;
  }
  monster.health -= amount;
  record(game, { kind: 'hit', seat, target, amount, super: isSuper });
}

function clearKnockedOut(game: Game) {
  for (const side of game.sides) {
    for (const { uid, health } of side.board) {
      if (health <= 0) record(game, { kind: 'ko', uid });
    }
    side.board = side.board.filter(({ health }) => health > 0);
  }
}

type PublicSide = Pick<Side, 'energy'> & { board: Monster[] };

/** Why a card cannot be played now, or null when it can. */
export function playBlock(you: PublicSide, card: Card): string | null {
  if (card.cost > you.energy) {
    return `You need ${card.cost} energy. You have ${you.energy}.`;
  }
  if (you.board.length >= MAX_BOARD) {
    return `Your side is full. ${MAX_BOARD} monsters is the most.`;
  }
  return null;
}

/** Targets a card asks for when played. An empty list means it needs none. */
export function playTargets(card: Card, foeBoard: Monster[]): Target[] {
  const monsters = foeBoard.map(({ uid }) => uid);
  if (card.ability === 'zap') return [...monsters, 'player'];
  if (card.ability === 'nap') return monsters;
  return [];
}

export function attackTargets(foeBoard: Monster[]): Target[] {
  const guards = foeBoard.filter(
    ({ card }) => getCard(card).ability === 'guard'
  );
  if (guards.length > 0) return guards.map(({ uid }) => uid);
  return [...foeBoard.map(({ uid }) => uid), 'player'];
}

export function isSuperHit(attacker: HandCard, defender: HandCard) {
  return beats(getCard(attacker.card).type, getCard(defender.card).type);
}

function play(game: Game, seat: Seat, uid: number, target?: Target) {
  const you = game.sides[seat];
  const foeSeat = other(seat);
  const foe = game.sides[foeSeat];
  const held = you.hand.find((entry) => entry.uid === uid);
  if (!held) throw new RuleError('That card is not in your hand.');
  const card = getCard(held.card);
  const block = playBlock(you, card);
  if (block) throw new RuleError(block);
  const targets = playTargets(card, foe.board);
  if (
    targets.length > 0 &&
    (target === undefined || !targets.includes(target))
  ) {
    throw new RuleError('Pick an enemy first.');
  }

  you.energy -= card.cost;
  you.hand = you.hand.filter((entry) => entry.uid !== uid);
  you.board.push({
    uid,
    card: card.id,
    power: card.power,
    health: card.health,
    ready: card.ability === 'quick',
    bubble: card.ability === 'bubble',
    napping: false
  });
  record(game, { kind: 'play', seat, uid, card: card.id });

  switch (card.ability) {
    case 'zap':
      record(game, { kind: 'zap', seat, uid, target: target! });
      hit(game, foeSeat, target!, ZAP_DAMAGE, false);
      break;
    case 'nap': {
      const sleeper = foe.board.find((monster) => monster.uid === target);
      if (!sleeper) break;
      sleeper.napping = true;
      record(game, { kind: 'nap', uid: sleeper.uid });
      break;
    }
    case 'heal': {
      const amount = Math.min(HEAL_HEARTS, START_HEARTS - you.hearts);
      if (amount === 0) break;
      you.hearts += amount;
      record(game, { kind: 'heal', seat, amount });
      break;
    }
    case 'cheer': {
      const friends = you.board.filter((monster) => monster.uid !== uid);
      if (friends.length === 0) break;
      for (const friend of friends) friend.power += 1;
      record(game, { kind: 'cheer', uids: friends.map((f) => f.uid) });
      break;
    }
    case 'scout':
      drawCard(game, seat);
      break;
  }
}

function attack(game: Game, seat: Seat, uid: number, target: Target) {
  const foeSeat = other(seat);
  const foe = game.sides[foeSeat];
  const attacker = game.sides[seat].board.find((m) => m.uid === uid);
  if (!attacker) throw new RuleError('That monster is not on your side.');
  if (!attacker.ready) {
    throw new RuleError('That monster cannot attack until your next turn.');
  }
  const targets = attackTargets(foe.board);
  if (!targets.includes(target)) {
    throw new RuleError(
      targets.includes('player')
        ? 'You cannot attack that.'
        : 'A Guard is in the way. Attack it first.'
    );
  }

  attacker.ready = false;
  record(game, { kind: 'attack', seat, uid, target });
  if (target === 'player') {
    hit(game, foeSeat, target, attacker.power, false);
    return;
  }
  const defender = foe.board.find((m) => m.uid === target)!;
  const isSuper = isSuperHit(attacker, defender);
  const bonus = isSuper ? SUPER_BONUS : 0;
  const counter = defender.power;
  hit(game, foeSeat, target, attacker.power + bonus, isSuper);
  hit(game, seat, uid, counter, false);
}

export function applyMove(game: Game, seat: Seat, move: Move): Game {
  if (game.winner !== null) throw new RuleError('This match is over.');
  const next = copyGame(game);
  if (move.kind === 'concede') {
    next.winner = other(seat);
    return next;
  }
  if (game.turn !== seat) throw new RuleError('Wait for your turn.');
  switch (move.kind) {
    case 'play':
      play(next, seat, move.uid, move.target);
      break;
    case 'attack':
      attack(next, seat, move.uid, move.target);
      break;
    case 'end':
      startTurn(next, other(seat));
      break;
  }
  clearKnockedOut(next);
  return next;
}

export type OwnView = Omit<Side, 'draw'> & { drawCount: number };
export type FoeView = Omit<Side, 'draw' | 'hand'> & {
  drawCount: number;
  handCount: number;
};
export type GameView = {
  seat: Seat;
  yourTurn: boolean;
  turnCount: number;
  result: 'won' | 'lost' | null;
  you: OwnView;
  foe: FoeView;
  events: GameEvent[];
};

/** Everything one player may see. The other hand and both draw piles stay out. */
export function viewFor(game: Game, seat: Seat): GameView {
  const { draw, ...you } = game.sides[seat];
  const { draw: foeDraw, hand: foeHand, ...foe } = game.sides[other(seat)];
  return {
    seat,
    yourTurn: game.winner === null && game.turn === seat,
    turnCount: game.turnCount,
    result: game.winner === null ? null : game.winner === seat ? 'won' : 'lost',
    you: { ...you, drawCount: draw.length },
    foe: { ...foe, drawCount: foeDraw.length, handCount: foeHand.length },
    events: game.events
  };
}
