'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import RequireAuth from '@/components/RequireAuth';
import { useAuth } from '@/context/AuthContext';
import { NAV, RESOURCES } from '@/lib/adminConfig';
import { C } from './ui';

function Frame({ children }) {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user.is_admin) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 1.5rem', color: C.muted }}>
        <p style={{ fontSize: 44, marginBottom: 12 }}>🔒</p>
        <h2 style={{ fontFamily: 'Georgia, serif', color: C.ink, marginBottom: 8 }}>Admins only</h2>
        <p style={{ marginBottom: 16 }}>Your account doesn’t have access to this area.</p>
        <Link href="/" style={{ color: C.accent }}>← Back to the shop</Link>
      </div>
    );
  }

  const items = [{ href: '/admin', label: 'Dashboard' }, ...NAV.map((k) => ({ href: `/admin/${k}`, label: RESOURCES[k].label }))];
  const active = (href) => (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(href + '/'));

  return (
    <div className="admin-wrap">
      <style>{`
        .admin-wrap { display: flex; gap: 1.5rem; max-width: 1280px; margin: 0 auto; padding: 1.5rem; align-items: flex-start; }
        .admin-side { width: 210px; flex-shrink: 0; background: #fff; border: 1px solid ${C.line}; border-radius: 10px; padding: 10px; position: sticky; top: 76px; }
        .admin-side a { display: block; padding: 9px 12px; border-radius: 7px; font-size: 14px; color: ${C.ink}; text-decoration: none; }
        .admin-side a:hover { background: ${C.bg}; }
        .admin-side a.on { background: ${C.ink}; color: #fff; }
        .admin-main { flex: 1; min-width: 0; }
        @media (max-width: 800px) {
          .admin-wrap { flex-direction: column; padding: 1rem; gap: 1rem; }
          .admin-side { width: 100%; position: static; display: flex; overflow-x: auto; gap: 4px; box-sizing: border-box; }
          .admin-side a { white-space: nowrap; }
        }
      `}</style>
      <nav className="admin-side">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className={active(i.href) ? 'on' : ''}>{i.label}</Link>
        ))}
      </nav>
      <div className="admin-main">{children}</div>
    </div>
  );
}

export default function AdminShell({ children }) {
  return (
    <RequireAuth>
      <Frame>{children}</Frame>
    </RequireAuth>
  );
}
