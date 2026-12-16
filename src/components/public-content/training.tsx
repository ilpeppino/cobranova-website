import Link from "next/link";
import { directoryPeople } from "@/content/coaches/directory";
import { homeVenue } from "@/content/public-club";
import schedule from "@/content/training.json";
import { localizedPath, type Locale } from "@/i18n/routes";
import { Block, OfficialLink } from "./shared";
import styles from "./public-content.module.css";

const weekdays = {
  en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  nl: ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag"],
};
const recreationalLabels: Readonly<Record<string, string>> = {
  "Dames rec.": "Women’s recreational",
  "Heren rec.": "Men’s recreational",
  "Heren rec-2": "Men’s recreational 2",
};

// Preserve published labels and reconcile only explicit team identifiers.
function teamIdentifier(label: string) {
  return label.toUpperCase().replace(/\s+/g, "").replace(/^([MVX])SE-?(\d)$/, "$1SE$2");
}

export function Training({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  const teamLabel = (label: string) => nl ? label : recreationalLabels[label] ?? label;
  const coaches = directoryPeople().filter(({ roles }) => roles.some(
    (role) => ["Coach", "Assistent coach", "Trainer"].includes(role),
  ));
  const teams = [...new Set(schedule.slots.flatMap(({ courts }) => courts.flatMap(({ teams }) => teams)))]
    .sort((a, b) => a.localeCompare(b, locale, { numeric: true }));
  return (
    <>
      <Block title={nl ? "Trainingsrooster" : "Training schedule"}>
        <p>{nl
          ? "Controleer het officiële rooster voor wijzigingen. Voor De Fluit zijn op vrijdag twee tijden gepubliceerd zonder team- of veldindeling."
          : "Check the official schedule for changes. The Friday listing at De Fluit shows two times without team or court assignments."}</p>
        <p>{nl
          ? "Veld 1 ligt bij het hok en veld 3 bij het materiaalhok. Op donderdag begint veld 1 in Forum Kwadraat later dan de algemene tijdsloten. De afwijkende tijden staan bij de teams."
          : "Court 1 is by the storage enclosure and court 3 is by the equipment store. On Thursdays, court 1 at Forum Kwadraat starts later than the general slots. See the times beside the teams."}</p>
        <OfficialLink href={schedule.source}>{nl ? "Officieel trainingsrooster" : "Official training schedule"}</OfficialLink>
        {weekdays[locale].map((day, index) => (
          <section key={day} aria-label={day} className={styles.block}>
            <h3>{day}</h3>
            <ul className={styles.schedule}>
              {schedule.slots.filter(({ day }) => day === index).map(({ venue, start, end, courts }) => (
                <li className={styles.slot} key={venue + start}>
                  <strong>{venue === "Forum" ? homeVenue : venue}</strong>
                  <span>{start}–{end}</span>
                  {courts.map((court) => <span key={court.court}>
                    {nl ? "Veld" : "Court"} {court.court} · {court.teams.map(teamLabel).join(" / ")}
                    {court.startsAt && ` · ${nl ? "start" : "starts"} ${court.startsAt}`}
                  </span>)}
                  {courts.length === 0 && <span>{nl ? "Team niet vermeld" : "Team unspecified"}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Block>
      <Block title={nl ? "Teams en gepubliceerde coaches" : "Teams and published coaches"}>
        <p><Link href={localizedPath(locale, "coaches")}>{nl ? "Bekijk alle trainers en bestuur" : "View the full coaches and board directory"}</Link></p>
        <ul className={styles.schedule}>
          {teams.map((team) => {
            const names = coaches.filter((person) => person.teams.some(
              (assignment) => teamIdentifier(assignment) === teamIdentifier(team),
            )).map(({ name }) => name);
            return <li key={team} className={styles.slot}><strong>{teamLabel(team)}</strong>
              {names.length > 0 && <span>{names.join(", ")}</span>}
            </li>;
          })}
        </ul>
      </Block>
    </>
  );
}
