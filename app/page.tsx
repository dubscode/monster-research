import { getOldestMonsters, getTopMonsters } from '@/lib/monsters';

import { Banner } from '@/components/banner';
import MonsterGallery from '@/components/monsters/monster-gallery';
import MonsterLeaderboard from '@/components/monsters/monster-leaderboard';
import { Navbar } from '@/components/navbar';
import { paginateMonstersFlag } from '@/flags';

export default async function Home() {
  const [paginated, topMonsters] = await Promise.all([
    paginateMonstersFlag(),
    getTopMonsters()
  ]);
  const monsters = paginated ? await getOldestMonsters() : topMonsters;

  return (
    <div className='bg-background min-h-screen'>
      <Navbar />
      <main className='mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8'>
        <Banner />
        <div className='container mx-auto flex flex-col p-8 md:flex-row md:space-x-8'>
          <div className='mb-8 w-full md:mb-0 md:w-1/3'>
            <MonsterLeaderboard monsters={topMonsters} />
          </div>
          <div className='w-full md:w-2/3'>
            <MonsterGallery monsters={monsters} />
          </div>
        </div>
      </main>
    </div>
  );
}
