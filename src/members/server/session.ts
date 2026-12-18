import "server-only";

import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/routes";
import { membersOnly } from "../deployment";
import { membersLoginPath, type Role } from "../routes";
import { readBoard } from "./board";
import { accounts } from "./fixtures";
import { demoConfig } from "./config";
import { portalStore, type ResponseField, type ResponseValue } from "./storage";
import { issueToken, verifyToken } from "./token";

export type { Attendance, Availability } from "./storage";
export const sessionCookie = "cobranova_members_demo";

export const readSession = cache(async () => {
  const config = demoConfig();
  const store = portalStore();
  if (!config || !store) return null;
  const grant = membersOnly() ? await readBoard() : null;
  if (membersOnly() && !grant) return null;

  const token = verifyToken(sessionCookie, (await cookies()).get(sessionCookie)?.value, config.key);
  if (!token) return null;
  try {
    const record = await store.read(token.id);
    if (record?.kind !== "demo" || record.expires !== token.expires || record.grant !== (grant?.id ?? null)) return null;
    return { ...token, record, account: accounts[record.role] };
  } catch {
    return null;
  }
});

export type PortalSession = NonNullable<Awaited<ReturnType<typeof readSession>>>;

export async function requireSession(locale: Locale) {
  const session = await readSession();
  if (!session) redirect(membersLoginPath(locale));
  return session;
}

export async function startSession(role: Role) {
  const config = demoConfig();
  const store = portalStore();
  if (!config || !store) return false;
  const grant = membersOnly() ? await readBoard() : null;
  if (membersOnly() && !grant) return false;

  const jar = await cookies();
  const host = (await headers()).get("host") ?? "";
  const secure = membersOnly() || !(config.loopbackHttp && /^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/i.test(host));
  const previous = verifyToken(sessionCookie, jar.get(sessionCookie)?.value, config.key);
  const ttl = grant ? Math.min(config.ttl, Math.floor((grant.expires - Date.now()) / 1000)) : config.ttl;
  if (ttl < 1) return false;
  try {
    if (previous) await store.revoke(previous.id);
    const token = issueToken(sessionCookie, config.key, ttl);
    const created = await store.create(token.id, {
      kind: "demo", role, expires: token.expires, grant: grant?.id ?? null, responses: {},
    });
    if (!created) return false;
    jar.set(sessionCookie, token.cookie, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: ttl });
    return true;
  } catch {
    return false;
  }
}

export async function endSession() {
  const jar = await cookies();
  const config = demoConfig();
  const current = config && verifyToken(sessionCookie, jar.get(sessionCookie)?.value, config.key);
  if (current) {
    const store = portalStore();
    if (!store) throw new Error("Portal revocation unavailable");
    await store.revoke(current.id);
  }
  if (jar.has(sessionCookie)) jar.delete(sessionCookie);
}

export async function storeResponse(session: PortalSession, field: ResponseField, value: ResponseValue) {
  try {
    return await portalStore()?.update(session.id, session.expires, field, value) === true;
  } catch {
    return false;
  }
}
