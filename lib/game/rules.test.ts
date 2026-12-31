import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';

import { CARDS, TYPES, deckCards, getCard } from './cards.ts';
import { pickMove } from './computer.ts';
import { seededRandom } from './random.ts';
import {
  type Game,
  type Monster,
  type Seat,
  RuleError,
  START_HEARTS,
  applyMove,
  createGame,
  viewFor
} from './rules.ts';

const PLAYERS = [
  { name: 'Captain Wobble', deck: 'candy' },
  { name: 'Professor Fizz', deck: 'storm' }
] as const;

function newGame(seed = 1): Game {
  return createGame([PLAYERS[0], PLAYERS[1]], 0, seededRandom(seed));
}

let nextUid = 1000;
function monster(id: string, changes: Partial<Monster> = {}): Monster {
  const { power, health, ability } = getCard(id);
  return {
    uid: nextUid++,
    card: id,
    power,
    health,
    ready: true,
    bubble: ability === 'bubble',
    napping: false,
    ...changes
  };
}

/** A game on seat 0's turn, with these monsters out and 8 energy. */
function gameWith(yours: Monster[], theirs: Monster[], hand: string[] = []) {
  const game = newGame();
  game.sides[0].board = yours;
  game.sides[1].board = theirs;
  game.sides[0].energy = 8;
  game.sides[0].hand = hand.map((card) => ({ uid: nextUid++, card }));
  return game;
}

const boardOf = (game: Game, seat: Seat) => game.sides[seat].board;

test('each type has 12 monsters with art and makes a 20-card deck', () => {
  assert.equal(new Set(CARDS.map(({ id }) => id)).size, 60);
  for (const type of TYPES) {
    const cards = deckCards(type);
    assert.equal(cards.length, 12);
    assert.equal(
      cards.reduce((total, { copies }) => total + copies, 0),
      20
    );
    assert.equal(cards.filter(({ legendary }) => legendary).length, 1);
  }
  for (const { id } of CARDS) {
    assert.ok(existsSync(`public/cards/${id}.webp`), `no art for ${id}`);
  }
});

test('energy grows each turn, and going second gives 2 bonus energy once', () => {
  let game = newGame();
  assert.equal(game.sides[0].energy, 1);
  assert.equal(game.sides[0].hand.length, 5);
  game = applyMove(game, 0, { kind: 'end' });
  assert.equal(game.sides[1].energy, 3);
  assert.equal(game.sides[1].hand.length, 6);
  game = applyMove(game, 1, { kind: 'end' });
  assert.equal(game.sides[0].energy, 2);
  game = applyMove(game, 0, { kind: 'end' });
  assert.equal(game.sides[1].energy, 2);
});

test('a new monster waits a turn, unless it is Quick', () => {
  const game = gameWith([], [], ['chocomupple', 'zany-zephyrling']);
  const [slow, quick] = game.sides[0].hand;
  let next = applyMove(game, 0, { kind: 'play', uid: slow.uid });
  next = applyMove(next, 0, { kind: 'play', uid: quick.uid });
  assert.throws(
    () =>
      applyMove(next, 0, { kind: 'attack', uid: slow.uid, target: 'player' }),
    RuleError
  );
  next = applyMove(next, 0, {
    kind: 'attack',
    uid: quick.uid,
    target: 'player'
  });
  assert.equal(next.sides[1].hearts, START_HEARTS - 1);
  assert.throws(
    () =>
      applyMove(next, 0, { kind: 'attack', uid: quick.uid, target: 'player' }),
    RuleError
  );
});

test('a Guard must be attacked first, but Zap goes past it', () => {
  const attacker = monster('nebula-nibbler');
  const guard = monster('prismadillo');
  const hidden = monster('glimmer-glomp');
  const game = gameWith([attacker], [guard, hidden], ['sir-glomblor']);
  for (const target of [hidden.uid, 'player'] as const) {
    assert.throws(
      () => applyMove(game, 0, { kind: 'attack', uid: attacker.uid, target }),
      /Guard/
    );
  }
  const zapped = applyMove(game, 0, {
    kind: 'play',
    uid: game.sides[0].hand[0].uid,
    target: hidden.uid
  });
  assert.equal(boardOf(zapped, 1)[1].health, hidden.health - 2);
});

test('both monsters take damage, and the type wheel adds 1 to the attacker', () => {
  const attacker = monster('flibbergidget-glimmerknob');
  const defender = monster('nebulaphant-luminara');
  const game = applyMove(gameWith([attacker], [defender]), 0, {
    kind: 'attack',
    uid: attacker.uid,
    target: defender.uid
  });
  assert.equal(boardOf(game, 0).length, 0, '4 power knocks out 4 health');
  assert.equal(boardOf(game, 1).length, 0, '5 power + 1 knocks out 6 health');
});

