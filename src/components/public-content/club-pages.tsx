import Link from "next/link";
import { clubIdentity, clubUrl, contacts, homeAddress, homeVenue, honorary, merit, official } from "@/content/public-club";
import { localizedPath, type Locale } from "@/i18n/routes";
import { ClubDocuments, ClubPolicies, clubSections } from "./club-policies";
import { Block, Email, OfficialLink } from "./shared";
import styles from "./public-content.module.css";

const inboxes = [
  ["general", "Algemene vragen", "General enquiries"],
  ["trial", "Proeftraining en wachtlijst", "Trials and waiting lists"],
  ["membership", "Lidmaatschap en opzegging", "Membership and cancellation"],
  ["technical", "Technische commissie", "Technical committee"],
  ["shop", "Webshop en kleding", "Merchandise"],
  ["finance", "Financiële zaken en schuldvrijverklaringen", "Financial matters and clearance letters"],
  ["payments", "Contributiebetalingen", "Membership payments"],
  ["competition", "Wedstrijdsecretariaat", "Competition administration"],
  ["matchDuties", "Wedstrijdtaken · scheidsrechters en jury", "Match assignments · referees and table officials"],
  ["complaints", "Suggesties en klachten", "Suggestions and complaints"],
  ["ideas", "Clubideeën", "Club ideas"],
  ["confidant", "Vertrouwenspersoon · Wendy", "Confidential contact · Wendy"],
  ["secondConfidant", "Vertrouwenspersoon · Linde Plukaard", "Confidential contact · Linde Plukaard"],
  ["privacy", "Privacy", "Privacy"],
] as const;

const venues = [
  [homeVenue, homeAddress, "sporthal-van-forum-kwadraat-wedstrijden-trainingen"],
  ["Maartenshal", "Marcellus Emantslaan 2a, Voorburg", "maartenshal"],
  ["Zandvliet", "Bezuidenhoutseweg 40, 2594 AW Den Haag", "zandvliet"],
  ["Sporthal De Fluit", "Fluitpolderplein 3, 2262 ED Leidschendam", "sporthal-de-fluit-trainingen"],
];

