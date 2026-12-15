import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { LanguageLink } from "@/components/preferences";
import { supportedLanguages } from "@/config/cinematic";
import { navigationHubPath, type Locale } from "@/i18n/routes";
import { siteMessages } from "@/i18n/messages";
import { portalMessages } from "../messages";
import styles from "./portal.module.css";

export function PortalBrand({ locale }: { locale: Locale }) {
  const t = portalMessages(locale);
  return (
    <a className={styles.brand} href={navigationHubPath(locale)}>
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
    <a className={`label ${styles.publicLink}`} href={navigationHubPath(locale)}>
      {portalMessages(locale)("publicSite")} <ArrowUpRight size={15} aria-hidden />
    </a>
  );
}

export function DemoFlag({ locale }: { locale: Locale }) {
  return <span className={`label ${styles.demoFlag}`}>{portalMessages(locale)("demo")}</span>;
}
