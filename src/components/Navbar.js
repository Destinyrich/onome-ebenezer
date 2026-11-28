'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV_LINKS = [
  ['/', 'Home'],
  ['/catalog', 'Shop'],
  ['/rent', 'Rent'],
  ['/blog', 'Blog'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    router.push('/');
    setOpen(false);
  };

  const isActive = (path) => path === '/' ? pathname === '/' : pathname.startsWith(path);

  const linkStyle = (path) => ({
    color: isActive(path) ? '#c8883a' : 'rgba(255,255,255,0.75)',
    fontSize: 13,
    padding: '6px 10px',
    borderRadius: 6,
    textDecoration: 'none',
    fontWeight: isActive(path) ? 600 : 400,
    background: isActive(path) ? 'rgba(200,136,58,0.15)' : 'transparent',
    transition: 'all 0.15s',
    whiteSpace: 'nowrap',
  });

  return (
    <>
      <nav style={{
        background: '#1a1208',
        borderBottom: '2px solid #c8883a',
        position: 'sticky', top: 0, zIndex: 1000,
        width: '100%',
      }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto',
          padding: '0 1.25rem',
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
          height: 56,
        }}>
          {/* Logo */}
          <Link href="/" onClick={() => setOpen(false)} style={{
            fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 700,
            color: '#fff', textDecoration: 'none', flexShrink: 0,
          }}>
            The <span style={{ color: '#c8883a' }}>Shelf</span>
          </Link>

          {/* Desktop nav */}
          <div style={{ display: 'flex', gap: 2, alignItems: 'center', flex: 1, justifyContent: 'center', flexWrap: 'nowrap' }}
            className="desktop-nav">
            {NAV_LINKS.map(([path, label]) => (
              <Link key={path} href={path} style={linkStyle(path)}
                onMouseEnter={e => { if (!isActive(path)) { e.target.style.color = '#fff'; e.target.style.background = 'rgba(255,255,255,0.08)'; }}}
                onMouseLeave={e => { if (!isActive(path)) { e.target.style.color = 'rgba(255,255,255,0.75)'; e.target.style.background = 'transparent'; }}}>
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <Link href="/cart" style={{ position: 'relative', color: '#fff', textDecoration: 'none', padding: '6px 8px', borderRadius: 6, fontSize: 18, lineHeight: 1 }}>
              🛒
              {count > 0 && (
                <span style={{
                  background: '#c8883a', color: '#fff',
                  borderRadius: '50%', fontSize: 9, fontWeight: 700,
                  padding: '1px 4px', position: 'absolute', top: 0, right: 0,
                  minWidth: 16, textAlign: 'center', lineHeight: '16px',
                }}>
                  {count}
                </span>
              )}
            </Link>

            {/* Desktop auth - hidden on mobile */}
            <div className="desktop-auth" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {user ? (
                <>
                  {user.is_admin && (
                    <Link href="/admin" style={{ color: '#c8883a', fontSize: 13, textDecoration: 'none', padding: '6px 8px', fontWeight: 600 }}>
                      Admin
                    </Link>
                  )}
                  <Link href="/dashboard" style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, textDecoration: 'none', padding: '6px 8px', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    👤 {user.first_name || user.email.split('@')[0]}
                  </Link>
                  <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.25)', color: 'rgba(255,255,255,0.7)', borderRadius: 6, padding: '5px 10px', fontSize: 12, cursor: 'pointer' }}>
                    Out
                  </button>
                </>
              ) : (
                <Link href="/login" style={{ background: '#c8883a', color: '#fff', borderRadius: 6, padding: '7px 14px', fontSize: 13, textDecoration: 'none', fontWeight: 600 }}>
                  Login
                </Link>
              )}
            </div>

            {/* Hamburger */}
            <button onClick={() => setOpen(!open)}
              className="hamburger"
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 6, display: 'none', flexDirection: 'column', gap: 4 }}>
              {[0,1,2].map(i => (
                <span key={i} style={{
                  display: 'block', width: 22, height: 2,
                  background: '#fff', borderRadius: 2,
                  transition: 'transform 0.2s, opacity 0.2s',
                  transform: open && i === 0 ? 'rotate(45deg) translate(4px, 4px)' : open && i === 2 ? 'rotate(-45deg) translate(4px, -4px)' : 'none',
                  opacity: open && i === 1 ? 0 : 1,
                }} />
              ))}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div style={{
          position: 'fixed', top: 58, left: 0, right: 0, bottom: 0,
          background: '#1a1208', zIndex: 999,
          overflowY: 'auto', padding: '1rem 1.5rem 2rem',
        }}>
          {NAV_LINKS.map(([path, label]) => (
            <Link key={path} href={path} onClick={() => setOpen(false)} style={{
              display: 'block', color: isActive(path) ? '#c8883a' : 'rgba(255,255,255,0.85)',
              fontSize: 18, fontWeight: isActive(path) ? 600 : 400,
              padding: '14px 0', borderBottom: '0.5px solid rgba(255,255,255,0.08)',
              textDecoration: 'none',
            }}>
              {label}
            </Link>
          ))}
          <div style={{ marginTop: 24 }}>
            {user ? (
              <>
                {user.is_admin && (
                <Link href="/admin" onClick={() => setOpen(false)} style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: 16, padding: '12px 0', textDecoration: 'none', borderBottom: '0.5px solid rgba(255,255,255,0.08)' }}>
                  Admin
                </Link>
                )}
                <Link href="/dashboard" onClick={() => setOpen(false)} style={{ display: 'block', color: 'rgba(255,255,255,0.7)', fontSize: 16, padding: '12px 0', textDecoration: 'none', borderBottom: '0.5px solid rgba(255,255,255,0.08)' }}>
                  👤 {user.first_name || user.email}
                </Link>
                <button onClick={handleLogout} style={{ marginTop: 16, width: '100%', background: 'transparent', border: '1px solid rgba(255,255,255,0.25)', color: 'rgba(255,255,255,0.7)', borderRadius: 8, padding: '12px', fontSize: 15, cursor: 'pointer' }}>
                  Logout
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                <Link href="/login" onClick={() => setOpen(false)} style={{ display: 'block', background: '#c8883a', color: '#fff', borderRadius: 8, padding: '13px', fontSize: 15, textDecoration: 'none', fontWeight: 600, textAlign: 'center' }}>
                  Login
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} style={{ display: 'block', background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 8, padding: '13px', fontSize: 15, textDecoration: 'none', textAlign: 'center' }}>
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .desktop-auth { display: none !important; }
          .hamburger { display: flex !important; }
        }
      `}</style>
    </>
  );
}
