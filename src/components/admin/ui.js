export const C = { ink: '#1a1208', accent: '#c8883a', muted: '#7a6a50', line: '#e8dcc8', bg: '#f9f5ee', card: '#fff' };

export const card = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 10, padding: '1.25rem' };
export const input = {
  width: '100%', padding: '9px 12px', border: `1px solid ${C.line}`, borderRadius: 8, fontSize: 14,
  background: '#fff', color: C.ink, fontFamily: 'inherit', boxSizing: 'border-box',
};
export const label = { display: 'block', fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 5 };
export const btn = {
  padding: '9px 18px', background: C.ink, color: '#fff', border: 'none', borderRadius: 8,
  fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'none', display: 'inline-block',
};
export const btnGhost = { ...btn, background: 'transparent', color: C.ink, border: `1px solid ${C.line}` };
export const btnAccent = { ...btn, background: C.accent };
export const linkBtn = { background: 'none', border: 'none', color: C.accent, cursor: 'pointer', fontSize: 13, padding: 0, fontFamily: 'inherit', textDecoration: 'none' };

export const STATUS_COLORS = {
  pending: ['#b45309', '#fef3c7'], paid: ['#166534', '#dcfce7'], processing: ['#1d4ed8', '#dbeafe'],
  shipped: ['#6d28d9', '#ede9fe'], delivered: ['#065f46', '#d1fae5'], cancelled: ['#991b1b', '#fee2e2'],
};

export const money = (v) => `₦${Number(v || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 })}`;
export const fmtDate = (v, withTime = false) =>
  v ? new Date(v).toLocaleString('en-GB', withTime
    ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export const slugify = (s) =>
  String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function StatusPill({ status }) {
  const [fg, bg] = STATUS_COLORS[status] || ['#444', '#eee'];
  return (
    <span style={{ background: bg, color: fg, padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>
      {status}
    </span>
  );
}

export function errorText(e, fallback = 'Something went wrong') {
  const d = e?.response?.data;
  if (!d) return fallback;
  if (typeof d === 'string') return d;
  if (d.detail) return typeof d.detail === 'string' ? d.detail : fallback;
  if (d.error) return d.error;
  return Object.values(d).flat().filter((x) => typeof x === 'string').join(' ') || fallback;
}
