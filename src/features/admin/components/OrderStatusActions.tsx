'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateOrderStatusAction } from '@/features/admin/actions/orders';
import { ORDER_STATUS_LABELS, type OrderStatus } from '@/features/admin/orders/domain/orderStatus';

interface OrderStatusActionsProps {
  orderId: string;
  transitions: OrderStatus[];
}

export default function OrderStatusActions({ orderId, transitions }: OrderStatusActionsProps) {
  const router = useRouter();
  const [pending, setPending] = useState<OrderStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTransition = async (nextStatus: OrderStatus) => {
    if (pending) return;
    setError(null);
    setPending(nextStatus);
    const result = await updateOrderStatusAction(orderId, nextStatus);
    setPending(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.refresh();
  };

  if (transitions.length === 0) {
    return <p className="font-sans text-sm text-brand-brown/60">Este pedido no tiene más transiciones disponibles.</p>;
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {transitions.map((next) => (
          <button
            key={next}
            type="button"
            onClick={() => handleTransition(next)}
            disabled={pending !== null}
            className={`px-4 py-2.5 font-sans text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer border ${
              next === 'CANCELLED'
                ? 'border-error text-error hover:bg-error hover:text-white'
                : 'border-brand-brown bg-brand-brown text-cream hover:bg-brand-olive hover:border-brand-olive'
            }`}
          >
            {pending === next ? 'Actualizando...' : `Marcar como ${ORDER_STATUS_LABELS[next]}`}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="font-sans text-sm text-error">{error}</p>}
    </div>
  );
}
