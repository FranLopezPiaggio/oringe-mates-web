export interface ExpireReservationsRepository {
  findExpiredPendingOrderIds(now: Date): Promise<string[]>;
  cancelExpiredOrder(orderId: string, now: Date): Promise<boolean>;
}

export interface ExpireReservationsResult {
  expired: number;
  orderIds: string[];
}

export async function expireReservations(
  repo: ExpireReservationsRepository,
  now: Date = new Date(),
): Promise<ExpireReservationsResult> {
  const candidates = await repo.findExpiredPendingOrderIds(now);
  const orderIds: string[] = [];

  for (const orderId of candidates) {
    const cancelled = await repo.cancelExpiredOrder(orderId, now);
    if (cancelled) orderIds.push(orderId);
  }

  return { expired: orderIds.length, orderIds };
}
