import '@/assets/globals.css';

import { Dela_Gothic_One, Inter, Libre_Franklin } from 'next/font/google';

import { Analytics } from '@vercel/analytics/react';
import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/theme-provider';

const inter = Inter({ subsets: ['latin'] });
const display = Dela_Gothic_One({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-dela'
});
const label = Libre_Franklin({ subsets: ['latin'], variable: '--font-libre' });

export const metadata: Metadata = {
  metadataBase: new URL('https://monster-research.com'),
  title: {
    default: 'Monster Research: a monster card game',
    template: '%s | Monster Research'
  },
  description:
    'Pick a deck of monsters and play a friend or the computer. Free, with no sign-up and no chat.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang='en'
      className={`${display.variable} ${label.variable}`}
      suppressHydrationWarning
    >
      <body className={inter.className}>
        <ThemeProvider
          attribute='class'
          defaultTheme='system'
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
