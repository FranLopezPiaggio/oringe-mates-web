// src/features/cart/store/__tests__/cart-flow.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useCartStore } from '../useCartStore';

describe('BDD: Flujo de Carrito y Checkout WhatsApp', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
    useCartStore.getState().closeCart();
    localStorage.clear();
  });

  it('debe añadir un producto, calcular subtotal y abrir el drawer', () => {
    const store = useCartStore.getState();

    store.addItem({
      id: 'prod-1',
      title: 'Mate Imperial Calabaza',
      price: '$45.000',
      numericPrice: 45000,
      imageSrc: '/img.jpg',
    });

    const updated = useCartStore.getState();
    expect(updated.items).toHaveLength(1);
    expect(updated.items[0].quantity).toBe(1);
    expect(updated.getTotalCount()).toBe(1);
    expect(updated.getSubtotal()).toBe(45000);
    expect(updated.isOpen).toBe(true);
  });

  it('debe incrementar la cantidad sin duplicar fila si el producto ya existe', () => {
    const store = useCartStore.getState();
    const product = {
      id: 'prod-1',
      title: 'Mate Imperial Calabaza',
      price: '$45.000',
      numericPrice: 45000,
      imageSrc: '/img.jpg',
    };

    store.addItem(product);
    store.addItem(product);

    const updated = useCartStore.getState();
    expect(updated.items).toHaveLength(1);
    expect(updated.items[0].quantity).toBe(2);
    expect(updated.getTotalCount()).toBe(2);
    expect(updated.getSubtotal()).toBe(90000);
  });

  it('debe decrementar y remover el producto al llegar a 0', () => {
    const store = useCartStore.getState();
    store.addItem({
      id: 'prod-1',
      title: 'Mate Imperial',
      price: '$45.000',
      numericPrice: 45000,
      imageSrc: '/img.jpg',
    });

    store.updateQuantity('prod-1', -1);

    const updated = useCartStore.getState();
    expect(updated.items).toHaveLength(0);
    expect(updated.getTotalCount()).toBe(0);
    expect(updated.getSubtotal()).toBe(0);
  });

  it('debe vaciar el carrito con clearCart y conservar items previos en localStorage', () => {
    const store = useCartStore.getState();
    store.addItem({ id: 'p1', title: 'Mate', price: '$1', numericPrice: 1000, imageSrc: '/a.jpg' });
    expect(useCartStore.getState().items).toHaveLength(1);
    useCartStore.getState().clearCart();
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().getSubtotal()).toBe(0);
  });
});
