'use client';

import { useState } from 'react';
import { Check, Link2, MessageCircle } from 'lucide-react';

interface ShareArticleButtonsProps {
  title: string;
  url: string;
}

export default function ShareArticleButtons({ title, url }: ShareArticleButtonsProps) {
  const [copied, setCopied] = useState(false);

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3" aria-label="Compartir artículo">
      <span className="font-label-uppercase text-[11px] uppercase tracking-wider text-outline">
        Compartir
      </span>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Compartir por WhatsApp"
        className="inline-flex items-center gap-2 px-4 py-2 border border-border-warm text-brand-brown font-sans text-xs font-semibold uppercase tracking-wider hover:border-brand-olive hover:text-brand-olive transition-colors"
      >
        <MessageCircle className="w-4 h-4" /> WhatsApp
      </a>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copiar enlace del artículo"
        className="inline-flex items-center gap-2 px-4 py-2 border border-border-warm text-brand-brown font-sans text-xs font-semibold uppercase tracking-wider hover:border-brand-olive hover:text-brand-olive transition-colors cursor-pointer"
      >
        {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
        {copied ? 'Enlace copiado' : 'Copiar enlace'}
      </button>
    </div>
  );
}
