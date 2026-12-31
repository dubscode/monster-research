import { GameButton } from './button';
import { GamePage } from './game-page';
import Link from 'next/link';

export function NoMatch({ title }: { title: string }) {
  return (
    <GamePage ink='cosmic'>
      <h1 className='font-display text-3xl leading-tight text-balance sm:text-5xl'>
        {title}
      </h1>
      <p className='mt-4 mb-6 max-w-[50ch] text-lg'>
        Check the 6 numbers with your friend. Codes stop working after 7 days.
      </p>
      <GameButton asChild>
        <Link href='/'>Back to the shelf</Link>
      </GameButton>
    </GamePage>
  );
}
