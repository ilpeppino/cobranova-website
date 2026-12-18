"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/routes";
import { isRole, membersLoginPath, portalPath } from "../routes";
import { membersOnly } from "../deployment";
import { lockBoard, readBoard, unlockBoard } from "./board";
import { demoConfig } from "./config";
import { accounts, demoPassword } from "./fixtures";
import { endSession, requireSession, startSession } from "./session";
import { updateAttendance, updateAvailability } from "./repository";

export type BoardState = "idle" | "invalid" | "limited" | "unavailable";

export async function enterReview(locale: Locale, _previous: BoardState, data: FormData): Promise<BoardState> {
  if (!isLocale(locale) || !demoConfig()) return "unavailable";
  const result = await unlockBoard(data.get("reviewPassword"));
  if (result === "granted") redirect(membersLoginPath(locale));
  return result;
}

export async function exitReview(locale: Locale) {
  if (!isLocale(locale) || !membersOnly()) return;
  await lockBoard();
  await endSession();
  redirect(membersLoginPath(locale));
}

export type LoginState = "idle" | "invalid" | "unavailable";
export type UpdateState = "idle" | "saved" | "denied";

export async function signIn(locale: Locale, _previous: LoginState, data: FormData): Promise<LoginState> {
  if (!isLocale(locale) || !demoConfig() || (membersOnly() && !await readBoard())) return "unavailable";

  const selected = data.get("demoRole");
  let role;
  if (isRole(selected)) {
    role = selected;
  } else {
    const email = data.get("email");
    const password = data.get("password");
    if (typeof email !== "string" || email.length > 254 || password !== demoPassword) return "invalid";
    const normalized = email.trim().toLowerCase();
    role = Object.values(accounts).find((account) => account.email === normalized)?.role;
  }

  if (!role) return "invalid";
  if (!(await startSession(role))) return "unavailable";
  redirect(portalPath(locale, role));
}

export async function signOut(locale: Locale) {
  if (!isLocale(locale) || (membersOnly() && !await readBoard())) return;
  await endSession();
  redirect(membersLoginPath(locale));
}

export async function saveResponse(
  locale: Locale, mode: "availability" | "attendance", _previous: UpdateState, data: FormData,
): Promise<UpdateState> {
  if (!isLocale(locale)) return "denied";
  const session = await requireSession(locale);
  const event = data.get("event");
  const player = data.get("player");
  const value = data.get("value");

  if (typeof event !== "string" || event.length > 40 || typeof player !== "string" || player.length > 40) return "denied";

  const saved = mode === "availability" && (value === "available" || value === "unavailable")
    ? await updateAvailability(session, event, player, value)
    : mode === "attendance" && (value === "present" || value === "absent") && await updateAttendance(session, event, player, value);

  if (!saved) return "denied";
  refresh();
  return "saved";
}
