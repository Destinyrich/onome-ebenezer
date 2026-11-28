'use client';

import Link from 'next/link';

export default function Footer() {
  const cols = [
    { title: 'Shop', links: [['/catalog','All Books'],['/catalog?format=physical','Physical Books'],['/catalog?format=audio','Audiobooks'],['/catalog?format=video','Video Books'],['/rent','Rent a Book']] },
    { title: 'Company', links: [['/about','About'],['/blog','Blog'],['/contact','Contact']] },
    { title: 'Legal', links: [['/terms','Terms & Conditions'],['/privacy','Privacy Policy'],['/rental-policy','Rental Policy'],['/refunds','Refunds & Returns']] },
  ];
  return (
    <footer style={{ background: '#1a1208', color: 'rgba(255,255,255,0.5)', padding: '3rem 1.5rem 2rem', marginTop: 'auto' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
          <div>
            <p style={{ fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 700, color: '#fff', marginBottom: 10 }}>
              The <span style={{ color: '#c8883a' }}>Shelf</span>
            </p>
            <p style={{ fontSize: 13, lineHeight: 1.7, maxWidth: 220 }}>A personal book platform — buy, rent, and explore physical books, audiobooks, and video books.</p>
          </div>
          {cols.map(col => (
            <div key={col.title}>
              <p style={{ fontWeight: 600, color: '#fff', fontSize: 12, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '1px' }}>{col.title}</p>
              {col.links.map(([to, l]) => (
                <Link key={to} href={to} style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontSize: 13, marginBottom: 7, textDecoration: 'none' }}
                  onMouseEnter={e => e.target.style.color = '#c8883a'}
                  onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.5)'}>{l}</Link>
              ))}
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1.5rem', textAlign: 'center', fontSize: 12 }}>
          © {new Date().getFullYear()} The Shelf. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
