import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import Image from 'next/image';
import Link from 'next/link';
import type { MonsterSummary } from '@/lib/monsters';
import monsterPlaceholder from '@/assets/monster-placeholder-loading.png';

export default function MonsterLeaderboard({
  monsters
}: {
  monsters: MonsterSummary[];
}) {
  const sortedMonsters = monsters
    .toSorted(
      (a, b) =>
        b.safeVotes - b.dangerousVotes - (a.safeVotes - a.dangerousVotes)
    )
    .slice(0, 10);

  return (
    <Card className='mx-auto w-full max-w-md'>
      <CardHeader>
        <CardTitle className='text-center text-2xl font-bold'>
          Monster Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sortedMonsters.map((monster, index) => (
          <Link key={monster.id} href={`?slide=${monster.id}`}>
            <div className='mb-4 flex items-center space-x-4'>
              <div className='text-2xl font-bold'>{index + 1}.</div>
              <div className='relative h-12 w-12'>
                <Image
                  src={monster.imageUrl || monsterPlaceholder}
                  alt={monster.name}
                  fill
                  sizes='48px'
                  className='rounded-full object-cover'
                />
              </div>
              <div className='grow'>
                <p className='font-semibold'>{monster.name}</p>
                <p className='text-sm text-gray-500'>
                  Votes: {monster.safeVotes - monster.dangerousVotes}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
