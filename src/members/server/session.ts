import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/routes";
import { membersLoginPath, type Role } from "../routes";
import { accounts } from "./fixtures";
import { demoConfig } from "./config";

export type Availability = "available" | "unavailable";
export type Attendance = "present" | "absent";
type SessionRecord = {
  role: Role;
  expires: number;
  availability: Map<string, Availability>;
  attendance: Map<string, Attendance>;
};

export const sessionCookie = "cobranova_members_demo";
const capacity = 256;

// App Router modules may be loaded separately in one server process.
const runtime = globalThis as typeof globalThis & { cobranovaDemoSessions?: Map<string, SessionRecord> };
const sessions = runtime.cobranovaDemoSessions ??= new Map<string, SessionRecord>();

function sign(payload: string, key: Buffer) {
  return createHmac("sha256", key).update(payload).digest();
}

function verifiedSession(token: string | undefined, key: Buffer) {
  if (!token || !/^[a-f0-9]{48}\.[0-9]{13}\.[a-f0-9]{64}$/.test(token)) return null;

  const [id, expiration, signature] = token.split(".");
  if (!timingSafeEqual(sign(id + "." + expiration, key), Buffer.from(signature, "hex"))) return null;

  const record = sessions.get(id);
  if (!record || record.expires !== Number(expiration)) return null;
  if (record.expires <= Date.now()) {
    sessions.delete(id);
    return null;
  }
  return { id, record, account: accounts[record.role] };
}

export type PortalSession = NonNullable<ReturnType<typeof verifiedSession>>;

export const readSession = cache(async () => {
  const jar = await cookies();
  const config = demoConfig();
  return config ? verifiedSession(jar.get(sessionCookie)?.value, config.key) : null;
});

export async function requireSession(locale: Locale) {
  const session = await readSession();
  if (!session) redirect(membersLoginPath(locale));
  return session;
}

export async function startSession(role: Role) {
  const config = demoConfig();
  if (!config) return false;

  const jar = await cookies();
  const host = (await headers()).get("host") ?? "";
  const secure = !(config.loopbackHttp && /^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/i.test(host));
  const previous = verifiedSession(jar.get(sessionCookie)?.value, config.key);
  if (previous) sessions.delete(previous.id);

  const now = Date.now();
  for (const [id, record] of sessions) {
    if (record.expires <= now) sessions.delete(id);
  }
  if (sessions.size >= capacity) return false;

  const id = randomBytes(24).toString("hex");
  const expires = now + config.ttl * 1000;
  const payload = id + "." + expires;
  const signature = sign(payload, config.key).toString("hex");
  sessions.set(id, { role, expires, availability: new Map(), attendance: new Map() });
  jar.set(sessionCookie, payload + "." + signature, {
    httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: config.ttl,
  });
  return true;
}

export async function endSession() {
  const jar = await cookies();
  const config = demoConfig();
  const current = config && verifiedSession(jar.get(sessionCookie)?.value, config.key);
  if (current) sessions.delete(current.id);
  if (jar.has(sessionCookie)) jar.delete(sessionCookie);
}
