import SettingsForm from '@/features/admin/components/SettingsForm';
import { getLowStockThresholdFromDb } from '@/features/admin/services/settings';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const threshold = await getLowStockThresholdFromDb();

  return (
    <div className="space-y-6">
      <header>
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-brand-olive mb-1">
          Backoffice
        </p>
        <h1 className="font-serif text-3xl md:text-4xl text-brand-brown">Configuración</h1>
        <p className="font-sans text-sm text-brand-brown/70 mt-1 max-w-2xl">
          Ajustes operativos del negocio. El umbral de stock bajo se guarda en la base de datos y se usa
          para las alertas del Dashboard.
        </p>
      </header>

      <SettingsForm initialThreshold={threshold} />
    </div>
  );
}
