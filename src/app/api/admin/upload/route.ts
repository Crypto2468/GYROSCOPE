import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminForApi } from "@/lib/dal";
import { MAX_UPLOAD_BYTES, storeImage } from "@/lib/storage";

/** Image upload for the editor, cover picker and media library. Admins only. */
export async function POST(req: Request) {
  const user = await getAdminForApi();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "Images must be 5 MB or smaller." }, { status: 413 });

  const alt = String(form?.get("alt") ?? "").slice(0, 200);
  try {
    const stored = await storeImage(Buffer.from(await file.arrayBuffer()));
    const media = await db.media.create({
      data: { ...stored, alt, uploadedById: user.id },
      select: { id: true, url: true, alt: true, width: true, height: true },
    });
    return NextResponse.json(media, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed." }, { status: 400 });
  }
}
