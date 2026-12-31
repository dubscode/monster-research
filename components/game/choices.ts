import {
  ABILITIES,
  type MonsterType,
  TYPE_INFO,
  beats,
  getCard
} from '@/lib/game/cards';
import {
  type GameView,
  type Monster,
  SUPER_BONUS,
  type Target,
  ZAP_DAMAGE,
  attackTargets,
  isSuperHit,
  playBlock,
  playTargets
} from '@/lib/game/rules';

/** The coach starts a practice match with fewer hearts, so it ends sooner. */
export const LESSON_HEARTS = 12;

export type Selection = { zone: 'hand' | 'you' | 'foe'; uid: number } | null;

export function selectedCard({ you, foe }: GameView, selection: Selection) {
  if (!selection) return null;
  const zones = { hand: you.hand, you: you.board, foe: foe.board };
  const held = zones[selection.zone].find(({ uid }) => uid === selection.uid);
  return held ? getCard(held.card) : null;
}

/** Everything the selected card or monster could be aimed at now. */
export function targetsOf(view: GameView, selection: Selection): Target[] {
  const card = selectedCard(view, selection);
  if (!view.yourTurn || !selection || !card) return [];
  if (selection.zone === 'hand') {
    return playBlock(view.you, card) ? [] : playTargets(card, view.foe.board);
  }
  const monster = view.you.board.find(({ uid }) => uid === selection.uid);
  return monster?.ready ? attackTargets(view.foe.board) : [];
}

/** What a choice does: `hit` to the target, and `back` to your own monster. */
export type Aim = { hit: string; back?: string };

function hitText(target: Monster, damage: number, isSuper = false) {
  if (target.bubble) return 'Pop';
  if (damage >= target.health) return 'KO!';
  return `${isSuper ? 'Super ' : ''}-${damage}`;
}

function backText(attacker: Monster, damage: number) {
  if (damage <= 0) return undefined;
  if (attacker.bubble) return 'pops yours';
  return damage >= attacker.health ? 'KOs yours' : `hits back ${damage}`;
}

/** The hearts that the other player has left after the selected hit. */
export function heartsAfter(view: GameView, selection: Selection) {
  const attacker = view.you.board.find(({ uid }) => uid === selection?.uid);
  return Math.max(0, view.foe.hearts - (attacker?.power ?? ZAP_DAMAGE));
}

export function aimAtMonster(
  view: GameView,
  selection: Selection,
  target: Monster
): Aim | null {
  if (!targetsOf(view, selection).includes(target.uid)) return null;
  const attacker = view.you.board.find(({ uid }) => uid === selection?.uid);
  if (attacker) {
    const isSuper = isSuperHit(attacker, target);
    const damage = attacker.power + (isSuper ? SUPER_BONUS : 0);
    return {
      hit: hitText(target, damage, isSuper),
      back: backText(attacker, target.power)
    };
  }
  const naps = selectedCard(view, selection)?.ability === 'nap';
  return { hit: naps ? 'Nap' : hitText(target, ZAP_DAMAGE) };
}

export function playableUids({ yourTurn, you }: GameView) {
  if (!yourTurn) return new Set<number>();
  const playable = you.hand.filter(
    ({ card }) => !playBlock(you, getCard(card))
  );
  return new Set(playable.map(({ uid }) => uid));
}

export function matchUpText(you: MonsterType, foe: MonsterType) {
  const yours = TYPE_INFO[you].name;
  const theirs = TYPE_INFO[foe].name;
  if (you === foe) return `${yours} against ${yours}. Nobody gets super hits.`;
  if (beats(you, foe)) {
    return `${yours} beats ${theirs}. Your monsters do ${SUPER_BONUS} extra damage to theirs.`;
  }
  if (beats(foe, you)) {
    return `${theirs} beats ${yours}. Their monsters do ${SUPER_BONUS} extra damage to yours.`;
  }
  return `${yours} and ${theirs} are even. Nobody gets super hits.`;
}

