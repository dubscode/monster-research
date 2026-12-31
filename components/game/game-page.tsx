import Link from 'next/link';
import type { MonsterType } from '@/lib/game/cards';
import { cn } from '@/lib/utils';

const link =
  'inline-flex min-h-11 items-center underline-offset-4 hover:underline';

/** Every game page except the board: header, one flood of ink, footer. */
export function GamePage({
  ink,
  className,
  children
}: {
  ink: MonsterType;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-ink={ink}
      className='flex min-h-dvh flex-col bg-(--ink) transition-colors duration-300 motion-reduce:transition-none'
    >
      <header className='mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6 sm:py-3'>
        <Link
          href='/'
          className='font-display inline-flex min-h-11 items-center text-lg leading-none sm:text-xl'
        >
          Monster Research
        </Link>
        <Link href='/monsters' className={cn(link, 'font-bold')}>
          All monsters
        </Link>
      </header>
      <main
        className={cn(
          'mx-auto w-full max-w-6xl grow px-4 pt-1 pb-16 sm:px-6 sm:pt-4',
          className
        )}
      >
        {children}
      </main>
      <footer className='bg-plate text-panel [--focus:var(--color-panel)]'>
        <div className='mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 px-4 py-4 sm:px-6'>
          <p>Free to play. No sign-up, no chat, no ads.</p>
          <Link href='/privacy' className={cn(link, 'font-bold')}>
            For parents
          </Link>
        </div>
      </footer>
    </div>
  );
}
