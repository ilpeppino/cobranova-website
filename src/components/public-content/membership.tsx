import { contacts, fees, official } from "@/content/public-club";
import type { Locale } from "@/i18n/routes";
import { Block, Email, OfficialLink } from "./shared";
import styles from "./public-content.module.css";

const categories = {
  en: { senior: "Senior", youthRec: "Youth recreational", seniorRec1: "Senior recreational 1", seniorRec2: "Senior recreational 2" },
  nl: { senior: "Senioren", youthRec: "Recreant jeugd", seniorRec1: "Recreant senior 1", seniorRec2: "Recreant senior 2" },
};

export function Membership({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  const euro = new Intl.NumberFormat(nl ? "nl-NL" : "en-IE", { style: "currency", currency: "EUR" });
  return (
    <>
      <Block title={nl ? "Eerst proberen" : "Try basketball first"}>
        <p>{nl
          ? "Je kunt drie keer gratis meetrainen. Meld je online aan voor een proeftraining. De club kijkt welk team past en laat weten of je mee kunt doen."
          : "You can try three training sessions free of charge. Request a trial online. The club will look for a suitable team and let you know whether you can join a session."}</p>
        <p className={styles.notice}>{nl
          ? "Veel jeugdteams zitten volgens de club vol. De technische commissie controleert eerst of er plaats is."
          : "The club reports that many youth teams are full. The technical committee checks availability before adding players."} <Email address={contacts.trial} /></p>
        <div className={styles.actions}>
          <OfficialLink href={official.trial}>{nl ? "Proeftraining aanvragen · officiële site" : "Request a trial · official site"}</OfficialLink>
          <OfficialLink href={official.register}>{nl ? "Inschrijven · officiële site" : "Register · official site"}</OfficialLink>
        </div>
      </Block>
      <Block title={nl ? "Contributie 2026–2027" : "2026–2027 membership fees"}>
        <table className={styles.table}>
          <thead><tr><th scope="col">{nl ? "Categorie" : "Category"}</th><th scope="col">{nl ? "Geboortejaar" : "Birth year"}</th><th scope="col">{nl ? "Per seizoen" : "Per season"}</th></tr></thead>
          <tbody>{fees.map(([key, years, amount]) => (
            <tr key={key}><th scope="row">{key in categories[locale] ? categories[locale][key as keyof typeof categories.en] : key}</th><td>{years}</td><td>{euro.format(amount)}</td></tr>
          ))}</tbody>
        </table>
        <p>{nl ? "Topsporttoeslagen" : "Competitive surcharges"} · {nl ? "1e/2e divisie" : "First/second division"} {euro.format(70.75)} · {nl ? "Promotiedivisie" : "Promotion division"} {euro.format(135.75)}</p>
        <OfficialLink href={official.membership}>{nl ? "Bekijk de contributie op de officiële site" : "View fees on the official site"}</OfficialLink>
      </Block>
      <div className={styles.grid}>
        <Block title={nl ? "Duur en opzegging" : "Season and cancellation"}>
          <p>{nl
            ? "Het verenigingsjaar loopt van 1 augustus tot en met 31 juli. Mail vóór 1 mei om per 31 juli op te zeggen. Bij latere opzegging wordt het lidmaatschap een jaar verlengd en blijft de volledige contributie voor het volgende seizoen verschuldigd."
            : "The season runs from 1 August through 31 July. Email before 1 May to end your membership on 31 July. Notice on or after 1 May renews the membership for another year, and the full fee for that season is due."}</p>
          <p><Email address={contacts.membership} /></p>
          <OfficialLink href={official.terms}>{nl ? "Officiële voorwaarden (Nederlands)" : "Official terms (Dutch)"}</OfficialLink>
        </Block>
        <Block title={nl ? "Later instromen" : "Joining mid-season"}>
          <ul className={styles.list}>
            <li>{nl ? "Vanaf 1 november" : "From 1 November"} · 90%</li>
            <li>{nl ? "Vanaf 1 januari" : "From 1 January"} · 70%</li>
            <li>{nl ? "Vanaf 1 maart" : "From 1 March"} · 50%</li>
          </ul>
          <p>{nl ? "Plus € 20 inschrijfgeld." : "A €20 registration fee applies in each case."}</p>
        </Block>
        <Block title={nl ? "Gezinskorting en Ooievaarspas" : "Family discount and Ooievaarspas"}>
          <p>{nl
            ? "Voor spelende gezinsleden onder 18 jaar: € 25 voor het tweede lid, € 75 voor het derde en € 100 voor het vierde. Deze korting geldt niet samen met de Ooievaarspas."
            : "For playing family members under 18, the discount is €25 for the second member, €75 for the third and €100 for the fourth. The family discount cannot be combined with the Ooievaarspas."}</p>
          <p>{nl ? "Laat de pas elk kwartaal scannen. Maak zo nodig een afspraak via" : "Have your pass scanned each quarter. To arrange an appointment, email"} <Email address={contacts.pass} />.</p>
        </Block>
      </div>
    </>
  );
}
