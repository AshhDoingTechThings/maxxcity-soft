// ═══════════════════════════════════════
// Gift packing by quantity
// ═══════════════════════════════════════
// Rs.40 per pack in a big box, Rs.30 per pack with a box, Rs.20 per pack without. The charge itself is
// made by create_sale() (scripts/test-migrations.sh covers that); these
// cover the figures the POS shows and prints, and the RPC arguments.

import { describe, it, expect } from 'vitest';
import { giftPackingTotal } from '@/lib/config/pricing';
import { giftPackParams } from '@/lib/sales/service';
import {
  buildCustomerReceipt,
  renderCustomerReceiptText,
  BROWSER_RECEIPT_WIDTH,
  RECEIPT_WIDTH,
} from '@/lib/backend/receipt';

const sale = {
  invoice_number: 'MCM/2026/000200',
  grand_total: 219,
  discount: 0,
  payment_method: 'CASH' as const,
  total_cgst: 2.36,
  total_sgst: 2.35,
  created_at: '2026-12-03T10:00:00+05:30',
  total_items: 1,
};

describe('gift packing total', () => {
  it('charges 30 per boxed pack and 20 per unboxed pack', () => {
    expect(giftPackingTotal({ bigBox: 0, box: 0, noBox: 0 })).toBe(0);
    expect(giftPackingTotal({ bigBox: 0, box: 2, noBox: 3 })).toBe(120);
  });

  it('charges 40 per big-box pack', () => {
    expect(giftPackingTotal({ bigBox: 2, box: 1, noBox: 1 })).toBe(130);
  });
});

describe('create_sale gift arguments', () => {
  it('sends nothing when there are no packs, so plain bills need no migration', () => {
    expect(giftPackParams({ giftPacks: { bigBox: 0, box: 0, noBox: 0 } })).toEqual({});
  });

  it('sends only the kinds that are used', () => {
    expect(giftPackParams({ giftPacks: { bigBox: 0, box: 2, noBox: 0 } })).toEqual({ p_gift_box_qty: 2 });
    expect(giftPackParams({ giftPacks: { bigBox: 3, box: 0, noBox: 0 } })).toEqual({
      p_gift_bigbox_qty: 3,
    });
  });

  it('folds a legacy single pack from an old offline sale into the counts', () => {
    expect(giftPackParams({ giftPacking: 'NO_BOX', giftPacks: { bigBox: 0, box: 0, noBox: 0 } })).toEqual({
      p_gift_nobox_qty: 1,
    });
  });
});

describe('gift packing on the receipt', () => {
  it('prints one line per kind with count and amount', () => {
    const data = buildCustomerReceipt({
      ...sale,
      gift_bigbox_qty: 2,
      gift_box_qty: 2,
      gift_nobox_qty: 3,
    });
    for (const width of [RECEIPT_WIDTH, BROWSER_RECEIPT_WIDTH]) {
      const text = renderCustomerReceiptText(data, { width });
      expect(text).toMatch(/GIFT BIG BOX x2\s+Rs\.80\.00/);
      expect(text).toMatch(/GIFT PACK\+BOX x2\s+Rs\.60\.00/);
      expect(text).toMatch(/GIFT PACK x3\s+Rs\.60\.00/);
    }
  });

  it('reads a single pack recorded before quantities existed', () => {
    const data = buildCustomerReceipt({ ...sale, gift_packing: 'BOX' });
    expect(renderCustomerReceiptText(data)).toMatch(/GIFT PACK\+BOX x1\s+Rs\.30\.00/);
  });

  it('prints no gift line when there are no packs', () => {
    expect(renderCustomerReceiptText(buildCustomerReceipt(sale))).not.toContain('GIFT');
  });
});
