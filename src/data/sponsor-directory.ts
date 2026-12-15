import source from "./sponsors.json";
import { validateSponsors } from "./sponsor-schema.mjs";

export const sponsorDirectory = validateSponsors(source);
export type Sponsor = (typeof sponsorDirectory.sponsors)[number];
