// ═══════════════════════════════════════
// Centralised Pricing Configuration
// ═══════════════════════════════════════
// SINGLE SOURCE OF TRUTH for the MaxxCity Mall selling price.
//
// Business rule: every product is sold to the customer at a flat ₹99,
// INCLUSIVE of GST. GST is back-calculated from ₹99 using the product's
// own GST rate (see lib/backend/gst.ts).
//
// Never hardcode the selling price anywhere else — import from here.

import type { GSTRate } from '@/types';
import { publicEnv } from './public-env';

/** Flat customer selling price (GST-inclusive) for every product. */
export const DEFAULT_PRODUCT_PRICE = 99;

/** Human-readable label used in UI copy. */
export const DEFAULT_PRODUCT_PRICE_LABEL = '₹99';

/** The selling price is quoted inclusive of GST. */
export const PRICE_IS_GST_INCLUSIVE = true;

/**
 * Price override policy.
 *
 * The business currently sells everything at the flat price. Until an explicit
 * business requirement exists for per-product prices, the server REJECTS any
 * product whose price differs from DEFAULT_PRODUCT_PRICE at sale time.
 *
 * Set ALLOW_PER_PRODUCT_PRICE to true (and update store_settings) only when
 * the business genuinely introduces variable pricing.
 */
export const ALLOW_PER_PRODUCT_PRICE = false;

/** GST rates recognised by the system. */
export const VALID_GST_RATES: readonly GSTRate[] = [5, 12, 18] as const;

/** Default GST rate applied when a category has no explicit mapping. */
export const DEFAULT_GST_RATE: GSTRate = 12;

/** Default low-stock threshold for newly created products. */
export const DEFAULT_LOW_STOCK_THRESHOLD = 20;

/**
 * EMI / finance booking fee.
 *
 * This is an INDEPENDENT business value. It is the fee charged to book a
 * finance case with a partner (Bajaj/Snapmint/HomeCredit) and has no
 * relationship to the ₹99 product selling price. It is configured separately
 * so a change to one never silently changes the other.
 */
export const EMI_BOOKING_FEE = publicEnv.emiBookingFee;

/**
 * Resolve the authoritative selling price for a product.
 * Server-side sale calculation MUST go through this function so a client can
 * never dictate the price.
 */
export function resolveSellingPrice(productPrice?: number | null): number {
  if (ALLOW_PER_PRODUCT_PRICE && typeof productPrice === 'number' && productPrice > 0) {
    return productPrice;
  }
  return DEFAULT_PRODUCT_PRICE;
}

/** True when the stored product price matches the authoritative price. */
export function isValidSellingPrice(price: number): boolean {
  if (ALLOW_PER_PRODUCT_PRICE) return price > 0;
  return Math.abs(price - DEFAULT_PRODUCT_PRICE) < 0.005;
}

/** True when the value is a GST rate the system supports. */
export function isValidGSTRate(rate: unknown): rate is GSTRate {
  return VALID_GST_RATES.includes(rate as GSTRate);
}

/**
 * Optional gift packing, charged on top of the bill per pack.
 *
 * The amounts are mirrored in create_sale() (migrations 0004-0006), which is
 * what actually charges them — the client only says how many of each.
 */
export type GiftPackKind = 'BIG_BOX' | 'BOX' | 'NO_BOX';

/** The single pack sent before quantities existed (0004); kept for old offline sales. */
export type GiftPacking = 'BOX' | 'NO_BOX';

export const GIFT_PACKING_OPTIONS: Record<
  GiftPackKind,
  { label: string; shortLabel: string; receiptLabel: string; charge: number }
> = {
  // receiptLabel must fit the 26-column browser receipt beside the amount.
  BIG_BOX: {
    label: 'Gift packing with big box',
    shortLabel: 'Big box',
    receiptLabel: 'GIFT BIG BOX',
    charge: 40,
  },
  BOX: { label: 'Gift packing with box', shortLabel: 'With box', receiptLabel: 'GIFT PACK+BOX', charge: 30 },
  NO_BOX: {
    label: 'Gift packing without box',
    shortLabel: 'Without box',
    receiptLabel: 'GIFT PACK',
    charge: 20,
  },
};

/** Display and print order: dearest first. */
export const GIFT_PACK_KINDS: readonly GiftPackKind[] = ['BIG_BOX', 'BOX', 'NO_BOX'];

/** Most packs of one kind on a single bill (matches create_sale()). */
export const MAX_GIFT_PACKS = 999;

/** How many packs of each kind a bill carries. */
export interface GiftPackQty {
  bigBox: number;
  box: number;
  noBox: number;
}

/** Which GiftPackQty field holds each kind. */
export const GIFT_PACK_QTY_KEY: Record<GiftPackKind, keyof GiftPackQty> = {
  BIG_BOX: 'bigBox',
  BOX: 'box',
  NO_BOX: 'noBox',
};

export const NO_GIFT_PACKS: GiftPackQty = { bigBox: 0, box: 0, noBox: 0 };

/** Rupees charged for the gift packs on a bill. */
export function giftPackingTotal(qty: GiftPackQty): number {
  return GIFT_PACK_KINDS.reduce(
    (sum, kind) => sum + (qty[GIFT_PACK_QTY_KEY[kind]] ?? 0) * GIFT_PACKING_OPTIONS[kind].charge,
    0
  );
}

export function isGiftPacking(value: unknown): value is GiftPacking {
  return value === 'BOX' || value === 'NO_BOX';
}
