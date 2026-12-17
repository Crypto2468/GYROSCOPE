/**
 * TEAM (/admin/team) — who can sign in to the admin. Owners can add or remove
 * admins; everyone can change their own password here.
 */
import { listTeam } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/dal";
import { PageHeader } from "@/components/admin/ui";
import { TeamManager } from "@/components/admin/TeamManager";

export const metadata = { title: "Team" };
export const instant = false;

export default async function TeamPage() {
  const [me, team] = await Promise.all([requireAdmin(), listTeam()]);
  return (
    <>
      <PageHeader title="Team" description="People who can sign in to this admin. There is no public sign-up." />
      <div className="px-5 py-8 lg:px-10">
        <TeamManager members={team} meId={me.id} isOwner={me.role === "OWNER"} />
      </div>
    </>
  );
}