test('a Bubble blocks one hit', () => {
  const attacker = monster('nebula-nibbler', { health: 9 });
  const target = monster('bouncy-bloppler');
  let game = gameWith([attacker], [target]);
  const hit = {
    kind: 'attack',
    uid: attacker.uid,
    target: target.uid
  } as const;
  game = applyMove(game, 0, hit);
  assert.equal(boardOf(game, 1)[0].health, target.health);
  boardOf(game, 0)[0].ready = true;
  game = applyMove(game, 0, hit);
  assert.equal(boardOf(game, 1).length, 0);
});

test('Nap makes a monster miss exactly one turn', () => {
  const sleeper = monster('nebula-nibbler');
  let game = gameWith([], [sleeper], ['glimmer-glopnarg']);
  const play = { kind: 'play', uid: game.sides[0].hand[0].uid } as const;
  assert.throws(() => applyMove(game, 0, play), /Pick an enemy/);
  game = applyMove(game, 0, { ...play, target: sleeper.uid });
  game = applyMove(game, 0, { kind: 'end' });
  assert.equal(boardOf(game, 1)[0].ready, false);
  game = applyMove(game, 1, { kind: 'end' });
  game = applyMove(game, 0, { kind: 'end' });
  assert.equal(boardOf(game, 1)[0].ready, true);
});

test('Heal stops at full hearts, Cheer helps only friends, Scout draws', () => {
  const friend = monster('chocomupple');
  const game = gameWith(
    [friend],
    [],
    ['pipkin-poppernook', 'quasar-quokka', 'lumos-elusivus']
  );
  game.sides[0].hearts = 19;
  const [heal, cheer, scout] = game.sides[0].hand;
  let next = applyMove(game, 0, { kind: 'play', uid: heal.uid });
  assert.equal(next.sides[0].hearts, 20);
  next = applyMove(next, 0, { kind: 'play', uid: cheer.uid });
  assert.equal(boardOf(next, 0)[0].power, friend.power + 1);
  assert.equal(boardOf(next, 0)[2].power, getCard('quasar-quokka').power);
  next = applyMove(next, 0, { kind: 'play', uid: scout.uid });
  assert.equal(next.sides[0].hand.length, 1);
});

test('nobody can move out of turn, overspend, or play a card they do not hold', () => {
  const game = newGame();
  const theirCard = game.sides[1].hand[0];
  assert.throws(() => applyMove(game, 1, { kind: 'end' }), /Wait/);
  assert.throws(
    () => applyMove(game, 0, { kind: 'play', uid: theirCard.uid }),
    /not in your hand/
  );
  const poor = gameWith([], [], ['bubblegum-juggernaut']);
  poor.sides[0].energy = 6;
  assert.throws(
    () => applyMove(poor, 0, { kind: 'play', uid: poor.sides[0].hand[0].uid }),
    /You need 7 energy/
  );
});

test('a view never holds the other hand or either draw pile', () => {
  let game = newGame(7);
  while (game.winner === null) {
    for (const seat of [0, 1] as const) {
      const view = viewFor(game, seat);
      const seen = new Set<number>();
      JSON.stringify(view, (key, value) => {
        if (key === 'uid' || key === 'target') seen.add(value);
        return value;
      });
      const secret = [
        ...game.sides[seat === 0 ? 1 : 0].hand,
        ...game.sides[0].draw,
        ...game.sides[1].draw
      ];
      for (const { uid } of secret) assert.ok(!seen.has(uid));
      assert.ok(!('hand' in view.foe));
      assert.ok(!('draw' in view.foe) && !('draw' in view.you));
      assert.equal(
        view.foe.handCount,
        game.sides[seat === 0 ? 1 : 0].hand.length
      );
    }
    game = applyMove(game, game.turn, pickMove(game, game.turn));
  }
});

test('the five decks stay fair and every match ends', () => {
  const wins = Object.fromEntries(TYPES.map((type) => [type, 0]));
  const perPairing = 400;
  let firstWins = 0;
  let games = 0;
  for (const a of TYPES) {
    for (const b of TYPES) {
      if (a === b) continue;
      for (let i = 0; i < perPairing; i++) {
        const random = seededRandom(games++);
        const first = (i % 2) as Seat;
        let game = createGame(
          [
            { name: 'a', deck: a },
            { name: 'b', deck: b }
          ],
          first,
          random
        );
        while (game.winner === null) {
          assert.ok(game.turnCount < 100);
          const move = pickMove(game, game.turn, 'tricky', random);
          game = applyMove(game, game.turn, move);
        }
        wins[game.winner === 0 ? a : b] += 1;
        if (game.winner === first) firstWins += 1;
      }
    }
  }
  const gamesPerDeck = (games * 2) / TYPES.length;
  for (const type of TYPES) {
    const rate = wins[type] / gamesPerDeck;
    assert.ok(rate > 0.45 && rate < 0.55, `${type} wins ${rate}`);
  }
  const firstRate = firstWins / games;
  assert.ok(firstRate > 0.45 && firstRate < 0.55, `first wins ${firstRate}`);
});
