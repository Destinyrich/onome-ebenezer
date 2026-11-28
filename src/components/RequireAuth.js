'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

/** Client-side guard: shows the page only to logged-in users, otherwise sends them to /login. */
export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const hadUser = useRef(false);

  useEffect(() => {
    if (user) {
      hadUser.current = true;
    } else if (!loading && !hadUser.current) {
      // Never signed in on this page → go to login. (If the user just logged out here,
      // the logout button already navigates home, so don't override that.)
      router.replace(`/login?from=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return <div style={{ textAlign: 'center', padding: '4rem', color: '#7a6a50' }}>Loading…</div>;
  }
  return children;
}
