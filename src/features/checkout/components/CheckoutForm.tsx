'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/features/cart/store/useCartStore';
import { createOrder } from '@/features/checkout/actions/createOrder';
import { checkoutFormSchema } from '@/features/checkout/schemas';
import {
  FREE_SHIPPING_THRESHOLD,
  calculateTotals,
  formatAR,
  isValidCoupon,
  type DeliveryType,
  type PaymentMethod,
} from '@/features/checkout/domain/totals';
import {
  buildWhatsAppOrderUrl,
  formatOrderNumberDisplay,
  normalizeStorePhone,
} from '@/lib/whatsapp';
import { ArrowLeft } from 'lucide-react';

export const LAST_WA_URL_KEY = 'origen-mates:last-wa-url';
const STORE_PHONE = normalizeStorePhone(process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '5493765402968');

type PaymentOption = Extract<PaymentMethod, 'transferencia' | 'efectivo'>;

interface FormState {
  customerName: string;
  customerPhone: string;
  deliveryType: DeliveryType;
  deliveryAddress: string;
  paymentMethod: PaymentOption;
  couponCode: string;
  payWith: string;
}

const INITIAL_FORM: FormState = {
  customerName: '',
  customerPhone: '',
  deliveryType: 'envio_domicilio',
  deliveryAddress: '',
  paymentMethod: 'transferencia',
  couponCode: '',
  payWith: '',
};

const inputClass =
  'w-full px-3 py-2.5 bg-surface border border-outline-variant text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none';
const labelClass = 'block font-label-uppercase text-[11px] uppercase tracking-wider text-on-surface-variant mb-1.5';

