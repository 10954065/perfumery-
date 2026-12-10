/** Shopping bag operations. All functions are pure and return new arrays. */

export type BottleSize = 50 | 100;

export interface BagLine {
  slug: string;
  size: BottleSize;
  qty: number;
}

export const MAX_QTY = 6;
export const BOTTLE_SIZES: readonly BottleSize[] = [50, 100];

function sameLine(line: BagLine, slug: string, size: BottleSize): boolean {
  return line.slug === slug && line.size === size;
}

function clampQty(qty: number): number {
  return Math.min(MAX_QTY, Math.max(0, Math.floor(qty)));
}

export function addToBag(
  lines: readonly BagLine[],
  slug: string,
  size: BottleSize,
  qty = 1,
): BagLine[] {
  const existing = lines.find((line) => sameLine(line, slug, size));
  if (!existing) {
    const initial = clampQty(qty);
    return initial > 0 ? [...lines, { slug, size, qty: initial }] : [...lines];
  }
  return lines.map((line) =>
    sameLine(line, slug, size) ? { ...line, qty: clampQty(line.qty + qty) } : line,
  );
}

export function setLineQty(
  lines: readonly BagLine[],
  slug: string,
  size: BottleSize,
  qty: number,
): BagLine[] {
  const next = clampQty(qty);
  if (next === 0) return removeFromBag(lines, slug, size);
  return lines.map((line) => (sameLine(line, slug, size) ? { ...line, qty: next } : line));
}

export function removeFromBag(
  lines: readonly BagLine[],
  slug: string,
  size: BottleSize,
): BagLine[] {
  return lines.filter((line) => !sameLine(line, slug, size));
}

export function countItems(lines: readonly BagLine[]): number {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

export function bagSubtotal(
  lines: readonly BagLine[],
  priceOf: (slug: string, size: BottleSize) => number | undefined,
): number {
  return lines.reduce((sum, line) => sum + (priceOf(line.slug, line.size) ?? 0) * line.qty, 0);
}

function isBottleSize(value: unknown): value is BottleSize {
  return value === 50 || value === 100;
}

/**
 * Validates a bag restored from localStorage (untrusted). Unknown scents,
 * bad sizes and bad quantities are dropped; duplicates are merged.
 */
export function sanitizeBag(raw: unknown, isKnownSlug: (slug: string) => boolean): BagLine[] {
  if (!Array.isArray(raw)) return [];
  return raw.reduce<BagLine[]>((acc, item: unknown) => {
    if (typeof item !== "object" || item === null) return acc;
    const { slug, size, qty } = item as Record<string, unknown>;
    if (typeof slug !== "string" || !isKnownSlug(slug)) return acc;
    if (!isBottleSize(size)) return acc;
    if (typeof qty !== "number" || !Number.isFinite(qty) || qty < 1) return acc;
    return addToBag(acc, slug, size, qty);
  }, []);
}
