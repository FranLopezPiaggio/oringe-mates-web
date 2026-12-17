import { describe, it, expect, beforeEach } from 'vitest';
import { checkRateLimit, resetRateLimitStore } from '@/lib/rateLimit';

describe('checkRateLimit', () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it('permite hasta el límite dentro de la ventana y luego bloquea', () => {
    const now = 1_000_000;
    expect(checkRateLimit('k', 2, 60_000, now)).toMatchObject({ allowed: true, remaining: 1 });
    expect(checkRateLimit('k', 2, 60_000, now + 1000)).toMatchObject({ allowed: true, remaining: 0 });
    const blocked = checkRateLimit('k', 2, 60_000, now + 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('libera el cupo cuando expira la ventana', () => {
    const now = 2_000_000;
    expect(checkRateLimit('k', 1, 10_000, now).allowed).toBe(true);
    expect(checkRateLimit('k', 1, 10_000, now + 5_000).allowed).toBe(false);
    expect(checkRateLimit('k', 1, 10_000, now + 10_001).allowed).toBe(true);
  });

  it('aísla las claves por IP/contexto', () => {
    expect(checkRateLimit('order:1.1.1.1', 1, 60_000, 1).allowed).toBe(true);
    expect(checkRateLimit('order:2.2.2.2', 1, 60_000, 1).allowed).toBe(true);
  });
});
