'use client';

import { useState, useEffect } from 'react';
import { blogAPI } from '@/lib/api';
import Link from 'next/link';

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('');

  useEffect(() => { blogAPI.getCategories().then(r => setCategories(r.data)); }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (activeCategory) params.category = activeCategory;
    blogAPI.getPosts(params).then(r => setPosts(r.data.results || r.data)).finally(() => setLoading(false));
  }, [search, activeCategory]);

  const pillStyle = (active) => ({
    padding: '7px 16px', borderRadius: 20, border: `1px solid ${active ? '#c8883a' : 'rgba(100,80,40,0.2)'}`,
    background: active ? '#c8883a' : 'transparent', color: active ? '#fff' : '#7a6a50',
    fontSize: 13, cursor: 'pointer', fontWeight: active ? 600 : 400, whiteSpace: 'nowrap',
  });

  return (
    <div>
      <div style={{ background: '#1a1208', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
        <p style={{ fontSize: 11, color: '#c8883a', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 8 }}>The Shelf Journal</p>
        <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(26px, 5vw, 46px)', fontWeight: 700, color: '#fff', marginBottom: 10 }}>Stories beyond the page</h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15, maxWidth: 420, margin: '0 auto 22px' }}>Book reviews, author insights, reading lists, and more.</p>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search articles…"
          style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 30, padding: '10px 18px', fontSize: 14, color: '#fff', outline: 'none', width: '100%', maxWidth: 320, fontFamily: 'inherit' }} />
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2.5rem 1.25rem' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: '1.75rem', overflowX: 'auto', paddingBottom: 4 }}>
          <button onClick={() => setActiveCategory('')} style={pillStyle(!activeCategory)}>All</button>
          {categories.map(c => (
            <button key={c.id} onClick={() => setActiveCategory(c.slug)} style={pillStyle(activeCategory === c.slug)}>{c.name}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {[...Array(4)].map((_, i) => <div key={i} style={{ height: 320, background: '#ede7d3', borderRadius: 12, animation: 'pulse 1.5s infinite' }} />)}
          </div>
        ) : posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#7a6a50' }}>
            <p style={{ fontSize: 36, marginBottom: 10 }}>✍️</p>
            <p>No posts found. Check back soon!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {posts.map(post => (
              <Link key={post.id} href={`/blog/${post.slug}`} style={{ textDecoration: 'none', background: '#fff', borderRadius: 12, border: '0.5px solid rgba(100,80,40,0.15)', overflow: 'hidden', display: 'block', transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ height: 170, background: '#f5f0e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, overflow: 'hidden' }}>
                  {post.cover_image ? <img src={post.cover_image} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '✍️'}
                </div>
                <div style={{ padding: '1.1rem' }}>
                  {post.category_name && <span style={{ fontSize: 10, fontWeight: 700, color: '#c8883a', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{post.category_name}</span>}
                  <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 17, fontWeight: 700, color: '#1a1208', margin: '6px 0', lineHeight: 1.3 }}>{post.title}</h2>
                  <p style={{ fontSize: 13, color: '#7a6a50', lineHeight: 1.6, marginBottom: 12 }}>{post.excerpt}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#7a6a50', flexWrap: 'wrap', gap: 4 }}>
                    <span>{post.author_name}</span>
                    <span>{new Date(post.created_at).toLocaleDateString()} · {post.comment_count} comments</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
