import "server-only";
import { mkdir, writeFile, unlink, readFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { imageSize } from "image-size";

/**
 * Image storage.
 * STORAGE_DRIVER=local     files go to ./storage/uploads and are served by /uploads/[...key]
 * STORAGE_DRIVER=supabase  files go to a public Supabase Storage bucket (use this on Vercel)
 * Secrets (service role key) stay on the server.
 */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };

export const LOCAL_DIR = path.join(process.cwd(), "storage", "uploads");

export type StoredImage = { url: string; storageKey: string; width: number; height: number; mimeType: string; sizeBytes: number };

/** Checks real file contents (not the browser-supplied type) and returns metadata. */
export function inspectImage(buf: Buffer) {
  try {
    const dim = imageSize(buf);
    const ext = dim.type === "jpg" || dim.type === "jpeg" ? "jpg" : dim.type ?? "";
    const mime = TYPES[ext];
    if (!mime || !dim.width || !dim.height) return null;
    return { ext, mime, width: dim.width, height: dim.height };
  } catch {
    return null;
  }
}

export async function storeImage(buf: Buffer): Promise<StoredImage> {
  const info = inspectImage(buf);
  if (!info) throw new Error("Unsupported image. Use JPG, PNG, WebP or GIF.");
  const now = new Date();
  const key = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${info.ext}`;

  if (process.env.STORAGE_DRIVER === "supabase") {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "media";
    const { error } = await supabase.storage.from(bucket).upload(key, buf, { contentType: info.mime, cacheControl: "31536000", upsert: false });
    if (error) throw new Error(`Upload failed: ${error.message}`);
    const { data } = supabase.storage.from(bucket).getPublicUrl(key);
    return { url: data.publicUrl, storageKey: `supabase:${key}`, width: info.width, height: info.height, mimeType: info.mime, sizeBytes: buf.length };
  }

  const file = path.join(LOCAL_DIR, key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, buf);
  return { url: `/uploads/${key}`, storageKey: `local:${key}`, width: info.width, height: info.height, mimeType: info.mime, sizeBytes: buf.length };
}

export async function removeImage(storageKey: string) {
  if (storageKey.startsWith("local:")) {
    const file = path.join(LOCAL_DIR, storageKey.slice(6));
    if (!file.startsWith(LOCAL_DIR)) return;
    await unlink(file).catch(() => {});
  } else if (storageKey.startsWith("supabase:")) {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
    await supabase.storage.from(process.env.SUPABASE_STORAGE_BUCKET || "media").remove([storageKey.slice(9)]);
  }
  // "external:" keys (seeded stock photos) have nothing to delete.
}

export async function readLocal(key: string) {
  const file = path.normalize(path.join(LOCAL_DIR, key));
  if (!file.startsWith(LOCAL_DIR + path.sep)) return null;
  const ext = path.extname(file).slice(1);
  const mime = TYPES[ext];
  if (!mime) return null;
  try {
    return { buf: await readFile(file), mime };
  } catch {
    return null;
  }
}
