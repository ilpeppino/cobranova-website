import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ClipboardCheck, ClipboardList, Gauge, LayoutDashboard, LogOut, Menu, Megaphone, NotebookPen, ShieldCheck, Trophy, UserRound, UsersRound } from "lucide-react";
import { useId, type ReactNode } from "react";
import type { Locale } from "@/i18n/routes";
import { siteMessages } from "@/i18n/messages";
import { portalMessages } from "../messages";
import { portalPath, roleSections, type PortalSection } from "../routes";
import { signOut } from "../server/actions";
import type { Account } from "../server/fixtures";
import { membersOnly } from "../deployment";
import { DemoFlag, EndReview, PortalBrand, PortalLanguages, PublicLink } from "./portal-chrome";
import type { ScheduleFilter } from "./schedule";
import styles from "./portal.module.css";

const sectionIcons = {
  overview: LayoutDashboard, schedule: CalendarDays, announcements: Megaphone, profile: UserRound,
  children: UsersRound, teams: UsersRound, attendance: ClipboardCheck, resources: ClipboardList,
  planner: NotebookPen, membership: ShieldCheck, operations: Gauge,
  competition: Trophy,
};

export function DashboardShell({ locale, account, section, resource, filter, query, children }: {
  locale: Locale;
  account: Account;
  section: PortalSection;
  resource?: string;
  filter?: ScheduleFilter;
  query?: string;
  children: ReactNode;
}) {
  const t = portalMessages(locale);
  const mainId = useId();
  const { role } = account;
  const search = query ?? (filter && filter !== "all" ? `?kind=${filter}` : "");
  const destination = (language: Locale) => portalPath(language, role, section, resource) + search;
  const menu = (
    <nav className={styles.sideNav} aria-label={t("navigation")}>
      {roleSections[role].map((item) => {
        const Icon = sectionIcons[item];
        const href = portalPath(locale, role, item);
        const current = section === item ? (resource ? "location" : "page") : undefined;
        const label = <><Icon size={17} aria-hidden />{t(item === "teams" && role === "board" ? "boardTeams" : `section.${item}`)}</>;
        // Request these protected screens with the current session after guest visits.
        if (item === "profile" || item === "competition") return <a key={item} href={href} aria-current={current}>{label}</a>;
        return (
          <Link key={item} href={href} prefetch={false} aria-current={current}>
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className={styles.dashboard}>
      <a className="skip-link" href={"#" + mainId}>{siteMessages(locale)("skip")}</a>
      <header className={styles.topbar}>
        <PortalBrand locale={locale} />
        <div className={styles.topActions}>
          <DemoFlag locale={locale} />
          <PortalLanguages locale={locale} destination={destination} />
        </div>
      </header>
      <aside className={styles.sidebar}>
        <div className={styles.identity}>
          <span className={styles.avatar} aria-hidden>
            {account.portrait ? <Image src={account.portrait} alt="" width={40} height={40} unoptimized /> : account.initials}
          </span>
          <div><strong>{account.name}</strong><p>{t(role === "coach" ? "headCoach" : `role.${role}`)}</p></div>
        </div>
        <div className={styles.desktopNav}>{menu}</div>
        <details className={styles.mobileNav} key={section + (resource ?? "")}>
          <summary className="label"><Menu size={17} aria-hidden /> {t("navigation")}</summary>
          {menu}
        </details>
        <div className={styles.sideActions}>
          <form action={signOut.bind(null, locale)}>
            <button className={`label ${styles.logout}`} type="submit"><LogOut size={15} aria-hidden />{t("logout")}</button>
          </form>
          {membersOnly() && <EndReview locale={locale} />}
          <PublicLink locale={locale} />
        </div>
      </aside>
      <main id={mainId} className={styles.workspace} tabIndex={-1}>
        {children}
        <footer className={styles.portalFooter}><p>{t("fictional")}</p></footer>
      </main>
    </div>
  );
}
