"use client";

import { useActionState, useId, useState } from "react";
import { ArrowRight, ArrowUpRight, ClipboardList, Eye, EyeOff, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import type { Locale } from "@/i18n/routes";
import { portalMessages } from "../messages";
import { roles } from "../routes";
import { signIn } from "../server/actions";
import styles from "./portal.module.css";

const demoIcons = { member: UserRound, parent: UsersRound, coach: ClipboardList, board: ShieldCheck };

export function LoginForm({ locale }: { locale: Locale }) {
  const t = portalMessages(locale);
  const [state, action, pending] = useActionState(signIn.bind(null, locale), "idle");
  const [visible, setVisible] = useState(false);
  const fieldId = useId();
  const recovery = `demo-recovery-${locale}`;
  const membership = `demo-membership-${locale}`;

  return (
    <>
      <form className={styles.loginForm} action={action} aria-describedby={fieldId + "-demo-warning"}>
        <p id={fieldId + "-demo-warning"} className={styles.formNote}>{t("login.warning")}</p>
        <div className={styles.field}>
          <label htmlFor={fieldId + "-demo-email"}>{t("login.email")}</label>
          <input id={fieldId + "-demo-email"} name="email" type="email" inputMode="email" placeholder="member@example.test"
            autoComplete="off" autoCapitalize="none" spellCheck={false} required maxLength={254} aria-invalid={state === "invalid"} />
        </div>
        <div className={styles.field}>
          <label htmlFor={fieldId + "-demo-password"}>{t("login.password")}</label>
          <div className={styles.password}>
            <input id={fieldId + "-demo-password"} name="password" type={visible ? "text" : "password"} autoComplete="new-password"
              autoCapitalize="none" spellCheck={false} required maxLength={128} aria-invalid={state === "invalid"} />
            <button type="button" aria-controls={fieldId + "-demo-password"} aria-label={t(visible ? "login.hide" : "login.show")}
              onClick={() => setVisible((value) => !value)}>
              {visible ? <EyeOff size={19} aria-hidden /> : <Eye size={19} aria-hidden />}
            </button>
          </div>
        </div>
        {state !== "idle" && <p className={styles.formError} role="alert">{t(state === "invalid" ? "login.invalid" : "login.unavailable")}</p>}
        <button className={styles.primary} type="submit" disabled={pending}>
          {t(pending ? "login.working" : "login.submit")} <ArrowRight size={18} aria-hidden />
        </button>
      </form>

      <div className={styles.loginHelp}>
        <a href={"#" + recovery}>{t("login.forgot")} <small>{t("login.demoOnly")}</small></a>
        <a href={"#" + membership}>{t("login.membership")} <small>{t("login.demoOnly")}</small></a>
      </div>
      <p className={styles.helpMessage} id={recovery} tabIndex={-1}>{t("login.forgotHelp")}</p>
      <p className={styles.helpMessage} id={membership} tabIndex={-1}>{t("login.membershipHelp")}</p>

      <section className={styles.demoChoices} aria-labelledby={fieldId + "-demo-role-heading"}>
        <h2 className="label" id={fieldId + "-demo-role-heading"}>{t("login.roles")}</h2>
        <form action={action} className={styles.demoGrid}>
          {roles.map((role) => {
            const Icon = demoIcons[role];
            return (
              <button type="submit" name="demoRole" value={role} aria-label={t(`role.${role}`)} key={role} disabled={pending}>
                <Icon size={17} aria-hidden />
                <span><strong>{t(`role.${role}`)}</strong><small>{t(`roleHint.${role}`)}</small></span>
                <ArrowUpRight size={15} aria-hidden />
              </button>
            );
          })}
        </form>
      </section>
    </>
  );
}
