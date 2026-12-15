import snapshot from "./directory.json";
import overrides from "./overrides.json";

export type DirectoryPerson = {
  id: string;
  name: string;
  preferredName?: string;
  roles: readonly string[];
  teams: readonly string[];
  emails: readonly string[];
  portrait?: string | null;
  profileUrl?: string;
  biography?: string | null;
};

type SourceRecord = Pick<DirectoryPerson, "id" | "name" | "roles" | "teams" | "emails" | "biography"> & {
  portrait: { localPath: string | null };
  profileUrls: readonly string[];
};

type DirectoryOverride = Partial<Pick<DirectoryPerson, "name" | "preferredName" | "roles" | "teams" | "emails" | "profileUrl">> & {
  confirmation: string;
  portrait?: { sourceUrl: string; localPath: string; permission: string };
};

const manualOverrides: Readonly<Record<string, DirectoryOverride>> = overrides;
export const directorySource = snapshot.sourceUrl;

export function directoryPeople(records: readonly SourceRecord[] = snapshot.records): DirectoryPerson[] {
  const people = new Map<string, DirectoryPerson>(records.map((person) => [person.id, {
    id: person.id, name: person.name, roles: person.roles, teams: person.teams, emails: person.emails,
    biography: person.biography, profileUrl: person.profileUrls.at(0), portrait: person.portrait.localPath,
  }]));
  for (const [id, confirmed] of Object.entries(manualOverrides)) {
    const source = people.get(id);
    const name = confirmed.name ?? source?.name;
    const roles = confirmed.roles ?? source?.roles;
    if (!name || !roles?.length) continue;

    people.set(id, {
      id, name, roles, preferredName: confirmed.preferredName,
      teams: confirmed.teams ?? source?.teams ?? [],
      emails: confirmed.emails ?? source?.emails ?? [],
      profileUrl: confirmed.profileUrl ?? source?.profileUrl,
      biography: source?.biography,
      portrait: confirmed.portrait?.localPath ?? source?.portrait,
    });
  }
  return [...people.values()];
}
