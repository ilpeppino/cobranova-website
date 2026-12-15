import { CalendarDays, MapPin } from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/i18n/routes";
import { portalMessages } from "../messages";
import { portalPath, type Role } from "../routes";
import type { EventKind } from "../server/fixtures";
import type { PortalData } from "../server/repository";
import { ResponseForm } from "./response-form";
import styles from "./portal.module.css";

type Events = PortalData["schedule"];

export type ScheduleFilter = EventKind | "all";

export function ScheduleFilters({ locale, role, filter }: { locale: Locale; role: Role; filter: ScheduleFilter }) {
  const t = portalMessages(locale);
  const path = portalPath(locale, role, "schedule");
  return (
    <nav className={styles.filters} aria-label={t("section.schedule")}>
      {(["all", "training", "match"] as const).map((value) => (
        <Link key={value} href={value === "all" ? path : path + "?kind=" + value} prefetch={false}
          aria-current={value === filter ? "page" : undefined}>{t(value === "all" ? "allEvents" : value)}</Link>
      ))}
    </nav>
  );
}

export function ScheduleList({ locale, events, respond }: { locale: Locale; events: Events; respond?: boolean }) {
  const t = portalMessages(locale);
  const number = new Intl.DateTimeFormat(locale, { day: "2-digit", timeZone: "UTC" });
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: "UTC", hourCycle: "h23" });
  return (
    <ul className={styles.schedule}>
      {events.map((event) => (
        <li key={event.id}>
          <div className={styles.eventMain}>
            <time className={styles.eventDate} dateTime={event.date.toISOString().slice(0, 10)}>
              <strong>{number.format(event.date)}</strong>
              <span className="label">{month.format(event.date)}</span>
            </time>
            <div className={styles.eventText}>
              <h3>{event.title[locale]}</h3>
              <p><CalendarDays size={13} aria-hidden />{time.format(event.date)}<span aria-hidden>·</span>
                {event.team.toUpperCase()}<span aria-hidden>·</span>{t(event.kind === "match" ? "matchLabel" : "training")}</p>
            </div>
            <span className={`label ${styles.venue}`}><MapPin size={14} aria-hidden />{t("fixtureVenue")}</span>
          </div>
          {respond && event.replies.map((reply) => (
            <div className={styles.eventReply} key={reply.id}>
              <span>{reply.name}</span>
              <ResponseForm locale={locale} mode="availability" event={event.id} player={reply.id} name={reply.name} status={reply.status} />
            </div>
          ))}
        </li>
      ))}
    </ul>
  );
}
