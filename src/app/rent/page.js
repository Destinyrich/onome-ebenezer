'use client';

import { useState, useEffect } from 'react';
import { storeAPI } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import toast from 'react-hot-toast';
import Link from 'next/link';

const FMT = { physical: '📗', audio: '🎧', video: '🎬' };

export default function RentPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [durations, setDurations] = useState({});
  const { addToCart } = useCart();

  useEffect(() => {
    storeAPI.getBooks({ rentable: 'true', page_size: 100 }).then(r => setBooks(r.data.results || r.data)).finally(() => setLoading(false));
  }, []);

  const getDur = (id) => durations[id] || 7;
  const setDur = (id, d) => setDurations(p => ({ ...p, [id]: d }));
  const price = (book, d) => d === 7 ? book.rental_price_7 : d === 14 ? book.rental_price_14 : book.rental_price_30;

  return (
    <div>
      {/* Hero */}
      <div style={{ background: '#1a1208', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
        <p style={{ fontSize: 11, color: '#c8883a', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 8 }}>Flexible reading</p>
        <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(26px, 5vw, 48px)', fontWeight: 700, color: '#fff', marginBottom: 10 }}>Rent a book</h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15, maxWidth: 460, margin: '0 auto 28px', lineHeight: 1.7 }}>Try any book for 7, 14, or 30 days at a reduced price.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          {[['7 days','~40% off'],['14 days','~30% off'],['30 days','~20% off']].map(([label, disc]) => (
            <div key={label} style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: '16px 20px', textAlign: 'center', border: '0.5px solid rgba(200,136,58,0.2)', minWidth: 100 }}>
              <p style={{ fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700, color: '#fff', margin: 0 }}>{label}</p>
              <p style={{ fontSize: 12, color: '#c8883a', marginTop: 4 }}>{disc}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '3rem 1.25rem' }}>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(20px, 4vw, 26px)', fontWeight: 700, color: '#1a1208', marginBottom: '1.5rem' }}>Available for rent</h2>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
            {[...Array(6)].map((_, i) => <div key={i} style={{ height: 340, background: '#ede7d3', borderRadius: 12, animation: 'pulse 1.5s infinite' }} />)}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
            {books.map(book => {
              const d = getDur(book.id);
              const p = price(book, d);
              return (
                <div key={book.id} style={{ background: '#fff', borderRadius: 12, border: '0.5px solid rgba(100,80,40,0.15)', overflow: 'hidden' }}>
                  <div style={{ height: 150, background: '#f5f0e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, position: 'relative', overflow: 'hidden' }}>
                    {book.cover_image ? <img src={book.cover_image} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : FMT[book.format]}
                    <span style={{ position: 'absolute', top: 8, right: 8, background: '#c8883a', color: '#fff', fontSize: 10, padding: '3px 8px', borderRadius: 20, fontWeight: 700 }}>RENTABLE</span>
                  </div>
                  <div style={{ padding: '14px' }}>
                    <Link href={`/book/${book.slug}`} style={{ fontFamily: 'Georgia, serif', fontSize: 16, fontWeight: 600, color: '#1a1208', textDecoration: 'none', display: 'block', marginBottom: 3, lineHeight: 1.3 }}>{book.title}</Link>
                    <p style={{ fontSize: 12, color: '#7a6a50', marginBottom: 12 }}>by {book.author_name} · {book.format}</p>

                    <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                      {[7, 14, 30].map(n => (
                        <button key={n} onClick={() => setDur(book.id, n)}
                          style={{ flex: 1, padding: '7px 2px', border: `1px solid ${d === n ? '#c8883a' : 'rgba(100,80,40,0.18)'}`, borderRadius: 6, background: d === n ? '#faeeda' : 'transparent', color: d === n ? '#c8883a' : '#7a6a50', fontSize: 12, cursor: 'pointer', fontWeight: d === n ? 600 : 400, textAlign: 'center' }}>
                          {n}d<br />
                          <span style={{ fontSize: 11 }}>₦{parseFloat(price(book, n) || 0).toLocaleString()}</span>
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12 }}>
                      <div>
                        <p style={{ fontSize: 10, color: '#7a6a50', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Rental</p>
                        <p style={{ fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700, color: '#c8883a', lineHeight: 1 }}>₦{parseFloat(p || 0).toLocaleString()}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: 10, color: '#7a6a50' }}>Buy price</p>
                        <p style={{ fontSize: 13, color: '#1a1208', textDecoration: 'line-through' }}>₦{parseFloat(book.buy_price).toLocaleString()}</p>
                      </div>
                    </div>

                    <button onClick={() => { addToCart(book, 'rent', d); toast.success(`${d}-day rental added!`); }}
                      style={{ width: '100%', background: '#c8883a', color: '#fff', border: 'none', borderRadius: 8, padding: '11px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                      Rent for {d} days
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* How it works */}
      <div style={{ background: '#f0ead8', padding: '3rem 1.5rem' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 700, color: '#1a1208', textAlign: 'center', marginBottom: '2rem' }}>How renting works</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
            {[['1','Choose & add','Pick a book and duration'],['2','Pay securely','Via Paystack — cards, transfer'],['3','Access instantly','Digital: instant. Physical: shipped'],['4','Return or extend','Return or extend before due date']].map(([n,t,d]) => (
              <div key={n} style={{ textAlign: 'center', padding: '1.25rem' }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#c8883a', color: '#fff', fontFamily: 'Georgia, serif', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>{n}</div>
                <p style={{ fontWeight: 600, fontSize: 14, color: '#1a1208', marginBottom: 5 }}>{t}</p>
                <p style={{ fontSize: 13, color: '#7a6a50', lineHeight: 1.55 }}>{d}</p>
              </div>
            ))}
          </div>
          <p style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link href="/rental-policy" style={{ color: '#c8883a', fontSize: 14 }}>Read full rental policy →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
