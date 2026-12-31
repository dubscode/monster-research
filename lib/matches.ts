import 'server-only';

import { type Match, matches } from '@/db/schema';
import { and, eq, isNull, lt, sql } from 'drizzle-orm';
import {
  type Game,
  type GameView,
  type Player,
  type Seat,
  createGame,
  viewFor
} from '@/lib/game/rules';

import type { Reactions } from '@/lib/game/reactions';
import { cookies } from 'next/headers';
import { db } from '@/db';
import { randomInt } from 'node:crypto';

const KEEP_DAYS = 7;
const IDLE_MINUTES = 2;
const PLAYER_COOKIE = 'monster_player';

/** What one player's browser may know about a match. */
export type MatchSnapshot = {
  id: string;
  code: string;
  version: number;
  view: GameView | null;
  reactions: { you: Reactions[0]; foe: Reactions[0] };
};

async function readPlayerId() {
  return (await cookies()).get(PLAYER_COOKIE)?.value ?? null;
}

async function ensurePlayerId() {
  const playerId = (await readPlayerId()) ?? crypto.randomUUID();
  (await cookies()).set(PLAYER_COOKIE, playerId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: KEEP_DAYS * 24 * 60 * 60
  });
  return playerId;
}

function seatOf(match: Match, playerId: string | null): Seat | null {
  if (playerId === null) return null;
  if (match.hostId === playerId) return 0;
  if (match.guestId === playerId) return 1;
  return null;
}

function snapshot(match: Match, seat: Seat): MatchSnapshot {
  return {
    id: match.id,
    code: match.code,
    version: match.version,
    view: match.game && viewFor(match.game, seat),
    reactions: {
      you: match.reactions[seat],
      foe: match.reactions[seat === 0 ? 1 : 0]
    }
  };
}

async function findMatch(id: string) {
  const [match] = await db.select().from(matches).where(eq(matches.id, id));
  return match ?? null;
}

export async function getSnapshot(id: string) {
  const match = await findMatch(id);
  if (!match) return null;
  const seat = seatOf(match, await readPlayerId());
  return seat === null ? null : snapshot(match, seat);
}

export async function getInvite(code: string) {
  const [match] = await db.select().from(matches).where(eq(matches.code, code));
  if (!match) return null;
  return {
    id: match.id,
    host: match.host,
    seated: seatOf(match, await readPlayerId()) !== null,
    open: match.guestId === null
  };
}

export async function createMatch(host: Player) {
  const hostId = await ensurePlayerId();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = String(randomInt(100_000, 1_000_000));
    const [match] = await db
      .insert(matches)
      .values({ code, hostId, host })
      .onConflictDoNothing()
      .returning({ id: matches.id });
    if (match) return match.id;
  }
  throw new Error('No free game code after 5 tries');
}

const firstSeat = () => randomInt(2) as Seat;

/** Returns the match id, or null when nobody can join with this code. */
export async function joinMatch(code: string, guest: Player) {
  const invite = await getInvite(code);
  if (!invite) return null;
  if (invite.seated) return invite.id;
  const guestId = await ensurePlayerId();
  const [joined] = await db
    .update(matches)
    .set({
      guestId,
      game: createGame([invite.host, guest], firstSeat()),
      version: sql`${matches.version} + 1`,
      movedAt: sql`now()`
    })
    .where(and(eq(matches.code, code), isNull(matches.guestId)))
    .returning({ id: matches.id });
  return joined?.id ?? null;
}

type Changes = Partial<Pick<Match, 'game' | 'reactions'>>;

/**
 * Applies one change for the player who asks. Both players can write at the
 * same time, so a write counts only on the version that it read.
 */
export async function changeMatch(
  id: string,
  change: (match: Match & { game: Game }, seat: Seat) => Changes
): Promise<MatchSnapshot | null> {
  const playerId = await readPlayerId();
  for (let attempt = 0; attempt < 3; attempt++) {
    const match = await findMatch(id);
    const seat = match && seatOf(match, playerId);
    if (!match?.game || seat === null) return null;
    const changes = change({ ...match, game: match.game }, seat);
    const [saved] = await db
      .update(matches)
      .set({
        ...changes,
        version: match.version + 1,
        ...(changes.game && { movedAt: sql`now()` })
      })
      .where(and(eq(matches.id, id), eq(matches.version, match.version)))
      .returning();
    if (saved) return snapshot(saved, seat);
  }
  return null;
}

export function isIdle(match: Match) {
  return Date.now() - match.movedAt.getTime() > IDLE_MINUTES * 60_000;
}

export function newRound({ host, game }: { host: Player; game: Game }) {
  const { name, deck } = game.sides[1];
  return createGame([host, { name, deck }], firstSeat());
}

export function deleteOldMatches() {
  return db
    .delete(matches)
    .where(
      lt(matches.createdAt, sql`now() - make_interval(days => ${KEEP_DAYS})`)
    );
}
