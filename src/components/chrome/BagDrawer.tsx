"use client";

import { useRef } from "react";
import Link from "next/link";
import { getScent, priceOf } from "@/data/scents";
import { CONCIERGE_EMAIL } from "@/data/site";
import { useOverlay } from "@/hooks/useOverlay";
import { bagSubtotal, countItems, MAX_QTY, type BagLine } from "@/lib/bag";
import { formatGhs } from "@/lib/format";
import { buildMailto, buildOrderEmail, type OrderLineView } from "@/lib/mailto";
import { useBagStore } from "@/store/bagStore";
import { useUiStore } from "@/store/uiStore";
import styles from "./BagDrawer.module.css";

function toOrderLine(line: BagLine): OrderLineView | null {
  const scent = getScent(line.slug);
  const unitPrice = priceOf(line.slug, line.size);
  if (!scent || unitPrice === undefined) return null;
  return { name: scent.name, size: line.size, qty: line.qty, unitPrice };
}

function BagRow({ line }: { line: BagLine }) {
  const setQty = useBagStore((state) => state.setQty);
  const remove = useBagStore((state) => state.remove);
  const scent = getScent(line.slug);
  const unit = priceOf(line.slug, line.size);
  if (!scent || unit === undefined) return null;

  return (
    <li className={styles.row}>
      <span className={styles.swatch} style={{ background: scent.bottle.juice }} aria-hidden="true" />
      <div className={styles.rowText}>
        <p className={styles.rowName}>{scent.name}</p>
        <p className={styles.rowMeta}>
          Extrait · {line.size} ml · {formatGhs(unit)}
        </p>
        <div className={styles.stepper} role="group" aria-label={`Quantity of ${scent.name}, ${line.size} ml`}>
          <button
            type="button"
            onClick={() => setQty(line.slug, line.size, line.qty - 1)}
            aria-label="One fewer"
          >
            −
          </button>
          <output aria-live="polite">{line.qty}</output>
          <button
            type="button"
            onClick={() => setQty(line.slug, line.size, line.qty + 1)}
            disabled={line.qty >= MAX_QTY}
            aria-label="One more"
          >
            +
          </button>
        </div>
      </div>
      <div className={styles.rowEnd}>
        <p className={styles.rowTotal}>{formatGhs(unit * line.qty)}</p>
        <button type="button" className={styles.remove} onClick={() => remove(line.slug, line.size)}>
          Remove
        </button>
      </div>
    </li>
  );
}

export function BagDrawer() {
  const open = useUiStore((state) => state.bagOpen);
  const setBagOpen = useUiStore((state) => state.setBagOpen);
  const lines = useBagStore((state) => state.lines);
  const panel = useRef<HTMLElement>(null);
  const close = () => setBagOpen(false);

  useOverlay(open, close, panel);

  const count = countItems(lines);
  const subtotal = bagSubtotal(lines, priceOf);
  const orderLines = lines.map(toOrderLine).filter((line): line is OrderLineView => line !== null);
  const mailto = buildMailto(CONCIERGE_EMAIL, buildOrderEmail(orderLines));

  return (
    <div className={styles.root} data-open={open} inert={!open}>
      <button type="button" className={styles.scrim} onClick={close} aria-label="Close bag" tabIndex={-1} />
      <aside
        id="site-bag"
        ref={panel}
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-title"
      >
        <header className={styles.head}>
          <h2 id="bag-title" className={styles.title}>
            Your <em>bag</em>
          </h2>
          <span className={styles.count}>
            {count} {count === 1 ? "extrait" : "extraits"}
          </span>
          <button type="button" className={styles.close} onClick={close} aria-label="Close bag">
            ×
          </button>
        </header>

        {lines.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>Nothing here yet.</p>
            <p>Ten extraits are waiting in the atelier, each one distilled, aged and bottled in Accra.</p>
            <Link href="/" className={styles.ghost} onClick={close}>
              Discover the collection
            </Link>
          </div>
        ) : (
          <>
            <ul className={styles.lines} data-lenis-prevent>
              {lines.map((line) => (
                <BagRow key={`${line.slug}-${line.size}`} line={line} />
              ))}
            </ul>

            <footer className={styles.foot}>
              <div className={styles.subtotal}>
                <span>Subtotal</span>
                <strong>{formatGhs(subtotal)}</strong>
              </div>
              <p className={styles.note}>
                Complimentary delivery the same day within Greater Accra, or collect from the maison in Airport
                Residential Area. Our concierge confirms availability and payment by email or phone.
              </p>
              <a className={styles.cta} href={mailto} data-cursor="Send">
                Request this selection
              </a>
              <p className={styles.soon}>Online checkout with Mobile Money &amp; card, arriving soon.</p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
