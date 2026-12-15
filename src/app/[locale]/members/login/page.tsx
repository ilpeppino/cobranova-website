import Image from "next/image";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { courtReference } from "@/cinematic/assets";
import { isLocale, type Locale } from "@/i18n/routes";
import { siteMessages } from "@/i18n/messages";
import { LoginForm } from "@/members/components/login-form";
import { DemoFlag, PortalBrand, PortalLanguages, PublicLink } from "@/members/components/portal-chrome";
import styles from "@/members/components/portal.module.css";
import { portalMessages } from "@/members/messages";
import { membersLoginPath, portalPath } from "@/members/routes";
import { demoConfig } from "@/members/server/config";
import { readSession } from "@/members/server/session";
import { connection } from "next/server";

export async function generateMetadata({ params }: PageProps<"/[locale]/members/login">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { title: siteMessages(locale)("membersLogin") };
}

async function LoginContent({ locale }: { locale: Locale }) {
  await connection();
  const t = portalMessages(locale);
  if (!demoConfig()) return <p className={styles.formError} role="status">{t("login.unavailable")}</p>;
  const session = await readSession();
  if (session) redirect(portalPath(locale, session.account.role));
  return <LoginForm locale={locale} />;
}

export default async function MembersLogin({ params }: PageProps<"/[locale]/members/login">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = portalMessages(locale);
  const site = siteMessages(locale);
  const mainId = `members-login-${locale}`;

  return (
    <div className={styles.loginShell}>
      <a className="skip-link" href={"#" + mainId}>{site("skip")}</a>
      <header className={styles.loginHeader}>
        <PortalBrand locale={locale} />
        <PortalLanguages locale={locale} destination={membersLoginPath} />
      </header>
      <main id={mainId} tabIndex={-1} className={styles.loginMain}>
        <div className={styles.loginArt} aria-hidden="true">
          <Image src={courtReference} alt="" fill unoptimized preload />
          <p>{site("tagline")}.</p>
        </div>
        <section className={styles.loginPanel}>
          <DemoFlag locale={locale} />
          <h1 className={styles.loginTitle}>{t("login.title")}</h1>
          <p className={styles.lead}>{t("login.intro")}</p>
          <Suspense><LoginContent locale={locale} /></Suspense>
          <div className={styles.loginReturn}><PublicLink locale={locale} /></div>
        </section>
      </main>
    </div>
  );
}
