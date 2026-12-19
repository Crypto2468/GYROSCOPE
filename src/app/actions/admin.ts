"use server";

/**
 * ADMIN BLOG ACTIONS (server actions) — thin wrappers around the backend API.
 * Each checks the owner's session, forwards the access token to the backend
 * (which verifies it and applies the rules), then refreshes the public pages
 * with updateTag("posts") so changes show immediately.
 */
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { ApiError, api } from "@/lib/api";
import type { AdminPost, PostPayload } from "@/lib/api-types";
import { requireAdmin } from "@/lib/dal";

type Fail = { ok: false; errors: Record<string, string> };
type Ok = { ok: true; message: string };

function toFail(e: unknown): Fail {
  if (e instanceof ApiError) {
    if (e.status === 401 || e.status === 403) redirect("/admin/login");
    return { ok: false, errors: { ...(e.fieldErrors ?? {}), form: e.fieldErrors ? "Check the highlighted fields." : e.message } };
  }
  console.error("admin action failed", e);
  return { ok: false, errors: { form: "Something went wrong. Please try again." } };
}

export async function savePost(
  id: string | undefined,
  payload: PostPayload,
): Promise<{ ok: true; id: string; status: AdminPost["status"]; message: string } | Fail> {
  const { token } = await requireAdmin();
  try {
    const post = await api<AdminPost>(id ? `/api/admin/posts/${id}` : "/api/admin/posts", { method: id ? "PUT" : "POST", token, body: payload });
    updateTag("posts");
    return { ok: true, id: post.id, status: post.status, message: payload.intent === "publish" ? "Article published." : "Draft saved." };
  } catch (e) {
    return toFail(e);
  }
}

async function setStatus(id: string, status: "draft" | "published", message: string): Promise<Ok | Fail> {
  const { token } = await requireAdmin();
  try {
    await api(`/api/admin/posts/${id}/status`, { method: "POST", token, body: { status } });
    updateTag("posts");
    return { ok: true, message };
  } catch (e) {
    return toFail(e);
  }
}

export async function publishPost(id: string): Promise<Ok | Fail> {
  return setStatus(id, "published", "Article published.");
}

export async function unpublishPost(id: string): Promise<Ok | Fail> {
  return setStatus(id, "draft", "Moved back to drafts.");
}

export async function deletePost(id: string): Promise<Ok | Fail> {
  const { token } = await requireAdmin();
  try {
    await api(`/api/admin/posts/${id}`, { method: "DELETE", token });
    updateTag("posts");
    return { ok: true, message: "Article deleted." };
  } catch (e) {
    return toFail(e);
  }
}
