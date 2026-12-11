import type { Metadata } from "next";
import Link from "next/link";
import { ContactCta } from "@/components/chrome/ContactCta";
import { Footer } from "@/components/chrome/Footer";
import { CampaignArt } from "@/components/product/CampaignArt";
import { SCENTS } from "@/data/scents";
import { BOUTIQUE, CONCIERGE_EMAIL } from "@/data/site";
import { formatIndex } from "@/lib/format";
import styles from "./maison.module.css";

export const metadata: Metadata = {
  title: "The maison",
  description: `Visit ÉCORCE in ${BOUTIQUE.area}, ${BOUTIQUE.city}: private consultations, bespoke extraits and delivery the same day across Greater Accra.`,
};

const MATERIALS = [
  { name: "Iroko heartwood", from: "Western Region" },
  { name: "Kola nut", from: "Ashanti" },
  { name: "Cocoa absolute", from: "Kumasi" },
  { name: "Sobolo hibiscus", from: "Makola Market" },
  { name: "Prekese pod", from: "Eastern Region" },
  { name: "Shea blossom", from: "Northern Region" },
] as const;

export default function MaisonPage() {
  const consult = `mailto:${CONCIERGE_EMAIL}?subject=${encodeURIComponent("Private consultation · ÉCORCE Accra")}`;

  return (
    <>
      <main id="main" className={styles.maison}>
        <section className={styles.hero} aria-labelledby="maison-title">
          <p className="eyebrow">The maison · {BOUTIQUE.city}</p>
          <h1 id="maison-title" className={styles.title}>
            A house of scent in the <em>heart of Accra.</em>
          </h1>
          <div className={styles.heroGrid}>
            <p className={styles.lede}>
              Behind a carved iroko door in {BOUTIQUE.area}, ten extraits are distilled, rested and bottled by hand. We
              work with what this country grows and remembers: heartwood and smoke, kola and cocoa, hibiscus from the
              market, rain on the Aburi hills. And we let it take its time.
            </p>
            <address className={styles.address}>
              <span className="eyebrow">Find us</span>
              <span>{BOUTIQUE.area}</span>
              <span>
                {BOUTIQUE.city}, {BOUTIQUE.country}
              </span>
              <a href={consult} className={styles.addressLink}>
                Book a consultation →
              </a>
            </address>
          </div>
        </section>

        <section className={styles.materials} aria-labelledby="materials-title">
          <div className={styles.materialsArt}>
            <CampaignArt art="atelier" scentSlug="odum-fume" />
          </div>
          <div>
            <h2 id="materials-title" className={styles.h2}>
              Ten extraits, <em>one city.</em>
            </h2>
            <p className={styles.body}>
              Every formula begins with a material from home. Our perfumer sources each one by hand and builds the
              extrait around it, at 22 to 30 percent concentration, aged six weeks in the dark before it is bottled.
            </p>
            <ul className={styles.materialList}>
              {MATERIALS.map((material) => (
                <li key={material.name}>
                  <span>{material.name}</span>
                  <span>{material.from}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.services} aria-labelledby="services-title">
          <h2 id="services-title" className={styles.h2}>
            At the <em>maison</em>
          </h2>
          <ol className={styles.serviceList}>
            {BOUTIQUE.services.map((service, i) => (
              <li key={service.title}>
                <span className={styles.serviceNumber}>{formatIndex(i + 1)}</span>
                <h3 className={styles.serviceTitle}>{service.title}</h3>
                <p className={styles.body}>{service.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="visit" className={styles.visit} aria-labelledby="visit-title">
          <div>
            <h2 id="visit-title" className={styles.h2}>
              Visit &amp; <em>hours</em>
            </h2>
            <p className={styles.body}>
              Guests are welcome without appointment; consultations are by appointment. Ask the concierge for
              directions: we are a few minutes from Kotoka International Airport.
            </p>
            <a href={consult} className={styles.cta}>
              Request an appointment
            </a>
          </div>
          <dl className={styles.hours}>
            {BOUTIQUE.hours.map((row) => (
              <div key={row.days}>
                <dt>{row.days}</dt>
                <dd>{row.time}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.collection} aria-labelledby="collection-title">
          <h2 id="collection-title" className="eyebrow">
            The collection
          </h2>
          <ul>
            {SCENTS.map((scent) => (
              <li key={scent.slug}>
                <Link href={`/extraits/${scent.slug}`} className={styles.collectionLink}>
                  <span>{formatIndex(scent.index)}</span>
                  <span className={styles.collectionName}>{scent.name}</span>
                  <span>{scent.family}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <ContactCta />
      </main>
      <Footer />
    </>
  );
}
