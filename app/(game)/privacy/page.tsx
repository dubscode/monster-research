import { GamePage } from '@/components/game/game-page';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For parents',
  description: 'What Monster Research keeps about players, and for how long.'
};

const FACTS = [
  {
    title: 'What we ask for',
    text: 'Nothing. There is no account, no email and no typed name. The game picks a made-up name, such as Captain Wobble.'
  },
  {
    title: 'How players talk',
    text: 'They cannot type to each other. In a match they can send one of 6 set reactions, such as “Nice one!”'
  },
  {
    title: 'Who can play whom',
    text: 'Only two people who share a 6-number code. The game never pairs your child with a stranger.'
  },
  {
    title: 'What we keep for a live match',
    text: 'The cards, the made-up names, the reactions, and a random ID in a cookie. The ID lets the right browser play the right hand. We use it for nothing else.'
  },
  {
    title: 'For how long',
    text: 'We delete a match within 8 days after it starts. The cookie ends after 7 days.'
  },
  {
    title: 'Matches against the computer',
    text: 'They run on your device. We do not store them. Your browser remembers the last box and made-up name.'
  },
  {
    title: 'Visitor counts',
    text: 'Vercel Web Analytics counts page visits for us, with the country, the browser and the kind of device. It uses no third-party cookies and drops its record of a visitor after 24 hours.'
  },
  {
    title: 'IP addresses',
    text: 'Our web host, Vercel, sees the IP address of each visit, as every web host does. The game does not save it.'
  },
  {
    title: 'The Monsters page is separate',
    text: 'You can look at the gallery without an account. Voting there needs a sign-in, which is run by Clerk. The game never needs it.'
  }
];

export default function PrivacyPage() {
  return (
    <GamePage ink='wild'>
      <h1 className='font-display text-3xl leading-tight text-balance sm:text-5xl'>
        What the game knows about your child
      </h1>
      <div className='bg-panel border-plate mt-6 max-w-3xl rounded-xl border-2 p-5 sm:p-8'>
        <p className='text-lg leading-snug font-bold'>
          Almost nothing, and nothing that says who they are.
        </p>
        <dl className='border-plate divide-plate/30 mt-4 divide-y border-t-[10px]'>
          {FACTS.map(({ title, text }) => (
            <div
              key={title}
              className='grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[13rem_1fr]'
            >
              <dt className='font-extrabold'>{title}</dt>
              <dd className='leading-relaxed'>{text}</dd>
            </div>
          ))}
        </dl>
        <p className='border-plate border-t-4 pt-4'>
          Questions? The{' '}
          <a
            href='https://github.com/dubscode/monster-research#contact'
            className='font-bold underline underline-offset-4'
          >
            project page
          </a>{' '}
          says who runs this site and how to reach them.
        </p>
      </div>
    </GamePage>
  );
}
