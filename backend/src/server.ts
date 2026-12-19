/**
 * SERVER — starts the API. Reads configuration from environment variables,
 * listens on PORT, and shuts down cleanly on SIGTERM/SIGINT (so deploys don't
 * cut requests off).
 */
import { createServer } from "node:http";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { createDb } from "./db/supabase.js";
import { createFormsStore } from "./forms/store.js";
import { logger } from "./lib/logger.js";

let config;
try {
  config = loadConfig();
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}

const forms = createFormsStore(config.formsDatabaseUrl);
const server = createServer(createApp({ config, db: createDb(config), forms }));
server.requestTimeout = 30_000;
server.listen(config.port, () => logger.info("api listening", { port: config.port, env: config.env, corsOrigins: config.allowedOrigins }));

function shutdown(signal: string) {
  logger.info("shutting down", { signal });
  server.close(() => void forms.close().finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (err) => logger.error("unhandled rejection", err));
