import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/product/ProductView";
import { getScent, SCENTS } from "@/data/scents";
import { formatGhs } from "@/lib/format";

interface ExtraitPageProps {
  params: Promise<{ slug: string }>;
}

/** Only the ten extraits exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return SCENTS.map((scent) => ({ slug: scent.slug }));
}

export async function generateMetadata({ params }: ExtraitPageProps): Promise<Metadata> {
  const { slug } = await params;
  const scent = getScent(slug);
  if (!scent) return {};
  const description = `${scent.tagline} ${scent.description} Extrait de parfum at ${scent.concentration}%, from ${formatGhs(scent.prices[50])}. Distilled in Accra.`;
  return {
    title: scent.name,
    description,
    openGraph: { title: `${scent.name} · ÉCORCE Accra`, description },
  };
}

export default async function ExtraitPage({ params }: ExtraitPageProps) {
  const { slug } = await params;
  const scent = getScent(slug);
  if (!scent) notFound();
  return <ProductView key={scent.slug} scent={scent} />;
}
