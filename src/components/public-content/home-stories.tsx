import { clubUrl } from "@/content/public-club";
import type { Locale } from "@/i18n/routes";
import { Block, OfficialLink } from "./shared";
import styles from "./public-content.module.css";

const testimonials = [
  {
    name: "Mascha Pieterse",
    path: "mascha-coach",
    nl: "Na 26 jaar als speler en ervaring als bondsscheidsrechter ging Mascha bij haar oude club een nieuwe generatie begeleiden. Ze haalt voldoening uit het zien groeien van spelers en het bereiken van hun doelen.",
    en: "After 26 years as a player and experience as a federation referee, Mascha returned to her former club to guide a new generation. She enjoys seeing players develop and reach their goals.",
  },
  {
    name: "Bart du Chatenier",
    path: "bart-du-chatenier",
    nl: "Bart begon rond 1997 met jeugdtraining en coaching. Hij vertelt hoe het begeleiden van kinderen in hun individuele ontwikkeling en als team hem blijft inspireren.",
    en: "Bart started coaching youth basketball around 1997. He describes how helping children develop individually and as a team continues to inspire him.",
  },
];

const storyLinks = [
  "https://www.instagram.com/p/Dgpf8yeOvP_/",
  "https://www.instagram.com/p/DgFR92mEXYE/",
  "https://www.instagram.com/reel/DddmarExKDx/",
];

export function HomeStories({ locale }: { locale: Locale }) {
  const nl = locale === "nl";
  return (
    <div className={styles.hubStories}>
      <Block title={nl ? "Verhalen uit de club" : "Club stories"}>
        <div className={styles.grid}>
          {testimonials.map(({ name, path, ...summary }) => (
            <article key={path} className={styles.slot}>
              <h3>{name}</h3>
              <p>{summary[locale]}</p>
              <OfficialLink href={`${clubUrl}/onze-vereniging/${path}/`}>
                {nl ? `Lees het verhaal van ${name}` : `Read ${name}’s original testimonial (Dutch)`}
              </OfficialLink>
            </article>
          ))}
        </div>
        <div className={styles.actions} role="group" aria-label={nl ? "Selectie van CobraNova op Instagram" : "Selected CobraNova stories on Instagram"}>
          {storyLinks.map((href, index) => (
            <OfficialLink href={href} key={href}>
              {index === 2 ? "Instagram Reel" : nl ? `Instagrambericht ${index + 1}` : `Instagram post ${index + 1}`}
            </OfficialLink>
          ))}
        </div>
      </Block>
    </div>
  );
}
