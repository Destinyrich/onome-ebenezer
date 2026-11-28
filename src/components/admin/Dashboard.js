'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { ORDER_STATUSES } from '@/lib/adminConfig';
import PageHeader from './PageHeader';
import { C, card, btnAccent, money, fmtDate, StatusPill, errorText } from './ui';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/stats').then((r) => setS(r.data)).catch((e) => setError(errorText(e, 'Could not load stats')));
  }, []);

  if (error) return <p style={{ color: '#991b1b' }}>{error}</p>;
  if (!s) return <p style={{ color: C.muted }}>Loading…</p>;

  const stats = [
    ['Revenue', money(s.revenue), '/admin/orders'], ['Orders', s.orders, '/admin/orders'],
    ['Pending orders', s.pending_orders, '/admin/orders'], ['Active rentals', s.active_rentals, '/admin/orders'],
    ['Books', s.books, '/admin/books'], ['Users', s.users, '/admin/users'], ['Published posts', s.published_posts, '/admin/posts'],
  ];

  return (
    <div>
      <PageHeader title="Dashboard">
        <Link href="/admin/books/new" style={btnAccent}>+ Add book</Link>
        <Link href="/admin/posts/new" style={{ ...btnAccent, background: C.ink }}>+ Write post</Link>
      </PageHeader>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14, marginBottom: 20 }}>
        {stats.map(([k, v, href]) => (
          <Link key={k} href={href} style={{ ...card, textDecoration: 'none', display: 'block' }}>
            <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.05em', color: C.muted }}>{k}</div>
            <div style={{ fontFamily: 'Georgia, serif', fontSize: 26, color: C.ink, marginTop: 4 }}>{v}</div>
          </Link>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <div style={card}>
          <h3 style={{ margin: '0 0 12px', fontFamily: 'Georgia, serif' }}>Orders by status</h3>
          {ORDER_STATUSES.map(([v, l]) => (
            <Link key={v} href={`/admin/orders`} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14, color: C.ink, textDecoration: 'none' }}>
              <StatusPill status={v} /> <span>{s.orders_by_status[v] || 0}</span>
            </Link>
          ))}
        </div>
        <div style={card}>
          <h3 style={{ margin: '0 0 12px', fontFamily: 'Georgia, serif' }}>Recent orders</h3>
          {s.recent_orders.length === 0 && <p style={{ color: C.muted, fontSize: 14 }}>No orders yet.</p>}
          {s.recent_orders.map((o) => (
            <Link key={o.id} href={`/admin/orders/${o.id}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '7px 0', borderBottom: `1px solid ${C.line}`, fontSize: 14, color: C.ink, textDecoration: 'none' }}>
              <span>#{o.id} · {o.customer}<br /><span style={{ fontSize: 12, color: C.muted }}>{fmtDate(o.created_at)}</span></span>
              <span style={{ textAlign: 'right' }}>{money(o.total_amount)}<br /><StatusPill status={o.status} /></span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
