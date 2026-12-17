import { describe, it, expect, vi } from 'vitest';
import { expireReservations, type ExpireReservationsRepository } from '../expireReservations';

describe('expireReservations', () => {
  it('cancela cada pedido vencido y devuelve los ids efectivamente cancelados', async () => {
    const now = new Date('2026-12-16T12:00:00Z');
    const cancelExpiredOrder = vi.fn(async (id: string) => id !== 'o-2');
    const repo: ExpireReservationsRepository = {
      findExpiredPendingOrderIds: vi.fn(async () => ['o-1', 'o-2', 'o-3']),
      cancelExpiredOrder,
    };

    const result = await expireReservations(repo, now);

    expect(result).toEqual({ expired: 2, orderIds: ['o-1', 'o-3'] });
    expect(cancelExpiredOrder).toHaveBeenCalledTimes(3);
    expect(cancelExpiredOrder).toHaveBeenNthCalledWith(1, 'o-1', now);
  });

  it('no hace nada si no hay pedidos vencidos', async () => {
    const cancelExpiredOrder = vi.fn(async () => true);
    const repo: ExpireReservationsRepository = {
      findExpiredPendingOrderIds: vi.fn(async () => []),
      cancelExpiredOrder,
    };
    const result = await expireReservations(repo);
    expect(result).toEqual({ expired: 0, orderIds: [] });
    expect(cancelExpiredOrder).not.toHaveBeenCalled();
  });
});
