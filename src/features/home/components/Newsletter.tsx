'use client';

import { useState, FormEvent } from 'react';
import { subscribeNewsletter } from '@/features/home/actions/subscribeNewsletter';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);
    setError(null);
    const result = await subscribeNewsletter({ email });
    setIsLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setIsSubmitted(true);
  };

  return (
    <section className="w-full bg-bg-warm border-t border-border-warm">
      <div className="max-w-2xl mx-auto px-4 py-20 flex flex-col text-center">
        <h2 className="font-serif text-[28px] md:text-[40px] leading-tight text-brand-brown">Unite a nuestra ronda</h2>
        <p className="font-sans text-[15px] leading-6 text-brand-brown/70 mt-3 mb-8 max-w-lg mx-auto">
          Recibí cartas editoriales sobre lanzamientos, eventos de taller y un 10% de cortesía en tu primera orden.
        </p>
        {isSubmitted ? (
          <div className="p-4 bg-surface-card border border-border-warm text-brand-brown font-sans text-[15px]">
            ¡Gracias por unirte! Revisá tu bandeja para confirmar tu suscripción.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ingresá tu correo electrónico..."
              required
              disabled={isLoading}
              className="w-full sm:flex-grow max-w-md px-4 py-3 bg-bg-warm border border-border-warm font-sans text-[15px] text-brand-brown placeholder:text-brand-brown/40 focus:border-brand-olive focus:outline-none transition-colors disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto px-8 py-3 bg-brand-brown text-cream font-sans text-xs font-semibold uppercase tracking-widest hover:bg-brand-olive transition-colors duration-150 shrink-0 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Uniendo...' : 'Unirse'}
            </button>
          </form>
        )}
        {error && <p role="alert" className="font-sans text-sm text-error mt-3">{error}</p>}
        <p className="font-sans text-[11px] text-brand-brown/50 mt-3">Respetamos tu tranquilidad. Solo dos cartas al mes.</p>
      </div>
    </section>
  );
}
