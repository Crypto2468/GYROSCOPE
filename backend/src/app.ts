/**
 * APP — turns HTTP requests into route calls: security headers, CORS, routing,
 * error handling and request logging. Built from injected dependencies so it
 * can be tested without a network.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { blogRoutes } from "./blog/routes.js";
import type { Config } from "./config.js";
import type { Db } from "./db/supabase.js";
import { formRoutes } from "./forms/routes.js";
import type { FormsStore } from "./forms/store.js";
import { corsHeaders } from "./http/cors.js";
import { HttpError } from "./http/errors.js";
import { matchRoute, readJson, type Route } from "./http/router.js";
import { createRateLimiter } from "./lib/rate-limit.js";
import { logger as defaultLogger, type Logger } from "./lib/logger.js";

export type AppDeps = { config: Pick<Config, "allowedOrigins" | "trustProxy">; db: Db; forms: FormsStore; logger?: Logger };

export function createApp({ config, db, forms, logger = defaultLogger }: AppDeps) {
  const limiter = createRateLimiter();
  const startedAt = Date.now();

  const routes: Route[] = [
    {
      method: "GET",
      path: "/health",
      handler: async () => ({ body: { status: "ok", uptimeSeconds: Math.round((Date.now() - startedAt) / 1000) }, headers: { "Cache-Control": "no-store" } }),
    },
    ...blogRoutes(db),
    ...formRoutes(forms, limiter),
  ];

  return async function handle(req: IncomingMessage, res: ServerResponse) {
    const started = Date.now();
    const url = new URL(req.url ?? "/", "http://localhost");
    const method = req.method ?? "GET";
    const origin = typeof req.headers.origin === "string" ? req.headers.origin : undefined;
    let status = 500;

    const send = (code: number, body?: unknown, extra: Record<string, string> = {}) => {
      status = code;
      const payload = body === undefined ? "" : JSON.stringify(body);
      res.writeHead(code, {
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
        "Cross-Origin-Resource-Policy": "same-site",
        ...(payload ? { "Content-Type": "application/json; charset=utf-8" } : {}),
        ...corsHeaders(origin, config.allowedOrigins),
        ...extra,
      });
      res.end(payload);
    };

    try {
      if (method === "OPTIONS") {
        // Browsers send this "preflight" first. Only allowed origins get CORS headers back.
        return send(204);
      }
      const { route, params, pathMatched } = matchRoute(routes, method, url.pathname);
      if (!route) {
        return send(pathMatched ? 405 : 404, { error: pathMatched ? "Method not allowed." : "Not found." });
      }

      const auth = req.headers.authorization;
      const forwarded = typeof req.headers["x-forwarded-for"] === "string" ? req.headers["x-forwarded-for"].split(",")[0].trim() : "";
      const reply = await route.handler({
        req,
        params,
        query: url.searchParams,
        token: auth?.startsWith("Bearer ") ? auth.slice(7).trim() || null : null,
        clientKey: (config.trustProxy && forwarded) || req.socket.remoteAddress || "unknown",
        log: logger,
        json: () => readJson(req),
      });
      send(reply.status ?? 200, reply.status === 204 ? undefined : reply.body, reply.headers);
    } catch (err) {
      if (err instanceof HttpError) {
        send(err.status, { error: err.message, ...(err.fieldErrors ? { errors: err.fieldErrors } : {}) });
      } else {
        // Details go to the log only; the caller gets a generic message.
        logger.error("unhandled error", err, { method, path: url.pathname });
        send(500, { error: "Something went wrong on our side. Please try again." });
      }
    } finally {
      logger.info("request", { method, path: url.pathname, status, ms: Date.now() - started });
    }
  };
}
