import { contacts, official } from "@/content/public-club";
import type { Locale } from "@/i18n/routes";
import { Block, Email, OfficialLink } from "./shared";
import styles from "./public-content.module.css";

export const clubSections = {
  safety: "safe-sport",
  duties: "match-duties",
  privacy: "privacy",
  documents: "documents",
} as const;

export function ClubPolicies({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  return (
    <>
      <Block id={clubSections.safety} title={nl ? "Veilig Sportklimaat" : "Safe Sport"}>
        <p>{nl
          ? "Voel je je onveilig of krijg je te maken met pesten, intimidatie, discriminatie of ander ongewenst gedrag? Mail een vertrouwenscontactpersoon voor een gesprek. Die luistert, helpt je mogelijke vervolgstappen te bepalen en neemt contact op voor een afspraak."
          : "If you feel unsafe or experience bullying, intimidation, discrimination or other unwanted conduct, email a confidential contact. They listen, help you consider your options and follow up to arrange a conversation."}</p>
        <ul className={styles.list}>
          <li>Wendy · <Email address={contacts.confidant} /></li>
          <li>Linde Plukaard · <Email address={contacts.secondConfidant} /></li>
        </ul>
        <p>{nl
          ? "Gesprekken zijn vertrouwelijk. De regeling beschrijft hoe de vertrouwenscontactpersoon terugkoppeling met je afstemt en wanneer anonimiteit kan vervallen. Het bestuur behandelt meldingen en kan ook rechtstreeks worden benaderd."
          : "Conversations are confidential. The procedure explains how the contact agrees any reporting with you and when anonymity may be lifted. The board handles reports and can also be contacted directly."}</p>
        <p>{nl
          ? "Op de officiële Veilig Sportklimaat-pagina lees je ook over spelregelkennis en de trainersopleidingen van de NBB."
          : "The official Safe Sport page also explains the club’s approach to rules education and NBB coach training."}</p>
        <div className={styles.actions}>
          <OfficialLink href={official.conduct}>{nl ? "Regeling ongewenst gedrag (PDF)" : "Unwanted conduct procedure (Dutch PDF)"}</OfficialLink>
          <OfficialLink href={official.confidants}>{nl ? "Officiële vertrouwenscontactpersonen" : "Official confidential contact page (Dutch)"}</OfficialLink>
          <OfficialLink href={official.safeSport}>{nl ? "Officieel Veilig Sportklimaat" : "Official Safe Sport page (Dutch)"}</OfficialLink>
        </div>
      </Block>
      <Block id={clubSections.duties} title={nl ? "Wedstrijdtaken en boetes" : "Match duties and fines"}>
        <p>{nl
          ? "Voor wedstrijden zijn scheidsrechters en juryleden nodig voor tijd en score. De takencommissie verdeelt de taken via het rooster in de community-app. Je krijgt bij toewijzing een bericht via Foys. Kun je niet? Regel dan zelf op tijd een vervanger."
          : "Matches need referees and table officials to keep time and score. The duties committee assigns shifts through the community app and Foys sends a notification. If you cannot cover your assignment, arrange a replacement in advance."}</p>
        <details className={styles.disclosure} open>
          <summary>{nl ? "Gepubliceerde regels bij afwezigheid" : "Published penalties for missed duties"}</summary>
          <ol className={styles.steps}>
            <li>{nl ? "€20 boete. Je moet de taak alsnog uitvoeren." : "€20 fine. You still have to complete the duty."}</li>
            <li>{nl ? "€30 boete en één wedstrijd schorsing. Je moet de taak alsnog uitvoeren." : "€30 fine and a one-game suspension. You still have to complete the duty."}</li>
            <li>{nl ? "€50 boete en schorsing voor trainingen en wedstrijden tot het eind van de seizoenshelft." : "€50 fine and suspension from training and games through the end of the half-season."}</li>
          </ol>
          <p>{nl
            ? "Na de seizoenshelft krijg je opnieuw een kans. Bij opnieuw niet opdagen volgt direct een schorsing tot het einde van die seizoenshelft."
            : "Members get another chance after the half-season. Any subsequent absence brings an immediate suspension through the end of that half-season."}</p>
        </details>
        <p>{nl ? "Vragen over taken?" : "Questions about assignments?"} <Email address={contacts.matchDuties} /></p>
        <OfficialLink href={official.duties}>{nl ? "Officiële taakregels" : "Official match-duty rules (Dutch)"}</OfficialLink>
      </Block>
      <Block id={clubSections.privacy} title={nl ? "Privacy en gegevensverzoeken" : "Privacy and data requests"}>
        <p>{nl
          ? "CobraNova gebruikt persoonsgegevens onder meer voor de clubadministratie, clubberichten en contact met sponsors en de bond. De verklaring beschrijft bewaartermijnen, beveiliging en toestemming van ouders of voogden bij inschrijving van minderjarigen."
          : "CobraNova uses personal data for club administration, club communications and correspondence with sponsors and the federation. The privacy statement describes retention, security and consent from a parent or guardian when minors register."}</p>
        <p>{nl
          ? "Mail de privacyfunctionaris voor vragen, inzage, correctie, verwijdering, bezwaar of gegevensoverdraagbaarheid."
          : "Email the privacy officer with questions or to request access, correction, deletion, objection or data portability."} <Email address={contacts.privacy} /></p>
        <OfficialLink href={official.privacy}>{nl ? "Officiële privacyverklaring" : "Official privacy statement (Dutch)"}</OfficialLink>
      </Block>
    </>
  );
}

export function ClubDocuments({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  const categories = [
    {
      title: nl ? "Clubregels en veiligheid" : "Club rules and safeguarding",
      links: [
        [official.regulations, nl ? "Huishoudelijk reglement (PDF)" : "House regulations (Dutch PDF)"],
        [official.conduct, nl ? "Regeling ongewenst gedrag (PDF)" : "Unwanted conduct procedure (Dutch PDF)"],
        [official.privacy, nl ? "Privacyverklaring" : "Privacy statement (Dutch)"],
      ],
    },
    {
      title: nl ? "Lidmaatschap" : "Membership",
      links: [
        [official.terms, nl ? "Voorwaarden lidmaatschap" : "Membership conditions (Dutch)"],
        [official.agreement, nl ? "Inschrijfovereenkomst" : "Registration agreement (Dutch)"],
      ],
    },
    {
      title: nl ? "Wedstrijden" : "Competition",
      links: [
        [official.duties, nl ? "Wedstrijdtaken en boetes" : "Match duties and fines (Dutch)"],
        [official.playingRules, nl ? "NBB spelregels" : "NBB playing rules (Dutch)"],
      ],
    },
  ];
  return (
    <Block id={clubSections.documents} title={nl ? "Documenten en downloads" : "Documents and downloads"}>
      <div className={styles.grid}>
        {categories.map(({ title, links }) => (
          <section className={styles.slot} key={title}>
            <h3>{title}</h3>
            <ul className={styles.documentList}>
              {links.map(([href, label]) => <li key={href}><OfficialLink href={href}>{label}</OfficialLink></li>)}
            </ul>
          </section>
        ))}
      </div>
    </Block>
  );
}
