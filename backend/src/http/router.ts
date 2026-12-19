/** A tiny router: method + path pattern (":name" captures a segment) → handler. */
import type { IncomingMessage } from "node:http";
import type { Logger } from "../lib/logger.js";
import { HttpError, badRequest } from "./errors.js";

export type Reply = { status?: number; body?: unknown; headers?: Record<string, string> };

export type Ctx = {
  req: IncomingMessage;
  params: Record<string, string>;
  query: URLSearchParams;
  /** Bearer token from the Authorization header, if any. */
  token: string | null;
  /** Visitor address, for rate limiting. */
  clientKey: string;
  log: Logger;
  /** Reads and parses the JSON request body (max 1 MB). */
  json(): Promise<unknown>;
};

export type Route = {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  handler: (ctx: Ctx) => Promise<Reply>;
};

export function matchRoute(routes: Route[], method: string, pathname: string) {
  let pathMatched = false;
  for (const r of routes) {
    const params = matchPath(r.path, pathname);
    if (!params) continue;
    pathMatched = true;
    if (r.method === method) return { route: r, params };
  }
  return { route: null, params: {}, pathMatched };
}

function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  const a = pattern.split("/");
  const b = pathname.replace(/\/+$/, "").split("/");
  if (a.length !== b.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(":")) {
      try {
        params[a[i].slice(1)] = decodeURIComponent(b[i]);
      } catch {
        return null;
      }
    } else if (a[i] !== b[i]) return null;
  }
  return params;
}

export const MAX_BODY_BYTES = 1_000_000;

export async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "Request body is too large.");
    chunks.push(chunk as Buffer);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw badRequest("Request body must be valid JSON.");
  }
}
