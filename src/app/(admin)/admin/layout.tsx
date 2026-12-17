import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminUser } from '@/features/admin/auth/getAdminUser';
import { signOutAdmin } from '@/features/admin/auth/actions';

export const metadata: Metadata = {
  title: 'Admin • Origen Mates',
  description: 'Backoffice de Origen Mates.',
};

const NAV_LINKS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/pedidos', label: 'Pedidos' },
  { href: '/admin/productos', label: 'Productos' },
  { href: '/admin/categorias', label: 'Categorías' },
  { href: '/admin/configuracion', label: 'Configuración' },
];

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const admin = await getAdminUser();
  if (!admin) redirect('/login?next=/admin');

  return (
    <div className="min-h-screen bg-bg-warm text-brand-brown md:flex">
      <aside className="md:w-60 md:min-h-screen border-b md:border-b-0 md:border-r border-border-warm bg-surface-card flex flex-col">
        <div className="p-5 border-b border-border-warm">
          <Link href="/admin" className="font-serif text-xl uppercase tracking-wide text-brand-brown">
            Origen Admin
          </Link>
          <p className="font-sans text-xs text-brand-brown/60 mt-1 truncate">{admin.email}</p>
        </div>
        <nav className="flex-1 p-3 flex md:flex-col gap-1 overflow-x-auto">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-2 font-sans text-sm text-brand-brown/80 hover:text-brand-brown hover:bg-bg-warm transition-colors whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-border-warm space-y-2">
          <Link
            href="/"
            target="_blank"
            className="block px-3 py-2 font-sans text-xs text-brand-brown/70 hover:text-brand-brown"
          >
            Ver tienda ↗
          </Link>
          <form action={signOutAdmin}>
            <button
              type="submit"
              className="w-full px-3 py-2 border border-brand-brown text-brand-brown font-sans text-xs font-semibold uppercase tracking-wider hover:bg-brand-brown hover:text-cream transition-colors cursor-pointer"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-10 max-w-full overflow-x-hidden">{children}</main>
    </div>
  );
}
