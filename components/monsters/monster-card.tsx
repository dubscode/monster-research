'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { loadDossier, vote } from '@/app/monsters/actions';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import type { Monster } from '@/db/schema';
import { MonsterDossier } from './monster-dossier';
import type { MonsterSummary } from '@/lib/monsters';
import monsterPlaceholder from '@/assets/monster-placeholder-loading.png';
import { track } from '@vercel/analytics';
import { useAuth } from '@clerk/nextjs';
import { useState } from 'react';

export default function MonsterCard({ monster }: { monster: MonsterSummary }) {
  const { isSignedIn } = useAuth();
  const [showResearch, setShowResearch] = useState(false);
  const [dossier, setDossier] = useState<Monster | null>(null);

  const handleVoteUp = () => {
    vote(monster.id, 'safe');
    track('monster_voted_up', { monsterId: monster.id });
  };

  const handleVoteDown = () => {
    vote(monster.id, 'dangerous');
    track('monster_voted_down', { monsterId: monster.id });
  };

  const toggleResearch = async () => {
    setShowResearch(!showResearch);
    if (!dossier) setDossier(await loadDossier(monster.id));
  };

  return (
    <Card className='border-primary/20 bg-primary/5 mx-auto w-full max-w-2xl border-2'>
      <CardHeader>
        <CardTitle className='text-center text-2xl font-bold'>
          {monster.name}
        </CardTitle>
      </CardHeader>
      <CardContent className='flex flex-col items-center space-y-4'>
        <Dialog>
          <DialogTrigger asChild>
            <div className='relative size-96 cursor-pointer'>
              <Image
                src={monster.imageUrl || monsterPlaceholder}
                alt={monster.name}
                fill
                sizes='384px'
                className='rounded-lg object-cover'
              />
            </div>
          </DialogTrigger>
          <DialogContent className='max-w-3xl'>
            <div className='relative h-[80vh] w-full'>
              <Image
                src={monster.imageUrl || monsterPlaceholder}
                alt={monster.name}
                fill
                sizes='(min-width: 768px) 768px, 100vw'
                className='object-contain'
              />
            </div>
          </DialogContent>
        </Dialog>

        <div className='w-full text-center'>
          {!isSignedIn ? (
            <p className='text-destructive mb-2 text-sm font-semibold'>
              You must be signed in to vote
            </p>
          ) : null}
          <div className='mb-4 flex justify-center space-x-4'>
            <Button
              className='flex flex-row items-center'
              onClick={handleVoteUp}
              disabled={!isSignedIn}
            >
              <ThumbsUp className='mr-3' /> ({monster.safeVotes})
            </Button>
            <Button onClick={handleVoteDown} disabled={!isSignedIn}>
              <ThumbsDown className='mr-3' /> ({monster.dangerousVotes})
            </Button>
            <Button onClick={toggleResearch}>
              {showResearch ? 'Hide' : 'Show'} Dossier
            </Button>
          </div>
        </div>

        {showResearch && dossier ? <MonsterDossier monster={dossier} /> : null}
      </CardContent>
    </Card>
  );
}
