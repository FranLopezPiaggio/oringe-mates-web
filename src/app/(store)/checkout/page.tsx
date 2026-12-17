import type { Metadata } from 'next';
import CheckoutForm from '@/features/checkout/components/CheckoutForm';

export const metadata: Metadata = {
  title: 'Checkout • Origen Mates',
  description: 'Completá tus datos y finalizá tu pedido por WhatsApp.',
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
