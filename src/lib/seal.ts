/**
 * The ÉCORCE seal: a Garamond style É inside a beaded medallion. It is drawn
 * as geometry rather than set from the font, so the header logo and the site
 * icons (written by `npm run icons`) are one drawing. Units: the seal is about
 * 100 across, centred on the origin, y pointing down.
 */

export type MonogramWeight = "display" | "icon";

export interface Bead {
  cx: number;
  cy: number;
}

/** The header medallion. Its 18 beads echo the 18 points of the home page's star seal. */
export const SEAL = {
  viewBox: "-52 -52 104 104",
  outerRing: 49,
  outerStroke: 2.6,
  beads: 18,
  beadRing: 43.2,
  beadRadius: 1.7,
  innerRing: 37.5,
  innerStroke: 1.4,
} as const;

/** The site icon: a garnet roundel, a fine ring, and the heavier É that holds up at 16px. */
export const ICON_RING = 43;
export const ICON_MONOGRAM_SCALE = 1.12;

/** The colour tokens of globals.css that the icons are painted in; a test keeps them in step. */
export const SEAL_COLOURS = {
  oxblood: "#5c1c1e",
  red: "#8c2f27",
  paper: "#eee7dc",
  goldSoft: "#d2bf98",
} as const;

/** Stroke weights of one cut of the É, in units at a cap height of 40. */
interface Cut {
  stem: number;
  arm: number;
  foot: number;
  accentTip: number;
  accentHead: number;
}

/** The header cut keeps hairline arms; the icon cut thickens them so they survive a browser tab. */
const CUTS: Record<MonogramWeight, Cut> = {
  display: { stem: 5.4, arm: 2, foot: 2.4, accentTip: 0.5, accentHead: 3.4 },
  icon: { stem: 7.6, arm: 3.1, foot: 3.6, accentTip: 0.9, accentHead: 4.4 },
};

// Proportions after Garamond: a narrow E with beaked arms, lengths measured from the stem.
const CAP = 40;
const SERIF = 2.6; // the left serifs overhang the stem
const TOP_ARM = 19.5;
const MIDDLE_ARM = 15;
const FOOT_ARM = 21.5;
const FOOT_FLARE = 0.6; // the foot's beak leans out past its arm
const TOP_BEAK = 8.5; // drop of the top arm's serif
const FOOT_BEAK = 10.5; // rise of the foot's serif
const MIDDLE_SERIF = 3.2; // half height of the middle arm's serif
const MIDDLE_LINE = CAP / 2 - 0.6; // the middle arm sits a hair above centre
const BRACKET = 3; // the curve where the top arm and the foot meet the stem
const MIDDLE_BRACKET = 1.8;
const ACCENT_GAP = 2.8; // between the cap and the accent
const ACCENT_RISE = 6.4;
const ACCENT_CENTRE = 11; // across from the stem
const ACCENT_TIP_X = -3.2; // the fine end, low and to the left
const ACCENT_HEAD_X = 3; // the round end, high and to the right
const OPTICAL_SHIFT = 0.6; // the heavy stem weighs the left side; nudge the letter right

type Point = readonly [number, number];

/** Two decimals, and never "-0", so the server and the browser print the same markup. */
function round(value: number): number {
  const rounded = Number(value.toFixed(2));
  return rounded === 0 ? 0 : rounded;
}

function at([x, y]: Point): string {
  return `${round(x)} ${round(y)}`;
}

/** The E, scaled by k, with the stem's top left corner at (ox, oy). */
function letterPath(cut: Cut, k: number, ox: number, oy: number): string {
  const p = (x: number, y: number) => at([ox + x * k, oy + y * k]);
  const { stem: s, arm: t, foot: f } = cut;
  const top = s + TOP_ARM;
  const middle = s + MIDDLE_ARM;
  const foot = s + FOOT_ARM;
  const m = MIDDLE_LINE;
  return [
    `M${p(-SERIF, 0)}`,
    `L${p(top, 0)}`,
    `L${p(top + 0.4, TOP_BEAK)}`,
    `L${p(top - 0.6, TOP_BEAK)}`,
    `Q${p(top - 1.3, t + 0.9)} ${p(top - 3.6, t)}`,
    `L${p(s + BRACKET, t)}`,
    `Q${p(s, t)} ${p(s, t + BRACKET)}`,
    `L${p(s, m - t / 2 - MIDDLE_BRACKET)}`,
    `Q${p(s, m - t / 2)} ${p(s + MIDDLE_BRACKET, m - t / 2)}`,
    `L${p(middle - 1.6, m - t / 2)}`,
    `Q${p(middle - 0.2, m - t / 2)} ${p(middle + 0.3, m - MIDDLE_SERIF)}`,
    `L${p(middle + 0.3, m + MIDDLE_SERIF)}`,
    `Q${p(middle - 0.2, m + t / 2)} ${p(middle - 1.6, m + t / 2)}`,
    `L${p(s + MIDDLE_BRACKET, m + t / 2)}`,
    `Q${p(s, m + t / 2)} ${p(s, m + t / 2 + MIDDLE_BRACKET)}`,
    `L${p(s, CAP - f - BRACKET)}`,
    `Q${p(s, CAP - f)} ${p(s + BRACKET, CAP - f)}`,
    `L${p(foot - 4, CAP - f)}`,
    `Q${p(foot - 1.6, CAP - f - 1)} ${p(foot - 1.1, CAP - FOOT_BEAK)}`,
    `L${p(foot - 0.1, CAP - FOOT_BEAK)}`,
    `L${p(foot + FOOT_FLARE, CAP)}`,
    `L${p(-SERIF, CAP)}`,
    `L${p(-SERIF, CAP - 0.9)}`,
    `Q${p(0, CAP - 1)} ${p(0, CAP - 3.4)}`,
    `L${p(0, 3.4)}`,
    `Q${p(0, 1)} ${p(-SERIF, 0.9)}`,
    "Z",
  ].join(" ");
}

