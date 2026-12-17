import { afterEach, describe, expect, it } from 'vitest';
import { getLowStockThreshold, parseLowStockThreshold } from '../settings';

const originalEnv = process.env.LOW_STOCK_THRESHOLD;

afterEach(() => {
  if (originalEnv === undefined) delete process.env.LOW_STOCK_THRESHOLD;
  else process.env.LOW_STOCK_THRESHOLD = originalEnv;
});

describe('settings de stock', () => {
  it('parsea el umbral con fallback ante valores vacíos o inválidos', () => {
    expect(parseLowStockThreshold(undefined)).toBe(3);
    expect(parseLowStockThreshold(null)).toBe(3);
    expect(parseLowStockThreshold('')).toBe(3);
    expect(parseLowStockThreshold('abc')).toBe(3);
    expect(parseLowStockThreshold('-2')).toBe(3);
    expect(parseLowStockThreshold('5')).toBe(5);
    expect(parseLowStockThreshold('7.9')).toBe(7);
    expect(parseLowStockThreshold('0')).toBe(0);
    expect(parseLowStockThreshold(' 4 ', 9)).toBe(4);
  });

  it('lee el umbral desde env con default 3', () => {
    delete process.env.LOW_STOCK_THRESHOLD;
    expect(getLowStockThreshold()).toBe(3);
    process.env.LOW_STOCK_THRESHOLD = '7';
    expect(getLowStockThreshold()).toBe(7);
    process.env.LOW_STOCK_THRESHOLD = 'invalido';
    expect(getLowStockThreshold()).toBe(3);
  });
});