export function Contact({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  return (
    <>
      <Block title={nl ? "Verenigingsgegevens" : "Club details"}>
        <dl className={styles.grid}>
          <div className={styles.slot}>
            <dt>{nl ? "Correspondentieadres" : "Correspondence address"}</dt>
            <dd>{clubIdentity.name}<br />{clubIdentity.correspondence}</dd>
          </div>
          <div className={styles.slot}>
            <dt>{nl ? "Bankgegevens" : "Bank details"}</dt>
            <dd>{clubIdentity.iban}<br />{clubIdentity.accountHolder}</dd>
          </div>
          <div className={styles.slot}>
            <dt>{nl ? "KvK-nummer" : "KvK registration number"}</dt>
            <dd>{clubIdentity.registration}</dd>
          </div>
        </dl>
      </Block>
      <Block title={nl ? "Gebruik het juiste clubadres" : "Find the right club inbox"}>
        <dl className={styles.grid}>{inboxes.map(([id, nameNl, nameEn]) => (
          <div className={styles.slot} key={id}><dt>{nl ? nameNl : nameEn}</dt><dd><Email address={contacts[id]} /></dd></div>
        ))}</dl>
        <div className={styles.actions}>
          <OfficialLink href={official.contact}>{nl ? "Officiële contactpagina" : "Official contact page"}</OfficialLink>
          <Link className={styles.action} href={`${localizedPath(locale, "club")}#${clubSections.safety}`}>{nl ? "Vertrouwelijk advies en melden" : "Confidential advice and reporting"}</Link>
          <Link className={styles.action} href={`${localizedPath(locale, "club")}#${clubSections.privacy}`}>{nl ? "Privacy en gegevensverzoeken" : "Privacy and data requests"}</Link>
        </div>
      </Block>
      <Block title={nl ? "Accommodaties" : "Facilities"}>
        <ul className={styles.grid}>{venues.map(([name, address, slug]) => (
          <li className={styles.slot} key={slug}>
            <strong><a href={`${clubUrl}/trainingslocaties/${slug}/`}>{name}</a></strong>
            <span>{address}</span>
            <span>{name === homeVenue ? (nl ? "Thuiswedstrijden en trainingen" : "Home games and training") : (nl ? "Trainingslocatie" : "Training venue")}</span>
          </li>
        ))}</ul>
      </Block>
    </>
  );
}

const star = [
  ["Sportiviteit", "Sportsmanship", "Moedig elkaar aan en bedank alle betrokkenen na de wedstrijd.", "Encourage teammates and thank everyone involved after the game."],
  ["Teamwork", "Teamwork", "Help elkaar en draag samen verantwoordelijkheid voor het team.", "Support each other and share responsibility for the team."],
  ["Acceptatie", "Acceptance", "Geef iedereen ruimte om mee te doen, ongeacht achtergrond of niveau.", "Make room for everyone to participate, whatever their background or level."],
  ["Respect", "Respect", "Moedig positief aan en respecteer spelers, officials en publiek.", "Encourage positively and respect players, officials and spectators."],
];

export function Club({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  return (
    <>
      <nav className={styles.jumpLinks} aria-label={nl ? "Op deze pagina" : "On this page"}>
        <a href={`#${clubSections.safety}`}>{nl ? "Veilig Sportklimaat" : "Safe Sport"}</a>
        <a href={`#${clubSections.duties}`}>{nl ? "Wedstrijdtaken en boetes" : "Match duties and fines"}</a>
        <a href={`#${clubSections.privacy}`}>Privacy</a>
        <a href={`#${clubSections.documents}`}>{nl ? "Documenten en downloads" : "Documents and downloads"}</a>
      </nav>
      <Block title={nl ? "Onze missie" : "Our mission"}>
        <p>{nl
          ? "CobraNova wil basketbal toegankelijk maken voor jong en oud. De club biedt recreatief en competitief basketbal en wil spelers in een veilige omgeving lichamelijk, mentaal en sociaal laten groeien."
          : "CobraNova aims to make basketball accessible to young and old. It offers recreational and competitive basketball and seeks to help players develop physically, mentally and socially in a safe setting."}</p>
        <p>{nl
          ? "De club verbindt sportieve ambitie met de lokale gemeenschap. De missie beschrijft ruimte voor talentontwikkeling van de basis tot het op één na hoogste Nederlandse niveau, met plezier, discipline en teamgeest."
          : "The club combines sporting ambition with involvement in the local community. Its mission describes a path from grassroots basketball to the second-highest level in the Netherlands, grounded in enjoyment, discipline and team spirit."}</p>
        <OfficialLink href={official.mission}>{nl ? "Lees de officiële missie" : "Read the official mission"}</OfficialLink>
      </Block>
      <Block title={nl ? "Onze STAR-waarden" : "Our STAR values"}>
        <ul className={styles.grid}>{star.map(([dutch, english, textNl, textEn]) => (
          <li className={styles.slot} key={dutch}>
            <strong className={styles.key} lang="nl">{dutch[0]}</strong>
            <h3 lang="nl">{dutch}</h3>
            {!nl && dutch !== english && <span>{english}</span>}
            <p>{nl ? textNl : textEn}</p>
          </li>
        ))}</ul>
      </Block>
      <ClubPolicies locale={locale} />
      <ClubDocuments locale={locale} />
      <Block title={nl ? "Vrijwilligers" : "Volunteers"}>
        <p>{nl ? "Vrijwilligers helpen de vereniging draaien. Wil je meehelpen of heb je een idee?" : "Volunteers help run the club. If you’d like to help or share an idea, contact the club."} <Email address={contacts.general} /></p>
      </Block>
    </>
  );
}

const news = [
  { date: "2026-06-04", url: `${clubUrl}/vacature-penningmeester/`, nl: "Oproep voor een penningmeester", en: "Call for a club treasurer",
    summary: { nl: "De club zocht een vrijwilliger voor de financiële administratie, facturen en contacten met de bond, sponsors en contributiepartner Nikki.", en: "The club sought a volunteer to manage its accounts and invoices and liaise with the federation, sponsors and fees partner Nikki." } },
  { date: "2026-03-22", url: `${clubUrl}/vacature-voorzitter-cobranova/`, nl: "Oproep voor een clubvoorzitter", en: "Call for a club chair",
    summary: { nl: "De club zocht een vrijwilliger om het bestuur te leiden, de vereniging te vertegenwoordigen en commissies en vrijwilligers te ondersteunen.", en: "The club sought a volunteer to lead the board, represent the association and support committees and volunteers." } },
  { date: "2025-06-02", url: official.anniversary, nl: "Aankondiging van het 15-jarig jubileum", en: "15th anniversary announcement",
    summary: { nl: "Het programma op 5 juli 2025 bracht leden en oud-leden samen in Forum Kwadraat. De inschrijving is gesloten.", en: "The programme on 5 July 2025 brought current and former members together at Forum Kwadraat. Registration has closed." } },
] as const;

export function News({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  return (
    <>
      <Block title={nl ? "Eerder gepubliceerd" : "Previously published"}>
        <p>{nl ? "Een selectie uit het clubarchief. De actuele status van vacatures is niet bevestigd." : "A selection from the club archive. The current status of the vacancies is unconfirmed."}</p>
        <ul className={styles.grid}>{news.map((item) => (
          <li className={styles.slot} key={item.url}>
            <time className="label" dateTime={item.date}>{date.format(new Date(item.date))}</time>
            <h3><a href={item.url}>{item[locale]}</a></h3>
            <p>{item.summary[locale]}</p>
          </li>
        ))}</ul>
      </Block>
      <Block title={nl ? "Volg de club" : "Follow the club"}>
        <div className={styles.actions}>
          <OfficialLink href={official.instagram}>Instagram</OfficialLink>
          <OfficialLink href={official.linkedIn}>LinkedIn</OfficialLink>
        </div>
      </Block>
    </>
  );
}

export function History({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  return (
    <>
      <Block title={nl ? "15 jaar CobraNova" : "15 years of CobraNova"}>
        <p>{nl ? "In juni 2025 kondigde CobraNova het 15-jarig jubileum aan. Het programma op 5 juli in Forum Kwadraat was bedoeld voor leden en oud-leden." : "In June 2025 CobraNova announced its 15th anniversary, with a programme for current and former members at Forum Kwadraat on 5 July."}</p>
        <p>{nl ? "De aangekondigde bijdrage was € 3,50. De inschrijving is gesloten." : "The published entry fee was €3.50. Registration has closed."}</p>
        <ul className={styles.list}>
          <li>12:00–14:00 · {nl ? "Jeugdactiviteiten t/m U12" : "Youth activities through U12"}</li>
          <li>14:00–15:00 · {nl ? "Huldiging van de kampioenen" : "Celebration of the champions"}</li>
          <li>15:00–18:00 · {nl ? "Wedstrijden en activiteiten voor U14 t/m senioren" : "Games and activities for U14 through seniors"}</li>
          <li>18:00–20:00 · {nl ? "Afsluiting met eten en drinken" : "Food and drinks to close the day"}</li>
        </ul>
        <OfficialLink href={official.anniversary}>{nl ? "Oorspronkelijke aankondiging (archief)" : "Original announcement (archive)"}</OfficialLink>
      </Block>
      <div className={styles.grid}>
        <Block title={nl ? "Ereleden" : "Honorary members"}><ul className={styles.list}>{honorary.map((name) => <li key={name}>{name}</li>)}</ul></Block>
        <Block title={nl ? "Leden van Verdienste" : "Members of Merit"}><ul className={styles.list}>{merit.map((name) => <li key={name}>{name}</li>)}</ul></Block>
      </div>
      <OfficialLink href={official.honorary}>{nl ? "Officiële erelijst" : "Official honour roll"}</OfficialLink>
    </>
  );
}
