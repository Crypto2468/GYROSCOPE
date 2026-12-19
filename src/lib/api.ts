import "server-only";

/**
 * BACKEND CLIENT — the website talks to the backend API only through this file.
 * BACKEND_API_URL points at the backend (http://localhost:4000 in development,
 * your deployed API in production). The backend is a separate service, so it
 * can be hosted anywhere. Runs on the server only: tokens never reach the browser's JavaScript.
 */
const BASE = (process.env.BACKEND_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
  }
}

type Options = { method?: "GET" | "POST" | "PUT" | "DELETE"; token?: string; body?: unknown; clientIp?: string };

export async function api<T>(path: string, { method = "GET", token, body, clientIp }: Options = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(clientIp ? { "X-Forwarded-For": clientIp } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ApiError(503, "The content service is unavailable right now.");
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? "Request failed.", data?.errors);
  return data as T;
}