/** The next useful thing to do, in one or two short sentences. */
export function adviceFor(view: GameView, selection: Selection): string {
  const { you, foe, yourTurn, result } = view;
  if (result) return result === 'won' ? 'You won!' : `${foe.name} won.`;
  if (!yourTurn) return `${foe.name} is playing. Your turn is next.`;

  const card = selectedCard(view, selection);
  const targets = targetsOf(view, selection);
  if (selection?.zone === 'hand' && card) {
    const block = playBlock(you, card);
    if (block) return block;
    if (targets.length > 0) {
      return card.ability === 'nap'
        ? 'Pick an enemy to put to sleep.'
        : 'Pick an enemy to zap.';
    }
    return 'Ready to play.';
  }
  if (selection?.zone === 'you' && card) {
    if (targets.length === 0) return 'Resting. It can attack next turn.';
    if (!targets.includes('player')) {
      return 'A Guard is in the way. Attack it first.';
    }
    return view.foe.board.length > 0
      ? 'Pick who to attack. Monsters hit back!'
      : `Nobody is in the way. Hit ${foe.name}!`;
  }
  if (selection?.zone === 'foe') return `This one is on ${foe.name}'s side.`;

  const canPlay = playableUids(view).size > 0;
  const canAttack = you.board.some(({ ready }) => ready);
  if (canPlay && canAttack) return 'Play a card, or tap a monster to attack.';
  if (canPlay) return 'Tap a card to play it.';
  if (canAttack) return 'Tap a monster to attack.';
  return 'Nothing left to do. End your turn.';
}

/** The same advice for a first match, with the reason for each step. */
export function lessonFor(view: GameView, selection: Selection): string {
  const { you, foe, yourTurn, result, turnCount } = view;
  // After four turns each, a player knows the moves and needs fewer words.
  if (turnCount > 8 && !result) return adviceFor(view, selection);
  if (result === 'won') return 'You won your first match! Now try a friend.';
  if (result === 'lost') return 'So close! Everybody loses one. Go again?';
  if (!yourTurn) {
    return `${foe.name} is playing now. Watch the top half: monsters show up there.`;
  }

  const card = selectedCard(view, selection);
  const targets = targetsOf(view, selection);
  if (selection?.zone === 'hand' && card) {
    if (playBlock(you, card)) return adviceFor(view, selection);
    if (targets.length > 0) {
      return `${ABILITIES[card.ability!].name}! This card needs a target. Tap an enemy with a black tag.`;
    }
    return 'The sword is how hard it hits. The heart is how much damage it can take. Now tap Play it.';
  }
  if (selection?.zone === 'you' && targets.length > 0) {
    if (!targets.includes('player')) {
      return 'See the shield? That monster is a Guard, so you have to hit it first.';
    }
    if (foe.board.length === 0) {
      return `Nobody is in the way! Hit ${foe.name} and take some hearts.`;
    }
    const bonus = beats(you.deck, foe.deck)
      ? `${TYPE_INFO[you.deck].name} beats ${TYPE_INFO[foe.deck].name}, so you do ${SUPER_BONUS} extra to monsters.`
      : 'Hit a monster to clear it away.';
    return `${bonus} They hit back! Or hit ${foe.name} to take hearts.`;
  }
  if (selection) return adviceFor(view, selection);

  const canPlay = playableUids(view).size > 0;
  const canAttack = you.board.some(({ ready }) => ready);
  if (canPlay && turnCount === 1) {
    return 'The yellow coin is your energy. You have 1, so tap the card that costs 1.';
  }
  if (canAttack && turnCount === 1) {
    return 'This monster is Quick, so it can attack right away. Tap it.';
  }
  if (canAttack) return 'You have a monster that is ready. Tap it to attack.';
  if (canPlay) {
    return `You get one more coin each turn. You have ${you.energy} now, so tap a card and play it.`;
  }
  return you.board.length > 0
    ? 'Monsters rest after you play them and after they attack. Tap End turn.'
    : 'Nothing left to do. Tap End turn.';
}
