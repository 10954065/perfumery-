"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BOUTIQUE } from "@/data/site";
import { countItems } from "@/lib/bag";
import { useBagStore } from "@/store/bagStore";
import { useUiStore } from "@/store/uiStore";
import styles from "./Header.module.css";

const CLOCK_REFRESH_MS = 15_000;
const DARK_SECTION = '[data-header-tone="dark"]';
// The band the header sits in: the top 12% of the viewport.
const HEADER_BAND_MARGIN = "0px 0px -88% 0px";

const accraTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: BOUTIQUE.timezone,
  hour: "2-digit",
  minute: "2-digit",
});

/** Shown until the clock mounts: same width as the time, no dashes. */
const TIME_PLACEHOLDER = "··:··";

/** Live time in Accra, rendered only after mount so server and client agree. */
function useAccraTime(): string {
  const [time, setTime] = useState(TIME_PLACEHOLDER);
  useEffect(() => {
    const update = () => setTime(accraTime.format(new Date()));
    update();
    const id = window.setInterval(update, CLOCK_REFRESH_MS);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/**
 * True while a section marked `data-header-tone="dark"` passes under the
 * header. Stored with the pathname it was seen on, so a new page starts light.
 */
function useDarkBackdrop(): boolean {
  const pathname = usePathname();
  const [darkOn, setDarkOn] = useState<string | null>(null);

  useEffect(() => {
    const under = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) under.add(entry.target);
          else under.delete(entry.target);
        }
        setDarkOn(under.size > 0 ? pathname : null);
      },
      { rootMargin: HEADER_BAND_MARGIN },
    );
    document.querySelectorAll(DARK_SECTION).forEach((element) => io.observe(element));
    return () => io.disconnect();
  }, [pathname]);

  return darkOn === pathname;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 28" aria-hidden="true">
      <rect x="9" y="1" width="6" height="4" rx="1" fill="currentColor" />
      <rect x="10.5" y="5" width="3" height="2.5" fill="currentColor" />
      <rect x="3" y="7.5" width="18" height="19" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 12.5c2.2 2.6 3.3 4.4 3.3 5.9a3.3 3.3 0 0 1-6.6 0c0-1.5 1.1-3.3 3.3-5.9Z" fill="currentColor" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={styles.bagIcon}>
      <path d="M4.5 7h11l-.8 10.2a1 1 0 0 1-1 .8H6.3a1 1 0 0 1-1-.8Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Header() {
  const time = useAccraTime();
  const dark = useDarkBackdrop();
  const count = useBagStore((state) => countItems(state.lines));
  const introDone = useUiStore((state) => state.introDone);
  const menuOpen = useUiStore((state) => state.menuOpen);
  const bagOpen = useUiStore((state) => state.bagOpen);
  const setMenuOpen = useUiStore((state) => state.setMenuOpen);
  const setBagOpen = useUiStore((state) => state.setBagOpen);

  return (
    <header className={styles.header} data-visible={introDone} data-tone={dark ? "dark" : "light"}>
      <p className={styles.clock}>
        <span className={styles.pulse} aria-hidden="true" />
        <span className={styles.city}>Accra</span>
        <time aria-label={time === TIME_PLACEHOLDER ? "Time in Accra" : `Time in Accra: ${time}`}>{time}</time>
        <span className={styles.zone}>GMT</span>
      </p>

      <Link href="/" className={styles.logo} aria-label="ÉCORCE Parfums, Accra, home">
        <LogoMark className={styles.mark} />
        <span className={styles.wordmark}>ÉCORCE</span>
        <span className={styles.sub}>Parfums · Accra</span>
      </Link>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.menuButton}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          data-cursor="Menu"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
        <button
          type="button"
          className={styles.bagButton}
          onClick={() => setBagOpen(!bagOpen)}
          aria-expanded={bagOpen}
          aria-controls="site-bag"
          aria-label={`Your bag, ${count} ${count === 1 ? "item" : "items"}`}
          data-cursor="Bag"
        >
          <BagIcon />
          <span className={styles.badge} data-filled={count > 0} aria-hidden="true">
            {count}
          </span>
        </button>
      </div>
    </header>
  );
}
