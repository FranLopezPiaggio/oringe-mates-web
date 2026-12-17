import Link from 'next/link';
import type { Metadata } from 'next';
import LoginForm from '@/features/admin/components/LoginForm';

export const metadata: Metadata = {
  title: 'Ingresar • Origen Mates Admin',
  description: 'Acceso al backoffice de Origen Mates.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-bg-warm flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm bg-surface-card border border-border-warm p-8">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-2">
          Origen Mates
        </p>
        <h1 className="font-serif text-3xl text-brand-brown mb-2">Backoffice</h1>
        <p className="font-sans text-sm text-brand-brown/70 mb-6">
          Ingresá con tu cuenta de administrador para gestionar pedidos y catálogo.
        </p>
        <LoginForm nextPath={params.next} initialError={params.error} />
        <Link
          href="/"
          className="block text-center mt-6 font-sans text-xs text-brand-brown/60 hover:text-brand-brown underline underline-offset-4"
        >
          Volver a la tienda
        </Link>
      </div>
    </main>
  );
}
