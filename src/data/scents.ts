/**
 * The ÉCORCE Accra collection: every scent, its copy, prices and the
 * art direction of its procedural bottle. All product copy lives here.
 */
import type { BottleSize } from "@/lib/bag";

export type BottleShape = "round" | "tall" | "square" | "flask" | "faceted";
export type CapStyle = "sphere" | "block" | "column" | "disc" | "faceted";
export type CapFinish = "iroko" | "ebony" | "driftwood" | "bone" | "lacquer" | "gold" | "amber" | "onyx";
export type LabelStyle = "cream" | "noir" | "oxblood";
export type StillLifeProp = "leaves" | "flower" | "kola" | "cocoa";

export interface NoteTier {
  notes: readonly string[];
  caption: string;
}

export interface Scent {
  slug: string;
  index: number;
  name: string;
  lockup: readonly [string, string];
  family: string;
  tagline: string;
  description: string;
  story: string;
  origin: readonly [string, string];
  concentration: number;
  prices: Readonly<Record<BottleSize, number>>;
  notes: { top: NoteTier; heart: NoteTier; base: NoteTier };
  tunnelWords: readonly string[];
  bottle: {
    shape: BottleShape;
    cap: CapStyle;
    capFinish: CapFinish;
    label: LabelStyle;
    juice: string;
  };
  mood: { bg: string; seal: string; wall: string };
  stillLife: { props: readonly StillLifeProp[]; petal: string; heart: string };
}

const TOP = "The first fifteen minutes";
const HEART = "From the first hour";
const BASE = "What stays on the skin";

