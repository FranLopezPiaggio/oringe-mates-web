'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateLowStockThresholdAction } from '@/features/admin/actions/settings';

interface SettingsFormProps {
  initialThreshold: number;
}

export default function SettingsForm({ initialThreshold }: SettingsFormProps) {
  const router = useRouter();
  const [threshold, setThreshold] = useState(String(initialThreshold));
  const [savedThreshold, setSavedThreshold] = useState(initialThreshold);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;
    setError(null);
    setSuccess(false);
    setIsSaving(true);
    const result = await updateLowStockThresholdAction(threshold);
    setIsSaving(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setSavedThreshold(result.threshold);
    setThreshold(String(result.threshold));
    setSuccess(true);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-surface-card border border-border-warm p-6 max-w-xl space-y-4">
      <div>
        <label htmlFor="lowStockThreshold" className="block font-sans text-[11px] uppercase tracking-wider text-brand-brown/70 mb-1.5">
          Umbral crítico de stock (unidades disponibles)
        </label>
        <input
          id="lowStockThreshold"
          type="number"
          min={0}
          step={1}
          value={threshold}
          onChange={(e) => {
            setThreshold(e.target.value);
            setSuccess(false);
          }}
          className="w-full px-3 py-2.5 bg-bg-warm border border-border-warm text-sm text-brand-brown focus:border-brand-olive focus:outline-none"
        />
        <p className="font-sans text-xs text-brand-brown/60 mt-2">
          Los productos activos cuyo stock disponible (físico menos reservado) sea menor o igual a este
          umbral aparecen en las alertas del Dashboard. Valor actual guardado: <strong>{savedThreshold}</strong>.
        </p>
      </div>

      {error && (
        <p role="alert" className="font-sans text-sm text-error bg-error-container/60 border border-error/30 px-3 py-2">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="font-sans text-sm text-brand-olive bg-secondary-container/60 border border-brand-olive/20 px-3 py-2">
          Umbral actualizado a {savedThreshold} unidades.
        </p>
      )}

      <button
        type="submit"
        disabled={isSaving}
        className="px-6 py-3 bg-brand-brown text-cream font-sans text-xs font-semibold uppercase tracking-widest hover:bg-brand-olive transition-colors disabled:opacity-50 cursor-pointer"
      >
        {isSaving ? 'Guardando...' : 'Guardar umbral'}
      </button>
    </form>
  );
}
