/** Price and label formatting for the Accra boutique (Ghana cedi). */

const CEDI_FORMAT = new Intl.NumberFormat("en-GH", {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

/** Formats a whole-cedi amount, e.g. 3950 -> "GHS 3,950". */
export function formatGhs(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(`Invalid price: ${amount}`);
  }
  return `GHS ${CEDI_FORMAT.format(Math.round(amount))}`;
}

/** Two-digit catalogue number, e.g. 3 -> "03". */
export function formatIndex(n: number): string {
  return String(n).padStart(2, "0");
}

export interface InitialSplit {
  /** The opening letter, set as a drop cap. */
  initial: string;
  /** The remaining words, the first one without its opening letter. */
  words: string[];
}

/** Splits prose into a drop cap and its words, e.g. "The odum" -> "T" + ["he", "odum"]. */
export function splitInitial(text: string): InitialSplit {
  const [first = "", ...rest] = text.trim().split(/\s+/).filter(Boolean);
  const initial = first.charAt(0);
  const remainder = first.slice(1);
  return { initial, words: remainder ? [remainder, ...rest] : rest };
}

/** Three-digit progress counter used in the tunnel, e.g. 0.42 -> "042". */
export function formatProgress(progress: number): string {
  const value = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return String(value).padStart(3, "0");
}
