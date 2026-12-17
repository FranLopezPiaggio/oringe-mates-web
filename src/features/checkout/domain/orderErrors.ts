export type OrderErrorCode =
  | 'VALIDATION_ERROR'
  | 'EMPTY_CART'
  | 'PRODUCT_NOT_FOUND'
  | 'INSUFFICIENT_STOCK'
  | 'PERSISTENCE_ERROR'
  | 'RATE_LIMITED';

export class OrderError extends Error {
  constructor(
    public readonly code: OrderErrorCode,
    message: string,
    public readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = 'OrderError';
  }
}
