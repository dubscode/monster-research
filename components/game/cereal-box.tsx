import { type MonsterType, TYPE_INFO, deckCards } from '@/lib/game/cards';

import Image from 'next/image';
import { TypeIcon } from './icons';
import { cardArt } from './game-card';
import { cn } from '@/lib/utils';

/** One deck as a cereal box: face-out when chosen, turned to its side if not. */
export function CerealBox({
  type,
  chosen
}: {
  type: MonsterType;
  chosen: boolean;
}) {
  return (
    <div
      data-ink={type}
      className='border-plate text-plate @container relative h-full overflow-hidden rounded-t-md rounded-b-sm border-2 bg-(--ink)'
    >
      {chosen ? <BoxFront type={type} /> : <BoxSide type={type} />}
    </div>
  );
}

function Mascot({ type }: { type: MonsterType }) {
  return (
    <Image
      src={cardArt(deckCards(type).at(-1)!.id)}
      alt=''
      fill
      loading='eager'
      sizes='(min-width: 640px) 440px, 60vw'
      className='object-cover object-[50%_12%]'
    />
  );
}

const BARS = [3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 1, 2, 1, 3, 1, 2, 2, 1, 1, 3];

function Barcode({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('flex items-stretch gap-[2px]', className)}>
      {BARS.map((width, index) => (
        <span key={index} className='bg-plate' style={{ width }} />
      ))}
    </span>
  );
}

function BoxFront({ type }: { type: MonsterType }) {
  const { name, cereal, plan } = TYPE_INFO[type];
  return (
    <div className='animate-snap-in flex h-full flex-col motion-reduce:animate-none'>
      <div className='px-[7cqw] pt-[4.5cqw]'>
        <p className='font-display flex items-center justify-between text-[18cqw] leading-none tracking-tight'>
          {name}
          <TypeIcon type={type} className='size-[0.62em] shrink-0' />
        </p>
        <p className='font-display text-[10cqw] leading-[1.15]'>{cereal}</p>
      </div>
      <div className='relative grow'>
        <Mascot type={type} />
        <svg
          aria-hidden
          viewBox='0 0 400 60'
          preserveAspectRatio='none'
          className='absolute inset-x-0 -top-px h-[9cqw] w-full fill-(--ink)'
        >
          <path d='M0 0h400v18c-46 34-92 40-150 20S120 4 70 28C44 41 20 52 0 48Z' />
        </svg>
      </div>
      <div className='bg-panel border-plate border-t-2 px-[6cqw] py-[2.5cqw]'>
        <p className='text-[max(0.8125rem,4cqw)] leading-snug font-bold text-balance'>
          {plan}
        </p>
        <div className='border-plate mt-[1.5cqw] flex items-stretch justify-between gap-2 border-t pt-[1.5cqw]'>
          <p className='text-xs leading-snug font-semibold'>
            Net weight: 20 monsters
            <span className='block @max-[14rem]:hidden'>
              Packed by Monster Research
            </span>
          </p>
          <Barcode className='@max-[14rem]:hidden' />
        </div>
      </div>
    </div>
  );
}

function BoxSide({ type }: { type: MonsterType }) {
  return (
    <div className='flex h-full'>
      <div className='flex w-full shrink-0 flex-col items-center justify-between py-3 @min-[7rem]:w-[4.5rem]'>
        <TypeIcon type={type} className='size-6 shrink-0' />
        <span className='font-display rotate-180 text-xl leading-none [writing-mode:vertical-rl] sm:text-3xl'>
          {TYPE_INFO[type].name}
        </span>
      </div>
      <div className='relative hidden grow @min-[7rem]:block'>
        <Mascot type={type} />
      </div>
    </div>
  );
}
