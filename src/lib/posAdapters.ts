import type { ImportRow } from './imports';
import { numberOf, valueOf } from './imports';

export type NormalizedSale = { externalId: string; itemName: string; quantity: number; soldAt: string; status: 'paid' | 'void' | 'refunded' };

// Generic CSV adapter. Vendor-specific adapters can implement the same contract.
export function normalizeGenericPos(rows: ImportRow[]): NormalizedSale[] {
  return rows.map((row, index) => {
    const quantity = numberOf(valueOf(row, ['quantity', 'qty', 'count', 'саны', 'количество'])) ?? 0;
    const rawStatus = valueOf(row, ['status', 'статус']).toLowerCase();
    const status: NormalizedSale['status'] = /void|cancel|отмен|жокко/.test(rawStatus) ? 'void' : /refund|return|возврат|кайтар/.test(rawStatus) ? 'refunded' : 'paid';
    return {
      externalId: valueOf(row, ['receipt_id', 'check_id', 'order_id', 'чек', 'номер_чека', 'id']) || `import-${index + 1}`,
      itemName: valueOf(row, ['item_name', 'product', 'dish', 'name', 'тамак', 'наименование']),
      quantity,
      soldAt: valueOf(row, ['sold_at', 'date', 'datetime', 'дата']) || new Date().toISOString(),
      status,
    };
  }).filter(x => x.itemName && x.quantity > 0);
}

export interface PosAdapter {
  provider: string;
  normalize(rows: ImportRow[]): NormalizedSale[];
}
export const genericCsvAdapter: PosAdapter = { provider: 'generic-csv', normalize: normalizeGenericPos };
