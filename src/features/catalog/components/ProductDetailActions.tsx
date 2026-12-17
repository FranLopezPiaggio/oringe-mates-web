'use client';

import { useState } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/features/cart/store/useCartStore';

interface ProductDetailActionsProps {
  product: {
    id: string;
    title: string;
    price: string;
    numericPrice: number;
    imageSrc: string;
    stock: number;
  };
}

export default function ProductDetailActions({ product }: ProductDetailActionsProps) {
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const [quantity, setQuantity] = useState(1);

  const maxQuantity = product.stock > 0 ? product.stock : 10;

  const handleAdd = () => {
    addItem({
      id: product.id,
      title: product.title,
      price: product.price,
      numericPrice: product.numericPrice,
      imageSrc: product.imageSrc,
    });
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex items-center border border-border-warm">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Restar unidad"
            className="p-2 text-brand-brown/70 hover:text-brand-brown disabled:opacity-30 cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="px-3 font-sans text-sm text-brand-brown min-w-8 text-center">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
            disabled={quantity >= maxQuantity}
            aria-label="Sumar unidad"
            className="p-2 text-brand-brown/70 hover:text-brand-brown disabled:opacity-30 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 inline-flex items-center justify-center gap-2 px-8 py-3 bg-brand-brown text-cream font-sans text-xs font-semibold uppercase tracking-widest hover:bg-brand-olive transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          Agregar al carrito
        </button>
      </div>
    </div>
  );
}
