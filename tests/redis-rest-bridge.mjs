import { execFile, spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:https";
import { promisify } from "node:util";

const execute = promisify(execFile);
const redisPort = 3130;
const redis = spawn(process.env.COBRANOVA_TEST_REDIS_SERVER || "redis-server", [
  "--bind", "127.0.0.1", "--port", String(redisPort), "--save", "", "--appendonly", "no", "--protected-mode", "yes",
], { stdio: "inherit" });

const server = createServer({
  key: readFileSync(process.env.TEST_REDIS_TLS_KEY),
  cert: readFileSync(process.env.TEST_REDIS_TLS_CERT),
}, async (req, res) => {
  if (req.url === "/ready") {
    try {
      await execute(process.env.COBRANOVA_TEST_REDIS_CLI || "redis-cli", ["-p", String(redisPort), "PING"]);
      return res.end("ready");
    } catch {
      res.statusCode = 503;
      return res.end();
    }
  }
  if (req.method !== "POST" || req.headers.authorization !== "Bearer " + process.env.UPSTASH_REDIS_REST_TOKEN) {
    res.statusCode = 401;
    return res.end();
  }
  res.setHeader("Content-Type", "application/json");
  try {
    let body = "";
    for await (const chunk of req) body += chunk;
    const args = JSON.parse(body);
    if (!Array.isArray(args) || !["GET", "SET", "DEL", "EVAL"].includes(args[0])) throw new Error("Unsupported test command");
    const { stdout } = await execute(process.env.COBRANOVA_TEST_REDIS_CLI || "redis-cli", [
      "-e", "--json", "-p", String(redisPort), ...args.map(String),
    ]);
    return res.end(JSON.stringify({ result: JSON.parse(stdout) }));
  } catch {
    res.statusCode = 500;
    return res.end(JSON.stringify({ error: "Local Redis command failed" }));
  }
});

redis.once("exit", (code) => process.exit(code ?? 1));
redis.once("error", (error) => { throw error; });
server.listen(3131, "127.0.0.1");
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => redis.kill("SIGTERM"));
