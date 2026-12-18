import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { HomeExperience } from "@/components/home-experience";
import { resolveCinematicAssets } from "@/cinematic/local-assets";
import { cinematicCopy } from "@/cinematic/messages";
import entryStyles from "@/components/members-entry.module.css";
import { membersLoginPath } from "@/members/routes";
import { SiteShell } from "@/components/site-shell";
import { SponsorMarquee } from "@/components/sponsors/sponsor-marquee";
import { HomeStories } from "@/components/public-content/home-stories";
import publicStyles from "@/components/public-content/public-content.module.css";
import { content } from "@/content/sections";
import { sponsorDirectory } from "@/data/sponsor-directory";
import { hubEditorialSections, isLocale, localizedPath } from "@/i18n/routes";
import { siteMessages } from "@/i18n/messages";

export default async function NavigationHub({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = siteMessages(locale);
  const assets = resolveCinematicAssets();
  const inventory = process.env.NODE_ENV === "development"
    ? (await import("@/studio/inventory")).inspectAssets(assets.scenes)
    : undefined;

  return (
    <SiteShell locale={locale}>
      <HomeExperience copy={cinematicCopy[locale]} locale={locale} assets={assets} inventory={inventory}>
        <main id="main" tabIndex={-1} className="hub frame">
          <div className="hub-intro">
            <div className="court hub-court" aria-hidden="true"><div className="court-lines" /></div>
            <div className="hub-copy">
              <p className="label muted">{t("tagline")}</p>
              <h1>{t.rich("headline", {
                orange: (word) => <span className={publicStyles.orange}>{word}</span>,
                blue: (word) => <span className={publicStyles.blue}>{word}</span>,
              })}</h1>
              <p className="hub-summary">{t("intro")}</p>
              <nav className={publicStyles.heroActions} aria-label={t("join")}>
                <Link className={`${publicStyles.heroButton} ${publicStyles.heroPrimary}`} href={localizedPath(locale, "membership")}>{t("join")}</Link>
                <Link className={publicStyles.heroButton} href={localizedPath(locale, "matches")}>{content[locale].matches.title}</Link>
              </nav>
            </div>
          </div>
          <div className={entryStyles.hubLinks}>
            <nav className="hub-menu" aria-label={t("explore")}>
              <h2 className="label muted">{t("explore")}</h2>
              <ul>
                {hubEditorialSections.map((section) => (
                  <li key={section} data-section={section}>
                    <Link href={localizedPath(locale, section)}>
                      <span>{content[locale][section].title.split(/(\p{Lu}+)/u).map((text, index) =>
                        index % 2 ? <span className={publicStyles.orange} key={index}>{text}</span> : text,
                      )}</span>
                      <ArrowUpRight aria-hidden="true" strokeWidth={1.4} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <Link className={`label ${entryStyles.hubLink}`} href={membersLoginPath(locale)}>
              {t("membersLogin")} <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>
          <SponsorMarquee locale={locale} sponsors={sponsorDirectory.sponsors} />
          <HomeStories locale={locale} />
        </main>
      </HomeExperience>
    </SiteShell>
  );
}
