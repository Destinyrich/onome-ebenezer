'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', first_name: '', last_name: '', password: '', password2: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const inp = { width: '100%', padding: '11px 12px', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: 12 };
  const lab = { fontSize: 11, color: '#7a6a50', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: 4 };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try { await register(form); toast.success('Welcome to The Shelf!'); router.push('/dashboard'); }
    catch (e) {
      const errors = e.response?.data;
      toast.error(errors ? Object.values(errors).flat().join(' ') : 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9f5ee', padding: '2rem 1.25rem' }}>
      <div style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 16, padding: 'clamp(1.5rem, 5vw, 2.5rem)', width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <Link href="/" style={{ fontFamily: 'Georgia, serif', fontSize: 24, fontWeight: 700, color: '#1a1208', textDecoration: 'none' }}>
            The <span style={{ color: '#c8883a' }}>Shelf</span>
          </Link>
          <p style={{ color: '#7a6a50', fontSize: 14, marginTop: 6 }}>Create your account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginBottom: 0 }}>
            <div><label style={lab}>First name</label><input style={inp} value={form.first_name} onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} placeholder="First name" /></div>
            <div><label style={lab}>Last name</label><input style={inp} value={form.last_name} onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} placeholder="Last name" /></div>
          </div>
          <label style={lab}>Username</label>
          <input style={inp} value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} placeholder="Choose a username" required />
          <label style={lab}>Email address</label>
          <input style={inp} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" required autoComplete="email" />
          <label style={lab}>Password</label>
          <input style={inp} type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="At least 8 characters" required autoComplete="new-password" />
          <label style={lab}>Confirm password</label>
          <input style={inp} type="password" value={form.password2} onChange={e => setForm(f => ({ ...f, password2: e.target.value }))} placeholder="Repeat password" required autoComplete="new-password" />
          <button type="submit" disabled={loading}
            style={{ width: '100%', background: '#1a1208', color: '#fff', border: 'none', borderRadius: 8, padding: '14px', fontSize: 15, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', marginTop: 4, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: 12, color: '#7a6a50', marginTop: 14, lineHeight: 1.6 }}>
          By signing up you agree to our <Link href="/terms" style={{ color: '#c8883a' }}>Terms</Link> and <Link href="/privacy" style={{ color: '#c8883a' }}>Privacy Policy</Link>.
        </p>
        <p style={{ textAlign: 'center', fontSize: 14, color: '#7a6a50', marginTop: 10 }}>
          Already have an account? <Link href="/login" style={{ color: '#c8883a', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
