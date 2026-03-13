'use client';

import { useSession } from 'next-auth/react';

export function Navbar() {
  const { data: session } = useSession();

  return (
    <nav>
      {session ? (
        <div>Hello, {session.user?.name}</div>
      ) : (
        <div>Please sign in</div>
      )}
    </nav>
  );
}