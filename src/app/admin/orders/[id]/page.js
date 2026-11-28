'use client';

import { useParams } from 'next/navigation';
import OrderDetail from '@/components/admin/OrderDetail';

export default function AdminOrderPage() {
  const { id } = useParams();
  return <OrderDetail id={id} />;
}
