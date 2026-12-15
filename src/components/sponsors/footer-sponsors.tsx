import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { sponsorDirectory } from "@/data/sponsor-directory";
import { sponsorMessages } from "@/data/sponsor-messages";
import { localizedPath, type Locale } from "@/i18n/routes";
import { SponsorLogo } from "./sponsor-logo";
import styles from "./sponsors.module.css";

const mainSponsors = sponsorDirectory.sponsors.filter(({ category }) => category === "main");

export function FooterSponsors({ locale }: { locale: Locale }) {
  const t = sponsorMessages(locale);
  if (!mainSponsors.length) return null;
  return <section className={`frame ${styles.footerStrip}`} aria-label={t.heading}>
    <Link className="label" href={localizedPath(locale, "sponsors")}>{t.heading}<ArrowUpRight size={15} aria-hidden /></Link>
    <ul className={styles.footerMarks}>
      {mainSponsors.map((sponsor) => (
        <li key={sponsor.id}>
          <SponsorLogo sponsor={sponsor} name={sponsor.name ?? t.unidentified} missing={t.unknownLogo} />
        </li>
      ))}
    </ul>
  </section>;
}
