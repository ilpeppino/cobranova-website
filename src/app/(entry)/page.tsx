import { supportedLanguages } from "@/config/cinematic";
import { BrandMark } from "@/components/brand-mark";
import { LanguageLink } from "@/components/preferences";
import { siteMessages } from "@/i18n/messages";

export default function EntryPage() {
  return (
    <main className="entry frame">
      <div className="court entry-court" aria-hidden="true"><div className="court-lines" /></div>
      <div className="entry-panel">
        <div className="entry-brand"><BrandMark /></div>
        <h1 className="entry-title">Kies je taal<span lang="en">Choose your language</span></h1>
        <div className="entry-actions">
          {supportedLanguages.map((locale) => <LanguageLink key={locale} locale={locale} />)}
        </div>
        <p className="label muted">{siteMessages("nl")("notice")} / <span lang="en">{siteMessages("en")("notice")}</span></p>
      </div>
    </main>
  );
}
