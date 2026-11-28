'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { RESOURCES } from '@/lib/adminConfig';
import PageHeader from './PageHeader';
import { C, card, input, label, btn, btnAccent, btnGhost, slugify, errorText } from './ui';

const initial = (fields) =>
  Object.fromEntries(fields.map((f) => [f.name, f.type === 'bool' ? !!f.default : f.default ?? '']));

function ImageField({ value, onChange }) {
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const upload = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setBusy(true);
    try {
      const res = await api.post('/admin/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onChange(res.data.url);
    } catch (e) {
      toast.error(errorText(e, 'Upload failed'));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
      <div style={{ width: 90, height: 124, borderRadius: 6, border: `1px dashed ${C.line}`, background: C.bg, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.muted, fontSize: 12 }}>
        {value ? <img src={value} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : 'No image'}
      </div>
      <div style={{ flex: '1 1 260px' }}>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => upload(e.target.files?.[0])} style={{ fontSize: 13, marginBottom: 8 }} />
        <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="…or paste an image URL / path" style={input} />
        <p style={{ fontSize: 12, color: C.muted, margin: '6px 0 0' }}>
          {busy ? 'Uploading…' : 'JPG, PNG, WebP or GIF up to 5 MB.'}{' '}
          {value && <button type="button" onClick={() => onChange('')} style={{ background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontSize: 12, padding: 0 }}>Remove</button>}
        </p>
      </div>
    </div>
  );
}

