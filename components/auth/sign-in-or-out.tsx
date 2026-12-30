'use client';

import { SignInButton, UserButton, useAuth } from '@clerk/nextjs';

export function SignInOrOut() {
  const { isSignedIn } = useAuth();
  return isSignedIn ? <UserButton /> : <SignInButton />;
}
