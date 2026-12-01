import { ORDERS } from '@/lib/data';
import OrderDetailClient from './OrderDetailClient';

export function generateStaticParams() {
  return ORDERS.map((o) => ({ id: o.id }));
}

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetailClient id={id} />;
}
