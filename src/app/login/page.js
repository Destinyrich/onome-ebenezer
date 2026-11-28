'use client';

import { Suspense } from 'react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromParam = searchParams.get('from') || '';
  const from = fromParam.startsWith('/') && !fromParam.startsWith('//') ? fromParam : '/dashboard';

  const inp = { width: '100%', padding: '12px 14px', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, fontSize: 15, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: 14 };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { await login(form.email, form.password); toast.success('Welcome back!'); router.push(from); }
    catch { toast.error('Invalid email or password'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9f5ee', padding: '2rem 1.25rem' }}>
      <div style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 16, padding: 'clamp(1.5rem, 5vw, 2.5rem)', width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <Link href="/" style={{ fontFamily: 'Georgia, serif', fontSize: 24, fontWeight: 700, color: '#1a1208', textDecoration: 'none' }}>
            The <span style={{ color: '#c8883a' }}>Shelf</span>
          </Link>
          <p style={{ color: '#7a6a50', fontSize: 14, marginTop: 6 }}>Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <label style={{ fontSize: 12, color: '#7a6a50', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px' }}>Email address</label>
          <input style={inp} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" required autoComplete="email" />
          <label style={{ fontSize: 12, color: '#7a6a50', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px' }}>Password</label>
          <input style={inp} type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Your password" required autoComplete="current-password" />
          <button type="submit" disabled={loading}
            style={{ width: '100%', background: '#1a1208', color: '#fff', border: 'none', borderRadius: 8, padding: '14px', fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', marginTop: 4, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: 14, color: '#7a6a50', marginTop: 18 }}>
          Don't have an account? <Link href="/register" style={{ color: '#c8883a', fontWeight: 600 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense><LoginPage /></Suspense>;
}
