import "server-only";

import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { membersOnly } from "../deployment";
import { issueToken, verifyToken } from "./token";
import { portalStore } from "./storage";

export const boardCookie = "__Host-cobranova_review";
const scope = "board-review";

export function boardConfig() {
  const password = process.env.COBRANOVA_BOARD_PASSWORD;
  const secret = process.env.COBRANOVA_BOARD_COOKIE_SECRET;
  const seconds = process.env.COBRANOVA_BOARD_SESSION_SECONDS ?? "28800";
  const ttl = Number(seconds);
  if (!membersOnly() || !password || password.length < 20 || password.length > 256
    || !secret || !/^[a-f0-9]{64}$/i.test(secret) || !/^[1-9][0-9]*$/.test(seconds) || ttl > 28_800) return null;
  // Password rotation invalidates every existing review cookie.
  const key = createHmac("sha256", Buffer.from(secret, "hex")).update(scope + ":" + password).digest();
  return { key, password, ttl };
}

export const readBoard = cache(async () => {
  const config = boardConfig();
  const store = portalStore();
  if (!config || !store) return null;
  const token = verifyToken(scope, (await cookies()).get(boardCookie)?.value, config.key);
  if (!token) return null;
  try {
    const record = await store.read(token.id);
    return record?.kind === "board" && record.expires === token.expires ? token : null;
  } catch {
    return null;
  }
});

export async function unlockBoard(password: unknown) {
  const config = boardConfig();
  const store = portalStore();
  if (!config || !store) return "unavailable";
  const ip = process.env.VERCEL === "1" ? (await headers()).get("x-forwarded-for")?.trim() : undefined;
  const bucket = createHmac("sha256", config.key).update(ip && isIP(ip) ? ip : "shared").digest("hex");
  const digest = (value: string) => createHash("sha256").update(value).digest();

  try {
    if (await store.attempt(bucket, 600) > 10 || await store.attempt("global", 600) > 100) return "limited";
    if (typeof password !== "string" || password.length > 256
      || !timingSafeEqual(digest(password), digest(config.password))) return "invalid";
    const jar = await cookies();
    const previous = verifyToken(scope, jar.get(boardCookie)?.value, config.key);
    if (previous) await store.revoke(previous.id);
    const token = issueToken(scope, config.key, config.ttl);
    if (!(await store.create(token.id, { kind: "board", expires: token.expires }))) return "unavailable";
    jar.set(boardCookie, token.cookie, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: config.ttl });
    return "granted";
  } catch {
    return "unavailable";
  }
}

export async function lockBoard() {
  const jar = await cookies();
  const config = boardConfig();
  const token = config && verifyToken(scope, jar.get(boardCookie)?.value, config.key);
  if (token) {
    const store = portalStore();
    if (!store) throw new Error("Portal revocation unavailable");
    await store.revoke(token.id);
  }
  if (jar.has(boardCookie)) jar.set(boardCookie, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
}
