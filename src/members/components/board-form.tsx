"use client";

import { useActionState } from "react";
import { ShieldCheck } from "lucide-react";
import type { Locale } from "@/i18n/routes";
import { portalMessages } from "../messages";
import { enterReview } from "../server/actions";
import styles from "./portal.module.css";

export function BoardForm({ locale }: { locale: Locale }) {
  const t = portalMessages(locale);
  const [state, action, pending] = useActionState(enterReview.bind(null, locale), "idle");
  return (
    <form className={styles.loginForm} action={action}>
      <div className={styles.field}>
        <label htmlFor="review-password">{t("boardReview.password")}</label>
        <input id="review-password" name="reviewPassword" type="password" autoComplete="current-password"
          required maxLength={256} aria-invalid={state === "invalid"} />
      </div>
      {state !== "idle" && <p className={styles.formError} role="alert">{t(`boardReview.${state}`)}</p>}
      <button className={styles.primary} type="submit" disabled={pending}>
        {t("boardReview.submit")} <ShieldCheck size={18} aria-hidden />
      </button>
    </form>
  );
}
