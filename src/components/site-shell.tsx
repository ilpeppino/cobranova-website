import type { ReactNode } from "react";
import Link from "next/link";
import { introductionConfig, supportedLanguages } from "@/config/cinematic";
import { introductionHash } from "@/config/preferences";
import { localizedPath, type Locale, type Section } from "@/i18n/routes";
import { siteMessages } from "@/i18n/messages";
import { BrandMark } from "./brand-mark";
import { LanguageLink, SoundPreference } from "./preferences";

export function SiteShell({ locale, section, children }: {
  locale: Locale;
  section?: Section;
  children: ReactNode;
}) {
  const t = siteMessages(locale);
  const home = localizedPath(locale) + (section && introductionConfig.replayOnReturnHome ? introductionHash : "");

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">{t("skip")}</a>
      <header className="site-header frame">
        <Link className="brand-link" href={home}><BrandMark /></Link>
        <div className="header-controls">
          {!section && <div className="intro-sound label"><SoundPreference label={t("sound")} on={t("soundOn")} off={t("soundOff")} note={t("soundNote")} /></div>}
          {section && <Link className="home-link label" href={home}>{t("home")}</Link>}
          <nav className="language-control label" aria-label={t("language")}>
            {supportedLanguages.map((language) => (
              <LanguageLink key={language} locale={language} section={section} current={language === locale} />
            ))}
          </nav>
        </div>
      </header>
      {children}
      <footer className="site-footer frame label">
        <p>{t("notice")}</p>
        <SoundPreference label={t("sound")} on={t("soundOn")} off={t("soundOff")} note={t("soundNote")} />
      </footer>
    </div>
  );
}
