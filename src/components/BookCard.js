'use client';

import { useCart } from '@/context/CartContext';
import { authAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import Link from 'next/link';

const FMT = { physical: '📗', audio: '🎧', video: '🎬' };

export default function BookCard({ book }) {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Login to save to wishlist'); return; }
    try {
      const res = await authAPI.toggleWishlist(book.id);
      toast.success(res.data.status === 'added' ? 'Added to wishlist' : 'Removed from wishlist');
    } catch { toast.error('Failed'); }
  };

  return (
    <div style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 12, overflow: 'hidden', transition: 'transform 0.2s', display: 'flex', flexDirection: 'column' }}
      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
      <Link href={`/book/${book.slug}`} style={{ textDecoration: 'none', color: 'inherit', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 180, background: '#f5f0e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
          {book.cover_image
            ? <img src={book.cover_image} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : FMT[book.format]}
          <span style={{ position: 'absolute', top: 8, left: 8, background: '#c8883a', color: '#fff', fontSize: 9, padding: '3px 7px', borderRadius: 20, fontWeight: 700, textTransform: 'uppercase' }}>
            {book.format}
          </span>
        </div>
        <div style={{ padding: '12px 12px 8px', flex: 1 }}>
          <p style={{ fontFamily: 'Georgia, serif', fontWeight: 600, fontSize: 14, color: '#1a1208', marginBottom: 3, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{book.title}</p>
          <p style={{ fontSize: 11, color: '#7a6a50', marginBottom: 7, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{book.author_name}</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 5, marginBottom: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#c8883a' }}>₦{parseFloat(book.buy_price).toLocaleString()}</span>
            {book.is_rentable && book.rental_price_7 && (
              <span style={{ fontSize: 11, color: '#7a6a50' }}>· from ₦{parseFloat(book.rental_price_7).toLocaleString()}</span>
            )}
          </div>
          {book.average_rating > 0 && (
            <p style={{ fontSize: 11, color: '#c8883a' }}>
              {'★'.repeat(Math.round(book.average_rating))}{'☆'.repeat(5 - Math.round(book.average_rating))}
              <span style={{ color: '#7a6a50', marginLeft: 4 }}>({book.review_count})</span>
            </p>
          )}
        </div>
      </Link>
      <div style={{ padding: '0 12px 12px', display: 'flex', gap: 5 }}>
        <button onClick={() => { addToCart(book, 'buy'); toast.success('Added to cart'); }}
          style={{ flex: 1, background: '#1a1208', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 4px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
          Buy
        </button>
        {book.is_rentable && (
          <button onClick={() => { addToCart(book, 'rent', 7); toast.success('Rental added to cart'); }}
            style={{ flex: 1, background: 'transparent', color: '#c8883a', border: '1px solid #c8883a', borderRadius: 6, padding: '8px 4px', fontSize: 12, cursor: 'pointer' }}>
            Rent
          </button>
        )}
        <button onClick={handleWishlist}
          style={{ background: 'transparent', border: '1px solid rgba(100,80,40,0.18)', borderRadius: 6, padding: '8px 9px', fontSize: 13, cursor: 'pointer' }}>
          ♡
        </button>
      </div>
    </div>
  );
}
