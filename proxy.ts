import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware();

export const config = {
  // Only the Monsters page has a sign-in. The game sets no login cookies.
  matcher: ['/monsters/:path*']
};
