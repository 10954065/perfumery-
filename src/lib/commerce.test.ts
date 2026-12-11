import { describe, expect, it } from "vitest";
import {
  addToBag,
  bagSubtotal,
  countItems,
  MAX_QTY,
  removeFromBag,
  sanitizeBag,
  setLineQty,
  type BagLine,
} from "./bag";
import { buildMailto, buildOrderEmail } from "./mailto";

const prices: Record<string, Record<number, number>> = {
  odum: { 50: 3950, 100: 5900 },
  sika: { 50: 4400, 100: 6600 },
};
const priceOf = (slug: string, size: number) => prices[slug]?.[size];

describe("bag", () => {
  it("adds a new line without mutating the original", () => {
    const empty: BagLine[] = [];
    const next = addToBag(empty, "odum", 50);
    expect(empty).toHaveLength(0);
    expect(next).toEqual([{ slug: "odum", size: 50, qty: 1 }]);
  });

  it("merges the same scent and size and caps quantity", () => {
    const once = addToBag([], "odum", 50, 2);
    const twice = addToBag(once, "odum", 50, 10);
    expect(twice).toEqual([{ slug: "odum", size: 50, qty: MAX_QTY }]);
    expect(addToBag(once, "odum", 100)).toHaveLength(2);
  });

  it("ignores a zero-quantity add", () => {
    expect(addToBag([], "odum", 50, 0)).toEqual([]);
  });

  it("sets and removes quantities", () => {
    const lines = addToBag(addToBag([], "odum", 50), "sika", 100);
    expect(setLineQty(lines, "sika", 100, 3)[1].qty).toBe(3);
    expect(setLineQty(lines, "sika", 100, 0)).toHaveLength(1);
    expect(removeFromBag(lines, "odum", 50)).toEqual([{ slug: "sika", size: 100, qty: 1 }]);
  });

  it("counts items and totals the subtotal, skipping unknown prices", () => {
    const lines: BagLine[] = [
      { slug: "odum", size: 50, qty: 2 },
      { slug: "sika", size: 100, qty: 1 },
      { slug: "ghost", size: 50, qty: 1 },
    ];
    expect(countItems(lines)).toBe(4);
    expect(bagSubtotal(lines, priceOf)).toBe(3950 * 2 + 6600);
  });

  it("sanitizes untrusted persisted data", () => {
    const known = (slug: string) => slug in prices;
    expect(sanitizeBag("nope", known)).toEqual([]);
    const raw = [
      { slug: "odum", size: 50, qty: 1 },
      { slug: "odum", size: 50, qty: 2 },
      { slug: "unknown", size: 50, qty: 1 },
      { slug: "sika", size: 75, qty: 1 },
      { slug: "sika", size: 100, qty: -2 },
      { slug: "sika", size: 100, qty: Number.POSITIVE_INFINITY },
      null,
      "string",
    ];
    expect(sanitizeBag(raw, known)).toEqual([{ slug: "odum", size: 50, qty: 3 }]);
  });
});

describe("mailto", () => {
  it("builds an order email with every line and the subtotal", () => {
    const email = buildOrderEmail([
      { name: "Odum Fumé", size: 50, qty: 2, unitPrice: 3950 },
      { name: "Sika Lumière", size: 100, qty: 1, unitPrice: 6600 },
    ]);
    expect(email.subject).toBe("Selection request: 2 extrait(s)");
    expect(email.body).toContain("• Odum Fumé, 50 ml × 2, GHS 7,900");
    expect(email.body).toContain("Subtotal: GHS 14,500");
    // House style: no dashes anywhere in what the customer sends.
    expect(`${email.subject}\n${email.body}`).not.toMatch(/[\u2010-\u2015\u2212]|--/);
  });

  it("encodes the subject and body into a mailto URL", () => {
    const url = buildMailto("concierge@example.com", { subject: "A & B", body: "line 1\nline 2" });
    expect(url).toBe("mailto:concierge@example.com?subject=A%20%26%20B&body=line%201%0Aline%202");
  });
});
