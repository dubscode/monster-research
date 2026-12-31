'use server';

import { eq, sql } from 'drizzle-orm';

import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { getMonster } from '@/lib/monsters';
import { monsters } from '@/db/schema';
import { revalidatePath } from 'next/cache';

export async function vote(id: string, kind: 'safe' | 'dangerous') {
  const { userId } = await auth();
  if (!userId) return;

  const column = kind === 'safe' ? 'safeVotes' : 'dangerousVotes';
  await db
    .update(monsters)
    .set({ [column]: sql`${monsters[column]} + 1` })
    .where(eq(monsters.id, id));

  revalidatePath('/monsters');
}

export async function loadDossier(id: string) {
  return getMonster(id);
}
