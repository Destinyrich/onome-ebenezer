'use client';

import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const FMT = { physical: '📗', audio: '🎧', video: '🎬' };

export default function CartPage() {
  const { cart, removeFromCart, total, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  if (cart.length === 0) return (
    <div style={{ textAlign: 'center', padding: '5rem 1.5rem', color: '#7a6a50' }}>
      <p style={{ fontSize: 52, marginBottom: 14 }}>🛒</p>
      <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 26, color: '#1a1208', marginBottom: 8 }}>Your cart is empty</h2>
      <p style={{ marginBottom: 24, fontSize: 15 }}>Add some books to get started.</p>
      <Link href="/catalog" style={{ background: '#c8883a', color: '#fff', borderRadius: 8, padding: '12px 28px', textDecoration: 'none', fontWeight: 600 }}>Browse books</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 700, color: '#1a1208', marginBottom: '1.5rem' }}>Your cart</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
        {/* Items */}
        <div style={{ gridColumn: 'span 1', minWidth: 0 }}>
          {cart.map(item => (
            <div key={item.key} style={{ display: 'flex', gap: 12, padding: '14px 0', borderBottom: '0.5px solid rgba(100,80,40,0.1)', alignItems: 'flex-start' }}>
              <div style={{ width: 64, height: 64, background: '#f5f0e8', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0, overflow: 'hidden' }}>
                {item.book.cover_image ? <img src={item.book.cover_image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} /> : FMT[item.book.format]}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: 14, color: '#1a1208', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.book.title}</p>
                <p style={{ fontSize: 12, color: '#7a6a50', marginBottom: 5 }}>by {item.book.author_name}</p>
                <span style={{ fontSize: 11, background: item.type === 'rent' ? '#faeeda' : '#f5f0e8', color: item.type === 'rent' ? '#c8883a' : '#7a6a50', padding: '2px 8px', borderRadius: 12, fontWeight: 600 }}>
                  {item.type === 'rent' ? `Rent · ${item.rentalDuration} days` : 'Purchase'}
                </span>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <p style={{ fontFamily: 'Georgia, serif', fontSize: 16, fontWeight: 700, color: '#c8883a', marginBottom: 6 }}>₦{parseFloat(item.price).toLocaleString()}</p>
                <button onClick={() => removeFromCart(item.key)} style={{ background: 'none', border: 'none', color: '#7a6a50', fontSize: 11, cursor: 'pointer', textDecoration: 'underline' }}>Remove</button>
              </div>
            </div>
          ))}
          <button onClick={clearCart} style={{ marginTop: 10, background: 'none', border: 'none', color: '#7a6a50', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}>Clear cart</button>
        </div>

        {/* Summary */}
        <div style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 12, padding: '1.25rem' }}>
          <p style={{ fontFamily: 'Georgia, serif', fontSize: 17, fontWeight: 700, color: '#1a1208', marginBottom: 14 }}>Order summary</p>
          {cart.map(item => (
            <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13, gap: 8 }}>
              <span style={{ color: '#7a6a50', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.book.title}</span>
              <span style={{ color: '#1a1208', fontWeight: 500, flexShrink: 0 }}>₦{parseFloat(item.price).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid rgba(100,80,40,0.12)', paddingTop: 12, marginTop: 12, display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Total</span>
            <span style={{ fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 20, color: '#c8883a' }}>₦{total.toLocaleString()}</span>
          </div>
          {user ? (
            <button onClick={() => router.push('/checkout')}
              style={{ width: '100%', background: '#1a1208', color: '#fff', border: 'none', borderRadius: 8, padding: '13px', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
              Proceed to checkout
            </button>
          ) : (
            <>
              <button onClick={() => router.push('/login')}
                style={{ width: '100%', background: '#1a1208', color: '#fff', border: 'none', borderRadius: 8, padding: '13px', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginBottom: 8 }}>
                Login to checkout
              </button>
              <Link href="/register" style={{ display: 'block', textAlign: 'center', fontSize: 13, color: '#c8883a' }}>Create an account</Link>
            </>
          )}
          <Link href="/catalog" style={{ display: 'block', textAlign: 'center', fontSize: 13, color: '#7a6a50', marginTop: 12, textDecoration: 'none' }}>← Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
