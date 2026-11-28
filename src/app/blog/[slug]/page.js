'use client';

import { useState, useEffect } from 'react';
import { blogAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function BlogPostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    blogAPI.getPost(slug).then(r => setPost(r.data)).catch(() => setPost(null)).finally(() => setLoading(false));
  }, [slug]);

  const handleComment = async () => {
    if (!user) { toast.error('Login to comment'); return; }
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await blogAPI.addComment(slug, { content: comment });
      toast.success('Comment added!');
      const r = await blogAPI.getPost(slug);
      setPost(r.data);
      setComment('');
    } catch { toast.error('Failed to add comment'); } finally { setSubmitting(false); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem', color: '#7a6a50' }}>Loading…</div>;
  if (!post) return <div style={{ textAlign: 'center', padding: '4rem' }}>Post not found. <Link href="/blog">Back to blog</Link></div>;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2.5rem 1.5rem' }}>
      <p style={{ fontSize: 13, color: '#7a6a50', marginBottom: 24 }}>
        <Link href="/blog" style={{ color: '#7a6a50', textDecoration: 'none' }}>← Blog</Link>
      </p>

      {post.category_name && <span style={{ fontSize: 11, fontWeight: 700, color: '#c8883a', textTransform: 'uppercase', letterSpacing: '1px' }}>{post.category_name}</span>}
      <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(26px, 4vw, 42px)', fontWeight: 700, color: '#1a1208', lineHeight: 1.2, margin: '10px 0 12px' }}>{post.title}</h1>

      <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#7a6a50', marginBottom: 28, flexWrap: 'wrap' }}>
        <span>By {post.author_name}</span>
        <span>·</span>
        <span>{new Date(post.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        <span>·</span>
        <span>{post.views} views</span>
        <span>·</span>
        <span>{post.comment_count} comments</span>
      </div>

      {post.cover_image && (
        <img src={post.cover_image} alt={post.title} style={{ width: '100%', height: 360, objectFit: 'cover', borderRadius: 12, marginBottom: 32 }} />
      )}

      <div style={{ fontSize: 16, lineHeight: 1.9, color: '#2c2010', whiteSpace: 'pre-wrap', marginBottom: '3rem' }}>
        {post.content}
      </div>

      {post.tags && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: '3rem', paddingTop: '2rem', borderTop: '1px solid rgba(100,80,40,0.1)' }}>
          {post.tags.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
            <span key={tag} style={{ background: '#f5f0e8', color: '#7a6a50', fontSize: 12, padding: '4px 12px', borderRadius: 20 }}>{tag}</span>
          ))}
        </div>
      )}

      {/* Comments */}
      <div style={{ borderTop: '1px solid rgba(100,80,40,0.1)', paddingTop: '2rem' }}>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 22, fontWeight: 600, color: '#1a1208', marginBottom: 20 }}>
          Comments ({post.comments?.length || 0})
        </h2>
        {post.comments?.map(c => (
          <div key={c.id} style={{ padding: '14px 0', borderBottom: '0.5px solid rgba(100,80,40,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <p style={{ fontWeight: 600, fontSize: 14, color: '#1a1208' }}>{c.user_name}</p>
              <span style={{ fontSize: 12, color: '#7a6a50' }}>{new Date(c.created_at).toLocaleDateString()}</span>
            </div>
            <p style={{ fontSize: 14, color: '#4a3c28', lineHeight: 1.7 }}>{c.content}</p>
          </div>
        ))}

        <div style={{ marginTop: 24, background: '#f9f5ee', borderRadius: 12, padding: '1.5rem' }}>
          <p style={{ fontFamily: 'Georgia, serif', fontSize: 16, fontWeight: 600, color: '#1a1208', marginBottom: 12 }}>Leave a comment</p>
          {user ? (
            <>
              <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Share your thoughts…"
                style={{ width: '100%', padding: '10px 12px', border: '1px solid rgba(100,80,40,0.2)', borderRadius: 8, fontSize: 14, height: 100, resize: 'vertical', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
              <button onClick={handleComment} disabled={submitting || !comment.trim()}
                style={{ marginTop: 10, background: '#1a1208', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, cursor: 'pointer', opacity: submitting ? 0.6 : 1 }}>
                {submitting ? 'Posting…' : 'Post comment'}
              </button>
            </>
          ) : (
            <p style={{ fontSize: 14, color: '#7a6a50' }}>
              <Link href="/login" style={{ color: '#c8883a' }}>Login</Link> to leave a comment.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
