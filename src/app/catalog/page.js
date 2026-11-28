'use client';

import { Suspense } from 'react';
import { useState, useEffect } from 'react';
import { storeAPI } from '@/lib/api';
import BookCard from '@/components/BookCard';
import { useSearchParams } from 'next/navigation';

function CatalogPage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ format: '', category: '', ordering: '-created_at' });
  const [showFilters, setShowFilters] = useState(false);
  const searchParams = useSearchParams();
  const formatParam = searchParams.get('format') || '';

  useEffect(() => {
    setFilters(f => ({ ...f, format: formatParam }));
  }, [formatParam]);

  useEffect(() => { storeAPI.getCategories().then(r => setCategories(r.data)); }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page_size: 100 };
    if (filters.format) params.format = filters.format;
    if (filters.category) params.category = filters.category;
    if (search) params.search = search;
    if (filters.ordering) params.ordering = filters.ordering;
    storeAPI.getBooks(params).then(r => setBooks(r.data.results || r.data)).finally(() => setLoading(false));
  }, [filters, search]);

  const sel = { width: '100%', padding: '9px 12px', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, fontSize: 13, background: '#fff', color: '#1a1208', outline: 'none' };
  const lab = { fontSize: 11, color: '#7a6a50', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: 4 };

  const FiltersContent = () => (
    <>
      <div style={{ marginBottom: 16 }}>
        <label style={lab}>Search</label>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Title or author…" style={{ ...sel, padding: '9px 12px' }} />
      </div>
      <div style={{ marginBottom: 16 }}>
        <label style={lab}>Format</label>
        <select style={sel} value={filters.format} onChange={e => setFilters(f => ({ ...f, format: e.target.value }))}>
          <option value="">All formats</option>
          <option value="physical">Physical book</option>
          <option value="audio">Audiobook</option>
          <option value="video">Video book</option>
        </select>
      </div>
      <div style={{ marginBottom: 16 }}>
        <label style={lab}>Category</label>
        <select style={sel} value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
          <option value="">All categories</option>
          {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
      </div>
      <div style={{ marginBottom: 16 }}>
        <label style={lab}>Sort by</label>
        <select style={sel} value={filters.ordering} onChange={e => setFilters(f => ({ ...f, ordering: e.target.value }))}>
          <option value="-created_at">Newest first</option>
          <option value="created_at">Oldest first</option>
          <option value="buy_price">Price: low to high</option>
          <option value="-buy_price">Price: high to low</option>
          <option value="title">A–Z</option>
        </select>
      </div>
      <button onClick={() => { setFilters({ format: '', category: '', ordering: '-created_at' }); setSearch(''); }}
        style={{ width: '100%', background: 'transparent', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, padding: '8px', fontSize: 13, color: '#7a6a50', cursor: 'pointer' }}>
        Clear filters
      </button>
      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(100,80,40,0.1)' }}>
        <p style={{ fontSize: 11, color: '#c8883a', fontWeight: 600, marginBottom: 6 }}>Quick filters</p>
        {['physical','audio','video'].map(fmt => (
          <button key={fmt} onClick={() => { setFilters(f => ({ ...f, format: fmt })); setShowFilters(false); }}
            style={{ display: 'block', width: '100%', textAlign: 'left', background: filters.format === fmt ? '#faeeda' : 'transparent', border: 'none', padding: '7px 10px', borderRadius: 6, fontSize: 13, color: filters.format === fmt ? '#c8883a' : '#7a6a50', cursor: 'pointer', marginBottom: 2, textTransform: 'capitalize' }}>
            {fmt === 'physical' ? '📗 Physical Books' : fmt === 'audio' ? '🎧 Audiobooks' : '🎬 Video Books'}
          </button>
        ))}
      </div>
    </>
  );

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <p style={{ fontSize: 11, color: '#c8883a', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 4 }}>The Shelf</p>
        <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(24px, 4vw, 34px)', fontWeight: 700, color: '#1a1208', marginBottom: 4 }}>Book catalog</h1>
        <p style={{ color: '#7a6a50', fontSize: 14 }}>Browse physical books, audiobooks, and video books. Buy or rent.</p>
      </div>

      {/* Mobile filter toggle */}
      <button onClick={() => setShowFilters(!showFilters)}
        className="mobile-filter-btn"
        style={{ display: 'none', width: '100%', background: '#1a1208', color: '#fff', border: 'none', borderRadius: 8, padding: '11px', fontSize: 14, cursor: 'pointer', marginBottom: 16, fontWeight: 500 }}>
        {showFilters ? '✕ Hide filters' : '⚙ Show filters'} {(filters.format || filters.category || search) ? '· Active' : ''}
      </button>

      {/* Mobile filter panel */}
      {showFilters && (
        <div className="mobile-filters" style={{ display: 'none', background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 12, padding: '1.25rem', marginBottom: 16 }}>
          <FiltersContent />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Desktop Sidebar */}
        <div className="desktop-sidebar" style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 12, padding: '1.25rem', position: 'sticky', top: 72 }}>
          <p style={{ fontFamily: 'Georgia, serif', fontSize: 16, fontWeight: 600, color: '#1a1208', marginBottom: 16 }}>Filter books</p>
          <FiltersContent />
        </div>

        {/* Book grid */}
        <div>
          <p style={{ fontSize: 13, color: '#7a6a50', marginBottom: 12 }}>{loading ? 'Loading…' : `${books.length} book${books.length !== 1 ? 's' : ''} found`}</p>
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 14 }}>
              {[...Array(8)].map((_, i) => <div key={i} style={{ height: 300, background: '#ede7d3', borderRadius: 12, animation: 'pulse 1.5s infinite' }} />)}
            </div>
          ) : books.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#7a6a50' }}>
              <p style={{ fontSize: 40, marginBottom: 10 }}>📚</p>
              <p style={{ fontFamily: 'Georgia, serif', fontSize: 18, marginBottom: 6 }}>No books found</p>
              <p style={{ fontSize: 13 }}>Try adjusting your filters.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 14 }}>
              {books.map(book => <BookCard key={book.id} book={book} />)}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-sidebar { display: none !important; }
          .mobile-filter-btn { display: block !important; }
          .mobile-filters { display: block !important; }
          .catalog-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

export default function Page() {
  return <Suspense><CatalogPage /></Suspense>;
}
