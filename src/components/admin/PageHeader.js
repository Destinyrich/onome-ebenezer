import { C } from './ui';

export default function PageHeader({ title, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
      <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 26, color: C.ink, margin: 0 }}>{title}</h1>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{children}</div>
    </div>
  );
}
