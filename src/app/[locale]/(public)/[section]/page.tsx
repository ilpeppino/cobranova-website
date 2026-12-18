import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { CoachesDirectory } from "@/components/coaches/coaches-directory";
import { SponsorsPage } from "@/components/sponsors/sponsors-page";
import { Club, Contact, History, News } from "@/components/public-content/club-pages";
import { Matches } from "@/components/public-content/matches";
import { Membership } from "@/components/public-content/membership";
import { Training } from "@/components/public-content/training";
import styles from "@/components/public-content/public-content.module.css";
import { coachMessages } from "@/content/coaches/messages";
import { content } from "@/content/sections";
import { isLocale, localizedPath, navigationHubPath, sectionOrder, sections } from "@/i18n/routes";
import { siteMessages } from "@/i18n/messages";

const publicSections = { club: Club, contact: Contact, history: History, news: News, matches: Matches, membership: Membership, teams: Training };

export function generateStaticParams({ params }: { params: { locale: string } }) {
  const { locale } = params;
  if (!isLocale(locale)) return [];

  return sectionOrder.map((key) => ({ section: sections[key][locale] }));
}

async function resolveSection(params: PageProps<"/[locale]/[section]">["params"]) {
  const { locale, section } = await params;
  if (!isLocale(locale)) notFound();
  const key = sectionOrder.find((key) => sections[key][locale] === section);
  if (!key) notFound();

  return { locale, key, page: content[locale][key] };
}

export async function generateMetadata({ params }: PageProps<"/[locale]/[section]">) {
  const { locale, key, page } = await resolveSection(params);
  const copy = key === "coaches" ? coachMessages(locale) : page;
  return { title: copy.title, description: copy.summary };
}

export default async function InformationPage({ params }: PageProps<"/[locale]/[section]">) {
  const { locale, key, page } = await resolveSection(params);
  const t = siteMessages(locale);
  const Details = key === "coaches" || key === "sponsors" ? null : publicSections[key];
  const next = sectionOrder[(sectionOrder.indexOf(key) + 1) % sectionOrder.length];

  return (
    <SiteShell locale={locale} section={key}>
      <main id="main" tabIndex={-1} className="section-main frame">
        <Link className="back-link label" href={navigationHubPath(locale)}>
          <ArrowLeft size={16} aria-hidden="true" />{t("back")}
        </Link>
        {key === "coaches" && <CoachesDirectory locale={locale} />}
        {key === "sponsors" && <SponsorsPage locale={locale} />}
        {Details && (
          <>
            <div className="section-hero">
              <p className="label muted">{t("notice")}</p>
              <h1>{page.title}</h1>
              <p className="section-summary">{page.summary}</p>
            </div>
            <div className={styles.edition}><Details locale={locale} /></div>
          </>
        )}
        <div className="section-tail">
          <Link href={localizedPath(locale, next)}>
            <span className="label muted">{t("next")}</span>
            <span>{content[locale][next].title} <ArrowUpRight size={18} aria-hidden="true" /></span>
          </Link>
        </div>
      </main>
    </SiteShell>
  );
}
