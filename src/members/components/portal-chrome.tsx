import { ArrowUpRight, LogOut } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { LanguageLink } from "@/components/preferences";
import { supportedLanguages } from "@/config/cinematic";
import { navigationHubPath, type Locale } from "@/i18n/routes";
import { siteMessages } from "@/i18n/messages";
import { membersOnly } from "../deployment";
import { membersLoginPath } from "../routes";
import { exitReview } from "../server/actions";
import { portalMessages } from "../messages";
import styles from "./portal.module.css";

export function PortalBrand({ locale }: { locale: Locale }) {
  const t = portalMessages(locale);
  return (
    <a className={styles.brand} href={membersOnly() ? membersLoginPath(locale) : navigationHubPath(locale)}>
      <BrandMark />
      <span className="label">{t("portal")}</span>
    </a>
  );
}

export function PortalLanguages({ locale, destination }: { locale: Locale; destination: (language: Locale) => string }) {
  return (
    <nav className="language-control label" aria-label={siteMessages(locale)("language")}>
      {supportedLanguages.map((language) => (
        <LanguageLink key={language} locale={language} current={language === locale} destination={destination(language)} />
      ))}
    </nav>
  );
}

// A document navigation opens a fresh hub even when the router retained an active intro.
export function PublicLink({ locale }: { locale: Locale }) {
  return (
    <a className={`label ${styles.publicLink}`} href={membersOnly() ? "https://cobranova.nl/" : navigationHubPath(locale)}>
      {portalMessages(locale)(membersOnly() ? "officialSite" : "publicSite")} <ArrowUpRight size={15} aria-hidden />
    </a>
  );
}

export function DemoFlag({ locale }: { locale: Locale }) {
  return <span className={`label ${styles.demoFlag}`}>{portalMessages(locale)("demo")}</span>;
}


export function EndReview({ locale }: { locale: Locale }) {
  return (
    <form action={exitReview.bind(null, locale)}>
      <button className={`label ${styles.logout}`} type="submit">
        <LogOut size={15} aria-hidden />{portalMessages(locale)("boardReview.lock")}
      </button>
    </form>
  );
}
