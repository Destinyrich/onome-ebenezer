'use client';

import RequireAuth from '@/components/RequireAuth';
import { useState, useEffect, useRef } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { ordersAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

function CheckoutPage() {
  const { cart, total, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const redirectingToPayment = useRef(false);
  const [form, setForm] = useState({
    shipping_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
    shipping_address: user?.address || '',
    shipping_city: user?.city || '',
    shipping_country: user?.country || 'Nigeria',
    shipping_phone: user?.phone || '',
  });

  const inp = { width: '100%', padding: '11px 12px', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };
  const lab = { fontSize: 11, color: '#7a6a50', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: 4 };
  const hasPhysical = cart.some(i => i.book.format === 'physical');

  const handleSubmit = async () => {
    if (!form.shipping_name || !form.shipping_phone) { toast.error('Please fill in required fields'); return; }
    setLoading(true);
    try {
      const items = cart.map(item => ({ book_id: item.book.id, type: item.type, rental_duration: item.rentalDuration }));
      const res = await ordersAPI.createOrder({ ...form, items });
      redirectingToPayment.current = true; // don't bounce to /cart when the cart empties
      clearCart();
      window.location.href = res.data.payment_url;
    } catch (e) {
      toast.error(e.response?.data?.error || 'Checkout failed. Please try again.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (cart.length === 0 && !redirectingToPayment.current) router.replace('/cart');
  }, [cart.length, router]);
  if (cart.length === 0) return null;

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 700, color: '#1a1208', marginBottom: '1.5rem' }}>Checkout</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
        {/* Shipping form */}
        <div>
          <div style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 12, padding: '1.5rem', marginBottom: 14 }}>
            <p style={{ fontFamily: 'Georgia, serif', fontSize: 16, fontWeight: 600, color: '#1a1208', marginBottom: 18 }}>
              {hasPhysical ? 'Shipping details' : 'Contact details'}
            </p>
            <label style={lab}>Full name *</label>
            <input style={{ ...inp, marginBottom: 14 }} value={form.shipping_name} onChange={e => setForm(f => ({ ...f, shipping_name: e.target.value }))} placeholder="Your full name" />
            <label style={lab}>Phone number *</label>
            <input style={{ ...inp, marginBottom: hasPhysical ? 14 : 0 }} value={form.shipping_phone} onChange={e => setForm(f => ({ ...f, shipping_phone: e.target.value }))} placeholder="+234 000 000 0000" />
            {hasPhysical && (
              <>
                <label style={lab}>Street address *</label>
                <input style={{ ...inp, marginBottom: 14 }} value={form.shipping_address} onChange={e => setForm(f => ({ ...f, shipping_address: e.target.value }))} placeholder="House number and street name" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={lab}>City *</label>
                    <input style={inp} value={form.shipping_city} onChange={e => setForm(f => ({ ...f, shipping_city: e.target.value }))} placeholder="City" />
                  </div>
                  <div>
                    <label style={lab}>Country</label>
                    <input style={inp} value={form.shipping_country} onChange={e => setForm(f => ({ ...f, shipping_country: e.target.value }))} />
                  </div>
                </div>
              </>
            )}
          </div>
          <div style={{ background: '#faeeda', borderRadius: 10, padding: '12px 14px', border: '0.5px solid rgba(200,136,58,0.25)' }}>
            <p style={{ fontSize: 13, color: '#7a6a50', lineHeight: 1.6 }}>🔒 <strong>Secure payment via Paystack.</strong> Cards, bank transfers, and USSD accepted.</p>
          </div>
        </div>

        {/* Order summary */}
        <div style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 12, padding: '1.25rem' }}>
          <p style={{ fontFamily: 'Georgia, serif', fontSize: 16, fontWeight: 600, color: '#1a1208', marginBottom: 14 }}>Order summary</p>
          {cart.map(item => (
            <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, gap: 8 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, color: '#1a1208', fontWeight: 500, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.book.title}</p>
                <p style={{ fontSize: 11, color: '#7a6a50' }}>{item.type === 'rent' ? `Rent ${item.rentalDuration} days` : 'Purchase'}</p>
              </div>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#c8883a', whiteSpace: 'nowrap' }}>₦{parseFloat(item.price).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid rgba(100,80,40,0.12)', paddingTop: 12, marginTop: 10, display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Total</span>
            <span style={{ fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 20, color: '#c8883a' }}>₦{total.toLocaleString()}</span>
          </div>
          <button onClick={handleSubmit} disabled={loading}
            style={{ width: '100%', background: '#c8883a', color: '#fff', border: 'none', borderRadius: 8, padding: '14px', fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Redirecting to Paystack…' : `Pay ₦${total.toLocaleString()}`}
          </button>
          <p style={{ fontSize: 11, color: '#7a6a50', textAlign: 'center', marginTop: 10 }}>Powered by Paystack · SSL secured</p>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return <RequireAuth><CheckoutPage /></RequireAuth>;
}
