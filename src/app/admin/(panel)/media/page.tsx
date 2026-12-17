import { listMedia } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/ui";
import { MediaGrid } from "@/components/admin/MediaGrid";

export const metadata = { title: "Media library" };
export const instant = false;

export default async function MediaPage() {
  const media = await listMedia();
  return (
    <>
      <PageHeader title="Media library" description="Every image uploaded for covers and articles. Add alt text so the site stays accessible." />
      <div className="px-5 py-8 lg:px-10">
        <MediaGrid items={media.map((m) => ({ id: m.id, url: m.url, alt: m.alt, width: m.width, height: m.height, sizeBytes: m.sizeBytes, uses: m._count.coverFor }))} />
      </div>
    </>
  );
}