export const SCENTS: readonly Scent[] = [
  {
    slug: "odum-fume",
    index: 1,
    name: "Odum Fumé",
    lockup: ["Odum", "Fumé"],
    family: "Woody & Smoky",
    tagline: "Old wood, slow fire.",
    description: "Iroko heartwood smoked over an evening fire, grains of paradise and black tea.",
    story:
      "The odum tree stands for a hundred years before anyone dares to cut it. We kept its heartwood in the smoke of a Saturday evening fire on the edge of Accra, then let it rest in the dark. What came back was patient, dry and warm: a wood that remembers.",
    origin: ["Accra", "Ghana"],
    concentration: 28,
    prices: { 50: 3950, 100: 5900 },
    notes: {
      top: { notes: ["Grains of paradise", "Bergamot", "Black pepper"], caption: TOP },
      heart: { notes: ["Iroko wood", "Black tea", "Guaiac"], caption: HEART },
      base: { notes: ["Smoked birch", "Vetiver", "Ambergris"], caption: BASE },
    },
    tunnelWords: ["Iroko", "Smoke", "Pepper", "Black tea", "Vetiver", "Embers", "Birch", "Accra"],
    bottle: { shape: "round", cap: "sphere", capFinish: "iroko", label: "cream", juice: "#8a4a22" },
    mood: { bg: "#e2d7ca", seal: "#45261b", wall: "#d3c1ad" },
    stillLife: { props: ["leaves", "kola", "flower"], petal: "#f6efe2", heart: "#e8b54a" },
  },
  {
    slug: "sika-lumiere",
    index: 2,
    name: "Sika Lumière",
    lockup: ["Sika", "Lumière"],
    family: "Amber & Solar",
    tagline: "Gold dust on warm skin.",
    description: "Saffron and shea blossom poured over golden labdanum.",
    story:
      "Sika means gold, and in this house gold is not a colour but a temperature. Saffron opens like late sun on a terracotta wall; shea blossom and orris settle into the skin; labdanum and benzoin keep the glow long after the light has gone.",
    origin: ["Accra", "Ghana"],
    concentration: 26,
    prices: { 50: 4400, 100: 6600 },
    notes: {
      top: { notes: ["Saffron", "Mandarin", "Pink pepper"], caption: TOP },
      heart: { notes: ["Shea blossom", "Orris", "Tuberose"], caption: HEART },
      base: { notes: ["Labdanum", "Benzoin", "Golden amber"], caption: BASE },
    },
    tunnelWords: ["Gold", "Saffron", "Shea", "Orris", "Amber", "Sun", "Honey", "Skin"],
    bottle: { shape: "faceted", cap: "disc", capFinish: "gold", label: "noir", juice: "#d9a441" },
    mood: { bg: "#e5dccb", seal: "#5c4319", wall: "#d8c6a4" },
    stillLife: { props: ["leaves", "flower"], petal: "#f7eddc", heart: "#e2a93b" },
  },
  {
    slug: "cacao-kumasi",
    index: 3,
    name: "Cacao Kumasi",
    lockup: ["Cacao", "Kumasi"],
    family: "Gourmand & Spiced",
    tagline: "The pod before the chocolate.",
    description: "Raw cacao pulp, tuberose and tonka from the Ashanti hills.",
    story:
      "Before cocoa becomes chocolate it is a fruit: sour, white, almost floral. We followed the harvest north of Kumasi and caught that moment: the pod split open, the pulp bright and tart, the beans fermenting under banana leaves into something dark and generous.",
    origin: ["Kumasi", "Ashanti"],
    concentration: 25,
    prices: { 50: 3750, 100: 5600 },
    notes: {
      top: { notes: ["Cacao pulp", "Pink pepper", "Cardamom"], caption: TOP },
      heart: { notes: ["Raw cacao", "Tuberose", "Banana leaf"], caption: HEART },
      base: { notes: ["Tonka bean", "Patchouli", "Sandalwood"], caption: BASE },
    },
    tunnelWords: ["Cacao", "Pulp", "Tonka", "Tuberose", "Cardamom", "Harvest", "Ashanti", "Patchouli"],
    bottle: { shape: "square", cap: "block", capFinish: "ebony", label: "cream", juice: "#6b2f1f" },
    mood: { bg: "#e1d6ce", seal: "#3b2019", wall: "#d1bdb0" },
    stillLife: { props: ["cocoa", "leaves"], petal: "#f3e8da", heart: "#d99a3e" },
  },
  {
    slug: "sobolo-rouge",
    index: 4,
    name: "Sobolo Rouge",
    lockup: ["Sobolo", "Rouge"],
    family: "Floral & Fruity",
    tagline: "Hibiscus, poured over ice.",
    description: "Hibiscus, ginger and rose, steeped a deep ruby red.",
    story:
      "Every corner in Accra sells it chilled: sobolo, hibiscus steeped with ginger, clove and pineapple peel. We kept the colour and the bite: a tart, ruby floral that drinks like a cold glass at four in the afternoon and dries down to cistus and soft musk.",
    origin: ["Makola", "Accra"],
    concentration: 24,
    prices: { 50: 3600, 100: 5400 },
    notes: {
      top: { notes: ["Hibiscus", "Ginger", "Clove"], caption: TOP },
      heart: { notes: ["Rose absolute", "Blackcurrant", "Pineapple peel"], caption: HEART },
      base: { notes: ["Cistus", "Musk", "Cedarwood"], caption: BASE },
    },
    tunnelWords: ["Hibiscus", "Ginger", "Clove", "Rose", "Ruby", "Ice", "Makola", "Musk"],
    bottle: { shape: "tall", cap: "column", capFinish: "lacquer", label: "oxblood", juice: "#a3152d" },
    mood: { bg: "#e5d8d6", seal: "#561a24", wall: "#d6bfbc" },
    stillLife: { props: ["flower", "leaves"], petal: "#b3162e", heart: "#f1d27a" },
  },
  {
    slug: "labadi-marine",
    index: 5,
    name: "Labadi Marine",
    lockup: ["Labadi", "Marine"],
    family: "Aquatic & Woody",
    tagline: "Salt on the skin, coconut in the shade.",
    description: "Sea salt, coconut water and driftwood bleached by the sun.",
    story:
      "Sunday at Labadi: drums somewhere down the beach, horses on the wet sand, a cracked green coconut passed from hand to hand. Sea salt and lime lift off the skin; coconut water and frangipani soften it; driftwood and ambrette hold the warmth of a long afternoon.",
    origin: ["Labadi", "Accra"],
    concentration: 22,
    prices: { 50: 3400, 100: 5100 },
    notes: {
      top: { notes: ["Sea salt", "Lime", "Bergamot"], caption: TOP },
      heart: { notes: ["Coconut water", "Frangipani", "Fig leaf"], caption: HEART },
      base: { notes: ["Driftwood", "Ambrette", "White musk"], caption: BASE },
    },
    tunnelWords: ["Salt", "Surf", "Coconut", "Lime", "Driftwood", "Sunday", "Labadi", "Ambrette"],
    bottle: { shape: "flask", cap: "sphere", capFinish: "driftwood", label: "cream", juice: "#9cc3be" },
    mood: { bg: "#dadcd7", seal: "#22383d", wall: "#c8cbc1" },
    stillLife: { props: ["leaves", "flower"], petal: "#fbf6ec", heart: "#f0c75a" },
  },
  {
    slug: "jamestown-nuit",
    index: 6,
    name: "Jamestown Nuit",
    lockup: ["Jamestown", "Nuit"],
    family: "Leather & Smoky",
    tagline: "Rope, rum and the old lighthouse.",
    description: "Harbour tar, dark rum and worn leather beneath the lighthouse.",
    story:
      "Jamestown at night smells of the harbour: tarred rope coiled on the boats, a bottle of dark rum shared beneath the red and white lighthouse. This is our leather, salted, smoky and a little dangerous, softened at the end by labdanum and the warmth of the crowd.",
    origin: ["Jamestown", "Accra"],
    concentration: 30,
    prices: { 50: 4200, 100: 6300 },
    notes: {
      top: { notes: ["Dark rum", "Black pepper", "Saffron"], caption: TOP },
      heart: { notes: ["Tarred rope", "Tobacco leaf", "Cypriol"], caption: HEART },
      base: { notes: ["Leather", "Labdanum", "Oud"], caption: BASE },
    },
    tunnelWords: ["Rum", "Tar", "Rope", "Leather", "Tobacco", "Harbour", "Lighthouse", "Oud"],
    bottle: { shape: "square", cap: "column", capFinish: "lacquer", label: "noir", juice: "#4a1c16" },
    mood: { bg: "#ddd5cf", seal: "#2b1c1c", wall: "#cdbfb5" },
    stillLife: { props: ["leaves", "kola"], petal: "#f3ebe0", heart: "#d9a441" },
  },
  {
    slug: "harmattan-blanc",
    index: 7,
    name: "Harmattan Blanc",
    lockup: ["Harmattan", "Blanc"],
    family: "Musky & Powdery",
    tagline: "Pale wind from the north.",
    description: "A dry dust accord, orris and cashmere musk.",
    story:
      "From December the harmattan arrives from the Sahara and the whole city softens: the sun turns white, the air goes dry and sweet, every surface wears a fine pale dust. We bottled that hush: cardamom and dust, hay and orris, and a musk warm as skin, like linen in the dry season.",
    origin: ["Accra", "Ghana"],
    concentration: 24,
    prices: { 50: 3500, 100: 5250 },
    notes: {
      top: { notes: ["Dust accord", "Cardamom", "Aldehydes"], caption: TOP },
      heart: { notes: ["Orris", "Hay", "Papyrus"], caption: HEART },
      base: { notes: ["Cashmeran", "White musk", "Amber"], caption: BASE },
    },
    tunnelWords: ["Dust", "Haze", "Orris", "Linen", "Hay", "North", "Wind", "Musk"],
    bottle: { shape: "round", cap: "block", capFinish: "bone", label: "cream", juice: "#e6d7b9" },
    mood: { bg: "#e6e0d8", seal: "#5f5040", wall: "#d6ccbe" },
    stillLife: { props: ["leaves", "flower"], petal: "#fbf7ef", heart: "#efd9a6" },
  },
  {
    slug: "prekese-ambre",
    index: 8,
    name: "Prekese Ambré",
    lockup: ["Prekese", "Ambré"],
    family: "Spicy & Resinous",
    tagline: "A pod, a nut, a slow resin.",
    description: "Prekese pod, kola nut and myrrh over guaiac wood.",
    story:
      "Prekese is the long dark pod dropped into palm nut soup: sweet, smoky, a little like caramelised fruit. Here it meets the bitterness of kola nut and a thread of smoked tea, over a deep base of myrrh, guaiac wood and vanilla that glows like a resin lamp.",
    origin: ["Kejetia", "Kumasi"],
    concentration: 27,
    prices: { 50: 3900, 100: 5850 },
    notes: {
      top: { notes: ["Prekese pod", "Nutmeg", "Orange zest"], caption: TOP },
      heart: { notes: ["Kola nut", "Smoked tea", "Davana"], caption: HEART },
      base: { notes: ["Myrrh", "Guaiac wood", "Vanilla"], caption: BASE },
    },
    tunnelWords: ["Prekese", "Kola", "Myrrh", "Nutmeg", "Resin", "Vanilla", "Smoke", "Kejetia"],
    bottle: { shape: "flask", cap: "faceted", capFinish: "amber", label: "cream", juice: "#b8611c" },
    mood: { bg: "#e3d7ca", seal: "#522a14", wall: "#d4bea6" },
    stillLife: { props: ["kola", "leaves"], petal: "#f4ead9", heart: "#d98f2e" },
  },
  {
    slug: "osu-minuit",
    index: 9,
    name: "Osu Minuit",
    lockup: ["Osu", "Minuit"],
    family: "White Floral & Amber",
    tagline: "Frangipani after midnight.",
    description: "Frangipani, tuberose and jasmine sambac on warm vanilla.",
    story:
      "Oxford Street after midnight: music from three bars at once, frangipani dropping onto the pavement, someone's perfume lingering in a doorway. Neroli and pink pepper flash like headlights; frangipani, tuberose and sambac bloom in the heat; vanilla and sandalwood carry you home slowly.",
    origin: ["Osu", "Accra"],
    concentration: 26,
    prices: { 50: 3800, 100: 5700 },
    notes: {
      top: { notes: ["Neroli", "Pink pepper", "Mandarin"], caption: TOP },
      heart: { notes: ["Frangipani", "Tuberose", "Jasmine sambac"], caption: HEART },
      base: { notes: ["Vanilla", "Sandalwood", "Musk"], caption: BASE },
    },
    tunnelWords: ["Frangipani", "Neon", "Tuberose", "Jasmine", "Midnight", "Osu", "Vanilla", "Neroli"],
    bottle: { shape: "tall", cap: "faceted", capFinish: "onyx", label: "noir", juice: "#d9b8c8" },
    mood: { bg: "#ddd7dd", seal: "#2d2139", wall: "#cdc2cb" },
    stillLife: { props: ["flower", "leaves"], petal: "#fbf5ee", heart: "#f2c94c" },
  },
  {
    slug: "aburi-pluie",
    index: 10,
    name: "Aburi Pluie",
    lockup: ["Aburi", "Pluie"],
    family: "Green & Earthy",
    tagline: "Rain on the botanical hills.",
    description: "Mango leaf, wet earth and vetiver from the Akuapem ridge.",
    story:
      "Forty minutes up the ridge from Accra the air turns cool and green. In the Aburi gardens the rain comes suddenly, hammering the palms, then stops, and everything breathes out: crushed mango leaf, lemongrass, red earth, the moss on old trunks. This is the city's deep breath.",
    origin: ["Aburi", "Eastern Region"],
    concentration: 23,
    prices: { 50: 3450, 100: 5150 },
    notes: {
      top: { notes: ["Mango leaf", "Lemongrass", "Galbanum"], caption: TOP },
      heart: { notes: ["Wet earth", "Fig leaf", "Violet leaf"], caption: HEART },
      base: { notes: ["Vetiver", "Oakmoss", "Cedar"], caption: BASE },
    },
    tunnelWords: ["Rain", "Mango leaf", "Moss", "Lemongrass", "Earth", "Aburi", "Vetiver", "Fern"],
    bottle: { shape: "faceted", cap: "sphere", capFinish: "ebony", label: "cream", juice: "#a7b87a" },
    mood: { bg: "#d9ddd3", seal: "#263829", wall: "#c6ccbd" },
    stillLife: { props: ["leaves", "flower"], petal: "#f7f4ea", heart: "#e9cf62" },
  },
];

export const SCENT_COUNT = SCENTS.length;

const BY_SLUG = new Map(SCENTS.map((scent) => [scent.slug, scent]));

export function getScent(slug: string): Scent | undefined {
  return BY_SLUG.get(slug);
}

export function isScentSlug(slug: string): boolean {
  return BY_SLUG.has(slug);
}

export function priceOf(slug: string, size: BottleSize): number | undefined {
  return BY_SLUG.get(slug)?.prices[size];
}

/** All notes, top to base, for the rotating composition ring. */
export function allNotes(scent: Scent): string[] {
  return [...scent.notes.top.notes, ...scent.notes.heart.notes, ...scent.notes.base.notes];
}

/** The other nine scents, starting after the given one so the order feels like a loop. */
export function otherScents(slug: string): Scent[] {
  const start = SCENTS.findIndex((scent) => scent.slug === slug);
  if (start === -1) return [...SCENTS];
  return [...SCENTS.slice(start + 1), ...SCENTS.slice(0, start)];
}
