'use client';

import Link from 'next/link';

export default function AboutPage() {
  const timeline = [
    { year: '2014', event: 'Published debut novel, launching a decade-long literary journey' },
    { year: '2016', event: 'Released first audiobook, reaching new audiences worldwide' },
    { year: '2018', event: 'Expanded into non-fiction — personal development and creative craft' },
    { year: '2020', event: 'Launched The Shelf to sell and rent books directly to readers' },
    { year: '2022', event: 'Introduced video books — an immersive, first-of-its-kind format' },
    { year: '2024', event: 'Reached 50,000 readers across 30 countries' },
  ];

  return (
    <div>
      {/* Hero */}
      <div style={{ background: '#1a1208', padding: 'clamp(3rem, 6vw, 5rem) 1.5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -50, right: -50, width: 220, height: 220, borderRadius: '50%', border: '50px solid rgba(200,136,58,0.08)', pointerEvents: 'none' }} />
        <p style={{ fontSize: 11, color: '#c8883a', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: 10 }}>Welcome to The Shelf</p>
        <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(28px, 6vw, 54px)', fontWeight: 700, color: '#fff', lineHeight: 1.1, marginBottom: 14, maxWidth: 600, margin: '0 auto 14px' }}>
          Books born from a <em style={{ color: '#c8883a' }}>writer's</em> heart
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15, maxWidth: 480, margin: '14px auto 32px', lineHeight: 1.8 }}>
          The Shelf is the personal book platform of [Author Name] — a space to discover, purchase, and rent stories across physical, audio, and video formats.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 28, flexWrap: 'wrap' }}>
          {[['12+','Books'],['3','Formats'],['50K+','Readers'],['10+','Years']].map(([v,l]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <p style={{ fontFamily: 'Georgia, serif', fontSize: 28, fontWeight: 700, color: '#c8883a', lineHeight: 1 }}>{v}</p>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 3 }}>{l}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: 'clamp(2rem, 4vw, 4rem) 1.5rem' }}>

        {/* Author bio */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '3rem', paddingBottom: '2.5rem', borderBottom: '1px solid rgba(100,80,40,0.1)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 120, height: 120, borderRadius: '50%', background: '#faeeda', border: '3px solid #c8883a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Georgia, serif', fontSize: 38, fontWeight: 700, color: '#c8883a', flexShrink: 0 }}>AN</div>
            <p style={{ fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 700, color: '#1a1208', textAlign: 'center', margin: 0 }}>[Author Name]</p>
            <p style={{ fontSize: 13, color: '#c8883a', letterSpacing: '0.5px', textAlign: 'center', margin: 0 }}>[Author Title · Storyteller]</p>
          </div>
          <div>
            <p style={{ fontSize: 15, color: '#4a3c28', lineHeight: 1.85, marginBottom: 10 }}>
              [Author Name] is a passionate storyteller and author whose works span literary fiction, personal development, and creative non-fiction. With a career spanning over a decade, [he/she/they] has built a devoted readership through authentic, deeply researched, and emotionally resonant writing.
            </p>
            <p style={{ fontSize: 15, color: '#4a3c28', lineHeight: 1.85, marginBottom: 10 }}>
              Born and raised in [Hometown], [Author Name] drew early inspiration from [personal background]. That passion evolved into a prolific writing career now spanning novels, audiobooks, and the innovative video book format.
            </p>
            <p style={{ fontSize: 15, color: '#4a3c28', lineHeight: 1.85 }}>
              The Shelf was created as a direct bridge between author and reader — bypassing traditional gatekeepers to offer fair pricing, flexible rentals, and a curated personal library.
            </p>
          </div>
        </div>

        {/* Mission */}
        <div style={{ marginBottom: '2.5rem' }}>
          <p style={{ fontSize: 11, color: '#c8883a', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 6 }}>Why we exist</p>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 700, color: '#1a1208', marginBottom: 14 }}>Our mission</h2>
          <p style={{ fontSize: 15, color: '#4a3c28', lineHeight: 1.85, marginBottom: 10 }}>The Shelf exists to prove that independent authorship can thrive. Every book here is published, priced, and distributed on terms that respect both the author's craft and the reader's budget.</p>
          <p style={{ fontSize: 15, color: '#4a3c28', lineHeight: 1.85 }}>We believe great stories shouldn't be locked behind expensive prices or inaccessible formats. That's why we offer physical books, audiobooks, and video books — and a rental system that lets you experience any title at a fraction of the purchase price.</p>
        </div>

        {/* Values */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 700, color: '#1a1208', marginBottom: 16 }}>What we stand for</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            {[['◆','Stories that matter','Every book is crafted with intention — to entertain, enlighten, and endure.'],['◈','Accessible to all','Multiple formats and flexible rentals mean great books are within reach of every reader.'],['◇','Author-first','The Shelf gives independent authors a direct, honest relationship with their audience.']].map(([icon,title,body]) => (
              <div key={title} style={{ background: '#fff', border: '0.5px solid rgba(100,80,40,0.15)', borderRadius: 12, padding: '1.25rem' }}>
                <div style={{ fontSize: 20, color: '#c8883a', marginBottom: 8 }}>{icon}</div>
                <p style={{ fontWeight: 600, fontSize: 14, color: '#1a1208', marginBottom: 5 }}>{title}</p>
                <p style={{ fontSize: 13, color: '#7a6a50', lineHeight: 1.65 }}>{body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 700, color: '#1a1208', marginBottom: 20 }}>The journey so far</h2>
          <div style={{ position: 'relative', paddingLeft: 26 }}>
            <div style={{ position: 'absolute', left: 6, top: 6, bottom: 6, width: 2, background: '#f0d9b5', borderRadius: 2 }} />
            {timeline.map((t, i) => (
              <div key={i} style={{ position: 'relative', marginBottom: 18 }}>
                <div style={{ position: 'absolute', left: -26, top: 3, width: 13, height: 13, borderRadius: '50%', background: '#c8883a' }} />
                <span style={{ fontSize: 10, fontWeight: 700, color: '#c8883a', letterSpacing: '0.5px', display: 'block', marginBottom: 2 }}>{t.year}</span>
                <span style={{ fontSize: 14, color: '#4a3c28', lineHeight: 1.65 }}>{t.event}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Formats */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 700, color: '#1a1208', marginBottom: 16 }}>Our book formats</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            {[['📗','Physical books','Beautifully printed editions shipped to your door'],['🎧','Audiobooks','Narrated editions for listening on the go'],['🎬','Video books','Cinematic reading with visuals and narration']].map(([icon,name,desc]) => (
              <div key={name} style={{ background: '#faeeda', borderRadius: 12, padding: '1.25rem', border: '0.5px solid rgba(200,136,58,0.2)' }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
                <p style={{ fontWeight: 600, fontSize: 14, color: '#1a1208', marginBottom: 5 }}>{name}</p>
                <p style={{ fontSize: 13, color: '#7a6a50', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 700, color: '#1a1208', marginBottom: 20 }}>What readers say</h2>
          {[["One of the most distinctive voices in contemporary fiction today. Every page demands your full attention.","Reader review, Goodreads"],["The video book format is unlike anything I've experienced. Emotional, cinematic, and unforgettable.","Verified buyer"],["Renting before buying was such a smart option. I ended up purchasing three books after trying the rental.","The Shelf subscriber"]].map(([q,a],i) => (
            <div key={i} style={{ borderLeft: '3px solid #c8883a', paddingLeft: 14, marginBottom: 22 }}>
              <p style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 15, color: '#4a3c28', lineHeight: 1.75, marginBottom: 5 }}>"{q}"</p>
              <p style={{ fontSize: 12, color: '#7a6a50' }}>— {a}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ background: '#1a1208', borderRadius: 14, padding: 'clamp(1.5rem, 4vw, 2.5rem)', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(20px, 4vw, 28px)', fontWeight: 700, color: '#fff', marginBottom: 10 }}>Ready to find your next great read?</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 22, fontSize: 15, lineHeight: 1.6 }}>Browse our full catalog and start reading today.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/catalog" style={{ background: '#c8883a', color: '#fff', borderRadius: 8, padding: '12px 24px', textDecoration: 'none', fontWeight: 600, fontSize: 14 }}>Browse all books</Link>
            <Link href="/contact" style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 8, padding: '12px 24px', textDecoration: 'none', fontSize: 14 }}>Get in touch</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
