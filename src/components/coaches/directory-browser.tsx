"use client";

import { useState, type ReactNode } from "react";
import { createTranslator } from "next-intl";
import Image from "next/image";
import { ArrowUpRight, Mail, Search } from "lucide-react";
import type { DirectoryPerson } from "@/content/coaches/directory";
import type { Locale } from "@/i18n/routes";
import { coachMessages, roleLabel } from "@/content/coaches/messages";
import styles from "./directory.module.css";

const groups = {
  coaching: ["coach", "assistent coach", "trainer"],
  board: ["bestuur", "voorzitter", "penningmeester", "secretaris"],
  technical: ["tc"],
} as const;
const groupOrder = ["coaching", "board", "technical", "organization"] as const;

function groupFor(role: string) {
  const match = Object.entries(groups).find(([, roles]) => roles.some((value) => value === role.toLowerCase()));
  return match?.[0] ?? "organization";
}

function searchText(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

function PortraitCard({ person, locale, fallback }: { person: DirectoryPerson; locale: Locale; fallback: ReactNode }) {
  const t = createTranslator({ locale, messages: coachMessages(locale) });
  return (
    <li className={styles.card}>
      {person.portrait ? (
        <div className={styles.portrait}>
          <Image src={person.portrait} alt={person.name} fill sizes="(max-width: 700px) 45vw, (max-width: 950px) 30vw, 22vw" unoptimized />
        </div>
      ) : (
        <div className={styles.fallback} role="img" aria-label={t("missingPortrait")}>
          <span aria-hidden>{fallback}</span>
        </div>
      )}
      <div className={styles.cardBody}>
        <h3>{person.name}</h3>
        {person.preferredName && <p className={styles.preferred}>{person.preferredName}</p>}
        <ul className={styles.roles}>
          {person.roles.map((role) => <li key={role}>{roleLabel(locale, role)}</li>)}
        </ul>
        {person.teams.length > 0 && <p className={`label ${styles.team}`}>{person.teams.join(" · ")}</p>}
        {person.biography && <p className={styles.biography}>{person.biography}</p>}
        <div className={styles.cardLinks}>
          {person.emails.map((email) => (
            <a key={email} href={`mailto:${email}`} aria-label={t("email", { name: person.name, email })}>
              <Mail size={15} aria-hidden /> <span>{email}</span>
            </a>
          ))}
          {person.profileUrl && (
            <a className={styles.sourceLink} href={person.profileUrl} aria-label={t("profile", { name: person.name })}>
              <ArrowUpRight size={17} aria-hidden />
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

export function DirectoryBrowser({ people, locale, fallback }: { people: DirectoryPerson[]; locale: Locale; fallback: ReactNode }) {
  const copy = coachMessages(locale);
  const t = createTranslator({ locale, messages: copy });
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [team, setTeam] = useState("");
  const roles = [...new Set(people.flatMap((person) => person.roles))].sort((a, b) => roleLabel(locale, a).localeCompare(roleLabel(locale, b), locale));
  const teams = [...new Set(people.flatMap((person) => person.teams))].sort((a, b) => a.localeCompare(b, locale, { numeric: true }));
  const query = searchText(name);
  const matches = people.filter((person) =>
    (searchText(person.name).includes(query) || searchText(person.preferredName ?? "").includes(query))
    && (!role || person.roles.includes(role))
    && (!team || (team === "none" ? !person.teams.length : person.teams.includes(team)))
  );
  const sections = groupOrder.map((group) => ({
    group,
    people: matches.filter((person) => (role ? [role] : person.roles).some((item) => groupFor(item) === group)),
  })).filter((section) => section.people.length > 0);

  function clearFilters() {
    setName("");
    setTeam("");
    setRole("");
  }

  return (
    <>
      <div className={styles.tools}>
        <div className={styles.filters} role="group" aria-label={copy.filters}>
          <label className={styles.search}>
            <span className="label">{copy.search}</span>
            <span>
              <Search size={18} aria-hidden />
              <input type="search" value={name} onChange={(event) => setName(event.target.value)} placeholder={copy.searchHint} />
            </span>
          </label>
          <label>
            <span className="label">{copy.team}</span>
            <select value={team} onChange={(event) => setTeam(event.target.value)}>
              <option value="">{copy.allTeams}</option>
              {teams.map((item) => <option key={item}>{item}</option>)}
              <option value="none">{copy.noTeam}</option>
            </select>
          </label>
          <label>
            <span className="label">{copy.role}</span>
            <select value={role} onChange={(event) => setRole(event.target.value)}>
              <option value="">{copy.allRoles}</option>
              {roles.map((item) => <option key={item} value={item}>{roleLabel(locale, item)}</option>)}
            </select>
          </label>
        </div>
        <div className={styles.toolsBottom}>
          <p role="status">{t("results", { count: matches.length })}</p>
          <button type="button" onClick={clearFilters} aria-disabled={!name && !role && !team} className="label">{copy.clear}</button>
        </div>
      </div>
      {sections.length > 0 ? (
        <nav className={styles.sectionLinks} aria-label={copy.navigate}>
          {sections.map(({ group }) => <a key={group} href={`#directory-${group}`}>{copy[group]}</a>)}
        </nav>
      ) : <p className={styles.empty}>{copy.noResults}</p>}
      {sections.map(({ group, people }) => (
        <section key={group} className={styles.group} aria-labelledby={`directory-${group}`}>
          <h2 id={`directory-${group}`}>{copy[group]}</h2>
          <ul className={styles.grid}>
            {people.map((person) => <PortraitCard key={person.id} person={person} locale={locale} fallback={fallback} />)}
          </ul>
        </section>
      ))}
    </>
  );
}
