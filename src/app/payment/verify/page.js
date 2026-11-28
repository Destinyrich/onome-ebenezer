'use client';

import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { ordersAPI } from '@/lib/api';
import RequireAuth from '@/components/RequireAuth';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function PaymentVerifyPage() {
  const [status, setStatus] = useState('verifying');
  const [order, setOrder] = useState(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    const ref = searchParams.get('ref') || searchParams.get('reference') || searchParams.get('trxref');
    if (!ref) { setStatus('error'); return; }
    ordersAPI.verifyPayment({ reference: ref })
      .then(r => { setStatus(r.data.status === 'success' || r.data.status === 'already_paid' ? 'success' : 'failed'); setOrder(r.data.order); })
      .catch(() => setStatus('error'));
  }, [searchParams]);

  if (status === 'verifying') return (
    <div style={{ textAlign: 'center', padding: '6rem', color: '#7a6a50' }}>
      <p style={{ fontSize: 40, marginBottom: 16 }}>⏳</p>
      <p style={{ fontFamily: 'Georgia, serif', fontSize: 22 }}>Verifying your payment…</p>
    </div>
  );

  if (status === 'success') return (
    <div style={{ textAlign: 'center', padding: '5rem 1.5rem', maxWidth: 600, margin: '0 auto' }}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#eef7f3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, margin: '0 auto 20px' }}>✓</div>
      <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 32, fontWeight: 700, color: '#1a1208', marginBottom: 10 }}>Payment successful!</h1>
      <p style={{ color: '#7a6a50', fontSize: 16, marginBottom: 28, lineHeight: 1.7 }}>
        Thank you for your order. You'll receive a confirmation email shortly. Digital titles are now available in your library.
      </p>
      {order && (
        <div style={{ background: '#f9f5ee', borderRadius: 12, padding: '1.5rem', marginBottom: 28, textAlign: 'left' }}>
          <p style={{ fontWeight: 600, marginBottom: 12, color: '#1a1208' }}>Order #{order.id}</p>
          {order.items?.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, padding: '6px 0', borderBottom: '0.5px solid rgba(100,80,40,0.1)' }}>
              <span style={{ color: '#4a3c28' }}>{item.book_detail?.title}</span>
              <span style={{ color: '#c8883a', fontWeight: 600 }}>₦{parseFloat(item.price).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link href="/dashboard" style={{ background: '#1a1208', color: '#fff', borderRadius: 8, padding: '12px 24px', textDecoration: 'none', fontWeight: 600, fontSize: 14 }}>Go to my library</Link>
        <Link href="/catalog" style={{ background: 'transparent', color: '#c8883a', border: '1px solid #c8883a', borderRadius: 8, padding: '12px 24px', textDecoration: 'none', fontSize: 14 }}>Keep shopping</Link>
      </div>
    </div>
  );

  return (
    <div style={{ textAlign: 'center', padding: '5rem 1.5rem' }}>
      <p style={{ fontSize: 40, marginBottom: 16 }}>❌</p>
      <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 28, color: '#1a1208', marginBottom: 8 }}>Payment could not be verified</h2>
      <p style={{ color: '#7a6a50', marginBottom: 24 }}>If you were charged, please contact us at support@theshelf.com with your reference.</p>
      <Link href="/cart" style={{ background: '#c8883a', color: '#fff', borderRadius: 8, padding: '12px 24px', textDecoration: 'none' }}>Back to cart</Link>
    </div>
  );
}

export default function Page() {
  return <Suspense><RequireAuth><PaymentVerifyPage /></RequireAuth></Suspense>;
}
