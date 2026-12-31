import type { NextRequest } from 'next/server';
import { getSnapshot } from '@/lib/matches';

/** Players ask this about once a second. It answers 204 when nothing is new. */
export async function GET(
  request: NextRequest,
  ctx: RouteContext<'/api/matches/[id]'>
) {
  const { id } = await ctx.params;
  const snapshot = await getSnapshot(id);
  if (!snapshot) return new Response(null, { status: 404 });
  const seen = Number(request.nextUrl.searchParams.get('seen'));
  if (snapshot.version === seen) return new Response(null, { status: 204 });
  return Response.json(snapshot);
}
