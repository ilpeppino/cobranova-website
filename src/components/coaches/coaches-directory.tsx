import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { courtReference } from "@/cinematic/assets";
import { directoryPeople, directorySource } from "@/content/coaches/directory";
import type { Locale } from "@/i18n/routes";
import { DirectoryBrowser } from "./directory-browser";
import { coachMessages } from "@/content/coaches/messages";
import styles from "./directory.module.css";

export function CoachesDirectory({ locale }: { locale: Locale }) {
  const copy = coachMessages(locale);
  const people = directoryPeople();

  return (
    <>
      <header className={styles.hero}>
        <div className={styles.heroPhoto}>
          <Image src={courtReference} alt="" fill sizes="(max-width: 700px) 100vw, 70vw" preload />
        </div>
        <div className={styles.heroCopy}>
          <p className="label">{copy.notice}</p>
          <h1>{copy.title}</h1>
          <p className={styles.summary}>{copy.summary}</p>
          <a className={`label ${styles.official}`} href={directorySource}>{copy.source} <ArrowUpRight size={15} aria-hidden /></a>
        </div>
      </header>
      <DirectoryBrowser people={people} locale={locale} />
    </>
  );
}
