"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useVisitorPreferences } from "@/state/visitor-preferences";
import { introductionHash, languageCookie } from "@/config/preferences";
import { languageNames, localizedPath, navigationHubPath, type Locale, type Section } from "@/i18n/routes";

export function LanguageLink({ locale, section, current, destination }: {
  locale: Locale;
  section?: Section;
  current?: boolean;
  destination?: string;
}) {
  const href = current === undefined ? localizedPath(locale) + introductionHash
    : section || current ? localizedPath(locale, section) : navigationHubPath(locale);
  return (
    <Link
      href={destination ?? href}
      prefetch={destination ? false : undefined}
      lang={locale}
      hrefLang={locale}
      aria-current={current ? "page" : undefined}
      aria-label={languageNames[locale]}
      onClick={() => {
        document.cookie = `${languageCookie}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
      }}
    >
      {current === undefined ? languageNames[locale] : locale.toUpperCase()}
    </Link>
  );
}

export function SoundPreference({ label, on, off, note }: {
  label: string;
  on: string;
  off: string;
  note: string;
}) {
  const { sound, toggleSound } = useVisitorPreferences();

  useEffect(() => {
    void useVisitorPreferences.persist.rehydrate();
  }, []);

  const Icon = sound ? Volume2 : VolumeX;

  return (
    <button className="sound-control" type="button" aria-label={label}
      aria-pressed={sound} title={note} onClick={toggleSound}>
      <Icon aria-hidden="true" size={16} />
      <span>{sound ? on : off}</span>
    </button>
  );
}
