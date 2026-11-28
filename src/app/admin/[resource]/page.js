'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import ResourceList from '@/components/admin/ResourceList';
import { RESOURCES } from '@/lib/adminConfig';

export default function AdminListPage() {
  const { resource } = useParams();
  if (!RESOURCES[resource]) return <p>Unknown section. <Link href="/admin">Back to the dashboard</Link></p>;
  return <ResourceList key={resource} resourceKey={resource} />;
}