/** The acute accent: a wedge from a fine tip up to a round head, above the cap at capTop. */
function accentPath(cut: Cut, k: number, centreX: number, capTop: number): string {
  const tip: Point = [centreX + ACCENT_TIP_X * k, capTop - ACCENT_GAP * k];
  // The head's centre sits half its width below the top, so the round end meets the rise.
  const head: Point = [centreX + ACCENT_HEAD_X * k, capTop - (ACCENT_GAP + ACCENT_RISE - cut.accentHead / 2) * k];
  const length = Math.hypot(head[0] - tip[0], head[1] - tip[1]);
  const normal: Point = [(tip[1] - head[1]) / length, (head[0] - tip[0]) / length];
  const edge = ([x, y]: Point, width: number, side: 1 | -1): Point => [
    x + (side * normal[0] * width * k) / 2,
    y + (side * normal[1] * width * k) / 2,
  ];
  const radius = round((cut.accentHead * k) / 2);
  return [
    `M${at(edge(tip, cut.accentTip, 1))}`,
    `L${at(edge(head, cut.accentHead, 1))}`,
    `A${radius} ${radius} 0 0 0 ${at(edge(head, cut.accentHead, -1))}`,
    `L${at(edge(tip, cut.accentTip, -1))}`,
    "Z",
  ].join(" ");
}

/** The É centred on the origin: the letter and its accent, as two closed shapes. */
export function monogramPath(weight: MonogramWeight, scale = 1): string {
  const cut = CUTS[weight];
  const right = cut.stem + FOOT_ARM + FOOT_FLARE;
  const height = CAP + ACCENT_GAP + ACCENT_RISE;
  const ox = (OPTICAL_SHIFT - (right - SERIF) / 2) * scale;
  const capTop = (ACCENT_GAP + ACCENT_RISE - height / 2) * scale;
  const accentCentre = ox + (cut.stem + ACCENT_CENTRE) * scale;
  return `${letterPath(cut, scale, ox, capTop)} ${accentPath(cut, scale, accentCentre, capTop)}`;
}

/** Beads evenly spaced around a ring, the first at the top. */
export function beadPositions(count: number, radius: number): Bead[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    return { cx: round(Math.cos(angle) * radius), cy: round(Math.sin(angle) * radius) };
  });
}

/**
 * The browser tab icon, saved as src/app/icon.svg and drawn into favicon.ico.
 * A garnet roundel with a paper É; on dark browser chrome the roundel lifts to
 * the lighter red so it does not sink into the tab bar. One line, so Git's line
 * endings can never make the file differ from this source.
 */
export function siteIconSvg(): string {
  const { oxblood, red, paper } = SEAL_COLOURS;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100">`,
    `<style>@media (prefers-color-scheme: dark){.ground{fill:${red}}}</style>`,
    `<circle class="ground" r="50" fill="${oxblood}"/>`,
    `<circle r="${ICON_RING}" fill="none" stroke="${paper}" stroke-opacity="0.55" stroke-width="1.8"/>`,
    `<path d="${monogramPath("icon", ICON_MONOGRAM_SCALE)}" fill="${paper}"/>`,
    `</svg>`,
  ].join("");
}

/**
 * The iOS home screen icon: full bleed garnet (iOS rounds the corners itself),
 * the beaded medallion in antique gold, and the finer header É in paper.
 */
export function appleIconSvg(): string {
  const { oxblood, paper, goldSoft } = SEAL_COLOURS;
  const beads = beadPositions(SEAL.beads, SEAL.beadRing)
    .map(({ cx, cy }) => `<circle cx="${cx}" cy="${cy}" r="${SEAL.beadRadius}"/>`)
    .join("");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -64 128 128">`,
    `<rect x="-64" y="-64" width="128" height="128" fill="${oxblood}"/>`,
    `<g fill="none" stroke="${goldSoft}">`,
    `<circle r="${SEAL.outerRing}" stroke-width="1.6"/>`,
    `<circle r="${SEAL.innerRing}" stroke-width="0.9"/>`,
    `</g>`,
    `<g fill="${goldSoft}">${beads}</g>`,
    `<path d="${monogramPath("display")}" fill="${paper}"/>`,
    `</svg>`,
  ].join("");
}
