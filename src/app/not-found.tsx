import type { Metadata } from "next";
import Link from "next/link";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="main" className={styles.page}>
      <p className="eyebrow">404 — Not in the atelier</p>
      <h1 className={styles.title}>
        This bottle is <em>empty.</em>
      </h1>
      <p className={styles.body}>The page you were looking for has evaporated. The ten extraits are still here.</p>
      <Link href="/" className={styles.link}>
        Return to the collection
      </Link>
    </main>
  );
}
