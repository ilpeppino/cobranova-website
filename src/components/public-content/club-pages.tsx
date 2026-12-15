import { clubUrl, contacts, homeAddress, homeVenue, honorary, merit, official } from "@/content/public-club";
import type { Locale } from "@/i18n/routes";
import { Block, Email, OfficialLink } from "./shared";
import styles from "./public-content.module.css";

const inboxes = [
  ["general", "Algemene vragen", "General enquiries"],
  ["trial", "Proeftraining en wachtlijst", "Trials and waiting lists"],
  ["membership", "Lidmaatschap en opzegging", "Membership and cancellation"],
  ["technical", "Technische commissie", "Technical committee"],
  ["shop", "Webshop en kleding", "Merchandise"],
  ["finance", "Financiële zaken", "Financial matters"],
  ["payments", "Contributiebetalingen", "Membership payments"],
  ["competition", "Wedstrijdsecretariaat", "Competition administration"],
  ["complaints", "Suggesties en klachten", "Suggestions and complaints"],
  ["ideas", "Clubideeën", "Club ideas"],
  ["confidant", "Vertrouwenspersoon · Wendy Shutz", "Confidential contact · Wendy Shutz"],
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
      <Block title={nl ? "Gebruik het juiste clubadres" : "Find the right club inbox"}>
        <dl className={styles.grid}>{inboxes.map(([id, nameNl, nameEn]) => (
          <div className={styles.slot} key={id}><dt>{nl ? nameNl : nameEn}</dt><dd><Email address={contacts[id]} /></dd></div>
        ))}</dl>
        <div className={styles.actions}>
          <OfficialLink href={official.contact}>{nl ? "Officiële contactpagina" : "Official contact page"}</OfficialLink>
          <OfficialLink href={official.confidants}>{nl ? "Vertrouwenspersonen" : "Confidential contacts"}</OfficialLink>
          <OfficialLink href={official.privacy}>{nl ? "Privacyverklaring" : "Privacy statement"}</OfficialLink>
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
      <Block title={nl ? "Onze missie" : "Our mission"}>
        <p>{nl
          ? "CobraNova wil basketbal toegankelijk maken voor jong en oud. De club biedt recreatief en competitief basketbal en wil spelers in een veilige omgeving lichamelijk, mentaal en sociaal laten groeien."
          : "CobraNova aims to make basketball accessible to young and old. It offers recreational and competitive basketball and seeks to help players develop physically, mentally and socially in a safe setting."}</p>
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
      <Block title={nl ? "Veilig sporten en clubafspraken" : "Safe sport and club policies"}>
        <div className={styles.actions}>
          <OfficialLink href={official.safeSport}>{nl ? "Veilig Sportklimaat" : "Safe sporting environment"}</OfficialLink>
          <OfficialLink href={official.confidants}>{nl ? "Vertrouwenspersonen" : "Confidential contacts"}</OfficialLink>
          <OfficialLink href={official.duties}>{nl ? "Wedstrijdtaken en boetes" : "Match duties and fines"}</OfficialLink>
          <OfficialLink href={official.regulations}>{nl ? "Huishoudelijk reglement (PDF)" : "Club regulations (Dutch PDF)"}</OfficialLink>
          <OfficialLink href={official.privacy}>{nl ? "Privacyverklaring" : "Privacy statement"}</OfficialLink>
          <OfficialLink href={`${clubUrl}/avg-formulier/`}>{nl ? "AVG-verzoek · officiële site" : "Data request · official site"}</OfficialLink>
        </div>
      </Block>
      <Block title={nl ? "Vrijwilligers" : "Volunteers"}>
        <p>{nl ? "Vrijwilligers helpen de vereniging draaien. Wil je meehelpen of heb je een idee?" : "Volunteers help run the club. If you’d like to help or share an idea, contact the club."} <Email address={contacts.general} /></p>
      </Block>
    </>
  );
}

const news = [
  { date: "2026-06-04", url: `${clubUrl}/vacature-penningmeester/`, nl: "Oproep voor een penningmeester", en: "Call for a club treasurer" },
  { date: "2026-03-22", url: `${clubUrl}/vacature-voorzitter-cobranova/`, nl: "Oproep voor een clubvoorzitter", en: "Call for a club chair" },
  { date: "2025-06-02", url: official.anniversary, nl: "Aankondiging van het 15-jarig jubileum", en: "15th anniversary announcement" },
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
        <OfficialLink href={official.anniversary}>{nl ? "Lees de jubileumaankondiging" : "Read the anniversary announcement"}</OfficialLink>
      </Block>
      <div className={styles.grid}>
        <Block title={nl ? "Ereleden" : "Honorary members"}><ul className={styles.list}>{honorary.map((name) => <li key={name}>{name}</li>)}</ul></Block>
        <Block title={nl ? "Leden van Verdienste" : "Members of Merit"}><ul className={styles.list}>{merit.map((name) => <li key={name}>{name}</li>)}</ul></Block>
      </div>
      <OfficialLink href={official.honorary}>{nl ? "Officiële erelijst" : "Official honour roll"}</OfficialLink>
    </>
  );
}
