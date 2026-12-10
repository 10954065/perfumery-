/**
 * Builds the "request this selection" email. Until online payment is wired
 * up, the bag is sent to the maison's concierge, who confirms availability,
 * delivery and payment directly.
 */
import { formatGhs } from "./format";

export interface OrderLineView {
  name: string;
  size: number;
  qty: number;
  unitPrice: number;
}

export interface OrderEmail {
  subject: string;
  body: string;
}

export function buildOrderEmail(lines: readonly OrderLineView[]): OrderEmail {
  const total = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
  const rows = lines.map(
    (line) =>
      `• ${line.name} — ${line.size} ml × ${line.qty} — ${formatGhs(line.unitPrice * line.qty)}`,
  );
  const body = [
    "Hello ÉCORCE,",
    "",
    "I would like to request the following selection:",
    "",
    ...rows,
    "",
    `Subtotal: ${formatGhs(total)}`,
    "",
    "Delivery or boutique collection: ",
    "Name: ",
    "Phone: ",
    "",
    "Thank you.",
  ].join("\n");
  return { subject: `Selection request — ${lines.length} extrait(s)`, body };
}

export function buildMailto(to: string, email: OrderEmail): string {
  const params = `subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`;
  return `mailto:${to}?${params}`;
}
