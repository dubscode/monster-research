import type { Metadata } from 'next';
import { SoloMatch } from '@/components/game/solo-match';

export const metadata: Metadata = {
  title: 'Practice match',
  description: 'Learn Monster Research by playing one match with tips.'
};

/** This shuffle opens with a 1-energy card, so the first tip has one to show. */
const FIRST_SHUFFLE = 390;

export default function LearnPage() {
  return (
    <SoloMatch
      lesson
      level='easy'
      seed={FIRST_SHUFFLE}
      you={{ name: 'Captain Wobble', deck: 'storm' }}
      foe={{ name: 'Coach Nugget', deck: 'candy' }}
    />
  );
}
