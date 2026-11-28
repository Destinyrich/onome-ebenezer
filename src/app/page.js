'use client';

import { useState, useEffect } from 'react';
import { storeAPI } from '@/lib/api';
import BookCard from '@/components/BookCard';
import Link from 'next/link';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storeAPI.getFeatured().then(r => setFeatured(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section style={{ background: '#1a1208', padding: '4rem 1.5rem 3rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', color: '#c8883a', marginBottom: 12 }}>Welcome to The Shelf</p>
            <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(30px, 5vw, 56px)', fontWeight: 700, color: '#fff', lineHeight: 1.1, marginBottom: 18 }}>
              Stories worth<br /><em style={{ color: '#c8883a' }}>owning & renting</em>
            </h1>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, marginBottom: 28, maxWidth: 460 }}>
              Discover physical books, audiobooks, and video books. Buy to keep or rent for as little as 7 days.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/catalog" style={{ background: '#c8883a', color: '#fff', borderRadius: 8, padding: '13px 24px', fontSize: 15, textDecoration: 'none', fontWeight: 600 }}>Browse all books</Link>
              <Link href="/rent" style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 8, padding: '13px 24px', fontSize: 15, textDecoration: 'none' }}>Rent a book</Link>
            </div>
            <div style={{ display: 'flex', gap: 28, marginTop: 36, flexWrap: 'wrap' }}>
              {[['12+','Books'],['3','Formats'],['50K+','Readers']].map(([v,l]) => (
                <div key={l}>
                  <p style={{ fontFamily: 'Georgia, serif', fontSize: 26, fontWeight: 700, color: '#c8883a', lineHeight: 1 }}>{v}</p>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[['📗','Physical Books','Hold the pages'],['🎧','Audiobooks','Listen anywhere'],['🎬','Video Books','Watch & read'],['🔄','Rent','Try before buying']].map(([icon,title,desc]) => (
              <div key={title} style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: '1.25rem', border: '0.5px solid rgba(200,136,58,0.2)' }}>
                <div style={{ fontSize: 26, marginBottom: 8 }}>{icon}</div>
                <p style={{ color: '#fff', fontWeight: 600, fontSize: 13, marginBottom: 3 }}>{title}</p>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section style={{ padding: '4rem 1.5rem', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <p style={{ fontSize: 11, color: '#c8883a', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 5 }}>Handpicked for you</p>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: 700, color: '#1a1208' }}>Featured books</h2>
          </div>
          <Link href="/catalog" style={{ color: '#c8883a', fontSize: 14, textDecoration: 'none', fontWeight: 500, whiteSpace: 'nowrap' }}>View all →</Link>
        </div>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
            {[...Array(6)].map((_, i) => <div key={i} style={{ height: 300, background: '#ede7d3', borderRadius: 12, animation: 'pulse 1.5s infinite' }} />)}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
            {featured.map(book => <BookCard key={book.id} book={book} />)}
          </div>
        )}
      </section>

      {/* Format cards */}
      <section style={{ background: '#f0ead8', padding: '4rem 1.5rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 700, color: '#1a1208', textAlign: 'center', marginBottom: '2rem' }}>Shop by format</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {[
              { icon: '📗', label: 'Physical Books', desc: 'Printed editions delivered to your door', path: '/catalog?format=physical', bg: '#e8f0e8' },
              { icon: '🎧', label: 'Audiobooks', desc: 'Listen on any device, anywhere', path: '/catalog?format=audio', bg: '#e8eaf5' },
              { icon: '🎬', label: 'Video Books', desc: 'Cinematic storytelling experience', path: '/catalog?format=video', bg: '#f5ece8' },
            ].map(f => (
              <Link key={f.label} href={f.path} style={{ background: f.bg, borderRadius: 14, padding: '2rem 1.5rem', textAlign: 'center', textDecoration: 'none', border: '0.5px solid rgba(100,80,40,0.1)', display: 'block', transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>{f.icon}</div>
                <p style={{ fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700, color: '#1a1208', marginBottom: 6 }}>{f.label}</p>
                <p style={{ fontSize: 13, color: '#7a6a50' }}>{f.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Rental Banner */}
      <section style={{ background: '#c8883a', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(22px, 4vw, 34px)', fontWeight: 700, color: '#fff', marginBottom: 10 }}>Try before you buy</h2>
        <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.85)', marginBottom: 24, maxWidth: 500, margin: '0 auto 24px', lineHeight: 1.7 }}>Rent any book for 7, 14, or 30 days at a fraction of the purchase price.</p>
        <Link href="/rent" style={{ background: '#fff', color: '#c8883a', borderRadius: 8, padding: '13px 30px', fontSize: 15, fontWeight: 700, textDecoration: 'none' }}>Explore rentals</Link>
      </section>
    </div>
  );
}
