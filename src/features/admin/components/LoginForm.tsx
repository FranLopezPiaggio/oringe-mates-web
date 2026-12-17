'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';

interface LoginFormProps {
  nextPath?: string;
  initialError?: string;
}

export default function LoginForm({ nextPath, initialError }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(
    initialError === 'forbidden'
      ? 'Tu cuenta no tiene permisos de administrador.'
      : initialError === 'config'
        ? 'Supabase no está configurado. Cargá las credenciales en .env.'
        : null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const destination = nextPath && nextPath.startsWith('/admin') ? nextPath : '/admin';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (!isSupabaseConfigured()) {
      setError('Supabase no está configurado. Cargá NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en .env.');
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError('Credenciales inválidas. Revisá tu email y contraseña.');
        setIsSubmitting(false);
        return;
      }
      router.replace(destination);
      router.refresh();
    } catch {
      setError('No pudimos iniciar sesión. Intentá de nuevo.');
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      <div>
        <label htmlFor="email" className="block font-sans text-[11px] uppercase tracking-wider text-brand-brown/70 mb-1.5">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2.5 bg-bg-warm border border-border-warm text-sm text-brand-brown focus:border-brand-olive focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="password" className="block font-sans text-[11px] uppercase tracking-wider text-brand-brown/70 mb-1.5">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2.5 bg-bg-warm border border-border-warm text-sm text-brand-brown focus:border-brand-olive focus:outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-error bg-error-container/60 border border-error/30 px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 bg-brand-brown text-cream font-sans text-xs font-semibold uppercase tracking-widest hover:bg-brand-olive transition-colors disabled:opacity-50 cursor-pointer"
      >
        {isSubmitting ? 'Ingresando...' : 'Ingresar al backoffice'}
      </button>
    </form>
  );
}
