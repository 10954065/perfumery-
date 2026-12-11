/**
 * House-level copy: brand, the Accra boutique, contact details and the
 * campaign cards. Contact details below are placeholders to be replaced
 * with the maison's real ones before launch.
 */

export const BRAND = {
  name: "ÉCORCE",
  wordmark: "ÉCORCE",
  sub: "Parfums · Accra",
  collection: "Collection Nº1",
  intro: ["Ten extraits distilled", "from wood, resin"],
  introAccent: "& skin.",
  location: "Accra, Ghana",
  manifesto: "We distil · We remember · We wait · We burn slow · Akwaaba · ",
  ribbon: "Distilled in Accra ✦ Ten extraits ✦ Wood, resin & skin ✦ Maison de parfum, Accra ✦ ",
} as const;

export const BOUTIQUE = {
  area: "Airport Residential Area",
  city: "Accra",
  country: "Ghana",
  timezone: "Africa/Accra",
  hours: [
    { days: "Tuesday to Saturday", time: "11:00 to 20:00" },
    { days: "Sunday", time: "13:00 to 18:00, by appointment" },
    { days: "Monday", time: "Closed, the atelier rests" },
  ],
  services: [
    {
      title: "Private consultations",
      body: "Ninety minutes in the scent library with a perfumer: we smell, we talk, we find the one that is already yours.",
    },
    {
      title: "Bespoke extraits",
      body: "A single formula composed around your memories of the city, aged six weeks in the atelier and engraved by hand.",
    },
    {
      title: "Delivered across Accra",
      body: "Courier the same day within Greater Accra, tied with ribbon woven by hand. Nationwide delivery on request.",
    },
  ],
} as const;

/** Placeholder: replace with the maison's real concierge address before launch. */
export const CONCIERGE_EMAIL = "concierge@ecorceaccra.com";

export type CampaignCategory = "atelier" | "campaign" | "night" | "skin";
export type CampaignArt =
  | "sun"
  | "lighthouse"
  | "weave"
  | "bokeh"
  | "botanical"
  | "haze"
  | "atelier"
  | "rain";

export interface CampaignCard {
  id: string;
  title: string;
  category: CampaignCategory;
  scentSlug: string;
  art: CampaignArt;
}

export const CAMPAIGN_FILTERS: readonly (CampaignCategory | "all")[] = [
  "all",
  "atelier",
  "campaign",
  "night",
  "skin",
];

export const CAMPAIGN_CARDS: readonly CampaignCard[] = [
  { id: "c1", title: "Labadi, six ten pm", category: "campaign", scentSlug: "labadi-marine", art: "sun" },
  { id: "c2", title: "The lighthouse", category: "night", scentSlug: "jamestown-nuit", art: "lighthouse" },
  { id: "c3", title: "Strip weave", category: "atelier", scentSlug: "sika-lumiere", art: "weave" },
  { id: "c4", title: "Oxford Street", category: "night", scentSlug: "osu-minuit", art: "bokeh" },
  { id: "c5", title: "Aburi, after rain", category: "campaign", scentSlug: "aburi-pluie", art: "rain" },
  { id: "c6", title: "Dry season", category: "skin", scentSlug: "harmattan-blanc", art: "haze" },
  { id: "c7", title: "The scent library", category: "atelier", scentSlug: "odum-fume", art: "atelier" },
  { id: "c8", title: "Frangipani hour", category: "skin", scentSlug: "osu-minuit", art: "botanical" },
  { id: "c9", title: "Gilded hour", category: "campaign", scentSlug: "sika-lumiere", art: "sun" },
  { id: "c10", title: "Ruby glass", category: "skin", scentSlug: "sobolo-rouge", art: "botanical" },
  { id: "c11", title: "Last light", category: "night", scentSlug: "prekese-ambre", art: "bokeh" },
  { id: "c12", title: "Harvest notes", category: "atelier", scentSlug: "cacao-kumasi", art: "weave" },
];

export function cardsFor(filter: CampaignCategory | "all"): CampaignCard[] {
  return CAMPAIGN_CARDS.filter((card) => filter === "all" || card.category === filter);
}

/** Campaign prints for a scent's page: its own first, then the rest of the campaign. */
export function printsFor(scentSlug: string, count: number): CampaignCard[] {
  const own = CAMPAIGN_CARDS.filter((card) => card.scentSlug === scentSlug);
  const others = CAMPAIGN_CARDS.filter((card) => card.scentSlug !== scentSlug);
  return [...own, ...others].slice(0, count);
}
