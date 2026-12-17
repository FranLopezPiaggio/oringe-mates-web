'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { formatOrderNumberDisplay } from '@/lib/whatsapp';

const LAST_WA_URL_KEY = 'origen-mates:last-wa-url';

function SuccessContent() {
  const params = useSearchParams();
  const order = params.get('order');
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  useEffect(() => {
    try {
      setWhatsappUrl(window.sessionStorage.getItem(LAST_WA_URL_KEY));
    } catch {
      setWhatsappUrl(null);
    }
  }, []);

  return (
    <main className="min-h-screen bg-bg-warm flex items-center justify-center px-4 py-20">
      <div className="max-w-lg w-full text-center bg-surface-card border border-border-warm p-10">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-3">
          Pedido recibido
        </p>
        <h1 className="font-serif text-3xl md:text-4xl text-brand-brown mb-4">
          ¡Gracias por tu compra!
        </h1>
        {order && (
          <p className="font-sans text-sm text-brand-brown/70 mb-2">
            Número de pedido:{' '}
            <span className="font-semibold text-brand-brown">#{formatOrderNumberDisplay(order)}</span>
          </p>
        )}
        <p className="font-sans text-[15px] text-brand-brown/70 mb-6">
          Tu pedido quedó registrado como pendiente de confirmación. Te abrimos WhatsApp con el
          resumen: mandanos el mensaje para confirmar stock, envío y forma de cobro.
        </p>
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block mb-4 font-sans text-sm text-brand-olive underline underline-offset-4 hover:text-brand-brown transition-colors"
          >
            ¿No se abrió WhatsApp? Tocá acá para abrir el chat con tu pedido
          </a>
        )}
        <Link
          href="/catalogo"
          className="inline-flex items-center justify-center px-8 py-3 bg-brand-brown text-cream font-sans text-xs font-semibold uppercase tracking-widest hover:bg-brand-olive transition-colors"
        >
          Seguir explorando
        </Link>
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  );
}
