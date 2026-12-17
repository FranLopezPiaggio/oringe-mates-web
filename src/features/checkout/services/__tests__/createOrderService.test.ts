import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createOrderWithRepository, RESERVATION_TTL_MS } from '../createOrderService';
import { OrderError } from '../../domain/orderErrors';
import type { OrderProductRecord, OrderRepository, CreateOrderRecord } from '../orderRepository';

const PRODUCTS: OrderProductRecord[] = [
  { id: '1', title: 'Mate Imperial', category: 'Mates', price: 45000, isActive: true, stock: 5, reservedStock: 0 },
  { id: '2', title: 'Bombilla Alpaca', category: 'Bombillas', price: 18500, isActive: true, stock: 1, reservedStock: 1 },
  { id: '3', title: 'Producto Inactivo', category: 'Mates', price: 10000, isActive: false, stock: 10, reservedStock: 0 },
];

function makeRepo() {
  const createOrderWithReservation = vi.fn(async (input: CreateOrderRecord) => ({
    id: 'order-1',
    orderNumber: 1001,
    orderHash: input.orderHash,
  }));
  const findProductsForOrder = vi.fn(async (ids: string[]) =>
    PRODUCTS.filter((p) => ids.includes(p.id)),
  );
  const repo: OrderRepository = { findProductsForOrder, createOrderWithReservation };
  return { repo, createOrderWithReservation };
}

const baseInput = {
  customerName: 'Nahuel Cardozo',
  customerPhone: '3764866639',
  deliveryType: 'retiro_local',
  deliveryAddress: '',
  paymentMethod: 'transferencia',
  couponCode: 'origen10',
  items: [{ productId: '1', quantity: 2, unitPrice: 1 }],
};

describe('createOrderWithRepository', () => {
  let repo: OrderRepository;
  let createSpy: ReturnType<typeof makeRepo>['createOrderWithReservation'];

  beforeEach(() => {
    const made = makeRepo();
    repo = made.repo;
    createSpy = made.createOrderWithReservation;
  });

  it('calcula totales con precios de DB e ignora el precio enviado por el cliente', async () => {
    const now = new Date(2026, 4, 10, 15, 30);
    const order = await createOrderWithRepository(baseInput, repo, now);

    expect(order.items[0].unitPrice).toBe(45000);
    expect(order.subtotal).toBe(90000);
    expect(order.couponCode).toBe('ORIGEN10');
    expect(order.couponDiscount).toBe(9000);
    expect(order.paymentDiscount).toBe(12150);
    expect(order.shippingCost).toBe(0);
    expect(order.total).toBe(68850);
    expect(order.orderNumber).toBe('1001');
    expect(order.deliveryAddress).toBe('Retiro en local');
    expect(order.status).toBe('PENDING_CONFIRMATION');
    expect(order.isUnderReview).toBe(false);

    const persisted = createSpy.mock.calls[0][0];
    expect(persisted.total).toBe(68850);
    expect(persisted.items[0].unitPrice).toBe(45000);
    expect(persisted.reservationExpiresAt.getTime()).toBe(now.getTime() + RESERVATION_TTL_MS);
    expect(persisted.orderHash).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(persisted.isUnderReview).toBe(false);
  });

  it('crea la orden en revisión manual si no hay stock libre suficiente', async () => {
    const now = new Date(2026, 4, 10, 15, 30);
    const order = await createOrderWithRepository(
      { ...baseInput, items: [{ productId: '2', quantity: 1 }] },
      repo,
      now,
    );

    expect(order.status).toBe('PENDING_CONFIRMATION');
    expect(order.isUnderReview).toBe(true);
    expect(order.items[0]).toMatchObject({ productId: '2', unitPrice: 18500, quantity: 1 });
    expect(createSpy).toHaveBeenCalledTimes(1);
    const persisted = createSpy.mock.calls[0][0];
    expect(persisted.isUnderReview).toBe(true);
    expect(persisted.total).toBe(14152);
  });

  it('ignora cupones inválidos, cobra envío y registra pago en efectivo', async () => {
    const order = await createOrderWithRepository(
      {
        ...baseInput,
        deliveryType: 'envio_domicilio',
        deliveryAddress: 'San Martín 450, Posadas',
        paymentMethod: 'efectivo',
        couponCode: 'NOEXISTE',
        payWithAmount: 60000,
        items: [{ productId: '1', quantity: 1 }],
      },
      repo,
    );

    expect(order.couponCode).toBeNull();
    expect(order.couponDiscount).toBe(0);
    expect(order.paymentDiscount).toBe(0);
    expect(order.shippingCost).toBe(5000);
    expect(order.total).toBe(50000);
    expect(order.payWithAmount).toBe(60000);
    const persisted = createSpy.mock.calls[0][0];
    expect(persisted.payWithAmount).toBe(60000);
    expect(persisted.deliveryAddress).toBe('San Martín 450, Posadas');
  });

  it('falla con PRODUCT_NOT_FOUND si el producto no existe o está inactivo', async () => {
    await expect(
      createOrderWithRepository({ ...baseInput, items: [{ productId: '3', quantity: 1 }] }, repo),
    ).rejects.toMatchObject({ code: 'PRODUCT_NOT_FOUND' });
    await expect(
      createOrderWithRepository({ ...baseInput, items: [{ productId: '99', quantity: 1 }] }, repo),
    ).rejects.toMatchObject({ code: 'PRODUCT_NOT_FOUND' });
    expect(createSpy).not.toHaveBeenCalled();
  });

  it('devuelve VALIDATION_ERROR con fieldErrors ante datos inválidos', async () => {
    try {
      await createOrderWithRepository(
        { ...baseInput, customerName: '', items: [] },
        repo,
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(OrderError);
      const orderError = error as OrderError;
      expect(orderError.code).toBe('VALIDATION_ERROR');
      expect(orderError.fieldErrors?.customerName).toBeTruthy();
      expect(orderError.fieldErrors?.items).toBeTruthy();
    }
    expect(createSpy).not.toHaveBeenCalled();
  });
});
