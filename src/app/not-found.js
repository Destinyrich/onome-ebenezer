import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '6rem 1.5rem', color: '#7a6a50' }}>
      <p style={{ fontSize: 60, marginBottom: 16 }}>📚</p>
      <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 28, color: '#1a1208', marginBottom: 8 }}>Page not found</h2>
      <Link href="/" style={{ color: '#c8883a', fontSize: 15 }}>← Back to home</Link>
    </div>
  );
}
