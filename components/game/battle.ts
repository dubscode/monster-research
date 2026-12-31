import type {
  GameEvent,
  GameView,
  Monster,
  Seat,
  Target
} from '@/lib/game/rules';

import { getCard } from '@/lib/game/cards';

/** A monster's uid, or one of the two players. */
export type Spot = number | 'you' | 'foe';
export type Floater = {
  n: number;
  at: Spot;
  text: string;
  good: boolean;
  delay: number;
};
export type Beat = { n: number; from?: Spot; to: Spot; delay: number };
export type BoardMonster = Monster & { fallen?: boolean };

/** What changed between two views, ready to say, show and animate. */
type Battle = {
  lines: string[];
  floaters: Floater[];
  beats: Beat[];
  yourBoard: BoardMonster[];
  foeBoard: BoardMonster[];
};

const BEAT_MS = 420;
const IMPACT_MS = 160;

export function stillBattle(view: GameView): Battle {
  return {
    lines: [],
    floaters: [],
    beats: [],
    yourBoard: view.you.board,
    foeBoard: view.foe.board
  };
}

/** Keeps knocked-out monsters in their place, so the last hit can be seen. */
function withFallen(before: Monster[], after: Monster[], fallen: Set<number>) {
  const stayed = before.flatMap((monster): BoardMonster[] => {
    const now = after.find(({ uid }) => uid === monster.uid);
    if (now) return [now];
    return fallen.has(monster.uid) ? [{ ...monster, fallen: true }] : [];
  });
  const arrived = after.filter(
    ({ uid }) => !before.some((monster) => monster.uid === uid)
  );
  return [...stayed, ...arrived];
}

/** The number of the last event. It goes up with every play. */
export function lastEvent(view: GameView | null) {
  return view?.events.at(-1)?.n ?? 0;
}

/** The monster that ended the match, unless somebody left or ran out of cards. */
export function lastHit({ result, you, foe, events }: GameView) {
  const [winner, loser] = result === 'won' ? [you, foe] : [foe, you];
  if (loser.hearts > 0) return null;
  const last = events.findLast(({ kind }) =>
    ['attack', 'zap', 'tired'].includes(kind)
  );
  if (last?.kind !== 'attack' && last?.kind !== 'zap') return null;
  const monster = winner.board.find(({ uid }) => uid === last.uid);
  return monster ? getCard(monster.card) : null;
}

export function readBattle(before: GameView, after: GameView): Battle {
  const seen = lastEvent(before);
  const fresh = after.events.filter(({ n }) => n > seen);
  const fallen = new Set(
    fresh.flatMap((event) => (event.kind === 'ko' ? [event.uid] : []))
  );
  return {
    ...choreograph(fresh, after.seat),
    lines: narrate(fresh, before, after),
    yourBoard: withFallen(before.you.board, after.you.board, fallen),
    foeBoard: withFallen(before.foe.board, after.foe.board, fallen)
  };
}

function choreograph(events: GameEvent[], seat: Seat) {
  const floaters: Floater[] = [];
  const beats: Beat[] = [];
  const player = (which: Seat): Spot => (which === seat ? 'you' : 'foe');
  let clock = 0;
  const float = (n: number, at: Spot, text: string, good = false) =>
    floaters.push({ n, at, text, good, delay: clock + IMPACT_MS });

  for (const event of events) {
    const { n } = event;
    switch (event.kind) {
      case 'attack':
      case 'zap': {
        if (beats.length > 0) clock += BEAT_MS;
        const defender = player(event.seat === 0 ? 1 : 0);
        const to = event.target === 'player' ? defender : event.target;
        beats.push({ n, from: event.uid, to, delay: clock });
        break;
      }
      case 'hit': {
        const at =
          event.target === 'player' ? player(event.seat) : event.target;
        float(n, at, `${event.super ? 'Super ' : ''}-${event.amount}`);
        break;
      }
      case 'tired':
        float(n, player(event.seat), `-${event.amount}`);
        break;
      case 'pop':
        float(n, event.uid, 'Pop!');
        break;
      case 'heal':
        float(n, player(event.seat), `+${event.amount}`, true);
        break;
      case 'nap':
        float(n, event.uid, 'Zzz');
        break;
      case 'cheer':
        for (const uid of event.uids) float(n, uid, '+1 power', true);
        break;
    }
  }
  return { floaters, beats };
}

function narrate(events: GameEvent[], before: GameView, after: GameView) {
  const cards = new Map<number, string>();
  for (const { you, foe } of [before, after]) {
    for (const { uid, card } of [...you.board, ...foe.board]) {
      cards.set(uid, card);
    }
  }
  for (const event of events) {
    if (event.kind === 'play') cards.set(event.uid, event.card);
  }

  const { seat, foe } = after;
  const nameOf = (uid: number) => {
    const card = cards.get(uid);
    return card ? getCard(card).name : 'A monster';
  };
  const victim = (target: Target, attacker: Seat) => {
    if (target !== 'player') return nameOf(target);
    return attacker === seat ? foe.name : 'you';
  };

  return events.flatMap((event, index): string[] => {
    switch (event.kind) {
      case 'play':
        return [
          `${event.seat === seat ? 'You' : foe.name} played ${nameOf(event.uid)}.`
        ];
      case 'attack':
      case 'zap': {
        const from = nameOf(event.uid);
        const to = victim(event.target, event.seat);
        const next = events[index + 1];
        if (next?.kind === 'pop') return [`${from} popped ${to}'s bubble.`];
        if (next?.kind !== 'hit') return [`${from} attacked ${to}.`];
        const verb = event.kind === 'zap' ? 'zapped' : 'hit';
        const cheer = next.super ? ' Super hit!' : '';
        return [`${from} ${verb} ${to} for ${next.amount}.${cheer}`];
      }
      case 'ko':
        return [`${nameOf(event.uid)} is knocked out.`];
      case 'nap':
        return [`${nameOf(event.uid)} fell asleep.`];
      case 'heal':
        return [
          `${event.seat === seat ? 'You' : foe.name} got ${event.amount} hearts back.`
        ];
      case 'tired':
        return [
          `${event.seat === seat ? 'You' : foe.name} ran out of cards and lost ${event.amount} hearts.`
        ];
      default:
        return [];
    }
  });
}

/** Attackers jump at what they hit, and what is hit shakes. */
export function animateBattle(root: HTMLElement, beats: Beat[]) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const find = (spot: Spot) =>
    root.querySelector<HTMLElement>(`[data-spot="${spot}"]`);

  for (const { from, to, delay } of beats) {
    const target = find(to);
    const attacker = from === undefined ? null : find(from);
    if (attacker && target) {
      const a = attacker.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      const x = (b.left + b.width / 2 - a.left - a.width / 2) * 0.55;
      const y = (b.top + b.height / 2 - a.top - a.height / 2) * 0.55;
      attacker.animate(
        [
          { transform: 'none', zIndex: 20 },
          { transform: `translate(${x}px, ${y}px) scale(1.08)`, zIndex: 20 },
          { transform: 'none', zIndex: 20 }
        ],
        { duration: 380, delay, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' }
      );
    }
    target?.animate(
      [0, -7, 6, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 260, delay: delay + IMPACT_MS }
    );
  }
}
