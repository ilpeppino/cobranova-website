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
  const sections = [
    ["trial", nl ? "Proeftraining" : "Trial training"],
    ["registration", nl ? "Inschrijven" : "Registration"],
    ["fees", nl ? "Contributie" : "Fees"],
    ["terms", nl ? "Lidmaatschapsvoorwaarden" : "Membership terms"],
    ["uniform", nl ? "Wedstrijdtenue" : "Competition uniform"],
  ];
  return (
    <>
      <nav className={styles.jumpLinks} aria-label={nl ? "Op deze pagina" : "On this page"}>
        {sections.map(([id, title]) => <a key={id} href={`#${id}`}>{title}</a>)}
      </nav>
      <Block id="trial" title={nl ? "Eerst proberen" : "Try basketball first"}>
        <p>{nl
          ? "Je kunt drie keer gratis meetrainen. Meld je online aan voor een proeftraining. De club kijkt welk team past en laat weten of je mee kunt doen."
          : "You can try three training sessions free of charge. Request a trial online. The club will look for a suitable team and let you know whether you can join a session."}</p>
        <p>{nl
          ? "De club streeft ernaar binnen enkele werkdagen te reageren. Neem sportkleding, zaalschoenen en water mee. Jeugd en senioren zijn welkom, met of zonder ervaring."
          : "The club aims to respond within a few working days. Bring sportswear, indoor court shoes and water. Youth and adult players are welcome at all experience levels."}</p>
        <p className={styles.notice}>{nl
          ? "Veel jeugdteams zitten volgens de club vol. De technische commissie kijkt naar een passend alternatief of een plek op de wachtlijst. Vragen over proeftrainingen of de wachtlijst?"
          : "The club reports that many youth teams are full. The technical committee checks for a suitable alternative or a place on the waiting list. For trial and waiting-list enquiries, email"} <Email address={contacts.trial} />.</p>
        <div className={styles.actions}>
          <OfficialLink href={official.trial}>{nl ? "Proeftraining aanvragen · officiële site" : "Request a trial · official site"}</OfficialLink>
        </div>
      </Block>
      <Block id="registration" title={nl ? "Inschrijven en plaatsing" : "Registration and placement"}>
        <ol className={styles.steps}>
          <li>{nl ? "Wil je lid worden na je proeftrainingen? Vul dan het officiële inschrijfformulier in." : "If you want to join after your trials, complete the official registration form."}</li>
          <li>{nl ? "Je ontvangt een bevestiging per e-mail. De technische commissie controleert of er plek is." : "You receive an email confirmation. The technical committee checks availability."}</li>
          <li>{nl ? "De club laat weten wat de vervolgstappen zijn en wanneer je eventueel kunt starten." : "The club lets you know the next steps and when you may be able to start."}</li>
        </ol>
        <p>{nl
          ? "Volgens de officiële inschrijfpagina betaal je pas nadat je plaatsing en lidmaatschap zijn bevestigd."
          : "The official registration page says payment is due after your placement and membership are confirmed."}</p>
        <p>{nl
          ? "De inschrijfovereenkomst gaat onder meer over correcte gegevens, betaling, clubregels en sancties. Vanaf 16 jaar gelden toegewezen jury- en scheidsrechterstaken. Ook ouders of verzorgers kunnen worden ingedeeld, onder meer voor vervoer naar uitwedstrijden."
          : "The registration agreement covers accurate information, payment, club rules and sanctions. Assigned refereeing and table duties apply from age 16. Parents or guardians may also be assigned duties, including transport to away games."}</p>
        <p>{nl ? "Vragen over plaatsing?" : "Questions about placement?"} <Email address={contacts.technical} /></p>
        <div className={styles.actions}>
          <OfficialLink href={official.register}>{nl ? "Inschrijven · officiële site" : "Register · official site"}</OfficialLink>
          <OfficialLink href={official.agreement}>{nl ? "Officiële inschrijfovereenkomst" : "Official registration agreement (Dutch)"}</OfficialLink>
        </div>
      </Block>
      <Block id="fees" title={nl ? "Contributie 2026–2027" : "2026–2027 membership fees"}>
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
          <p>{nl ? "Laat de pas elk kwartaal scannen. De nieuwsbrief en Instagram melden wanneer dit kan. Maak zo nodig een afspraak via" : "Have your pass scanned each quarter. Scan dates are announced in the newsletter and on Instagram. To arrange an appointment, email"} <Email address={contacts.pass} />.</p>
          <OfficialLink href={official.instagram}>Instagram</OfficialLink>
        </Block>
      </div>
      <Block id="terms" title={nl ? "Duur, opzegging en betaling" : "Season, cancellation and payment"}>
        <p>{nl
          ? "Het verenigingsjaar loopt van 1 augustus tot en met 31 juli. Mail vóór 1 mei om per 31 juli op te zeggen. Volgens de gepubliceerde lidmaatschapsvoorwaarden wordt bij opzegging op of na 1 mei het lidmaatschap met een jaar verlengd en is de volledige contributie voor het volgende seizoen verschuldigd."
          : "The season runs from 1 August through 31 July. Email before 1 May to end your membership on 31 July. The published membership conditions state that notice on or after 1 May renews membership for one year and the full fee for the following season is due."}</p>
        <p><Email address={contacts.membership} /></p>
        <details className={styles.disclosure}>
          <summary>{nl ? "Herinschrijven na opzegging" : "Re-registering after cancellation"}</summary>
          <p>{nl
            ? "Heb je vóór 1 mei opgezegd en wil je toch blijven? Schrijf je dan vóór 1 september opnieuw in. Daarna zijn een nieuw inschrijfformulier en inschrijfgeld nodig. Een plek is niet gegarandeerd. Bestaande en nieuwe leden krijgen voorrang."
            : "If you cancelled before 1 May and decide to stay, re-register before 1 September. After that, a new form and registration fee are required. Placement is subject to availability, with priority for existing and new members."}</p>
        </details>
        <details className={styles.disclosure}>
          <summary>{nl ? "Tussentijds stoppen en restitutie" : "Early termination and refunds"}</summary>
          <p>{nl
            ? "Een half seizoen (augustus tot en met december) of tussentijds stoppen kan in bijzondere gevallen met voorafgaande schriftelijke toestemming van het bestuur. Bespreek tussentijds stoppen eerst met je coach en mail daarna de technische commissie. Zonder toestemming blijft de volledige contributie verschuldigd."
            : "In exceptional cases, a half-season (August through December) or early termination may be agreed with advance written board approval. Discuss early termination with your coach first, then email the technical committee. Without approval the full fee remains due."} <Email address={contacts.technical} /></p>
          <p>{nl
            ? "Een gedeeltelijke teruggave of kwijtschelding kan worden beoordeeld bij een blessure langer dan vier maanden, verhuizing naar meer dan 50 km van Den Haag of aantoonbare overmacht. Dien een schriftelijk verzoek in bij het bestuur of de penningmeester. Bij een blessure vraagt de club om een medische verklaring."
            : "The club may consider a partial refund or fee waiver for an injury lasting more than four months, a move more than 50 km from The Hague, or documented circumstances beyond your control. Submit a written request to the board or treasurer. For an injury, the club asks for a medical statement."} <Email address={contacts.finance} /></p>
        </details>
        <details className={styles.disclosure}>
          <summary>{nl ? "Contributie betalen" : "Paying membership fees"}</summary>
          <p>{nl
            ? "Nikki int de contributie. Bij achterstand kunnen herinneringen via Sportlink per e-mail of sms volgen. Als betaling uitblijft kan het bestuur schorsen en de vordering uit handen geven. Eventuele incassokosten zijn voor rekening van het lid. De betalingsverplichting blijft bij schorsing bestaan."
            : "Nikki collects membership fees. If payment is overdue, Sportlink may send email or text reminders. Continued non-payment can lead to suspension and referral to a collection agency at the member’s expense. The fee remains due during suspension."}</p>
          <p><Email address={contacts.payments} /></p>
        </details>
        <OfficialLink href={official.terms}>{nl ? "Officiële voorwaarden (Nederlands)" : "Official terms (Dutch)"}</OfficialLink>
        <p>{nl
          ? "De inschrijfovereenkomst gebruikt een afwijkende formulering voor de grensdatum. Vraag de ledenadministratie om bevestiging als je op 1 mei opzegt."
          : "The registration agreement uses different wording for the deadline. Ask membership administration to confirm how the rule applies if you give notice on 1 May."}</p>
      </Block>
      <Block id="uniform" title={nl ? "Wedstrijdtenue bestellen" : "Order a competition uniform"}>
        <ol className={styles.steps}>
          <li>{nl ? "Vraag vóór het bestellen je persoonlijke rugnummer op bij de ledenadministratie." : "Ask membership administration for your assigned jersey number before ordering."} <Email address={contacts.membership} /></li>
          <li>{nl ? "Bestel je tenue bij Special Balls. Voor hulp met passen of de maat kun je de clubwebshop mailen." : "Order your uniform from Special Balls. Email the club shop for fitting and size advice."} <Email address={contacts.shop} /></li>
        </ol>
        <p>{nl
          ? `De club vermeldt dat het tenue op bestelling wordt gemaakt, met een levertijd van 3–4 weken en ${euro.format(6.75)} voor thuisbezorging. Controleer de actuele levertijd en kosten bij de leverancier.`
          : `The club lists uniforms as made to order, with a 3–4 week lead time and ${euro.format(6.75)} for home delivery. Check current delivery terms with the supplier.`}</p>
        <div className={styles.actions}>
          <OfficialLink href={official.uniformSupplier}>{nl ? "Bestellen bij Special Balls" : "Order from Special Balls"}</OfficialLink>
          <OfficialLink href={official.uniform}>{nl ? "Officiële bestelinformatie" : "Official ordering information (Dutch)"}</OfficialLink>
        </div>
      </Block>
    </>
  );
}
