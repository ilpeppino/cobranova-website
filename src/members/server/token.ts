import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

function signature(scope: string, payload: string, key: Buffer) {
  return createHmac("sha256", key).update(scope + ":" + payload).digest();
}

export function issueToken(scope: string, key: Buffer, ttl: number) {
  const id = randomBytes(24).toString("hex");
  const expires = Date.now() + ttl * 1000;
  const payload = id + "." + expires;
  return { id, expires, cookie: payload + "." + signature(scope, payload, key).toString("hex") };
}

export function verifyToken(scope: string, token: string | undefined, key: Buffer) {
  if (!token || !/^[a-f0-9]{48}\.[0-9]{13}\.[a-f0-9]{64}$/.test(token)) return null;
  const [id, expiration, mac] = token.split(".");
  if (!timingSafeEqual(signature(scope, id + "." + expiration, key), Buffer.from(mac, "hex"))) return null;
  const expires = Number(expiration);
  return expires > Date.now() ? { id, expires } : null;
}
