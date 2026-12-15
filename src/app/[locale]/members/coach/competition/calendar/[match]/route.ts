import { redirect } from "next/navigation";
import { matchCalendar } from "@/competition/calendar";
import { competitionView } from "@/competition/service";
import { teamMatches } from "@/competition/statistics";
import { isLocale } from "@/i18n/routes";
import { membersLoginPath } from "@/members/routes";
import { coachCompetitionMapping } from "@/members/server/competition";
import { readSession } from "@/members/server/session";

const privateCache = { "Cache-Control": "private, no-store" };

export async function GET(request: Request, { params }: RouteContext<"/[locale]/members/coach/competition/calendar/[match]">) {
  const { locale, match } = await params;
  if (!isLocale(locale)) return new Response(null, { status: 404, headers: privateCache });
  const session = await readSession();
  if (!session) redirect(membersLoginPath(locale));
  const mapping = coachCompetitionMapping(session.account);
  if (!mapping) return new Response(null, { status: 403, headers: privateCache });

  const requestedSeason = new URL(request.url).searchParams.get("season");
  const season = requestedSeason === null ? mapping.seasons[0] : mapping.seasons.find((item) => item === requestedSeason);
  if (!season || !/^\d{1,8}$/.test(match)) return new Response(null, { status: 404, headers: privateCache });
  const { feed, now } = await competitionView(mapping, season);
  if (!feed.data) return new Response(null, { status: 503, headers: privateCache });
  const ours = teamMatches(feed.data.competitions.flatMap((competition) => competition.matches), mapping.teamId);
  const event = ours.find(({ id }) => String(id) === match);
  const body = event && matchCalendar(event, now);
  if (!body) return new Response(null, { status: 404, headers: privateCache });
  return new Response(body, {
    headers: {
      ...privateCache, "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="cobranova-${match}.ics"`,
    },
  });
}
