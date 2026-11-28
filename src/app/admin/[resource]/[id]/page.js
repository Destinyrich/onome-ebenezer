'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import ResourceForm from '@/components/admin/ResourceForm';
import { RESOURCES } from '@/lib/adminConfig';

export default function AdminEditPage() {
  const { resource, id } = useParams();
  if (!RESOURCES[resource]?.canEdit) return <p>You can’t edit items here. <Link href="/admin">Back to the dashboard</Link></p>;
  return <ResourceForm key={`${resource}-${id}`} resourceKey={resource} id={id} />;
}
