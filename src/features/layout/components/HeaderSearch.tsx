'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export default function HeaderSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `/catalogo?q=${encodeURIComponent(term)}` : '/catalogo');
  };

  return (
    <>
      <form onSubmit={handleSubmit} role="search" className="relative w-full max-w-[240px] hidden sm:flex items-center">
        <Search className="absolute left-0 text-brand-brown/40 pointer-events-none w-4 h-4" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar productos"
          className="w-full pl-7 pr-2 py-1 bg-transparent border-0 border-b border-border-warm font-body-sm text-brand-brown placeholder:text-brand-brown/40 focus:outline-none focus:border-brand-olive transition-colors duration-150"
          placeholder="Buscar piezas, esencias..."
          type="search"
        />
      </form>
      <button
        type="button"
        aria-label="Buscar"
        onClick={() => router.push('/catalogo')}
        className="sm:hidden p-1 text-brand-brown/70 hover:text-brand-brown transition-colors cursor-pointer"
      >
        <Search className="w-5 h-5" />
      </button>
    </>
  );
}
