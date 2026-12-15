"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import type { Locale } from "@/i18n/routes";
import { portalMessages } from "../messages";
import { saveResponse } from "../server/actions";
import type { Attendance, Availability } from "../server/session";
import styles from "./portal.module.css";

type ResponseProps = { locale: Locale; event: string; player: string; name: string } & (
  { mode: "availability"; status?: Availability } | { mode: "attendance"; status?: Attendance }
);

export function ResponseForm({ locale, mode, event, player, name, status }: ResponseProps) {
  const t = portalMessages(locale);
  const [state, action, busy] = useActionState(saveResponse.bind(null, locale, mode), "idle");
  const options = mode === "availability" ? (["available", "unavailable"] as const) : (["present", "absent"] as const);
  const group = t(mode === "availability" ? "confirmFor" : "registerFor", { name });

  return (
    <form className={styles.response} action={action} aria-label={group}>
      <input type="hidden" name="player" value={player} />
      <input type="hidden" name="event" value={event} />
      <div className={styles.responseButtons}>
        {options.map((option) => (
          <button key={option} name="value" value={option} type="submit" disabled={busy} aria-pressed={status === option}>
            {status === option && <Check size={14} aria-hidden />}{t(option)}
          </button>
        ))}
      </div>
      {busy && <p className={styles.responseStatus} role="status">{t("saving")}</p>}
      {!busy && state === "saved" && <p className={styles.responseStatus} role="status">{t("saved")}</p>}
      {!busy && state === "denied" && <p className={styles.formError} role="alert">{t("denied")}</p>}
    </form>
  );
}
