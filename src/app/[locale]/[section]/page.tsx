import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { introductionConfig } from "@/config/cinematic";
import { introductionHash } from "@/config/preferences";
import { SiteShell } from "@/components/site-shell";
import { content } from "@/content/sections";
import { isLocale, localizedPath, sectionOrder, sections } from "@/i18n/routes";
import { siteMessages } from "@/i18n/messages";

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
  const { page } = await resolveSection(params);
  return { title: page.title, description: page.summary };
}

export default async function InformationPage({ params }: PageProps<"/[locale]/[section]">) {
  const { locale, key, page } = await resolveSection(params);
  const t = siteMessages(locale);
  const next = sectionOrder[(sectionOrder.indexOf(key) + 1) % sectionOrder.length];

  return (
    <SiteShell locale={locale} section={key}>
      <main id="main" tabIndex={-1} className="section-main frame">
        <Link className="back-link label" href={localizedPath(locale) + (introductionConfig.replayOnReturnHome ? introductionHash : "")}>
          <ArrowLeft size={16} aria-hidden="true" />{t("back")}
        </Link>
        <div className="section-hero">
          <p className="label muted">{t("notice")}</p>
          <h1>{page.title}</h1>
          <p className="section-summary">{page.summary}</p>
        </div>
        <div className="section-topics">
          {page.topics.map((topic) => (
            <section key={topic.title}>
              <h2>{topic.title}</h2>
              <p>{topic.text}</p>
            </section>
          ))}
        </div>
        <div className="section-tail">
          <p>{t("statement")}</p>
          <Link href={localizedPath(locale, next)}>
            <span className="label muted">{t("next")}</span>
            <span>{content[locale][next].title} <ArrowUpRight size={18} aria-hidden="true" /></span>
          </Link>
        </div>
      </main>
    </SiteShell>
  );
}