export default function ResourceForm({ resourceKey, id }) {
  const cfg = RESOURCES[resourceKey];
  const router = useRouter();
  const editing = id !== undefined;
  const [values, setValues] = useState(() => initial(cfg.fields));
  const [errors, setErrors] = useState({});
  const [options, setOptions] = useState({});
  const [loading, setLoading] = useState(editing);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const slugTouched = useRef(editing);

  // Load the record when editing
  useEffect(() => {
    if (!editing) return;
    api.get(`/admin/${resourceKey}/${id}`)
      .then((res) => {
        const next = initial(cfg.fields);
        for (const f of cfg.fields) {
          const v = res.data[f.name];
          next[f.name] = f.type === 'bool' ? !!v : v ?? '';
        }
        setValues(next);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [editing, id, resourceKey, cfg.fields]);

  // Load choices for foreign-key dropdowns
  useEffect(() => {
    for (const f of cfg.fields.filter((x) => x.type === 'fk')) {
      api.get(`/admin/${f.resource}`, { params: { page_size: 100 } })
        .then((res) => setOptions((o) => ({ ...o, [f.name]: res.data.results })))
        .catch(() => {});
    }
  }, [cfg.fields]);

  const set = (field, value) => {
    setValues((v) => {
      const next = { ...v, [field.name]: value };
      const slugField = cfg.fields.find((f) => f.type === 'slug' && f.from === field.name);
      if (slugField && !slugTouched.current) next[slugField.name] = slugify(value);
      return next;
    });
    setErrors((e) => ({ ...e, [field.name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (editing) await api.put(`/admin/${resourceKey}/${id}`, values);
      else await api.post(`/admin/${resourceKey}`, values);
      toast.success(`${cfg.singular} saved`);
      router.push(`/admin/${resourceKey}`);
    } catch (err) {
      const d = err.response?.data;
      if (err.response?.status === 400 && d && typeof d === 'object') {
        const fieldErrors = {};
        for (const [k, v] of Object.entries(d)) fieldErrors[k] = Array.isArray(v) ? v.join(' ') : String(v);
        setErrors(fieldErrors);
        toast.error(fieldErrors.detail || 'Please fix the highlighted fields');
      } else {
        toast.error(errorText(err, 'Could not save'));
      }
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete this ${cfg.singular.toLowerCase()}? This can’t be undone.`)) return;
    try {
      await api.delete(`/admin/${resourceKey}/${id}`);
      toast.success('Deleted');
      router.push(`/admin/${resourceKey}`);
    } catch (err) {
      toast.error(errorText(err, 'Could not delete'));
    }
  };

  if (loading) return <p style={{ color: C.muted, padding: '2rem' }}>Loading…</p>;
  if (notFound) return <p style={{ color: C.muted, padding: '2rem' }}>That {cfg.singular.toLowerCase()} doesn’t exist. <Link href={`/admin/${resourceKey}`} style={{ color: C.accent }}>Back to the list</Link></p>;

  const renderInput = (f) => {
    const v = values[f.name];
    switch (f.type) {
      case 'text':
        return <textarea value={v} rows={f.rows || 4} maxLength={f.max && f.max < 100000 ? f.max : undefined} onChange={(e) => set(f, e.target.value)} style={{ ...input, resize: 'vertical', lineHeight: 1.5 }} />;
      case 'bool':
        return (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
            <input type="checkbox" checked={!!v} onChange={(e) => set(f, e.target.checked)} /> {f.label}
          </label>
        );
      case 'enum':
        return (
          <select value={v} onChange={(e) => set(f, e.target.value)} style={input}>
            {f.options.map(([val, lab]) => <option key={val} value={val}>{lab}</option>)}
          </select>
        );
      case 'fk':
        return (
          <select value={v ?? ''} onChange={(e) => set(f, e.target.value)} style={input}>
            <option value="">— None —</option>
            {(options[f.name] || []).map((o) => <option key={o.id} value={o.id}>{o[f.labelKey]}</option>)}
          </select>
        );
      case 'image':
        return <ImageField value={v} onChange={(url) => set(f, url)} />;
      case 'int':
        return <input type="number" min="0" step="1" value={v ?? ''} onChange={(e) => set(f, e.target.value)} style={input} />;
      case 'decimal':
        return <input type="number" min="0" step="0.01" value={v ?? ''} onChange={(e) => set(f, e.target.value)} style={input} />;
      case 'date':
        return <input type="date" value={v ?? ''} onChange={(e) => set(f, e.target.value)} style={input} />;
      case 'slug':
        return <input value={v} onChange={(e) => { slugTouched.current = true; set(f, e.target.value); }} style={{ ...input, fontFamily: 'monospace' }} />;
      default:
        return <input value={v ?? ''} maxLength={f.max} onChange={(e) => set(f, e.target.value)} style={input} />;
    }
  };

  return (
    <div>
      <PageHeader title={`${editing ? 'Edit' : 'Add'} ${cfg.singular.toLowerCase()}`}>
        <Link href={`/admin/${resourceKey}`} style={btnGhost}>← Back</Link>
      </PageHeader>

      <form onSubmit={submit} style={{ ...card, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
        {cfg.fields.map((f) => (
          <div key={f.name} style={{ gridColumn: f.half ? 'auto' : '1 / -1' }}>
            {f.type !== 'bool' && <label style={label}>{f.label}{f.required && <span style={{ color: '#b91c1c' }}> *</span>}</label>}
            {renderInput(f)}
            {errors[f.name] && <p style={{ color: '#b91c1c', fontSize: 12, margin: '5px 0 0' }}>{errors[f.name]}</p>}
          </div>
        ))}
        {errors.detail && <p style={{ gridColumn: '1 / -1', color: '#b91c1c', fontSize: 13, margin: 0 }}>{errors.detail}</p>}
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, justifyContent: 'space-between', flexWrap: 'wrap', borderTop: `1px solid ${C.line}`, paddingTop: 16 }}>
          <button type="submit" disabled={saving} style={{ ...btnAccent, opacity: saving ? 0.6 : 1 }}>{saving ? 'Saving…' : 'Save'}</button>
          {editing && cfg.canDelete && <button type="button" onClick={remove} style={{ ...btn, background: '#b91c1c' }}>Delete</button>}
        </div>
      </form>
    </div>
  );
}
