'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { ORDER_STATUSES } from '@/lib/adminConfig';
import PageHeader from './PageHeader';
import { C, card, input, label, btnAccent, btnGhost, linkBtn, money, fmtDate, StatusPill, errorText } from './ui';

export default function OrderDetail({ id }) {
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  const apply = (o) => { setOrder(o); setStatus(o.status); };

  useEffect(() => {
    api.get(`/admin/orders/${id}`).then((r) => apply(r.data)).catch(() => setNotFound(true));
  }, [id]);

  const saveStatus = async () => {
    setSaving(true);
    try {
      const res = await api.patch(`/admin/orders/${id}`, { status });
      apply(res.data);
      toast.success('Order updated');
    } catch (e) {
      toast.error(errorText(e, 'Could not update the order'));
    } finally {
      setSaving(false);
    }
  };

  const toggleReturned = async (item) => {
    try {
      await api.patch(`/admin/order-items/${item.id}`, { is_returned: !item.is_returned });
      const res = await api.get(`/admin/orders/${id}`);
      apply(res.data);
    } catch (e) {
      toast.error(errorText(e, 'Could not update the rental'));
    }
  };

  if (notFound) return <p style={{ color: C.muted, padding: '2rem' }}>Order not found. <Link href="/admin/orders" style={{ color: C.accent }}>Back to orders</Link></p>;
  if (!order) return <p style={{ color: C.muted, padding: '2rem' }}>Loading…</p>;

  const row = (k, v) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '6px 0', fontSize: 14 }}>
      <span style={{ color: C.muted }}>{k}</span><span style={{ textAlign: 'right', wordBreak: 'break-word' }}>{v || '—'}</span>
    </div>
  );

  return (
    <div>
      <PageHeader title={`Order #${order.id}`}>
        <Link href="/admin/orders" style={btnGhost}>← Back</Link>
      </PageHeader>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 16 }}>
        <div style={card}>
          <h3 style={{ margin: '0 0 8px', fontFamily: 'Georgia, serif' }}>Status</h3>
          <div style={{ marginBottom: 12 }}><StatusPill status={order.status} /></div>
          <label style={label}>Change status</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={status} onChange={(e) => setStatus(e.target.value)} style={input}>
              {ORDER_STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <button onClick={saveStatus} disabled={saving || status === order.status} style={{ ...btnAccent, opacity: saving || status === order.status ? 0.5 : 1 }}>Save</button>
          </div>
          <div style={{ marginTop: 14 }}>
            {row('Placed', fmtDate(order.created_at, true))}
            {row('Paid', order.paid_at ? fmtDate(order.paid_at, true) : 'Not paid')}
            {row('Reference', order.paystack_reference)}
          </div>
        </div>

        <div style={card}>
          <h3 style={{ margin: '0 0 8px', fontFamily: 'Georgia, serif' }}>Customer & shipping</h3>
          {row('Account', order.user_email)}
          {row('Name', order.shipping_name)}
          {row('Phone', order.shipping_phone)}
          {row('Address', order.shipping_address)}
          {row('City', order.shipping_city)}
          {row('Country', order.shipping_country)}
        </div>
      </div>

      <div style={{ ...card, padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ background: C.bg, textAlign: 'left' }}>
              {['Book', 'Type', 'Rental period', 'Price', ''].map((h) => (
                <th key={h} style={{ padding: '10px 14px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '.04em', color: C.muted }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.id} style={{ borderTop: `1px solid ${C.line}` }}>
                <td style={{ padding: '10px 14px' }}>
                  <Link href={`/admin/books/${i.book}`} style={{ color: C.ink }}>{i.book_detail.title}</Link>
                  <div style={{ fontSize: 12, color: C.muted }}>{i.book_detail.format}</div>
                </td>
                <td style={{ padding: '10px 14px', textTransform: 'capitalize' }}>{i.item_type === 'rent' ? `Rent · ${i.rental_duration} days` : 'Buy'}</td>
                <td style={{ padding: '10px 14px', fontSize: 13 }}>
                  {i.item_type === 'rent' ? (i.rental_start ? `${fmtDate(i.rental_start)} → ${fmtDate(i.rental_end)}` : 'Starts when paid') : '—'}
                </td>
                <td style={{ padding: '10px 14px' }}>{money(i.price)}</td>
                <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                  {i.item_type === 'rent' && (
                    <button onClick={() => toggleReturned(i)} style={linkBtn}>{i.is_returned ? 'Returned ✓ (undo)' : 'Mark returned'}</button>
                  )}
                </td>
              </tr>
            ))}
            <tr style={{ borderTop: `2px solid ${C.line}`, fontWeight: 700 }}>
              <td style={{ padding: '12px 14px' }} colSpan={3}>Total</td>
              <td style={{ padding: '12px 14px' }} colSpan={2}>{money(order.total_amount)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
