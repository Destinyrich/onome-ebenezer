'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ordersAPI, authAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import RequireAuth from '@/components/RequireAuth';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const FMT = { physical: '📗', audio: '🎧', video: '🎬' };
const STATUS_COLOR = { pending:'#f0b429', paid:'#1D9E75', processing:'#378ADD', shipped:'#7F77DD', delivered:'#639922', cancelled:'#E24B4A' };

function DashboardPage() {
  const { user, logout, refreshUser } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '', phone: user?.phone || '', address: user?.address || '', city: user?.city || '', country: user?.country || '' });
  const [saving, setSaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    Promise.all([ordersAPI.getOrders(), ordersAPI.getRentals()])
      .then(([o, r]) => { setOrders(o.data.results || o.data); setRentals(r.data); })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => { await logout(); router.push('/'); };

  const handleSave = async () => {
    setSaving(true);
    try { await authAPI.updateProfile(profileForm); await refreshUser(); toast.success('Profile updated!'); }
    catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const inp = { width: '100%', padding: '9px 12px', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' };
  const lab = { fontSize: 11, color: '#7a6a50', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: 4 };

  const tabs = [['orders','Orders'],['rentals','Rentals'],['wishlist','Wishlist'],['profile','Profile']];

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.25rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#faeeda', border: '2px solid #c8883a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700, color: '#c8883a', flexShrink: 0 }}>
            {(user?.first_name?.[0] || user?.email?.[0] || 'U').toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(18px, 3vw, 22px)', fontWeight: 700, color: '#1a1208', margin: 0 }}>
              {user?.first_name ? `Welcome, ${user.first_name}` : 'My Dashboard'}
            </h1>
            <p style={{ fontSize: 13, color: '#7a6a50', margin: 0 }}>{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, padding: '8px 14px', fontSize: 13, color: '#7a6a50', cursor: 'pointer' }}>Logout</button>
      </div>

      {/* Mobile tab select */}
      <select value={tab} onChange={e => setTab(e.target.value)}
        className="mobile-tab-select"
        style={{ display: 'none', width: '100%', padding: '10px 12px', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, fontSize: 14, marginBottom: 16, background: '#fff', color: '#1a1208', outline: 'none' }}>
        {tabs.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>

      <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Desktop sidebar tabs */}
        <div className="desktop-tabs" style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 12, overflow: 'hidden' }}>
          {tabs.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              style={{ display: 'block', width: '100%', textAlign: 'left', padding: '13px 16px', background: tab === id ? '#faeeda' : 'transparent', border: 'none', borderLeft: `3px solid ${tab === id ? '#c8883a' : 'transparent'}`, fontSize: 14, color: tab === id ? '#c8883a' : '#4a3c28', cursor: 'pointer', fontWeight: tab === id ? 600 : 400 }}>
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ minWidth: 0 }}>
          {tab === 'orders' && (
            <div>
              <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 600, color: '#1a1208', marginBottom: 14 }}>My orders</h2>
              {loading ? <p style={{ color: '#7a6a50' }}>Loading…</p>
                : orders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '3rem', color: '#7a6a50' }}>
                    <p style={{ fontSize: 36, marginBottom: 10 }}>📦</p>
                    <p style={{ marginBottom: 14 }}>No orders yet.</p>
                    <Link href="/catalog" style={{ color: '#c8883a' }}>Browse books →</Link>
                  </div>
                ) : orders.map(order => (
                  <div key={order.id} style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 10, padding: '1rem', marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: 14, color: '#1a1208', margin: 0 }}>Order #{order.id}</p>
                        <p style={{ fontSize: 12, color: '#7a6a50', margin: 0 }}>{new Date(order.created_at).toLocaleDateString()}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 20, background: (STATUS_COLOR[order.status] || '#888') + '22', color: STATUS_COLOR[order.status] || '#888', textTransform: 'uppercase' }}>{order.status}</span>
                        <p style={{ fontFamily: 'Georgia, serif', fontSize: 15, fontWeight: 700, color: '#c8883a', margin: '4px 0 0' }}>₦{parseFloat(order.total_amount).toLocaleString()}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {order.items?.map(item => (
                        <span key={item.id} style={{ fontSize: 11, background: '#f5f0e8', padding: '3px 10px', borderRadius: 20, color: '#4a3c28' }}>
                          {FMT[item.book_detail?.format]} {item.book_detail?.title} · {item.item_type === 'rent' ? `Rent ${item.rental_duration}d` : 'Buy'}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              }
            </div>
          )}

          {tab === 'rentals' && (
            <div>
              <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 600, color: '#1a1208', marginBottom: 14 }}>Active rentals</h2>
              {loading ? <p style={{ color: '#7a6a50' }}>Loading…</p>
                : rentals.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '3rem', color: '#7a6a50' }}>
                    <p style={{ fontSize: 36, marginBottom: 10 }}>🔄</p>
                    <p style={{ marginBottom: 14 }}>No active rentals.</p>
                    <Link href="/rent" style={{ color: '#c8883a' }}>Rent a book →</Link>
                  </div>
                ) : rentals.map(rental => {
                  const end = new Date(rental.rental_end);
                  const daysLeft = Math.ceil((end - Date.now()) / 86400000);
                  return (
                    <div key={rental.id} style={{ background: '#fff', border: `0.5px solid ${daysLeft <= 3 ? 'rgba(226,75,74,0.3)' : 'rgba(100,80,40,0.15)'}`, borderRadius: 10, padding: '1rem', marginBottom: 10 }}>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ fontSize: 28 }}>{FMT[rental.book_detail?.format]}</div>
                        <div style={{ flex: 1, minWidth: 120 }}>
                          <p style={{ fontWeight: 600, fontSize: 14, color: '#1a1208', margin: 0 }}>{rental.book_detail?.title}</p>
                          <p style={{ fontSize: 12, color: '#7a6a50', margin: 0 }}>Due: {end.toLocaleDateString()}</p>
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: daysLeft <= 3 ? '#E24B4A' : '#1D9E75' }}>{daysLeft}d left</span>
                      </div>
                    </div>
                  );
                })
              }
            </div>
          )}

          {tab === 'wishlist' && (
            <div>
              <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 600, color: '#1a1208', marginBottom: 14 }}>Wishlist</h2>
              {!user?.wishlist?.length ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#7a6a50' }}>
                  <p style={{ fontSize: 36, marginBottom: 10 }}>♡</p>
                  <p style={{ marginBottom: 14 }}>Your wishlist is empty.</p>
                  <Link href="/catalog" style={{ color: '#c8883a' }}>Browse books →</Link>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
                  {user.wishlist.map(book => (
                    <Link key={book.id} href={`/book/${book.slug}`} style={{ textDecoration: 'none', background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 10, overflow: 'hidden' }}>
                      <div style={{ height: 100, background: '#f5f0e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>{FMT[book.format]}</div>
                      <div style={{ padding: '8px 10px' }}>
                        <p style={{ fontWeight: 600, fontSize: 12, color: '#1a1208', marginBottom: 3, lineHeight: 1.3 }}>{book.title}</p>
                        <p style={{ fontSize: 12, color: '#c8883a', fontWeight: 600 }}>₦{parseFloat(book.buy_price).toLocaleString()}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div>
              <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 600, color: '#1a1208', marginBottom: 18 }}>My profile</h2>
              <div style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 12, padding: '1.5rem', maxWidth: 520 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 12 }}>
                  <div><label style={lab}>First name</label><input style={inp} value={profileForm.first_name} onChange={e => setProfileForm(f => ({ ...f, first_name: e.target.value }))} /></div>
                  <div><label style={lab}>Last name</label><input style={inp} value={profileForm.last_name} onChange={e => setProfileForm(f => ({ ...f, last_name: e.target.value }))} /></div>
                </div>
                <div style={{ marginBottom: 12 }}><label style={lab}>Phone</label><input style={inp} value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} placeholder="+234 …" /></div>
                <div style={{ marginBottom: 12 }}><label style={lab}>Address</label><input style={inp} value={profileForm.address} onChange={e => setProfileForm(f => ({ ...f, address: e.target.value }))} /></div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 18 }}>
                  <div><label style={lab}>City</label><input style={inp} value={profileForm.city} onChange={e => setProfileForm(f => ({ ...f, city: e.target.value }))} /></div>
                  <div><label style={lab}>Country</label><input style={inp} value={profileForm.country} onChange={e => setProfileForm(f => ({ ...f, country: e.target.value }))} /></div>
                </div>
                <button onClick={handleSave} disabled={saving}
                  style={{ background: '#1a1208', color: '#fff', border: 'none', borderRadius: 8, padding: '11px 22px', fontSize: 14, fontWeight: 600, cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .desktop-tabs { display: none !important; }
          .mobile-tab-select { display: block !important; }
        }
      `}</style>
    </div>
  );
}

export default function Page() {
  return <RequireAuth><DashboardPage /></RequireAuth>;
}
