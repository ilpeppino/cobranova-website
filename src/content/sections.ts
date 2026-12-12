import type { Locale, Section } from "@/i18n/routes";

interface SectionContent {
  title: string;
  summary: string;
  topics: { title: string; text: string }[];
}

export const content = {
  en: {
    teams: {
      title: "Teams",
      summary: "Find where you could play, from your first practice to senior competition.",
      topics: [
        { title: "Youth basketball", text: "The sample youth programme starts with movement, ball control and passing. Older age groups build on those skills through team play and game decisions." },
        { title: "Senior basketball", text: "The proposed senior programme gives players ways to train recreationally or prepare for competition, depending on their experience and goals." },
      ],
    },
    club: {
      title: "About the Club",
      summary: "A club built around player development, competitive ambition and a place for everyone.",
      topics: [
        { title: "Player development", text: "The proposed club model gives coaches a shared approach to skills, feedback and progression as players move between teams." },
        { title: "Community", text: "Families and volunteers could help welcome new players, support game days and run activities around the court." },
      ],
    },
    coaches: {
      title: "Coaches",
      summary: "Good coaching gives every player a clear next step.",
      topics: [
        { title: "On the court", text: "Sample practice plans combine individual drills, small-sided games and time for players to reflect on their decisions." },
        { title: "Coach development", text: "The proposed programme pairs newer coaches with experienced peers to share session plans, observe practices and discuss feedback." },
      ],
    },
    news: {
      title: "Club News",
      summary: "A place for season updates, team stories and club announcements.",
      topics: [
        { title: "Sample story: preparing for a new season", text: "A season preview could explain when team schedules are announced, what to bring to the first practice and how new players can get involved." },
        { title: "Sample story: behind the game day", text: "A club feature could follow the volunteers who set up the court, welcome visiting teams and staff the scorer’s table." },
      ],
    },
    sponsors: {
      title: "Sponsors",
      summary: "Explore how future partners could support basketball and the club community.",
      topics: [
        { title: "Youth development", text: "A future partnership could help fund shared training equipment and coach education." },
        { title: "Community events", text: "Partners could support open practices or introductory sessions that make it easier for families to try basketball." },
      ],
    },
    history: {
      title: "Club History",
      summary: "A place to record the people, teams and milestones that shape the club.",
      topics: [
        { title: "Club origins", text: "This section is reserved for an account of the club’s founding based on verified records and recollections." },
        { title: "Milestones", text: "A future timeline could bring together confirmed team milestones, archived photographs and stories from club members." },
      ],
    },
    contact: {
      title: "Contact & Facilities",
      summary: "Find out what information will be available when planning a visit or asking about the club.",
      topics: [
        { title: "Membership questions", text: "Verified club contacts will be listed here for questions about joining, trial sessions and volunteering." },
        { title: "Planning a visit", text: "This section is reserved for confirmed venue details, entrances, accessibility and travel information." },
      ],
    },
  },
  nl: {
    teams: {
      title: "Teams",
      summary: "Ontdek waar je kunt spelen, van je eerste training tot competitie bij de senioren.",
      topics: [
        { title: "Jeugdbasketbal", text: "In het voorbeeldprogramma begint de jeugd met bewegen, balcontrole en passen. Oudere leeftijdsgroepen bouwen daarop voort met samenspel en keuzes maken in wedstrijdsituaties." },
        { title: "Seniorenbasketbal", text: "In het voorgestelde programma kunnen senioren recreatief trainen of zich voorbereiden op competitie, afhankelijk van hun ervaring en doelen." },
      ],
    },
    club: {
      title: "Over de Club",
      summary: "Een club met sportieve ambities, aandacht voor spelersontwikkeling en ruimte voor iedereen.",
      topics: [
        { title: "Spelersontwikkeling", text: "In het voorgestelde clubmodel werken trainers met dezelfde uitgangspunten voor techniek, feedback en begeleiding naar een volgend team." },
        { title: "Clubgemeenschap", text: "Ouders en vrijwilligers kunnen nieuwe spelers verwelkomen, helpen op wedstrijddagen en activiteiten rond het veld organiseren." },
      ],
    },
    coaches: {
      title: "Trainers",
      summary: "Een goede trainer helpt elke speler de volgende stap te zetten.",
      topics: [
        { title: "Op het veld", text: "De voorbeeldtrainingen combineren individuele oefeningen, partijvormen en tijd om samen terug te kijken op keuzes in het spel." },
        { title: "Trainersontwikkeling", text: "In het voorgestelde programma delen beginnende en ervaren trainers hun trainingsplannen, kijken ze bij elkaar mee en bespreken ze feedback." },
      ],
    },
    news: {
      title: "Clubnieuws",
      summary: "Een plek voor seizoensupdates, verhalen over teams en mededelingen van de club.",
      topics: [
        { title: "Voorbeeldbericht: op weg naar een nieuw seizoen", text: "Een seizoensvooruitblik kan vertellen wanneer de teamroosters verschijnen, wat je meeneemt naar de eerste training en hoe nieuwe spelers kunnen aansluiten." },
        { title: "Voorbeeldbericht: achter de schermen op wedstrijddagen", text: "Een clubverhaal kan laten zien hoe vrijwilligers de zaal klaarzetten, bezoekende teams ontvangen en de wedstrijdtafel bemannen." },
      ],
    },
    sponsors: {
      title: "Sponsoren",
      summary: "Ontdek hoe toekomstige partners basketbal en de clubgemeenschap kunnen ondersteunen.",
      topics: [
        { title: "Jeugdontwikkeling", text: "Een toekomstig partnerschap kan bijdragen aan gedeeld trainingsmateriaal en opleidingen voor trainers." },
        { title: "Clubactiviteiten", text: "Partners kunnen open trainingen of kennismakingslessen steunen, zodat gezinnen basketbal kunnen uitproberen." },
      ],
    },
    history: {
      title: "Clubgeschiedenis",
      summary: "Een plek voor de mensen, teams en mijlpalen die de club vormgeven.",
      topics: [
        { title: "Het ontstaan van de club", text: "Dit onderdeel is gereserveerd voor het verhaal van de oprichting, op basis van gecontroleerde documenten en herinneringen." },
        { title: "Mijlpalen", text: "Een toekomstige tijdlijn kan bevestigde mijlpalen van teams, archieffoto’s en verhalen van clubleden samenbrengen." },
      ],
    },
    contact: {
      title: "Contact & Accommodaties",
      summary: "Bekijk welke informatie hier komt voor wie de club wil bezoeken of een vraag heeft.",
      topics: [
        { title: "Vragen over lidmaatschap", text: "Hier komen bevestigde contactgegevens voor vragen over aanmelden, proeftrainingen en vrijwilligerswerk." },
        { title: "Een bezoek plannen", text: "Dit onderdeel is gereserveerd voor bevestigde informatie over de locatie, ingangen, toegankelijkheid en bereikbaarheid." },
      ],
    },
  },
} satisfies Record<Locale, Record<Section, SectionContent>>;
