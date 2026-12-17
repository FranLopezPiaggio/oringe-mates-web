'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteCategoryAction, saveCategoryAction } from '@/features/admin/actions/categories';
import { Trash2, Plus } from 'lucide-react';

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  sortOrder: number;
  productCount: number;
}

interface CategoriesManagerProps {
  categories: CategoryRow[];
}

const inputClass =
  'w-full px-3 py-2 bg-bg-warm border border-border-warm text-sm text-brand-brown focus:border-brand-olive focus:outline-none';

interface Draft {
  name: string;
  slug: string;
  imageUrl: string;
  sortOrder: string;
}

const emptyDraft: Draft = { name: '', slug: '', imageUrl: '', sortOrder: '0' };

export default function CategoriesManager({ categories }: CategoriesManagerProps) {
  const router = useRouter();
  const [newDraft, setNewDraft] = useState<Draft>(emptyDraft);
  const [drafts, setDrafts] = useState<Record<string, Draft>>(
    Object.fromEntries(
      categories.map((category) => [
        category.id,
        {
          name: category.name,
          slug: category.slug,
          imageUrl: category.imageUrl ?? '',
          sortOrder: String(category.sortOrder),
        },
      ]),
    ),
  );
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const saveNew = async (event: React.FormEvent) => {
    event.preventDefault();
    if (savingId) return;
    setError(null);
    setSavingId('new');
    const result = await saveCategoryAction({
      name: newDraft.name,
      slug: newDraft.slug,
      imageUrl: newDraft.imageUrl,
      sortOrder: Number(newDraft.sortOrder) || 0,
    });
    setSavingId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setNewDraft(emptyDraft);
    router.refresh();
  };

  const saveExisting = async (id: string) => {
    const draft = drafts[id];
    if (!draft || savingId) return;
    setError(null);
    setSavingId(id);
    const result = await saveCategoryAction({
      id,
      name: draft.name,
      slug: draft.slug,
      imageUrl: draft.imageUrl,
      sortOrder: Number(draft.sortOrder) || 0,
    });
    setSavingId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.refresh();
  };

  const remove = async (id: string) => {
    if (savingId) return;
    setError(null);
    setSavingId(id);
    const result = await deleteCategoryAction(id);
    setSavingId(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {error && (
        <p role="alert" className="font-sans text-sm text-error bg-error-container/60 border border-error/30 px-3 py-2">
          {error}
        </p>
      )}

      <form onSubmit={saveNew} className="bg-surface-card border border-border-warm p-5">
        <h2 className="font-serif text-lg text-brand-brown mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nueva categoría
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Nombre *"
            value={newDraft.name}
            onChange={(e) => setNewDraft({ ...newDraft, name: e.target.value })}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Slug"
            value={newDraft.slug}
            onChange={(e) => setNewDraft({ ...newDraft, slug: e.target.value })}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="URL de imagen"
            value={newDraft.imageUrl}
            onChange={(e) => setNewDraft({ ...newDraft, imageUrl: e.target.value })}
            className={`${inputClass} md:col-span-2`}
          />
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              aria-label="Orden"
              value={newDraft.sortOrder}
              onChange={(e) => setNewDraft({ ...newDraft, sortOrder: e.target.value })}
              className={`${inputClass} w-20`}
            />
            <button
              type="submit"
              disabled={savingId === 'new'}
              className="flex-1 px-4 py-2 bg-brand-brown text-cream font-sans text-xs font-semibold uppercase tracking-wider hover:bg-brand-olive transition-colors disabled:opacity-50 cursor-pointer"
            >
              Crear
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        {categories.map((category) => {
          const draft = drafts[category.id] ?? emptyDraft;
          return (
            <div key={category.id} className="bg-surface-card border border-border-warm p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <input
                type="text"
                aria-label="Nombre"
                value={draft.name}
                onChange={(e) => setDrafts({ ...drafts, [category.id]: { ...draft, name: e.target.value } })}
                className={`${inputClass} md:col-span-3`}
              />
              <input
                type="text"
                aria-label="Slug"
                value={draft.slug}
                onChange={(e) => setDrafts({ ...drafts, [category.id]: { ...draft, slug: e.target.value } })}
                className={`${inputClass} md:col-span-2`}
              />
              <input
                type="text"
                aria-label="URL de imagen"
                value={draft.imageUrl}
                onChange={(e) => setDrafts({ ...drafts, [category.id]: { ...draft, imageUrl: e.target.value } })}
                className={`${inputClass} md:col-span-3`}
              />
              <input
                type="number"
                min="0"
                aria-label="Orden"
                value={draft.sortOrder}
                onChange={(e) => setDrafts({ ...drafts, [category.id]: { ...draft, sortOrder: e.target.value } })}
                className={`${inputClass} md:col-span-1`}
              />
              <div className="md:col-span-3 flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => saveExisting(category.id)}
                  disabled={savingId === category.id}
                  className="px-3 py-2 border border-brand-brown text-brand-brown font-sans text-xs font-semibold uppercase tracking-wider hover:bg-brand-brown hover:text-cream transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {savingId === category.id ? '...' : 'Guardar'}
                </button>
                <button
                  type="button"
                  onClick={() => remove(category.id)}
                  disabled={savingId === category.id}
                  aria-label={`Eliminar ${category.name}`}
                  title="Eliminar categoría"
                  className="p-2 text-brand-brown/60 hover:text-error transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
        {categories.length === 0 && (
          <p className="font-sans text-sm text-brand-brown/60">Todavía no hay categorías cargadas.</p>
        )}
      </div>
    </div>
  );
}
