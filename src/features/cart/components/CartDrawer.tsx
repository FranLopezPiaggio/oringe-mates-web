'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCartStore } from '../store/useCartStore';
import { buildWhatsAppOrderUrl, calculateTotals, DeliveryType, PaymentMethod } from '@/lib/whatsapp';
import { createOrder } from '@/features/checkout/actions/createOrder';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';

const STORE_PHONE = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '5493765402968';

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    getSubtotal,
    getTotalCount,
  } = useCartStore();

  const router = useRouter();
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    email: '',
    direccion: '',
    paymentMethod: 'transferencia' as PaymentMethod,
    deliveryType: 'envio_domicilio' as DeliveryType,
    couponCode: '',
    payWith: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = getSubtotal();
  const totalCount = getTotalCount();
  const preview = calculateTotals(subtotal, {
    couponCode: formData.couponCode || null,
    paymentMethod: formData.paymentMethod,
    deliveryType: formData.deliveryType,
  });

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || isSubmitting) return;

    setIsSubmitting(true);
    setFormError(null);

    try {
      const order = await createOrder({
        customerName: formData.nombre,
        customerPhone: formData.telefono,
        paymentMethod: formData.paymentMethod,
        couponCode: formData.couponCode || null,
        payWithAmount: formData.payWith ? Number(formData.payWith) : null,
        deliveryType: formData.deliveryType,
        deliveryAddress: formData.direccion,
        items: items.map((item) => ({
          productId: item.id,
          title: item.title,
          quantity: item.quantity,
          unitPrice: item.numericPrice,
        })),
      });

      window.open(buildWhatsAppOrderUrl(order, STORE_PHONE), '_blank');
      clearCart();
      closeCart();
      router.push(`/checkout/success?order=${order.orderNumber}`);
    } catch {
      setFormError('No pudimos crear tu pedido. Revisá los datos e intentá de nuevo.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <aside className="w-screen max-w-md sm:max-w-lg bg-surface border-l border-outline-variant shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
          <div className="px-6 py-5 border-b border-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-primary"/>
              <h2 className="font-title-editorial text-xl text-primary font-medium">
                Bolsa de Compras
              </h2>
              <span className="font-label-uppercase text-xs text-secondary ml-1">
                ({totalCount})
              </span>
            </div>
            <button
              onClick={closeCart}
              aria-label="Cerrar bolsa"
              className="p-1.5 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              <X className="w-5 h-5"/>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-outline-variant/60">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
                <ShoppingBag className="w-12 h-12 text-outline stroke-[1]"/>
                <p className="font-title-editorial text-lg text-primary">
                  Tu bolsa está vacía
                </p>
                <p className="font-body-sm text-on-surface-variant max-w-xs">
                  Aún no has seleccionado piezas para tu orden.
                </p>
                <button
                  onClick={closeCart}
                  className="mt-4 px-6 py-2.5 bg-primary text-on-primary font-label-uppercase text-xs uppercase tracking-widest hover:bg-secondary transition-colors"
                >
                  Ver Catálogo
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="py-4 flex gap-4 items-center">
                  <div className="relative w-20 h-24 aspect-[3/4] bg-surface-container-low border border-outline-variant shrink-0 overflow-hidden">
                    <Image alt={item.title} className="object-cover" fill sizes="80px" src={item.imageSrc}/>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-title-editorial text-sm text-primary truncate">
                      {item.title}
                    </h3>
                    <p className="font-body-sm text-xs font-semibold text-primary mt-0.5">
                      ${(item.numericPrice * item.quantity).toLocaleString('es-AR')}
                    </p>

                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center border border-outline-variant">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="p-1 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5"/>
                        </button>
                        <span className="px-2.5 font-label-uppercase text-xs text-primary">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="p-1 text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5"/>
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-outline hover:text-error transition-colors p-1 cursor-pointer"
                        title="Eliminar producto"
                      >
                        <Trash2 className="w-3.5 h-3.5"/>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {items.length > 0 && (
            <div className="border-t border-outline-variant bg-surface-container-low p-6 space-y-4">
              <div className="space-y-1 font-body-sm text-[13px]">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span>Subtotal</span>
                  <span>${subtotal.toLocaleString('es-AR')}</span>
                </div>
                {preview.couponDiscount > 0 && (
                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span>Descuento cupón</span>
                    <span>-${preview.couponDiscount.toLocaleString('es-AR')}</span>
                  </div>
                )}
                {preview.paymentDiscount > 0 && (
                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span>Descuento medio pago</span>
                    <span>-${preview.paymentDiscount.toLocaleString('es-AR')}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span>Envío</span>
                  <span>{preview.shippingCost > 0 ? `$${preview.shippingCost.toLocaleString('es-AR')}` : 'Gratis'}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-label-uppercase text-xs uppercase tracking-wider text-on-surface-variant">Total</span>
                  <span className="font-headline-sm text-primary font-semibold text-xl">${preview.total.toLocaleString('es-AR')}</span>
                </div>
              </div>

              <div className="p-3 bg-surface border border-outline-variant/80 text-center">
                <p className="font-body-sm text-xs text-secondary font-medium">
                  El costo y plazo de envío se coordinará vía WhatsApp
                </p>
              </div>

              <form onSubmit={handleSubmitOrder} className="space-y-2.5 pt-1">
                <div>
                  <input
                    type="text"
                    required
                    placeholder="Nombre y Apellido *"
                    value={formData.nombre}
                    onChange={(e) =>
                      setFormData({ ...formData, nombre: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-surface border border-outline-variant text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="tel"
                    required
                    placeholder="Teléfono / Celular *"
                    value={formData.telefono}
                    onChange={(e) =>
                      setFormData({ ...formData, telefono: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-surface border border-outline-variant text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                  />
                  <input
                    type="email"
                    placeholder="Email (opcional)"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-surface border border-outline-variant text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Forma de pago"
                    value={formData.paymentMethod}
                    onChange={(e) => {
                      const next = e.target.value as PaymentMethod;
                      setFormData({ ...formData, paymentMethod: next, payWith: next === 'efectivo' ? formData.payWith : '' });
                    }}
                    className="w-full px-3 py-2 bg-surface border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="transferencia">Transferencia</option>
                    <option value="efectivo">Efectivo</option>
                    <option value="mercadopago">Mercado Pago</option>
                    <option value="tarjeta">Tarjeta</option>
                  </select>
                  <select
                    aria-label="Tipo de entrega"
                    value={formData.deliveryType}
                    onChange={(e) =>
                      setFormData({ ...formData, deliveryType: e.target.value as DeliveryType })
                    }
                    className="w-full px-3 py-2 bg-surface border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="envio_domicilio">Envío a domicilio</option>
                    <option value="retiro_local">Retiro en local</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Cupón (opcional)"
                    value={formData.couponCode}
                    onChange={(e) =>
                      setFormData({ ...formData, couponCode: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-surface border border-outline-variant text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                  />
                  {formData.paymentMethod === 'efectivo' && (
                    <input
                      type="number"
                      min="0"
                      placeholder="¿Con cuánto paga?"
                      value={formData.payWith}
                      onChange={(e) =>
                        setFormData({ ...formData, payWith: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-surface border border-outline-variant text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <input
                    type="text"
                    required={formData.deliveryType === 'envio_domicilio'}
                    placeholder={formData.deliveryType === 'envio_domicilio' ? 'Dirección, Altura y Localidad *' : 'Retiro en local'}
                    value={formData.direccion}
                    onChange={(e) =>
                      setFormData({ ...formData, direccion: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-surface border border-outline-variant text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                  />
                </div>

                {formError && (
                  <p className="font-body-sm text-xs text-error">{formError}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="w-full py-3.5 bg-primary text-on-primary font-label-uppercase text-xs tracking-widest uppercase hover:bg-secondary transition-colors duration-200 cursor-pointer disabled:opacity-50 mt-2 inline-flex items-center justify-center gap-2"
                >
                  {isSubmitting && (
                    <span aria-hidden="true" className="w-4 h-4 rounded-full border-2 border-on-primary/40 border-t-on-primary animate-spin" />
                  )}
                  {isSubmitting ? 'Procesando pedido...' : 'Finalizar pedido por WhatsApp'}
                </button>
              </form>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}