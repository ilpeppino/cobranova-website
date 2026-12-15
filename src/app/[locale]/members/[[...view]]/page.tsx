import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { CompetitionBrief, CompetitionCentre } from "@/competition/components/competition-centre";
import { competitionFilters, competitionQuery } from "@/competition/routes";
import { competitionView } from "@/competition/service";
import { isLocale, type Locale } from "@/i18n/routes";
import { DashboardContent, Restricted } from "@/members/components/dashboard-content";
import { DashboardShell } from "@/members/components/dashboard-shell";
import { portalMessages } from "@/members/messages";
import { isRoleSection, membersLoginPath, portalPath } from "@/members/routes";
import { demoConfig } from "@/members/server/config";
import { coachCompetitionMapping } from "@/members/server/competition";
import { portalData } from "@/members/server/repository";
import { requireSession } from "@/members/server/session";

// Resolve access before rendering any authenticated page.
export const instant = false;

type MembersPage = PageProps<"/[locale]/members/[[...view]]">;

export async function generateMetadata({ params }: MembersPage) {
  const { locale, view } = await params;
  if (!isLocale(locale)) notFound();
  return { title: portalMessages(locale)(view?.[1] === "competition" ? "section.competition" : "portal") };
}

async function ProtectedPortal({ locale, view, searchParams }: {
  locale: Locale;
  view?: string[];
  searchParams: MembersPage["searchParams"];
}) {
  await connection();
  if (!demoConfig()) redirect(membersLoginPath(locale));
  const session = await requireSession(locale);
  const { account } = session;
  const { role } = account;
  const [requestedRole, section = "overview", resource, ...extra] = view ?? [];
  if (!requestedRole) redirect(portalPath(locale, role));

  function restricted() {
    return <DashboardShell locale={locale} account={account} section="overview"><Restricted locale={locale} role={role} /></DashboardShell>;
  }

  if (requestedRole !== role || !isRoleSection(role, section) || extra.length
    || (resource && section !== "children" && section !== "teams" && section !== "competition")) return restricted();

  const mapping = section === "competition" || section === "overview" ? coachCompetitionMapping(account) : undefined;
  if (section === "competition") {
    if (!mapping) return restricted();
    const filters = competitionFilters(await searchParams, mapping);
    const competition = await competitionView(mapping, filters.season);
    return (
      <DashboardShell locale={locale} account={account} section={section} resource={resource} query={competitionQuery(filters)}>
        <CompetitionCentre locale={locale} mapping={mapping} filters={filters} resource={resource} {...competition} />
      </DashboardShell>
    );
  }

  const data = portalData(session);
  if (resource && !(section === "children" ? data.owned : data.visibleTeams).some(({ id }) => id === resource)) return restricted();
  const kind = section === "schedule" ? (await searchParams).kind : undefined;
  const filter = kind === "training" || kind === "match" ? kind : "all";
  const competition = mapping && await competitionView(mapping, mapping.seasons[0]);

  return (
    <DashboardShell locale={locale} account={account} section={section} resource={resource} filter={filter}>
      <DashboardContent locale={locale} account={account} data={data} section={section} resource={resource} filter={filter}
        competition={competition && <CompetitionBrief locale={locale} {...competition} />} />
    </DashboardShell>
  );
}

export default async function MembersPortal({ params, searchParams }: MembersPage) {
  const { locale, view } = await params;
  if (!isLocale(locale)) notFound();
  return <ProtectedPortal locale={locale} view={view} searchParams={searchParams} />;
}
