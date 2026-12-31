import { TYPES, isMonsterType } from '@/lib/game/cards';
import { isPlayerName, randomName } from '@/lib/game/names';

import type { Metadata } from 'next';
import { SoloMatch } from '@/components/game/solo-match';
import { randomInt } from 'node:crypto';
import { redirect } from 'next/navigation';

export const metadata: Metadata = { title: 'Play the computer' };

function dealSolo() {
  return {
    seed: randomInt(2 ** 31),
    foe: { name: randomName(), deck: TYPES[randomInt(TYPES.length)] }
  };
}

export default async function PlayPage({ searchParams }: PageProps<'/play'>) {
  const { name, deck, level } = await searchParams;
  if (!isPlayerName(name) || !isMonsterType(deck)) redirect('/');
  return (
    <SoloMatch
      {...dealSolo()}
      you={{ name, deck }}
      level={level === 'easy' ? 'easy' : 'tricky'}
    />
  );
}
