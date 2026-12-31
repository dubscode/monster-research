import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata } from 'next';
import { Navbar } from '@/components/navbar';

export const metadata: Metadata = { title: 'Monsters' };

/** Votes need a sign-in. The game does not, so only this page loads Clerk. */
export default function MonstersLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <div className='bg-background min-h-screen'>
        <Navbar />
        {children}
      </div>
    </ClerkProvider>
  );
}
