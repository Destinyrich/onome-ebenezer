'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { RESOURCES } from '@/lib/adminConfig';
import { useAuth } from '@/context/AuthContext';
import PageHeader from './PageHeader';
import { C, card, input, btnAccent, linkBtn, money, fmtDate, StatusPill, errorText } from './ui';

const PAGE_SIZE = 20;

function Cell({ col, row }) {
  const v = row[col.key];
  switch (col.type) {
    case 'bool': return v ? <span style={{ color: '#166534' }}>✓</span> : <span style={{ color: '#bbb' }}>–</span>;
    case 'money': return money(v);
    case 'date': return fmtDate(v);
    case 'status': return <StatusPill status={v} />;
    case 'orderno': return `#${v}`;
    case 'rating': return <span style={{ color: C.accent }}>{'★'.repeat(v)}<span style={{ color: '#ddd' }}>{'★'.repeat(5 - v)}</span></span>;
    case 'thumb':
      return v ? <img src={v} alt="" style={{ width: 34, height: 46, objectFit: 'cover', borderRadius: 4, display: 'block' }} /> : <div style={{ width: 34, height: 46, background: C.bg, borderRadius: 4 }} />;
    case 'text': return <span title={v}>{String(v ?? '').slice(0, 70)}{String(v ?? '').length > 70 ? '…' : ''}</span>;
    default: return v === null || v === undefined || v === '' ? '—' : String(v);
  }
}

export default function ResourceList({ resourceKey }) {
  const cfg = RESOURCES[resourceKey];
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});

  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/admin/${resourceKey}`, { params: { page, search: search || undefined, ...filters } });
      setData(res.data);
      setError('');
    } catch (e) {
      setError(errorText(e, 'Could not load this list.'));
    }
  }, [resourceKey, page, search, filters]);

  useEffect(() => { load(); }, [load]);

  const remove = async (row) => {
    if (!window.confirm(`Delete this ${cfg.singular.toLowerCase()}? This can’t be undone.`)) return;
    try {
      await api.delete(`/admin/${resourceKey}/${row.id}`);
      toast.success('Deleted');
      if (data.results.length === 1 && page > 1) setPage(page - 1);
      else load();
    } catch (e) {
      toast.error(errorText(e, 'Could not delete'));
    }
  };

  const toggleAdmin = async (row) => {
    try {
      await api.patch(`/admin/users/${row.id}`, { is_admin: !row.is_admin });
      toast.success(row.is_admin ? 'Admin access removed' : 'Admin access granted');
      load();
    } catch (e) {
      toast.error(errorText(e, 'Could not update user'));
    }
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1;

  return (
    <div>
      <PageHeader title={cfg.label}>
        {cfg.canCreate && <Link href={`/admin/${resourceKey}/new`} style={btnAccent}>+ Add {cfg.singular.toLowerCase()}</Link>}
      </PageHeader>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={cfg.searchHint || 'Search…'}
          style={{ ...input, flex: '1 1 240px', maxWidth: 380 }}
        />
        {(cfg.filters || []).map((f) => (
          <select
            key={f.param}
            value={filters[f.param] || ''}
            onChange={(e) => { setFilters({ ...filters, [f.param]: e.target.value }); setPage(1); }}
            style={{ ...input, width: 'auto' }}
          >
            <option value="">{f.label}</option>
            {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ))}
      </div>

      <div style={{ ...card, padding: 0, overflowX: 'auto' }}>
        {error ? (
          <p style={{ padding: '2rem', color: '#991b1b', textAlign: 'center' }}>{error}</p>
        ) : !data ? (
          <p style={{ padding: '2rem', color: C.muted, textAlign: 'center' }}>Loading…</p>
        ) : data.results.length === 0 ? (
          <p style={{ padding: '2rem', color: C.muted, textAlign: 'center' }}>Nothing here yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: C.bg, textAlign: 'left' }}>
                {cfg.columns.map((c) => (
                  <th key={c.key} style={{ padding: '10px 14px', fontSize: 12, textTransform: 'uppercase', letterSpacing: '.04em', color: C.muted, whiteSpace: 'nowrap' }}>{c.label}</th>
                ))}
                <th style={{ padding: '10px 14px' }} />
              </tr>
            </thead>
            <tbody>
              {data.results.map((row) => (
                <tr key={row.id} style={{ borderTop: `1px solid ${C.line}` }}>
                  {cfg.columns.map((c) => (
                    <td key={c.key} style={{ padding: '10px 14px', verticalAlign: 'middle' }}><Cell col={c} row={row} /></td>
                  ))}
                  <td style={{ padding: '10px 14px', whiteSpace: 'nowrap', textAlign: 'right' }}>
                    {cfg.actions?.includes('toggle_admin') && row.id !== user.id && (
                      <button onClick={() => toggleAdmin(row)} style={{ ...linkBtn, marginRight: 14 }}>{row.is_admin ? 'Remove admin' : 'Make admin'}</button>
                    )}
                    {cfg.canEdit && <Link href={`/admin/${resourceKey}/${row.id}`} style={{ ...linkBtn, marginRight: cfg.canDelete ? 14 : 0 }}>{cfg.viewLabel || 'Edit'}</Link>}
                    {cfg.canDelete && !(resourceKey === 'users' && row.id === user.id) && (
                      <button onClick={() => remove(row)} style={{ ...linkBtn, color: '#b91c1c' }}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data && data.count > PAGE_SIZE && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, marginTop: 16, fontSize: 14, color: C.muted }}>
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} style={{ ...linkBtn, opacity: page <= 1 ? 0.4 : 1 }}>← Previous</button>
          <span>Page {page} of {totalPages} · {data.count} total</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} style={{ ...linkBtn, opacity: page >= totalPages ? 0.4 : 1 }}>Next →</button>
        </div>
      )}
    </div>
  );
}
