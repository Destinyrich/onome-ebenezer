'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import ResourceForm from '@/components/admin/ResourceForm';
import { RESOURCES } from '@/lib/adminConfig';

export default function AdminNewPage() {
  const { resource } = useParams();
  if (!RESOURCES[resource]?.canCreate) return <p>You can’t add items here. <Link href="/admin">Back to the dashboard</Link></p>;
  return <ResourceForm key={resource} resourceKey={resource} />;
}
