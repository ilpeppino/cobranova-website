import Link from "next/link";
import { clubIdentity, contacts, official } from "@/content/public-club";
import { localizedPath, type Locale } from "@/i18n/routes";
import { clubSections } from "./club-policies";
import { Email } from "./shared";
import styles from "./public-content.module.css";

export function PublicFooter({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  const club = localizedPath(locale, "club");
  return (
    <div className={`frame ${styles.footerInfo}`}>
      <div>
        <p><strong>{clubIdentity.name}</strong></p>
        <p>{clubIdentity.correspondence} · KvK {clubIdentity.registration}</p>
        <p><Email address={contacts.general} /></p>
        <small>© {clubIdentity.copyrightYear} CobraNova</small>
      </div>
      <nav aria-label={nl ? "Snelle links" : "Quick links"}>
        <Link href={localizedPath(locale, "contact")}>{nl ? "Algemeen contact" : "General contact"}</Link>
        <Link href={localizedPath(locale, "teams")}>{nl ? "Trainingsrooster" : "Training schedule"}</Link>
        <Link href={localizedPath(locale, "membership") + "#uniform"}>{nl ? "Wedstrijdtenue" : "Competition uniform"}</Link>
        <Link href={`${club}#${clubSections.privacy}`}>Privacy</Link>
        <Link href={`${club}#${clubSections.safety}`}>{nl ? "Veilig Sportklimaat" : "Safe Sport"}</Link>
        <Link href={`${club}#${clubSections.documents}`}>{nl ? "Documenten en downloads" : "Documents and downloads"}</Link>
        <a href={official.playingRules}>{nl ? "NBB spelregels" : "NBB playing rules"}</a>
      </nav>
    </div>
  );
}
