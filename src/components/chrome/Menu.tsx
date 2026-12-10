"use client";

import { useRef } from "react";
import Link from "next/link";
import { SCENTS } from "@/data/scents";
import { BOUTIQUE, CONCIERGE_EMAIL } from "@/data/site";
import { useOverlay } from "@/hooks/useOverlay";
import { formatIndex } from "@/lib/format";
import { useUiStore } from "@/store/uiStore";
import styles from "./Menu.module.css";

const PRIMARY_LINKS = [
  { href: "/", label: "The collection", note: "Ten extraits" },
  { href: "/maison", label: "The maison", note: "Airport Residential, Accra" },
  { href: "/maison#visit", label: "Visit & consult", note: "By appointment" },
] as const;

export function Menu() {
  const open = useUiStore((state) => state.menuOpen);
  const setMenuOpen = useUiStore((state) => state.setMenuOpen);
  const panel = useRef<HTMLDivElement>(null);
  const close = () => setMenuOpen(false);

  useOverlay(open, close, panel);

  return (
    <div
      id="site-menu"
      ref={panel}
      className={styles.menu}
      data-open={open}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
      data-lenis-prevent
    >
      {/* Sits where the header's Menu toggle is, which the open menu covers. */}
      <button type="button" className={styles.close} onClick={close} data-cursor="Close">
        Close
      </button>
      <div className={styles.inner}>
        <nav className={styles.primary} aria-label="Main">
          {PRIMARY_LINKS.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              className={styles.primaryLink}
              style={{ ["--i" as string]: i }}
              onClick={close}
            >
              <span className={styles.primaryLabel}>{link.label}</span>
              <span className={styles.primaryNote}>{link.note}</span>
            </Link>
          ))}
        </nav>

        <nav className={styles.extraits} aria-label="The extraits">
          <p className="eyebrow">The extraits</p>
          <ul>
            {SCENTS.map((scent) => (
              <li key={scent.slug}>
                <Link href={`/extraits/${scent.slug}`} onClick={close} className={styles.extraitLink}>
                  <span className={styles.extraitIndex}>{formatIndex(scent.index)}</span>
                  <span className={styles.extraitName}>{scent.name}</span>
                  <span className={styles.extraitFamily}>{scent.family}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <footer className={styles.meta}>
          <div>
            <p className="eyebrow">The maison</p>
            <p>
              {BOUTIQUE.area}
              <br />
              {BOUTIQUE.city}, {BOUTIQUE.country}
            </p>
          </div>
          <div>
            <p className="eyebrow">Hours</p>
            {BOUTIQUE.hours.map((row) => (
              <p key={row.days}>
                {row.days} · {row.time}
              </p>
            ))}
          </div>
          <div>
            <p className="eyebrow">Concierge</p>
            <a href={`mailto:${CONCIERGE_EMAIL}`} className={styles.mail}>
              {CONCIERGE_EMAIL}
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
