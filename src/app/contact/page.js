'use client';

import { useState } from 'react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const inp = { width: '100%', padding: '11px 12px', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: 12 };
  const lab = { fontSize: 11, color: '#7a6a50', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: 4 };

  const faqs = [
    ['How long does shipping take?','Standard shipping takes 5–10 business days. Express (2–3 days) is available at checkout.'],
    ['How does book rental work?','Choose a duration (7, 14, or 30 days), pay a reduced fee, and get instant access. Physical books are shipped and must be returned.'],
    ['Can I return a book after purchase?','Physical books can be returned within 14 days in original condition. Digital formats are non-refundable unless faulty.'],
    ['Do you ship internationally?','Yes — we ship worldwide. Rates and delivery times are shown at checkout.'],
    ['How do I access audiobooks and video books?','After purchase or rental, digital titles appear instantly in your dashboard under "My Library".'],
    ['What payment methods are accepted?','We accept cards, bank transfers, and USSD via Paystack.'],
  ];

  return (
    <div>
      <div style={{ background: '#1a1208', padding: 'clamp(2.5rem, 5vw, 3.5rem) 1.5rem', textAlign: 'center' }}>
        <p style={{ fontSize: 11, color: '#c8883a', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 8 }}>Get in touch</p>
        <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(26px, 5vw, 44px)', fontWeight: 700, color: '#fff', marginBottom: 8 }}>Contact us</h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15 }}>Questions, support, partnerships — we're here to help.</p>
      </div>

      <div style={{ maxWidth: 960, margin: '0 auto', padding: 'clamp(2rem, 4vw, 3rem) 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2.5rem', marginBottom: '2.5rem' }}>
          {/* Form */}
          <div>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 600, color: '#1a1208', marginBottom: 18 }}>Send a message</h2>
            {sent ? (
              <div style={{ background: '#eef7f3', border: '1px solid #1D9E75', borderRadius: 12, padding: '1.5rem', textAlign: 'center' }}>
                <p style={{ fontSize: 32, marginBottom: 8 }}>✓</p>
                <p style={{ fontFamily: 'Georgia, serif', fontSize: 18, color: '#0F6E56', marginBottom: 5 }}>Message sent!</p>
                <p style={{ fontSize: 13, color: '#1a6040' }}>We'll reply to {form.email} within 1–2 business days.</p>
                <button onClick={() => { setForm({ name:'', email:'', subject:'', message:'' }); setSent(false); }} style={{ marginTop: 12, background: 'none', border: 'none', color: '#1D9E75', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}>Send another</button>
              </div>
            ) : (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginBottom: 0 }}>
                  <div><label style={lab}>Full name *</label><input style={inp} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your name" /></div>
                  <div><label style={lab}>Email address *</label><input style={inp} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@example.com" /></div>
                </div>
                <label style={lab}>Subject</label>
                <select style={inp} value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}>
                  <option value="">Select a topic…</option>
                  <option>Order enquiry</option>
                  <option>Rental question</option>
                  <option>Technical support</option>
                  <option>Partnership / press</option>
                  <option>General message</option>
                </select>
                <label style={lab}>Message *</label>
                <textarea style={{ ...inp, height: 120, resize: 'vertical' }} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="How can we help?" />
                <button onClick={() => { if (form.name && form.email && form.message) setSent(true); }}
                  style={{ background: '#1a1208', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer', width: '100%' }}>
                  Send message
                </button>
              </div>
            )}
          </div>

          {/* Contact info */}
          <div>
            {[['✉','Email','hello@theshelf.com'],['🛠','Support','support@theshelf.com'],['☎','Phone','+234 000 000 0000'],['📍','Address','[Your Address, City, Nigeria]']].map(([icon, label, value]) => (
              <div key={label} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '0.5px solid rgba(100,80,40,0.1)' }}>
                <span style={{ fontSize: 15, width: 20, flexShrink: 0 }}>{icon}</span>
                <div>
                  <p style={{ fontSize: 10, color: '#7a6a50', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 2 }}>{label}</p>
                  <p style={{ fontSize: 14, color: '#4a3c28' }}>{value}</p>
                </div>
              </div>
            ))}
            <div style={{ background: '#faeeda', borderRadius: 10, padding: '12px', marginTop: 16, border: '0.5px solid rgba(200,136,58,0.2)' }}>
              <p style={{ fontSize: 13, color: '#4a3c28', lineHeight: 1.65 }}>
                <strong>Response time:</strong> We typically reply within 1–2 business days.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(18px, 3vw, 24px)', fontWeight: 700, color: '#1a1208', marginBottom: 16 }}>Frequently asked questions</h2>
          {faqs.map(([q, a]) => (
            <div key={q} style={{ borderBottom: '0.5px solid rgba(100,80,40,0.1)', padding: '14px 0' }}>
              <p style={{ fontWeight: 600, fontSize: 14, color: '#1a1208', marginBottom: 5 }}>{q}</p>
              <p style={{ fontSize: 14, color: '#7a6a50', lineHeight: 1.7 }}>{a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
