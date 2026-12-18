import { localSoundFiles } from "@/audio/local-files";
import { CinematicAudio } from "@/audio/runtime";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";
import { supportedLanguages } from "@/config/cinematic";
import { localizedPath, navigationHubPath, sectionOrder, type Locale, type Section } from "@/i18n/routes";
import { siteMessages } from "@/i18n/messages";
import { content } from "@/content/sections";
import { membersLoginPath } from "@/members/routes";
import styles from "./members-entry.module.css";
import { BrandMark } from "./brand-mark";
import { LanguageLink, SoundPreference } from "./preferences";
import { SocialLinks } from "./public-content/social-links";
import { FooterSponsors } from "./sponsors/footer-sponsors";
import { PublicFooter } from "./public-content/public-footer";

export function SiteShell({ locale, section, children }: {
  locale: Locale;
  section?: Section;
  children: ReactNode;
}) {
  const t = siteMessages(locale);
  const home = section ? navigationHubPath(locale) : localizedPath(locale);
  const footerControls = <>
    <p>{t(section === "coaches" || section === "sponsors" ? "prototype" : "notice")}</p>
    <SoundPreference label={t("sound")} on={t("soundOn")} off={t("soundOff")} note={t("soundNote")} />
  </>;

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">{t("skip")}</a>
      <header className="site-header frame">
        <Link className="brand-link" href={home}><BrandMark /></Link>
        <div className="header-controls">
          {!section && <div className="intro-sound label"><SoundPreference label={t("sound")} on={t("soundOn")} off={t("soundOff")} note={t("soundNote")} /></div>}
          {section && <Link className={`home-link label ${styles.publicHome}`} href={home}>{t("home")}</Link>}
          <Link className={`label ${styles.headerLink}`} href={membersLoginPath(locale)}>
            {t("membersLogin")} <ArrowUpRight size={14} aria-hidden />
          </Link>
          <SocialLinks locale={locale} placement="header" />
          <nav className="language-control label" aria-label={t("language")}>
            {supportedLanguages.map((language) => (
              <LanguageLink key={language} locale={language} section={section} current={language === locale} />
            ))}
          </nav>
          <details className={styles.mobileMenu}>
            <summary aria-label={t("menu")}><Menu size={19} aria-hidden /></summary>
            <nav aria-label={t("explore")}>
              <Link href={home}>{t("home")}</Link>
              {sectionOrder.map((key) => (
                <Link key={key} href={localizedPath(locale, key)} aria-current={key === section ? "page" : undefined}>
                  {content[locale][key].title}
                </Link>
              ))}
              <Link href={membersLoginPath(locale)}>{t("membersLogin")} <ArrowUpRight size={15} aria-hidden /></Link>
              <SocialLinks locale={locale} placement="menu" />
            </nav>
          </details>
        </div>
      </header>
      {children}
      <CinematicAudio files={localSoundFiles()} />
      <footer>
        {section && section !== "sponsors" && <FooterSponsors locale={locale} />}
        <PublicFooter locale={locale} />
        <div className="site-footer frame label">{footerControls}</div>
      </footer>
    </div>
  );
}
