'use client';

import { useState, useEffect } from 'react';
import { storeAPI } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { useParams } from 'next/navigation';

const FMT = { physical: '📗', audio: '🎧', video: '🎬' };

export default function BookDetailPage() {
  const { slug } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('description');
  const [dur, setDur] = useState(7);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    storeAPI.getBook(slug).then(r => setBook(r.data)).catch(() => setBook(null)).finally(() => setLoading(false));
  }, [slug]);

  const handleReview = async () => {
    if (!user) { toast.error('Please login to review'); return; }
    setSubmitting(true);
    try {
      await storeAPI.addReview(slug, reviewForm);
      toast.success('Review submitted!');
      const r = await storeAPI.getBook(slug);
      setBook(r.data);
      setReviewForm({ rating: 5, comment: '' });
    } catch (e) { toast.error(e.response?.data?.detail || 'Could not submit review'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem', color: '#7a6a50' }}>Loading…</div>;
  if (!book) return <div style={{ textAlign: 'center', padding: '4rem' }}>Book not found. <Link href="/catalog">Back</Link></div>;

  const rentalPrice = dur === 7 ? book.rental_price_7 : dur === 14 ? book.rental_price_14 : book.rental_price_30;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '1.5rem 1.25rem' }}>
      <p style={{ fontSize: 13, color: '#7a6a50', marginBottom: 16 }}>
        <Link href="/" style={{ color: '#7a6a50', textDecoration: 'none' }}>Home</Link> →{' '}
        <Link href="/catalog" style={{ color: '#7a6a50', textDecoration: 'none' }}>Catalog</Link> → <span style={{ color: '#1a1208' }}>{book.title}</span>
      </p>

      {/* Top section — stacks on mobile */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem', marginBottom: '2.5rem' }}>
        {/* Cover */}
        <div style={{ maxWidth: 320 }}>
          <div style={{ height: 360, background: '#f5f0e8', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, border: '0.5px solid rgba(100,80,40,0.15)', marginBottom: 12, overflow: 'hidden' }}>
            {book.cover_image
              ? <img src={book.cover_image} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : FMT[book.format]}
          </div>
          {book.average_rating > 0 && (
            <div style={{ textAlign: 'center', fontSize: 13, color: '#c8883a' }}>
              {'★'.repeat(Math.round(book.average_rating))}{'☆'.repeat(5 - Math.round(book.average_rating))}
              <span style={{ color: '#7a6a50', marginLeft: 6, fontSize: 12 }}>{book.average_rating} ({book.review_count})</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            <span style={{ background: '#faeeda', color: '#c8883a', fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20, textTransform: 'uppercase' }}>{book.format}</span>
            {book.category_name && <span style={{ background: '#f5f0e8', color: '#7a6a50', fontSize: 10, padding: '3px 10px', borderRadius: 20 }}>{book.category_name}</span>}
          </div>
          <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(22px, 4vw, 34px)', fontWeight: 700, color: '#1a1208', lineHeight: 1.2, marginBottom: 6 }}>{book.title}</h1>
          <p style={{ fontSize: 15, color: '#7a6a50', marginBottom: 20 }}>by {book.author_name}</p>

          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 24, padding: '16px 0', borderTop: '1px solid rgba(100,80,40,0.1)', borderBottom: '1px solid rgba(100,80,40,0.1)' }}>
            {[['Language', book.language || 'English'], book.pages && ['Pages', book.pages], book.duration_minutes && ['Duration', `${book.duration_minutes} min`]].filter(Boolean).map(([l, v]) => (
              <div key={l}>
                <p style={{ fontSize: 10, color: '#7a6a50', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 3 }}>{l}</p>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#1a1208' }}>{v}</p>
              </div>
            ))}
          </div>

          {/* Buy */}
          <div style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 12, padding: '1.25rem', marginBottom: 14 }}>
            <p style={{ fontSize: 11, color: '#7a6a50', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Purchase</p>
            <p style={{ fontFamily: 'Georgia, serif', fontSize: 28, fontWeight: 700, color: '#c8883a', marginBottom: 14 }}>₦{parseFloat(book.buy_price).toLocaleString()}</p>
            <button onClick={() => { addToCart(book, 'buy'); toast.success('Added to cart!'); }}
              style={{ width: '100%', background: '#1a1208', color: '#fff', border: 'none', borderRadius: 8, padding: '13px', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
              Add to cart — Buy
            </button>
          </div>

          {/* Rent */}
          {book.is_rentable && (
            <div style={{ background: '#faeeda', border: '0.5px solid rgba(200,136,58,0.3)', borderRadius: 12, padding: '1.25rem' }}>
              <p style={{ fontSize: 11, color: '#7a6a50', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>Rent this book</p>
              <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                {[7, 14, 30].map(d => {
                  const p = d === 7 ? book.rental_price_7 : d === 14 ? book.rental_price_14 : book.rental_price_30;
                  return (
                    <button key={d} onClick={() => setDur(d)}
                      style={{ flex: 1, background: dur === d ? '#c8883a' : '#fff', color: dur === d ? '#fff' : '#7a6a50', border: `1px solid ${dur === d ? '#c8883a' : 'rgba(100,80,40,0.2)'}`, borderRadius: 8, padding: '9px 4px', fontSize: 12, cursor: 'pointer', textAlign: 'center' }}>
                      <span style={{ display: 'block', fontWeight: 600 }}>{d}d</span>
                      <span style={{ fontSize: 11 }}>₦{parseFloat(p || 0).toLocaleString()}</span>
                    </button>
                  );
                })}
              </div>
              <button onClick={() => { addToCart(book, 'rent', dur); toast.success(`${dur}-day rental added!`); }}
                style={{ width: '100%', background: '#c8883a', color: '#fff', border: 'none', borderRadius: 8, padding: '12px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                Rent for {dur} days — ₦{parseFloat(rentalPrice || 0).toLocaleString()}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: '1px solid rgba(100,80,40,0.12)', marginBottom: '1.5rem', display: 'flex', gap: 0, overflowX: 'auto' }}>
        {['description','details','reviews'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ background: 'none', border: 'none', borderBottom: `2px solid ${tab === t ? '#c8883a' : 'transparent'}`, padding: '11px 18px', fontSize: 14, color: tab === t ? '#c8883a' : '#7a6a50', cursor: 'pointer', fontWeight: tab === t ? 600 : 400, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
            {t}{t === 'reviews' ? ` (${book.reviews?.length || 0})` : ''}
          </button>
        ))}
      </div>

      {tab === 'description' && <p style={{ fontSize: 15, lineHeight: 1.85, color: '#4a3c28', maxWidth: 700 }}>{book.description}</p>}

      {tab === 'details' && (
        <div style={{ maxWidth: 480 }}>
          {[['ISBN', book.isbn], ['Language', book.language], ['Format', book.format], ['Pages', book.pages], ['Duration', book.duration_minutes && `${book.duration_minutes} minutes`], ['Published', book.published_date], ['Category', book.category_name]].filter(([,v]) => v).map(([l, v]) => (
            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '0.5px solid rgba(100,80,40,0.08)' }}>
              <span style={{ fontSize: 14, color: '#7a6a50' }}>{l}</span>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#1a1208', textTransform: 'capitalize' }}>{v}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'reviews' && (
        <div style={{ maxWidth: 700 }}>
          {!book.reviews?.length && <p style={{ color: '#7a6a50', marginBottom: 20 }}>No reviews yet. Be the first!</p>}
          {book.reviews?.map(r => (
            <div key={r.id} style={{ padding: '14px 0', borderBottom: '0.5px solid rgba(100,80,40,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, flexWrap: 'wrap', gap: 4 }}>
                <p style={{ fontWeight: 600, fontSize: 14, color: '#1a1208' }}>{r.user_name}</p>
                <span style={{ fontSize: 12, color: '#7a6a50' }}>{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
              <p style={{ color: '#c8883a', fontSize: 13, marginBottom: 5 }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
              <p style={{ fontSize: 14, color: '#4a3c28', lineHeight: 1.7 }}>{r.comment}</p>
            </div>
          ))}
          {user && (
            <div style={{ marginTop: 24, background: '#f9f5ee', borderRadius: 12, padding: '1.25rem' }}>
              <p style={{ fontFamily: 'Georgia, serif', fontSize: 16, fontWeight: 600, color: '#1a1208', marginBottom: 14 }}>Leave a review</p>
              <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => setReviewForm(f => ({ ...f, rating: n }))}
                    style={{ fontSize: 24, background: 'none', border: 'none', cursor: 'pointer', color: n <= reviewForm.rating ? '#c8883a' : '#ddd', padding: 2 }}>★</button>
                ))}
              </div>
              <textarea value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} placeholder="Share your thoughts…"
                style={{ width: '100%', padding: '10px 12px', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, fontSize: 14, height: 90, resize: 'vertical', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
              <button onClick={handleReview} disabled={submitting || !reviewForm.comment}
                style={{ marginTop: 8, background: '#1a1208', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 22px', fontSize: 14, cursor: 'pointer', opacity: submitting ? 0.6 : 1 }}>
                {submitting ? 'Submitting…' : 'Submit review'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