export default function CheckoutForm() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const closeCart = useCartStore((state) => state.closeCart);

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isCompletingRef = useRef(false);

  useEffect(() => {
    if (items.length === 0 && !isCompletingRef.current) {
      router.replace('/catalogo');
    }
  }, [items.length, router]);

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.numericPrice * item.quantity, 0),
    [items],
  );

  const couponTyped = form.couponCode.trim();
  const couponValid = couponTyped.length > 0 && isValidCoupon(couponTyped);

  const totals = calculateTotals(subtotal, {
    couponCode: couponValid ? couponTyped : null,
    paymentMethod: form.paymentMethod,
    deliveryType: form.deliveryType,
  });

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'paymentMethod' && value !== 'efectivo') next.payWith = '';
      return next;
    });
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validate = (): Record<string, string> => {
    const parsed = checkoutFormSchema.safeParse({
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      deliveryType: form.deliveryType,
      deliveryAddress: form.deliveryType === 'retiro_local' ? '' : form.deliveryAddress,
      paymentMethod: form.paymentMethod,
      couponCode: form.couponCode || null,
      payWithAmount: form.paymentMethod === 'efectivo' && form.payWith ? Number(form.payWith) : null,
    });
    if (parsed.success) return {};
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || 'form';
      if (!errors[key]) errors[key] = issue.message;
    }
    return errors;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting || items.length === 0) return;

    setFormError(null);
    const clientErrors = validate();
    if (form.paymentMethod === 'efectivo' && form.payWith && Number.isNaN(Number(form.payWith))) {
      clientErrors.payWithAmount = 'Ingresá un monto válido';
    }
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    const popup = window.open('about:blank', '_blank');

    try {
      const result = await createOrder({
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        deliveryType: form.deliveryType,
        deliveryAddress: form.deliveryType === 'retiro_local' ? '' : form.deliveryAddress,
        paymentMethod: form.paymentMethod,
        couponCode: form.couponCode || null,
        payWithAmount:
          form.paymentMethod === 'efectivo' && form.payWith ? Number(form.payWith) : null,
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
      });

      if (!result.ok) {
        popup?.close();
        setFormError(result.message);
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        setIsSubmitting(false);
        return;
      }

      const whatsappUrl = buildWhatsAppOrderUrl(result.order, STORE_PHONE);
      try {
        window.sessionStorage.setItem(LAST_WA_URL_KEY, whatsappUrl);
      } catch {
        // sessionStorage no disponible: el link de respaldo simplemente no se muestra
      }

      if (popup && !popup.closed) {
        popup.location.replace(whatsappUrl);
      }

      isCompletingRef.current = true;
      clearCart();
      closeCart();
      router.push(
        `/checkout/success?order=${encodeURIComponent(formatOrderNumberDisplay(result.order.orderNumber))}`,
      );
    } catch {
      popup?.close();
      setFormError('No pudimos crear tu pedido. Revisá tu conexión e intentá de nuevo.');
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-bg-warm flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full text-center bg-surface-card border border-border-warm p-10">
          <h1 className="font-serif text-3xl text-brand-brown mb-4">Tu carrito está vacío</h1>
          <p className="font-sans text-sm text-brand-brown/70 mb-8">
            Agregá productos al carrito para finalizar tu pedido por WhatsApp.
          </p>
          <Link
            href="/catalogo"
            className="inline-flex items-center justify-center px-8 py-3 bg-brand-brown text-cream font-sans text-xs font-semibold uppercase tracking-widest hover:bg-brand-olive transition-colors"
          >
            Ver catálogo
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="w-full max-w-[1380px] mx-auto px-margin md:px-margin-desktop py-space-xl mb-20">
      <Link
        href="/catalogo"
        className="inline-flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-widest text-brand-brown/70 hover:text-brand-brown transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Seguir comprando
      </Link>

      <header className="border-b border-border-warm pb-6 mb-8">
        <span className="font-label-uppercase text-secondary tracking-[0.2em] uppercase block mb-2 text-xs">
          Checkout
        </span>
        <h1 className="font-serif text-3xl md:text-4xl text-brand-brown">
          Finalizá tu pedido por WhatsApp
        </h1>
        <p className="font-sans text-sm text-brand-brown/70 mt-2 max-w-2xl">
          Completá tus datos y registramos la orden como pendiente de confirmación. Se abrirá
          WhatsApp con el resumen para coordinar stock, envío y cobro.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-8 items-start">
        <section className="space-y-6 bg-surface-card border border-border-warm p-6 md:p-8">
          <h2 className="font-serif text-xl text-brand-brown">Datos de contacto</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="customerName" className={labelClass}>
                Nombre y apellido *
              </label>
              <input
                id="customerName"
                type="text"
                autoComplete="name"
                value={form.customerName}
                onChange={(e) => updateField('customerName', e.target.value)}
                aria-invalid={Boolean(fieldErrors.customerName)}
                className={inputClass}
              />
              {fieldErrors.customerName && (
                <p className="font-body-sm text-xs text-error mt-1">{fieldErrors.customerName}</p>
              )}
            </div>
            <div>
              <label htmlFor="customerPhone" className={labelClass}>
                Teléfono / WhatsApp *
              </label>
              <input
                id="customerPhone"
                type="tel"
                autoComplete="tel"
                value={form.customerPhone}
                onChange={(e) => updateField('customerPhone', e.target.value)}
                aria-invalid={Boolean(fieldErrors.customerPhone)}
                className={inputClass}
              />
              {fieldErrors.customerPhone && (
                <p className="font-body-sm text-xs text-error mt-1">{fieldErrors.customerPhone}</p>
              )}
            </div>
          </div>

          <div className="border-t border-border-warm pt-6 space-y-4">
            <h2 className="font-serif text-xl text-brand-brown">Entrega</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  { value: 'envio_domicilio', label: 'Envío a domicilio' },
                  { value: 'retiro_local', label: 'Retiro en local' },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className={`flex items-center gap-2 border px-4 py-3 cursor-pointer text-sm font-sans transition-colors ${
                    form.deliveryType === option.value
                      ? 'border-brand-brown bg-bg-warm text-brand-brown'
                      : 'border-border-warm text-brand-brown/70 hover:border-brand-brown/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryType"
                    value={option.value}
                    checked={form.deliveryType === option.value}
                    onChange={() => updateField('deliveryType', option.value)}
                    className="accent-brand-olive"
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {form.deliveryType === 'envio_domicilio' && (
              <div>
                <label htmlFor="deliveryAddress" className={labelClass}>
                  Dirección, altura y localidad *
                </label>
                <input
                  id="deliveryAddress"
                  type="text"
                  autoComplete="street-address"
                  value={form.deliveryAddress}
                  onChange={(e) => updateField('deliveryAddress', e.target.value)}
                  aria-invalid={Boolean(fieldErrors.deliveryAddress)}
                  className={inputClass}
                />
                {fieldErrors.deliveryAddress && (
                  <p className="font-body-sm text-xs text-error mt-1">{fieldErrors.deliveryAddress}</p>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-border-warm pt-6 space-y-4">
            <h2 className="font-serif text-xl text-brand-brown">Pago</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`flex flex-col gap-1 border px-4 py-3 cursor-pointer text-sm font-sans transition-colors ${
                  form.paymentMethod === 'transferencia'
                    ? 'border-brand-brown bg-bg-warm text-brand-brown'
                    : 'border-border-warm text-brand-brown/70 hover:border-brand-brown/50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="transferencia"
                    checked={form.paymentMethod === 'transferencia'}
                    onChange={() => updateField('paymentMethod', 'transferencia')}
                    className="accent-brand-olive"
                  />
                  Transferencia bancaria
                </span>
                <span className="pl-5 text-xs text-brand-olive font-semibold">15% OFF</span>
              </label>
              <label
                className={`flex flex-col gap-1 border px-4 py-3 cursor-pointer text-sm font-sans transition-colors ${
                  form.paymentMethod === 'efectivo'
                    ? 'border-brand-brown bg-bg-warm text-brand-brown'
                    : 'border-border-warm text-brand-brown/70 hover:border-brand-brown/50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="efectivo"
                    checked={form.paymentMethod === 'efectivo'}
                    onChange={() => updateField('paymentMethod', 'efectivo')}
                    className="accent-brand-olive"
                  />
                  Efectivo
                </span>
                <span className="pl-5 text-xs text-brand-brown/60">Coordinás al recibir</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="couponCode" className={labelClass}>
                  Código de cupón (opcional)
                </label>
                <input
                  id="couponCode"
                  type="text"
                  value={form.couponCode}
                  onChange={(e) => updateField('couponCode', e.target.value)}
                  className={inputClass}
                />
                {couponTyped && !couponValid && (
                  <p className="font-body-sm text-xs text-error mt-1">Cupón inválido o no aplicable.</p>
                )}
                {couponValid && (
                  <p className="font-body-sm text-xs text-brand-olive mt-1">
                    Cupón aplicado: -${formatAR(totals.couponDiscount)}
                  </p>
                )}
              </div>
              {form.paymentMethod === 'efectivo' && (
                <div>
                  <label htmlFor="payWith" className={labelClass}>
                    ¿Con cuánto abonás? (opcional)
                  </label>
                  <input
                    id="payWith"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={form.payWith}
                    onChange={(e) => updateField('payWith', e.target.value)}
                    className={inputClass}
                  />
                  {fieldErrors.payWithAmount && (
                    <p className="font-body-sm text-xs text-error mt-1">{fieldErrors.payWithAmount}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        <aside className="bg-surface-card border border-border-warm p-6 space-y-4 lg:sticky lg:top-28">
          <h2 className="font-serif text-xl text-brand-brown">Tu pedido</h2>

          <ul className="divide-y divide-border-warm">
            {items.map((item) => (
              <li key={item.id} className="py-3 flex gap-3 items-center">
                <div className="relative w-14 h-16 bg-bg-warm border border-border-warm shrink-0 overflow-hidden">
                  <Image alt={item.title} className="object-cover" fill sizes="56px" src={item.imageSrc} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-sm text-brand-brown truncate">{item.title}</p>
                  <p className="font-sans text-xs text-brand-brown/60">
                    {item.quantity} × ${formatAR(item.numericPrice)}
                  </p>
                </div>
                <p className="font-sans text-sm font-semibold text-brand-brown">
                  ${formatAR(item.numericPrice * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="border-t border-border-warm pt-4 space-y-1.5 font-sans text-sm">
            <div className="flex justify-between text-brand-brown/70">
              <span>Subtotal</span>
              <span>${formatAR(subtotal)}</span>
            </div>
            {totals.couponDiscount > 0 && (
              <div className="flex justify-between text-brand-brown/70">
                <span>Descuento cupón</span>
                <span>-${formatAR(totals.couponDiscount)}</span>
              </div>
            )}
            {totals.paymentDiscount > 0 && (
              <div className="flex justify-between text-brand-brown/70">
                <span>Descuento medio de pago</span>
                <span>-${formatAR(totals.paymentDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-brand-brown/70">
              <span>Envío</span>
              <span>{totals.shippingCost > 0 ? `$${formatAR(totals.shippingCost)}` : 'Gratis'}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-border-warm text-brand-brown font-semibold text-lg">
              <span>Total</span>
              <span>${formatAR(totals.total)}</span>
            </div>
          </div>

          <p className="font-sans text-xs text-brand-brown/60">
            {form.deliveryType === 'envio_domicilio' && subtotal < FREE_SHIPPING_THRESHOLD
              ? `Sumá $${formatAR(Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal))} más para envío gratis (calculado sobre el neto con descuentos).`
              : 'Envío sin costo en retiro en local o en compras que alcancen el umbral.'}
          </p>

          {formError && (
            <p role="alert" className="font-sans text-sm text-error bg-error-container/60 border border-error/30 px-3 py-2">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="w-full py-3.5 bg-brand-brown text-cream font-sans text-xs font-semibold tracking-widest uppercase hover:bg-brand-olive transition-colors disabled:opacity-50 cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {isSubmitting && (
              <span
                aria-hidden="true"
                className="w-4 h-4 rounded-full border-2 border-cream/40 border-t-cream animate-spin"
              />
            )}
            {isSubmitting ? 'Creando tu pedido...' : 'Finalizar pedido por WhatsApp'}
          </button>
          <p className="font-sans text-[11px] text-brand-brown/50 text-center">
            Al finalizar se registra el pedido y se abre WhatsApp con el resumen.
          </p>
        </aside>
      </form>
    </main>
  );
}
