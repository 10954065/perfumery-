import { useId, type CSSProperties } from "react";
import { getScent } from "@/data/scents";
import type { CampaignArt as ArtKind, CampaignCard } from "@/data/site";
import { formatIndex } from "@/lib/format";
import styles from "./CampaignArt.module.css";

/**
 * Illustrated campaign "photographs" — drawn scenes of Accra (Labadi at
 * dusk, the Jamestown lighthouse, strip weave, Oxford Street at night,
 * Aburi after rain, the harmattan haze, the atelier) instead of stock images.
 */
function Scene({ art, accent, id }: { art: ArtKind; accent: string; id: string }) {
  const g = (name: string) => `${id}-${name}`;
  switch (art) {
    case "sun":
      return (
        <>
          <defs>
            <linearGradient id={g("sky")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6c48a" />
              <stop offset="0.55" stopColor="#e07a55" />
              <stop offset="1" stopColor="#6e1a1e" />
            </linearGradient>
            <radialGradient id={g("sun")}>
              <stop offset="0" stopColor="#fff4d6" />
              <stop offset="0.6" stopColor="#ffd28a" />
              <stop offset="1" stopColor="#ffd28a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="300" height="400" fill={`url(#${g("sky")})`} />
          <circle cx="170" cy="250" r="70" fill={`url(#${g("sun")})`} />
          <rect y="262" width="300" height="138" fill="#4a1418" />
          {[270, 282, 296, 314, 336, 362].map((y, i) => (
            <rect key={y} x={30 + i * 6} y={y} width={240 - i * 12} height="2" fill="#ffcf8a" opacity={0.55 - i * 0.07} />
          ))}
          <path d="M40 400 C 46 320 52 260 58 210 M58 210 c-30 -6 -44 8 -52 18 M58 210 c-8 -26 -30 -34 -46 -32 M58 210 c18 -24 40 -26 56 -20 M58 210 c26 -4 42 10 50 22 M58 210 c4 -26 18 -40 34 -44" stroke="#2b0d0f" strokeWidth="5" fill="none" strokeLinecap="round" />
        </>
      );
    case "lighthouse":
      return (
        <>
          <defs>
            <linearGradient id={g("night")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0f1426" />
              <stop offset="1" stopColor="#3a0f14" />
            </linearGradient>
          </defs>
          <rect width="300" height="400" fill={`url(#${g("night")})`} />
          {[[40, 40], [90, 80], [230, 50], [260, 120], [150, 30], [200, 95], [30, 140]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="#fff" opacity="0.7" />
          ))}
          <path d="M168 132 L320 80 L320 190 Z" fill="#ffe3a3" opacity="0.18" />
          <path d="M168 132 L-20 70 L-20 170 Z" fill="#ffe3a3" opacity="0.1" />
          <path d="M150 360 L156 150 L180 150 L186 360 Z" fill="#f3ece4" />
          {[175, 215, 255, 295, 335].map((y) => (
            <path key={y} d={`M${152 - (y - 150) * 0.03} ${y} L${184 + (y - 150) * 0.03} ${y} L${185 + (y - 150) * 0.03} ${y + 18} L${151 - (y - 150) * 0.03} ${y + 18} Z`} fill="#b3261e" />
          ))}
          <rect x="152" y="122" width="32" height="28" rx="3" fill="#ffe7ad" />
          <path d="M148 122 L168 104 L188 122 Z" fill="#2b1416" />
          <path d="M0 360 C 60 340 120 352 300 340 L300 400 L0 400 Z" fill="#1a0d0e" />
        </>
      );
    case "weave":
      return (
        <>
          <rect width="300" height="400" fill="#1d120d" />
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i} transform={`translate(${i * 30} 0)`}>
              <rect width="28" height="400" fill={i % 2 ? "#d9a441" : "#1f5d3a"} />
              {Array.from({ length: 8 }, (_, j) => (
                <rect
                  key={j}
                  y={j * 50 + (i % 2) * 25}
                  width="28"
                  height="22"
                  fill={j % 3 === 0 ? "#a3152d" : j % 3 === 1 ? "#1d120d" : accent}
                  opacity="0.92"
                />
              ))}
              <rect x="13" width="2" height="400" fill="#000" opacity="0.18" />
            </g>
          ))}
        </>
      );
    case "bokeh":
      return (
        <>
          <rect width="300" height="400" fill="#140a0c" />
          {[
            [60, 80, 46, "#ffb36b"],
            [210, 60, 30, "#ff6b8a"],
            [150, 170, 58, accent],
            [250, 230, 40, "#ffd28a"],
            [50, 260, 34, "#ff8f5a"],
            [180, 320, 50, "#e85d75"],
            [100, 360, 26, "#ffcf8a"],
          ].map(([x, y, r, c]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={c as string} opacity="0.42" filter={`url(#${g("blur")})`} />
          ))}
          <defs>
            <filter id={g("blur")}>
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <path d="M0 400 L0 330 L40 330 L40 300 L80 300 L80 340 L130 340 L130 290 L170 290 L170 350 L230 350 L230 310 L300 310 L300 400 Z" fill="#0a0506" />
        </>
      );
    case "botanical":
      return (
        <>
          <rect width="300" height="400" fill="#efe2d3" />
          {[
            [70, 110, -20, 1.2],
            [220, 150, 30, 1],
            [140, 280, 10, 1.4],
          ].map(([x, y, r, s]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} rx="16" ry="34" cy="-30" transform={`rotate(${a})`} fill="#fffaf2" stroke="#e8cfa8" strokeWidth="1" />
              ))}
              <circle r="9" fill="#f0b84a" />
            </g>
          ))}
          <path d="M0 360 C 80 300 140 380 300 300" stroke="#5c6b3a" strokeWidth="6" fill="none" opacity="0.6" />
          <ellipse cx="250" cy="330" rx="40" ry="14" transform="rotate(-30 250 330)" fill="#4f6a35" opacity="0.7" />
          <ellipse cx="60" cy="370" rx="44" ry="15" transform="rotate(20 60 370)" fill="#4f6a35" opacity="0.6" />
          <rect width="300" height="400" fill={accent} opacity="0.12" />
        </>
      );
    case "haze":
      return (
        <>
          <defs>
            <linearGradient id={g("dust")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e9d8bd" />
              <stop offset="1" stopColor="#c7a37a" />
            </linearGradient>
          </defs>
          <rect width="300" height="400" fill={`url(#${g("dust")})`} />
          <circle cx="190" cy="150" r="42" fill="#fff3dc" opacity="0.75" />
          <path d="M0 300 C 50 270 90 290 140 270 C 190 250 230 280 300 262 L300 400 L0 400 Z" fill="#a8835c" opacity="0.55" />
          <path d="M0 340 C 70 320 130 345 200 325 C 240 315 270 330 300 322 L300 400 L0 400 Z" fill="#7d5a3a" opacity="0.6" />
          <rect width="300" height="400" fill="#f3e6cf" opacity="0.25" />
        </>
      );
    case "atelier":
      return (
        <>
          <rect width="300" height="400" fill="#2a1712" />
          {[90, 190, 290].map((y) => (
            <g key={y}>
              <rect y={y} width="300" height="10" fill="#5a3322" />
              {Array.from({ length: 9 }, (_, i) => (
                <g key={i} transform={`translate(${18 + i * 32} ${y - 44})`}>
                  <rect width="20" height="38" rx="4" fill={i % 3 === 0 ? accent : "#e9d6c1"} opacity={i % 3 === 0 ? 0.85 : 0.35} />
                  <rect x="7" y="-8" width="6" height="8" fill="#c9a04e" />
                </g>
              ))}
            </g>
          ))}
          <circle cx="240" cy="40" r="120" fill="#ffcf8a" opacity="0.1" />
        </>
      );
    case "rain":
      return (
        <>
          <defs>
            <linearGradient id={g("green")} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c9d4bb" />
              <stop offset="1" stopColor="#3f5a3a" />
            </linearGradient>
            <pattern id={g("drops")} width="14" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(14)">
              <rect x="6" width="1.2" height="14" fill="#fff" opacity="0.45" />
            </pattern>
          </defs>
          <rect width="300" height="400" fill={`url(#${g("green")})`} />
          <path d="M0 250 C 60 200 110 230 160 190 C 210 160 250 200 300 180 L300 400 L0 400 Z" fill="#2f4a2e" opacity="0.8" />
          <path d="M0 310 C 80 280 150 320 300 280 L300 400 L0 400 Z" fill="#1f331f" />
          <rect width="300" height="400" fill={`url(#${g("drops")})`} />
        </>
      );
  }
}

interface CampaignArtProps {
  art: ArtKind;
  scentSlug: string;
  className?: string;
}

export function CampaignArt({ art, scentSlug, className }: CampaignArtProps) {
  const id = useId().replace(/:/g, "");
  const accent = getScent(scentSlug)?.bottle.juice ?? "#b3261e";
  return (
    <svg
      className={`${styles.art} ${className ?? ""}`}
      viewBox="0 0 300 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <Scene art={art} accent={accent} id={id} />
    </svg>
  );
}

interface PolaroidProps {
  card: CampaignCard;
  number: number;
  className?: string;
  style?: CSSProperties;
}

/** A small framed print with a caption, used along the page's side lanes. */
export function Polaroid({ card, number, className, style }: PolaroidProps) {
  return (
    <figure className={`${styles.polaroid} ${className ?? ""}`} style={style}>
      <CampaignArt art={card.art} scentSlug={card.scentSlug} className={styles.print} />
      <figcaption className={styles.caption}>
        <span className={styles.captionNumber}>Nº {formatIndex(number)}</span>
        <span className={styles.captionTitle}>{card.title}</span>
        <span className={styles.captionCategory}>{card.category}</span>
      </figcaption>
    </figure>
  );
}
