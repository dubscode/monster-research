import { JoinMatch } from '@/components/game/join-match';
import type { Metadata } from 'next';
import { NoMatch } from '@/components/game/no-match';
import { getInvite } from '@/lib/matches';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Join a match',
  description: 'A friend wants to play you. Pick a box and start.',
  robots: { index: false }
};

export default async function JoinPage({ params }: PageProps<'/join/[code]'>) {
  const { code } = await params;
  const invite = await getInvite(code);
  if (invite?.seated) redirect(`/match/${invite.id}`);
  if (!invite) return <NoMatch title='That code does not work' />;
  if (!invite.open) return <NoMatch title='That match already has 2 players' />;
  return <JoinMatch code={code} host={invite.host} />;
}
