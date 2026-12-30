import { asc, desc, eq } from 'drizzle-orm';

import { db } from '@/db';
import { monsters } from '@/db/schema';

const summary = {
  id: monsters.id,
  name: monsters.name,
  imageUrl: monsters.imageUrl,
  safeVotes: monsters.safeVotes,
  dangerousVotes: monsters.dangerousVotes
};

export type MonsterSummary = Awaited<ReturnType<typeof getTopMonsters>>[number];

export function getTopMonsters() {
  return db
    .select(summary)
    .from(monsters)
    .orderBy(desc(monsters.safeVotes), desc(monsters.createdAt))
    .limit(25);
}

export function getOldestMonsters() {
  return db
    .select(summary)
    .from(monsters)
    .orderBy(asc(monsters.createdAt))
    .limit(180);
}

export async function getMonster(id: string) {
  const [monster] = await db.select().from(monsters).where(eq(monsters.id, id));
  return monster ?? null;
}
