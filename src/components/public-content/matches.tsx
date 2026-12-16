import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { publicClubSchedule } from "@/competition/club-service";
import { homeAddress, homeVenue, official } from "@/content/public-club";
import { localizedPath, type Locale } from "@/i18n/routes";
import { clubSections } from "./club-policies";
import { Block, OfficialLink } from "./shared";
import { MatchBrowser } from "./match-browser";
import { matchCopy } from "./match-copy";
import styles from "./public-content.module.css";

async function Schedule({ locale }: { locale: Locale }) {
  await connection();
  const { feed, now } = await publicClubSchedule();
  if (!feed.data) return <p role="status">{matchCopy[locale].unavailable}</p>;
  const t = matchCopy[locale];
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Amsterdam" });
  return (
    <>
      <p role="status">
        {feed.status === "live" ? t.live : t.cached} · {feed.data.season} · {t.updated}{" "}
        <time dateTime={feed.data.syncedAt}>{date.format(new Date(feed.data.syncedAt))}</time>
      </p>
      <MatchBrowser locale={locale} schedule={feed.data} now={now} />
    </>
  );
}

export function Matches({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  return (
    <>
      <Block id="schedule" title={nl ? "Programma en uitslagen" : "Fixtures and results"}>
        <Suspense fallback={<p role="status">{matchCopy[locale].loading}</p>}>
          <Schedule locale={locale} />
        </Suspense>
      </Block>
      <Block title={nl ? "Thuiswedstrijden en informatie" : "Home games and club information"}>
        <p>{homeVenue} · {homeAddress}</p>
        <div className={styles.actions}>
          <Link className={styles.action} href={`${localizedPath(locale, "club")}#${clubSections.duties}`}>{nl ? "Wedstrijdtaken en boetes" : "Match duties and fines"}</Link>
          <OfficialLink href={official.playingRules}>{nl ? "NBB spelregels" : "NBB playing rules"}</OfficialLink>
          <OfficialLink href="https://db.basketball.nl/help/koppelingen">{nl ? "Officiële NBB-bron" : "Official NBB source"}</OfficialLink>
        </div>
      </Block>
    </>
  );
}
