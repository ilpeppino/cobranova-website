import "server-only";

import { membersOnly } from "../deployment";
import { isRole, type Role } from "../routes";

export type Availability = "available" | "unavailable";
export type Attendance = "present" | "absent";
export type ResponseField = `availability:${string}` | `attendance:${string}`;
export type ResponseValue = Attendance | Availability;

type Grant = { kind: "board"; expires: number };
type Demo = { kind: "demo"; expires: number; role: Role; grant: string | null; responses: Record<string, ResponseValue> };
type StoredRecord = Grant | Demo;

interface PortalStore {
  read(id: string): Promise<StoredRecord | null>;
  create(id: string, record: StoredRecord): Promise<boolean>;
  revoke(id: string): Promise<void>;
  update(id: string, expires: number, field: ResponseField, value: ResponseValue): Promise<boolean>;
  attempt(key: string, seconds: number): Promise<number>;
}

export function recordId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{48}$/.test(value);
}

function responseEntry(field: string, value: unknown): value is ResponseValue {
  if (!/^(availability|attendance):[a-z0-9-]{1,40}\/[a-z0-9-]{1,40}$/.test(field)) return false;
  return field.startsWith("availability:")
    ? value === "available" || value === "unavailable"
    : value === "present" || value === "absent";
}

function decode(value: unknown): StoredRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { kind, expires, role, grant, responses } = value as Record<string, unknown>;
  if (typeof expires !== "number" || !Number.isSafeInteger(expires) || expires <= Date.now()) return null;
  if (kind === "board") return { kind, expires };
  if (kind !== "demo" || !isRole(role) || (grant !== null && !recordId(grant))
    || !responses || typeof responses !== "object" || Array.isArray(responses)) return null;
  const validated: Demo["responses"] = {};
  for (const [field, answer] of Object.entries(responses)) {
    if (!responseEntry(field, answer)) return null;
    validated[field] = answer;
  }
  return { kind, expires, role, grant, responses: validated };
}

const runtime = globalThis as typeof globalThis & { cobranovaPortalRecords?: Map<string, StoredRecord> };
const records = runtime.cobranovaPortalRecords ??= new Map();
const memory: PortalStore = {
  async read(id) { return decode(records.get(id)); },
  async create(id, record) {
    for (const [key, existing] of records) {
      if (existing.expires <= Date.now()) records.delete(key);
    }
    if (records.size >= 256 || records.has(id)) return false;
    records.set(id, record);
    return true;
  },
  async revoke(id) { records.delete(id); },
  async update(id, expires, field, value) {
    const record = records.get(id);
    if (record?.kind !== "demo" || record.expires !== expires || expires <= Date.now() || !responseEntry(field, value)) return false;
    record.responses[field] = value;
    return true;
  },
  async attempt() { throw new Error("Board access requires Redis"); },
};

const updateResponse = `
local raw = redis.call('GET', KEYS[1])
if not raw then return 0 end
local record = cjson.decode(raw)
if record.kind ~= 'demo' or record.expires ~= tonumber(ARGV[1]) then return 0 end
record.responses[ARGV[2]] = ARGV[3]
return redis.call('SET', KEYS[1], cjson.encode(record), 'XX', 'KEEPTTL') and 1 or 0
`;

const countAttempt = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
return count
`;

export function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const prefix = process.env.COBRANOVA_REDIS_NAMESPACE ?? "cobranova-review";
  if (!url || !token?.trim() || !/^[a-z0-9-]{1,50}$/.test(prefix)) return null;
  try {
    const endpoint = new URL(url);
    if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password
      || endpoint.pathname !== "/" || endpoint.search || endpoint.hash) return null;
    return { endpoint, token, prefix: prefix + ":v1:" };
  } catch {
    return null;
  }
}

function redisStore({ endpoint, token, prefix }: NonNullable<ReturnType<typeof redisConfig>>): PortalStore {
  async function command(...args: (string | number)[]) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify(args),
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(3_000),
      });
      if (response.ok) {
        const payload = await response.json() as { result?: unknown; error?: unknown };
        if (payload && !payload.error && Object.hasOwn(payload, "result")) return payload.result;
      }
    } catch {
      // The public error contains no endpoint, command, credential or response.
    }
    throw new Error("Portal storage unavailable");
  }

  const key = (id: string) => prefix + "record:" + id;
  return {
    async read(id) {
      const value = await command("GET", key(id));
      return typeof value === "string" ? decode(JSON.parse(value)) : null;
    },
    async create(id, record) {
      return await command("SET", key(id), JSON.stringify(record), "PXAT", record.expires, "NX") === "OK";
    },
    async revoke(id) {
      const result = await command("DEL", key(id));
      if (result !== 0 && result !== 1) throw new Error("Portal revocation unavailable");
    },
    async update(id, expires, field, value) {
      return responseEntry(field, value) && await command("EVAL", updateResponse, 1, key(id), expires, field, value) === 1;
    },
    async attempt(id, seconds) {
      const count = await command("EVAL", countAttempt, 1, prefix + "attempt:" + id, seconds);
      if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 1) throw new Error("Portal rate limit unavailable");
      return count;
    },
  };
}

export function portalStore() {
  const mode = process.env.COBRANOVA_SESSION_STORE;
  if (!membersOnly() && (mode === "memory" || !mode)) return memory;
  if (mode !== "redis") return null;
  const config = redisConfig();
  return config && redisStore(config);
}
