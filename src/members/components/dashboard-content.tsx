import { BrandMark } from "@/components/brand-mark";
import { membersOnly } from "../deployment";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, CircleDot } from "lucide-react";
import type { ReactNode } from "react";
import { courtReference } from "@/cinematic/assets";
import type { Locale } from "@/i18n/routes";
import { portalMessages } from "../messages";
import { portalPath, type PortalSection, type Role } from "../routes";
import type { Account, Player } from "../server/fixtures";
import type { PortalData } from "../server/repository";
import { ResponseForm } from "./response-form";
import { ScheduleFilters, ScheduleList, type ScheduleFilter } from "./schedule";
import styles from "./portal.module.css";

const teamPoster = "/images/court/05-team-poster.webp";

type DashboardProps = { locale: Locale; account: Account; data: PortalData };

function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeading}><h2>{title}</h2>{action}</div>
      {children}
    </section>
  );
}

function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className={styles.moreLink} href={href} prefetch={false}>{children}<ArrowUpRight size={15} aria-hidden /></Link>;
}

function PlayerRow({ player, team, children }: { player: Player; team?: string; children?: ReactNode }) {
  return (
    <div className={styles.playerRow}>
      <span className={styles.playerImage} aria-hidden>
        {!membersOnly() && player.portrait ? <Image src={player.portrait} alt="" width={50} height={50} unoptimized /> : player.number}
      </span>
      <div><strong>{player.name}</strong>{team && <p>{team}</p>}</div>
      {children}
    </div>
  );
}

function PlayerList({ locale, role, data }: { locale: Locale; role: Role; data: PortalData }) {
  return (
    <ul className={styles.list}>
      {data.owned.map((player) => (
        <li key={player.id}>
          <PlayerRow player={player} team={data.visibleTeams.find(({ id }) => id === player.team)?.name}>
            {role === "parent" && <MoreLink href={portalPath(locale, "parent", "children", player.id)}><span className="sr-only">{player.name}</span></MoreLink>}
          </PlayerRow>
        </li>
      ))}
    </ul>
  );
}

function TeamList({ locale, role, data }: { locale: Locale; role: Role; data: PortalData }) {
  const t = portalMessages(locale);
  return (
    <ul className={styles.list}>
      {data.visibleTeams.map((team) => {
        const size = data.clubOverview?.teams.find(({ id }) => id === team.id)?.size
          ?? data.roster.filter((player) => player.team === team.id).length;
        return (
          <li key={team.id} className={styles.listRow}>
            <div><strong>{team.name}</strong><p>{team.level[locale]} · {t("teamMembers", { count: size })}</p></div>
            <MoreLink href={portalPath(locale, role, "teams", team.id)}><span className="sr-only">{team.name}</span></MoreLink>
          </li>
        );
      })}
    </ul>
  );
}

function Announcements({ locale, data, preview }: { locale: Locale; data: PortalData; preview?: boolean }) {
  return (
    <div className={styles.announcements}>
      {(preview ? data.announcements.slice(0, 1) : data.announcements).map((article) => (
        <details key={article.id}>
          <summary>
            <span className="label">{article.category[locale]}</span>
            <span className={styles.articleTitle}>{article.title[locale]} <ArrowDown size={16} aria-hidden /></span>
            <span className={styles.articleSummary}>{article.summary[locale]}</span>
          </summary>
          <p>{article.body[locale]}</p>
        </details>
      ))}
    </div>
  );
}

function MemberAttendance({ locale, player }: { locale: Locale; player: Player }) {
  const t = portalMessages(locale);
  const number = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  return (
    <div className={styles.memberAttendance}>
      <strong>{number.format(player.attended / player.sessions)}</strong>
      <div>
        <meter aria-label={t("attendanceRate")} value={player.attended} max={player.sessions} />
        <p>{t("sessionsAttended", { attended: player.attended, total: player.sessions })}</p>
      </div>
    </div>
  );
}

