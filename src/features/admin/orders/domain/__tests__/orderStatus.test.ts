import { describe, it, expect } from 'vitest';
import {
  ALLOWED_TRANSITIONS,
  canTransition,
  getStockEffect,
  isBilledStatus,
} from '../orderStatus';

describe('orderStatus domain', () => {
  it('solo permite transiciones válidas por estado', () => {
    expect(canTransition('PENDING_CONFIRMATION', 'CONFIRMED')).toBe(true);
    expect(canTransition('PENDING_CONFIRMATION', 'CANCELLED')).toBe(true);
    expect(canTransition('PENDING_CONFIRMATION', 'SHIPPED')).toBe(false);
    expect(canTransition('CONFIRMED', 'SHIPPED')).toBe(true);
    expect(canTransition('CONFIRMED', 'CANCELLED')).toBe(true);
    expect(canTransition('SHIPPED', 'CANCELLED')).toBe(false);
    expect(canTransition('CANCELLED', 'CONFIRMED')).toBe(false);
    expect(ALLOWED_TRANSITIONS.CANCELLED).toHaveLength(0);
  });

  it('asigna el efecto de stock correcto', () => {
    expect(getStockEffect('PENDING_CONFIRMATION', 'CONFIRMED')).toBe('confirm');
    expect(getStockEffect('PENDING_CONFIRMATION', 'CANCELLED')).toBe('release');
    expect(getStockEffect('CONFIRMED', 'CANCELLED')).toBe('restore');
    expect(getStockEffect('CONFIRMED', 'SHIPPED')).toBe('none');
  });

  it('solo CONFIRMED y SHIPPED suman a facturación', () => {
    expect(isBilledStatus('CONFIRMED')).toBe(true);
    expect(isBilledStatus('SHIPPED')).toBe(true);
    expect(isBilledStatus('PENDING_CONFIRMATION')).toBe(false);
    expect(isBilledStatus('CANCELLED')).toBe(false);
  });
});
