import "server-only";

export function demoConfig() {
  const secret = process.env.COBRANOVA_DEMO_SESSION_SECRET;
  const seconds = process.env.COBRANOVA_DEMO_SESSION_SECONDS ?? "7200";
  const ttl = Number(seconds);

  if (
    process.env.COBRANOVA_MEMBERS_DEMO !== "1" ||
    !secret || !/^[a-f0-9]{64}$/i.test(secret) ||
    !/^[1-9][0-9]*$/.test(seconds) || ttl > 28_800
  ) return null;

  return {
    key: Buffer.from(secret, "hex"),
    ttl,
    loopbackHttp: process.env.COBRANOVA_DEMO_HTTP_LOOPBACK === "1",
  };
}
