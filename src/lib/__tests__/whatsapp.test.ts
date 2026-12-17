import { describe, it, expect } from 'vitest';
import {
  buildWhatsAppOrderLink,
  buildWhatsAppOrderUrl,
  calculateTotals,
  formatOrderNumberDisplay,
  formatWhatsAppOrderMessage,
  normalizeStorePhone,
  OrderPayload,
} from '@/lib/whatsapp';

const baseOrder: OrderPayload = {
  orderNumber: '33077',
  orderHash: 'WJW9-P07Y-ZSYM',
  createdAt: new Date(2026, 4, 10, 15, 30),
  customerName: 'Franco López',
  customerPhone: '3764000000',
  paymentMethod: 'transferencia',
  couponCode: 'ORIGEN10',
  payWithAmount: null,
  deliveryType: 'envio_domicilio',
  deliveryAddress: 'Posadas, Misiones',
  items: [
    { productId: '1', title: 'Mate Imperial Calabaza', category: 'Mates', quantity: 2, unitPrice: 45000 },
    { productId: '2', title: 'Bombilla Alpaca', quantity: 1, unitPrice: 18500, variantDescription: 'Grabado personalizado', variantPrice: 2000 },
  ],
  subtotal: 108500,
  couponDiscount: 10850,
  paymentDiscount: 14648,
  shippingCost: 0,
  total: 83002,
};

describe('Spec 03: WhatsApp order', () => {
  it('calcula descuentos y total (cupón + medio pago + envío gratis)', () => {
    const t = calculateTotals(120000, { couponCode: 'ORIGEN10', paymentMethod: 'transferencia', deliveryType: 'envio_domicilio' });
    expect(t.couponDiscount).toBe(12000);
    expect(t.paymentDiscount).toBe(16200);
    expect(t.shippingCost).toBe(0);
    expect(t.total).toBe(120000 - 12000 - 16200);
  });

  it('cobra envío bajo el umbral y gratis en retiro', () => {
    expect(calculateTotals(10000, { paymentMethod: 'efectivo', deliveryType: 'envio_domicilio' }).shippingCost).toBe(5000);
    expect(calculateTotals(10000, { paymentMethod: 'efectivo', deliveryType: 'retiro_local' }).shippingCost).toBe(0);
  });

  it('respeta la plantilla punto por punto', () => {
    const msg = formatWhatsAppOrderMessage(baseOrder);
    expect(msg).toContain('Pedido: #OM-33077 / WJW9-P07Y-ZSYM');
    expect(msg).toContain('Forma de pago: Transferencia');
    expect(msg).toContain('Código del cupón: ORIGEN10');
    expect(msg).toContain('Entrega: Envío a domicilio (Posadas, Misiones)');
    expect(msg).toContain('Confirmación de pedido: Ok');
    expect(msg).toContain('2x Mate Imperial Calabaza: $90.000');
    expect(msg).toContain('Extras:');
    expect(msg).toContain('- Grabado personalizado: $2.000');
    expect(msg).toContain('Descuento cupón: -$10.850');
    expect(msg).toContain('Descuento medio pago: -$14.648');
    expect(msg).toContain('Envío: Gratis');
    expect(msg).toContain('TOTAL: $83.002');
  });

  it('separa ítems con línea en blanco y muestra Pago con solo en efectivo', () => {
    const msg = formatWhatsAppOrderMessage(baseOrder);
    expect(msg).toContain('2x Mate Imperial Calabaza: $90.000\n\n1x Bombilla Alpaca: $18.500');
    expect(msg).not.toContain('Pago con:');
    const cashMsg = formatWhatsAppOrderMessage({
      ...baseOrder,
      paymentMethod: 'efectivo',
      paymentDiscount: 0,
      payWithAmount: 20000,
    });
    expect(cashMsg).not.toContain('Descuento medio pago');
    expect(cashMsg).toContain('Forma de pago: Efectivo');
    expect(cashMsg).toContain('Pago con: $20.000');
    const cardMsg = formatWhatsAppOrderMessage({ ...baseOrder, paymentMethod: 'tarjeta', payWithAmount: 20000 });
    expect(cardMsg).not.toContain('Pago con:');
  });

  it('muestra el identificador OM- y agrega nota de revisión manual de stock', () => {
    expect(formatOrderNumberDisplay('1001')).toBe('OM-1001');
    expect(formatOrderNumberDisplay('OM-1001')).toBe('OM-1001');

    const baseMsg = formatWhatsAppOrderMessage(baseOrder);
    expect(baseMsg).not.toContain('verificación manual de stock en taller');

    const reviewMsg = formatWhatsAppOrderMessage({ ...baseOrder, isUnderReview: true });
    expect(reviewMsg).toContain('Nota: uno o más productos requieren verificación manual de stock en taller.');
  });

  it('buildWhatsAppOrderLink codifica el mensaje y sanitiza el teléfono', () => {
    const url = buildWhatsAppOrderLink('+54 9 376 540-2968', 'Hola ñ');
    expect(url).toBe('https://wa.me/5493765402968?text=Hola%20%C3%B1');
  });

  it('codifica tildes y emojis sin romperse y normaliza el teléfono', () => {
    expect(normalizeStorePhone('+54 9 376 5-402968')).toBe('5493765402968');
    const url = buildWhatsAppOrderUrl({ ...baseOrder, customerName: 'María Ñandú 🎉' }, '+54 9 376 540-2968');
    expect(url).toContain('https://wa.me/5493765402968?text=');
    expect(decodeURIComponent(url)).toContain('María Ñandú 🎉');
  });
});