function CoachDirectory({ club }: { club: NonNullable<PortalData["clubOverview"]> }) {
  return (
    <ul className={styles.list}>
      {club.coaches.map((coach) => <li className={styles.listRow} key={coach.name}>
        <div><strong>{coach.name}</strong><p>{coach.teams.join(" · ")}</p></div>
      </li>)}
    </ul>
  );
}

function ClubStats({ locale, club }: { locale: Locale; club: NonNullable<PortalData["clubOverview"]> }) {
  const t = portalMessages(locale);
  return (
    <dl className={styles.stats}>
      {([["membersTotal", club.players], ["teamsTotal", club.teams.length], ["coachesTotal", club.coaches.length]] as const).map(([label, count]) => (
        <div key={label}><dt className="label">{t(label)}</dt><dd>{count}</dd></div>
      ))}
    </dl>
  );
}

function OperationalChecklist({ locale }: { locale: Locale }) {
  const t = portalMessages(locale);
  return (
    <ul className={styles.list}>{(["court", "coach", "notice"] as const).map((key) => (
      <li key={key} className={styles.operationsRow}><CircleDot size={16} aria-hidden />{t(`operationsTasks.${key}`)}</li>
    ))}</ul>
  );
}

function Overview({ locale, account, data, competition }: DashboardProps & { competition?: ReactNode }) {
  const t = portalMessages(locale);
  const { role } = account;
  const player = data.owned[0];
  const portrait = role === "member" && player?.portrait;
  const image = account.portrait || portrait || (role === "parent" ? courtReference : teamPoster);
  const coachTeam = role === "coach" ? data.visibleTeams[0]?.name : undefined;
  const greeting = account.preferredName ? t("coachGreeting", { name: account.preferredName }) : t(`dashboard.${role}`);
  const club = data.clubOverview;
  return (
    <>
      <header className={styles.hero} data-role={role}>
        <div className={styles.heroImage}>
          {(role === "coach" && !account.portrait) || membersOnly()
            ? <span className={styles.heroMark}><BrandMark /></span>
            : <Image src={image} alt="" fill sizes="(max-width: 760px) 100vw, 65vw" preload />}
        </div>
        <div className={styles.heroCopy}>
          <p className="label">{t(role === "coach" ? "headCoach" : `role.${role}`)}{coachTeam && ` · ${coachTeam}`}</p>
          <h1>{greeting}</h1>
          <p className={styles.heroSummary}>{t(`summary.${role}`)}</p>
          {coachTeam && <p className={`label ${styles.coachDemoNote}`}>{t("coachDemoNote")}</p>}
        </div>
      </header>
      {competition}
      {club && <ClubStats locale={locale} club={club} />}
      <div className={styles.dashboardGrid}>
        <div className={styles.dashboardColumn}>
          {club ? (
            <Section title={t("boardTeams")}><TeamList locale={locale} role={role} data={data} /></Section>
          ) : (
            <Section title={t("nextOnCourt")} action={<MoreLink href={portalPath(locale, role, "schedule")}>{t("viewSchedule")}</MoreLink>}>
              <ScheduleList locale={locale} events={data.schedule.slice(0, 3)} />
            </Section>
          )}
          {role === "member" && player && (
            <Section title={t("attendanceOverview")}><MemberAttendance locale={locale} player={player} /></Section>
          )}
          {club && (
            <Section title={t("coachDirectory")}><CoachDirectory club={club} /></Section>
          )}
        </div>
        <div className={styles.dashboardColumn}>
          {role === "member" && (
            <Section title={t("assignedTeam")}><PlayerList locale={locale} role={role} data={data} /></Section>
          )}
          {role === "parent" && (
            <Section title={t("section.children")}><PlayerList locale={locale} role={role} data={data} /></Section>
          )}
          {role === "coach" && (
            <Section title={t("assignedTeams")}><TeamList locale={locale} role={role} data={data} /></Section>
          )}
          <Section title={t("announcementLatest")} action={<MoreLink href={portalPath(locale, role, "announcements")}>
            <span className="sr-only">{t("section.announcements")}</span>
          </MoreLink>}>
            <Announcements locale={locale} data={data} preview />
          </Section>
          {club && <Section title={t("section.operations")}><OperationalChecklist locale={locale} /></Section>}
        </div>
      </div>
    </>
  );
}

