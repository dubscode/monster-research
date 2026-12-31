import { deleteOldMatches } from '@/lib/matches';

/** Vercel Cron calls this daily. It only deletes matches past their 7 days. */
export async function GET() {
  await deleteOldMatches();
  return new Response(null, { status: 204 });
}
