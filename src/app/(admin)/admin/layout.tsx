import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin • Origen Mates',
  description: 'Backoffice de Origen Mates.',
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="min-h-screen bg-bg-warm text-brand-brown">{children}</div>;
}
