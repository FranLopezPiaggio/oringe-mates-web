export type AdminErrorCode =
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'INVALID_TRANSITION'
  | 'INSUFFICIENT_STOCK'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'PERSISTENCE_ERROR';

export class AdminError extends Error {
  constructor(
    public readonly code: AdminErrorCode,
    message: string,
    public readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = 'AdminError';
  }
}
