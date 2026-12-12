import { localSoundFiles } from "@/audio/local-files";
import { CinematicAudio } from "@/audio/runtime";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projectConfig, supportedLanguages } from "@/config/cinematic";
import { isLocale } from "@/i18n/routes";
import { siteMessages } from "@/i18n/messages";
import "../globals.css";

export function generateStaticParams() {
  return supportedLanguages.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return {
    title: { default: projectConfig.name, template: `%s | ${projectConfig.name}` },
    description: siteMessages(locale)("description"),
    robots: { index: false, follow: false },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <html lang={locale}><body>{children}<CinematicAudio files={localSoundFiles()} /></body></html>;
}