function AttendanceRegister({ locale, data }: { locale: Locale; data: PortalData }) {
  const t = portalMessages(locale);
  return (
    <div className={styles.dashboardGrid}>
      <div className={styles.dashboardColumn}>
        {data.attendance.map((event) => (
          <Section key={event.id} title={event.title[locale]}>
            <ul className={styles.list}>
              {event.players.map((player) => (
                <li className={styles.attendanceRow} key={player.id}>
                  <div><strong>{player.name}</strong><p className="label">{t(player.status ?? "unmarked")}</p></div>
                  <ResponseForm locale={locale} mode="attendance" event={event.id} player={player.id} name={player.name} status={player.status} />
                </li>
              ))}
            </ul>
          </Section>
        ))}
      </div>
      <Section title={t("availabilityOverview")}>
        <p className={styles.panelNote}>{t("seedNote")}</p>
        <ul className={styles.list}>
          {data.schedule.map((event) => (
            <li className={styles.listRow} key={event.id}>
              <div><strong>{event.title[locale]} · {event.team.toUpperCase()}</strong>
                <ul className={styles.replies}>{data.trainingReplies.filter((reply) => reply.event === event.id).map((reply) => (
                  <li key={reply.player}><span>{reply.player}</span><span>{t(reply.status ?? "pending")}</span></li>
                ))}</ul>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

function CoachProfile({ locale, account, data }: DashboardProps) {
  const t = portalMessages(locale);
  return (
    <div className={styles.coachProfile}>
      <div className={styles.coachProfilePortrait}>
        {account.portrait
          ? <Image src={account.portrait} alt={account.name} fill sizes="(max-width: 760px) 85vw, 23rem" unoptimized />
          : <span className={styles.profileMark}><BrandMark /></span>}
      </div>
      <div className={styles.coachProfileCopy}>
        <h2>{account.name}</h2>
        <p>{t("coachProfileNote")}</p>
        <dl className={styles.profile}>
          <div><dt className="label">{t("fullName")}</dt><dd>{account.name}</dd></div>
          <div><dt className="label">{t("preferredName")}</dt><dd>{account.preferredName}</dd></div>
          <div><dt className="label">{t("profileRole")}</dt><dd>{t("headCoach")}</dd></div>
          <div><dt className="label">{t("currentTeam")}</dt><dd>{data.visibleTeams[0]?.name}</dd></div>
          <div><dt className="label">{t("login.email")}</dt><dd>{account.email}</dd></div>
        </dl>
      </div>
    </div>
  );
}

function SectionContent({ locale, account, data, section, resource, filter }: DashboardProps & {
  section: PortalSection;
  resource?: string;
  filter: ScheduleFilter;
}) {
  const t = portalMessages(locale);
  const { role } = account;
  switch (section) {
    case "competition":
      return null;
    case "schedule":
      return (
        <>
          <ScheduleFilters locale={locale} role={role} filter={filter} />
          <ScheduleList locale={locale} events={data.schedule.filter((event) => filter === "all" || event.kind === filter)}
            respond={role === "member" || role === "parent"} />
        </>
      );
    case "announcements":
      return <Announcements locale={locale} data={data} />;
    case "profile":
      return role === "coach" ? <CoachProfile locale={locale} account={account} data={data} /> : <dl className={styles.profile}>
        <div><dt className="label">{t("account")}</dt><dd>{account.name}</dd></div>
        <div><dt className="label">{t("login.email")}</dt><dd>{account.email}</dd></div>
        <div><dt className="label">{t("assignedTeam")}</dt><dd>{data.visibleTeams[0]?.name}</dd></div>
      </dl>;
    case "children": {
      const player = data.owned.find(({ id }) => id === resource);
      return player ? (
        <Section title={t("teamSchedule")}>
          <ScheduleList locale={locale} events={data.schedule.filter((event) => event.team === player.team).map((event) => ({
            ...event, replies: event.replies.filter((reply) => reply.id === player.id),
          }))} respond />
        </Section>
      ) : <PlayerList locale={locale} role={role} data={data} />;
    }
    case "teams": {
      const team = data.visibleTeams.find(({ id }) => id === resource);
      if (!team) return <TeamList locale={locale} role={role} data={data} />;
      return role === "coach" ? (
        <div className={styles.dashboardGrid}>
          <Section title={t("roster")}><ul className={styles.list}>{data.roster.filter((player) => player.team === team.id).map((player) => (
            <li key={player.id}><PlayerRow player={player} /></li>
          ))}</ul></Section>
          <Section title={t("teamSchedule")}><ScheduleList locale={locale} events={data.schedule.filter((event) => event.team === team.id)} /></Section>
        </div>
      ) : (
        <Section title={t("coachDirectory")}><p className={styles.panelNote}>{team.coach ?? t("coachAssignment")}</p></Section>
      );
    }
    case "attendance":
      return <AttendanceRegister locale={locale} data={data} />;
    case "resources":
      return <div className={styles.dashboardGrid}>
        <Section title={t("resourceWarmup")}><p className={styles.panelNote}>{t("resourceWarmupNote")}</p></Section>
        <Section title={t("resourceSpacing")}><p className={styles.panelNote}>{t("resourceSpacingNote")}</p></Section>
      </div>;
    case "planner":
      return <ol className={styles.list}>{([["warmup", 10], ["skills", 20], ["scrimmage", 25], ["review", 5]] as const).map(([key, count]) => (
        <li key={key} className={styles.listRow}><strong>{t(key)}</strong><span className="label">{t("minutes", { count })}</span></li>
      ))}</ol>;
    case "membership":
      return data.clubOverview && <><ClubStats locale={locale} club={data.clubOverview} /><TeamList locale={locale} role={role} data={data} /></>;
    case "operations":
      return <OperationalChecklist locale={locale} />;
    case "overview":
      return null;
  }
}

export function DashboardContent({ locale, account, data, section, resource, filter, competition }: DashboardProps & {
  section: PortalSection;
  resource?: string;
  filter: ScheduleFilter;
  competition?: ReactNode;
}) {
  if (section === "overview") return <Overview locale={locale} account={account} data={data} competition={competition} />;
  const t = portalMessages(locale);
  const { role } = account;
  const child = section === "children" && data.owned.find(({ id }) => id === resource);
  const team = section === "teams" && data.visibleTeams.find(({ id }) => id === resource);
  const heading = child ? child.name : team ? team.name : t(section === "teams" && role === "board" ? "boardTeams" : `section.${section}`);
  const notes: Partial<Record<PortalSection, string>> = {
    schedule: t(role === "coach" ? "coachScheduleNote" : "sessionNote"),
    attendance: t("sessionNote"),
    membership: t("membershipNote"),
    operations: t("operationsNote"),
    resources: t("resourcesNote"),
    planner: t("plannerNote"),
  };
  const note = notes[section];
  return (
    <>
      <header className={styles.sectionHeader}>
        <p className="label">{t(`role.${role}`)}</p>
        <h1>{heading}</h1>
        {child && <p>{data.visibleTeams.find(({ id }) => id === child.team)?.name}</p>}
        {team && <p>{team.level[locale]}</p>}
        {note && <p>{note}</p>}
      </header>
      <SectionContent locale={locale} account={account} data={data} section={section} resource={resource} filter={filter} />
    </>
  );
}

export function Restricted({ locale, role }: { locale: Locale; role: Role }) {
  const t = portalMessages(locale);
  return (
    <section className={styles.sectionHeader}>
      <h1>{t("restricted")}</h1>
      <MoreLink href={portalPath(locale, role)}>{t("backOverview")}</MoreLink>
    </section>
  );
}
