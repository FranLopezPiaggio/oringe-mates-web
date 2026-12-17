import { describe, it, expect } from 'vitest';
import { filterLowStock, getLowStockThreshold } from '../adminQueries';

describe('filterLowStock', () => {
  it('incluye agotados y disponibles <= umbral, ordenados de menor a mayor', () => {
    const rows = [
      { productId: 'a', title: 'Stock alto', sku: 'A', stock: 10, reservedStock: 0 },
      { productId: 'b', title: 'Justo', sku: 'B', stock: 5, reservedStock: 2 },
      { productId: 'c', title: 'Agotado', sku: 'C', stock: 2, reservedStock: 2 },
      { productId: 'd', title: 'Sin físico', sku: 'D', stock: 0, reservedStock: 0 },
    ];
    const result = filterLowStock(rows, 3);
    expect(result.map((row) => row.productId)).toEqual(['c', 'd', 'b']);
    expect(result[0]).toMatchObject({ available: 0, isOut: false });
    expect(result[1]).toMatchObject({ available: 0, isOut: true });
    expect(result[2]).toMatchObject({ available: 3, isOut: false });
  });

  it('usa un umbral por defecto de 3 cuando la env no es válida', () => {
    const previous = process.env.LOW_STOCK_THRESHOLD;
    delete process.env.LOW_STOCK_THRESHOLD;
    expect(getLowStockThreshold()).toBe(3);
    process.env.LOW_STOCK_THRESHOLD = 'abc';
    expect(getLowStockThreshold()).toBe(3);
    process.env.LOW_STOCK_THRESHOLD = '7';
    expect(getLowStockThreshold()).toBe(7);
    if (previous === undefined) delete process.env.LOW_STOCK_THRESHOLD;
    else process.env.LOW_STOCK_THRESHOLD = previous;
  });
});
