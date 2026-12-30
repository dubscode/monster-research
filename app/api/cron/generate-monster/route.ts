import { generateMonster } from '@/lib/generate-monster';

export const maxDuration = 300;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const monster = await generateMonster();
  return Response.json({ id: monster.id, name: monster.name });
}
