import Image from "next/image";
import { ArrowUpRight, Mail } from "lucide-react";
import { courtReference } from "@/cinematic/assets";
import { sponsorDirectory } from "@/data/sponsor-directory";
import { sponsorMessages } from "@/data/sponsor-messages";
import type { Locale } from "@/i18n/routes";
import { SponsorLogo } from "./sponsor-logo";
import styles from "./sponsors.module.css";

export function SponsorsPage({ locale }: { locale: Locale }) {
  const t = sponsorMessages(locale);
  const { sponsors, listingUrl, contact } = sponsorDirectory;
  return (
    <>
      <header className={styles.hero}>
        <div className={styles.heroPhoto}>
          <Image src={courtReference} alt="" fill preload sizes="(max-width: 720px) 100vw, 65vw" />
        </div>
        <div className={styles.heroCopy}>
          <p className="label">{t.notice}</p>
          <h1>{t.title}</h1>
          <p className="section-summary">{t.summary}</p>
          <a className="label" href={listingUrl}>{t.official} <ArrowUpRight size={15} aria-hidden /></a>
        </div>
      </header>
      <section className={styles.directory} aria-labelledby="sponsors-title">
        <h2 id="sponsors-title">{t.heading}</h2>
        <ul className={styles.grid}>
          {sponsors.map((sponsor) => {
            const name = sponsor.name ?? t.unidentified;
            return <li key={sponsor.id} data-sponsor={sponsor.id}>
              <SponsorLogo sponsor={sponsor} name={name} missing={t.unknownLogo} />
              <div className={styles.caption}>
                <div>
                  <h3>{name.split("|").map((part, index) => index
                    ? <span key={index}>|<wbr />{part}</span>
                    : part)}</h3>
                  {sponsor.category && <p className="label" data-category={sponsor.category}>{t[sponsor.category]}</p>}
                </div>
                {sponsor.websiteUrl && <a href={sponsor.websiteUrl} aria-label={t.visit(name)}><ArrowUpRight size={20} aria-hidden /></a>}
              </div>
            </li>;
          })}
        </ul>
      </section>
      <section className={styles.enquiry}>
        <div><h2>{t.become}</h2><p>{t.enquiry}</p></div>
        <a href={`mailto:${contact.email}`} aria-label={`${t.contact} · ${contact.email}`}>
          <Mail size={18} aria-hidden />{contact.email}<ArrowUpRight size={17} aria-hidden />
        </a>
      </section>
    </>
  );
}
