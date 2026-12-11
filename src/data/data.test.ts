import { describe, expect, it } from "vitest";
import { hexToRgb } from "@/lib/color";
import { allNotes, getScent, isScentSlug, otherScents, priceOf, SCENT_COUNT, SCENTS } from "./scents";
import { BOUTIQUE, BRAND, CAMPAIGN_CARDS, CAMPAIGN_FILTERS, CONCIERGE_EMAIL, cardsFor } from "./site";

describe("scent catalogue", () => {
  it("holds ten scents with sequential indices and unique slugs", () => {
    expect(SCENT_COUNT).toBe(10);
    expect(SCENTS.map((s) => s.index)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(new Set(SCENTS.map((s) => s.slug)).size).toBe(10);
  });

  it("uses URL-safe slugs", () => {
    for (const scent of SCENTS) {
      expect(scent.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it("prices the 100 ml above the 50 ml for every scent", () => {
    for (const scent of SCENTS) {
      expect(scent.prices[100]).toBeGreaterThan(scent.prices[50]);
      expect(priceOf(scent.slug, 50)).toBe(scent.prices[50]);
    }
    expect(priceOf("missing", 50)).toBeUndefined();
  });

  it("has valid colours and three notes per tier", () => {
    for (const scent of SCENTS) {
      for (const colour of [scent.bottle.juice, scent.mood.bg, scent.mood.seal, scent.mood.wall]) {
        expect(() => hexToRgb(colour)).not.toThrow();
      }
      expect(allNotes(scent)).toHaveLength(9);
      expect(scent.tunnelWords.length).toBeGreaterThanOrEqual(6);
    }
  });

  it("looks scents up by slug", () => {
    expect(getScent("odum-fume")?.name).toBe("Odum Fumé");
    expect(getScent("nope")).toBeUndefined();
    expect(isScentSlug("osu-minuit")).toBe(true);
    expect(isScentSlug("nope")).toBe(false);
  });

  it("lists the other nine scents starting after the current one", () => {
    const others = otherScents("cacao-kumasi");
    expect(others).toHaveLength(9);
    expect(others[0].slug).toBe("sobolo-rouge");
    expect(others.map((s) => s.slug)).not.toContain("cacao-kumasi");
    expect(otherScents("nope")).toHaveLength(10);
  });
});

describe("campaign cards", () => {
  it("references real scents", () => {
    for (const card of CAMPAIGN_CARDS) {
      expect(isScentSlug(card.scentSlug)).toBe(true);
    }
  });

  it("filters by category", () => {
    expect(cardsFor("all")).toHaveLength(CAMPAIGN_CARDS.length);
    for (const filter of CAMPAIGN_FILTERS.filter((f) => f !== "all")) {
      const cards = cardsFor(filter);
      expect(cards.length).toBeGreaterThan(0);
      expect(cards.every((card) => card.category === filter)).toBe(true);
    }
  });
});

/** Em and en dashes, minus signs, double hyphens and hyphenated words: the house style uses none. */
const DASH = /[\u2010-\u2015\u2212]|--|[A-Za-z\u00C0-\u00FF]-[A-Za-z\u00C0-\u00FF]|\s-\s/;
/** Keys that hold identifiers, not wording (slugs are hyphenated by design). */
const ID_KEYS = new Set(["slug", "scentSlug", "id"]);

function wordingIn(value: unknown, key = ""): string[] {
  if (ID_KEYS.has(key)) return [];
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap((item) => wordingIn(item));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([childKey, child]) => wordingIn(child, childKey));
  }
  return [];
}

describe("house style", () => {
  it("recognises the dashes it forbids", () => {
    for (const bad of ["Woody — Smoky", "11:00 – 20:00", "--:--", "same-day", "Accra - Ghana"]) {
      expect(bad).toMatch(DASH);
    }
    expect("Woody & Smoky · Accra, Ghana").not.toMatch(DASH);
  });

  it("keeps every customer-facing string free of dashes and hyphens", () => {
    const wording = [...wordingIn(SCENTS), ...wordingIn(BRAND), ...wordingIn(BOUTIQUE), ...wordingIn(CAMPAIGN_CARDS)];
    expect(wording.length).toBeGreaterThan(200);
    expect(wording.filter((text) => DASH.test(text))).toEqual([]);
    expect(CONCIERGE_EMAIL).not.toMatch(DASH);
  });
});
