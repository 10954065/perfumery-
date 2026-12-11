import Link from "next/link";
import { SCENTS } from "@/data/scents";
import { BOUTIQUE, BRAND, CONCIERGE_EMAIL } from "@/data/site";
import styles from "./Footer.module.css";

const YEAR = 2026;

export function Footer() {
  const firstHalf = SCENTS.slice(0, 5);
  const secondHalf = SCENTS.slice(5);

  return (
    <footer className={styles.footer} data-header-tone="dark">
      <div className={styles.columns}>
        <div className={styles.lead}>
          <p className={styles.leadText}>
            A maison de parfum in the heart of Accra. Ten extraits, distilled from wood, resin <em>&amp; skin.</em>
          </p>
        </div>
        <nav aria-label="Extraits, part one">
          <p className="eyebrow">Extraits</p>
          {firstHalf.map((scent) => (
            <Link key={scent.slug} href={`/extraits/${scent.slug}`} className={styles.link}>
              {scent.name}
            </Link>
          ))}
        </nav>
        <nav aria-label="Extraits, part two">
          <p className="eyebrow" aria-hidden="true">
            &nbsp;
          </p>
          {secondHalf.map((scent) => (
            <Link key={scent.slug} href={`/extraits/${scent.slug}`} className={styles.link}>
              {scent.name}
            </Link>
          ))}
        </nav>
        <div>
          <p className="eyebrow">The maison</p>
          <p>{BOUTIQUE.area}</p>
          <p>
            {BOUTIQUE.city}, {BOUTIQUE.country}
          </p>
          <Link href="/maison#visit" className={styles.link}>
            Hours &amp; appointments
          </Link>
          <a href={`mailto:${CONCIERGE_EMAIL}`} className={styles.link}>
            {CONCIERGE_EMAIL}
          </a>
        </div>
      </div>

      <p className={styles.wordmark} aria-label={BRAND.name}>
        {BRAND.wordmark.split("").map((letter, i) => (
          <span key={i} aria-hidden="true" style={{ ["--i" as string]: i }}>
            {letter}
          </span>
        ))}
      </p>

      <div className={styles.legal}>
        <span>
          © {YEAR} {BRAND.name} Parfums · {BRAND.location}
        </span>
        <span>Prices in Ghana cedis (GHS), taxes included</span>
        <span>Made slowly, in Accra</span>
      </div>
    </footer>
  );
}
