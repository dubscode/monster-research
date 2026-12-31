import { LiveMatch } from '@/components/game/live-match';
import type { Metadata } from 'next';
import { NoMatch } from '@/components/game/no-match';
import { getSnapshot } from '@/lib/matches';

export const metadata: Metadata = {
  title: 'Live match',
  robots: { index: false }
};

export default async function MatchPage({ params }: PageProps<'/match/[id]'>) {
  const snapshot = await getSnapshot((await params).id);
  if (!snapshot) return <NoMatch title='This match is gone' />;
  return <LiveMatch initial={snapshot} />;
}
