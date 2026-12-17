"use client";

/**
 * Team list, "Add an admin" form (owners only) and "Change your password".
 */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createTeamMember, removeTeamMember } from "@/app/actions/admin";
import { authClient } from "@/lib/auth-client";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { useToast } from "@/components/admin/Toast";
import { FieldError, fmt, inputCls, labelCls } from "@/components/admin/ui";

type Member = { id: string; name: string; email: string; role: "OWNER" | "EDITOR"; createdAt: Date };

export function TeamManager({ members, meId, isOwner }: { members: Member[]; meId: string; isOwner: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    start(async () => {
      const r = await createTeamMember({
        name: String(fd.get("name")),
        email: String(fd.get("email")),
        password: String(fd.get("password")),
        role: fd.get("role") === "OWNER" ? "OWNER" : "EDITOR",
      });
      if (!r.ok) return setErrors(r.errors);
      setErrors({});
      form.reset();
      toast(r.message ?? "Added.");
      router.refresh();
    });
  }

  async function changePw(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const next = String(fd.get("newPassword"));
    if (next.length < 10) return setPwErr("New password must be at least 10 characters.");
    const { error } = await authClient.changePassword({ currentPassword: String(fd.get("currentPassword")), newPassword: next, revokeOtherSessions: true });
    if (error) return setPwErr(error.message ?? "Could not change password.");
    setPwErr(null);
    form.reset();
    toast("Password changed. Other sessions were signed out.");
  }

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1fr_380px]">
      <ul className="divide-y divide-graphite border border-graphite bg-carbon">
        {members.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{m.name} {m.id === meId && <span className="text-[12px] text-steel">(you)</span>}</p>
              <p className="text-[13px] text-ash">{m.email} · added {fmt(m.createdAt)}</p>
            </div>
            <span className="border border-graphite px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ash">{m.role === "OWNER" ? "Owner" : "Editor"}</span>
            {isOwner && m.id !== meId && (
              <ConfirmButton danger confirmLabel="Remove" className="text-[13px] text-danger-soft" onConfirm={async () => {
                const r = await removeTeamMember(m.id);
                toast(r.ok ? r.message ?? "Removed." : r.errors.form, r.ok ? "ok" : "error");
                router.refresh();
              }}>Remove</ConfirmButton>
            )}
          </li>
        ))}
      </ul>
      <div className="space-y-6">
        {isOwner ? (
          <form onSubmit={add} className="space-y-4 border border-graphite bg-carbon p-5" noValidate>
            <h2 className="label-mono text-steel">Add an admin</h2>
            <p className="text-[13px] text-steel">Share the password with them privately. They can change it here after signing in.</p>
            {(["name", "email", "password"] as const).map((f) => (
              <div key={f}>
                <label htmlFor={`tm-${f}`} className={labelCls}>{f === "password" ? "Temporary password (10+ characters)" : f}</label>
                <input id={`tm-${f}`} name={f} type={f === "password" ? "password" : f === "email" ? "email" : "text"} autoComplete={f === "password" ? "new-password" : "off"} className={inputCls} aria-invalid={!!errors[f] || undefined} />
                <FieldError id={`tm-${f}-err`} msg={errors[f]} />
              </div>
            ))}
            <div>
              <label htmlFor="tm-role" className={labelCls}>Role</label>
              <select id="tm-role" name="role" className={inputCls} defaultValue="EDITOR">
                <option value="EDITOR">Editor: manages articles, media, categories, enquiries</option>
                <option value="OWNER">Owner: everything, plus managing admins</option>
              </select>
            </div>
            {errors.form && <p className="text-[13px] text-danger-soft">{errors.form}</p>}
            <button disabled={pending} className="bg-volt px-4 py-2.5 text-[14px] font-medium text-carbon">Add admin</button>
          </form>
        ) : (
          <p className="border border-graphite p-5 text-[14px] text-steel">Only owners can add or remove admins.</p>
        )}
        <form onSubmit={changePw} className="space-y-4 border border-graphite bg-carbon p-5" noValidate>
          <h2 className="label-mono text-steel">Change your password</h2>
          <div>
            <label htmlFor="cur-pw" className={labelCls}>Current password</label>
            <input id="cur-pw" name="currentPassword" type="password" autoComplete="current-password" className={inputCls} />
          </div>
          <div>
            <label htmlFor="new-pw" className={labelCls}>New password</label>
            <input id="new-pw" name="newPassword" type="password" autoComplete="new-password" className={inputCls} />
          </div>
          {pwErr && <p className="text-[13px] text-danger-soft">{pwErr}</p>}
          <button className="border border-graphite px-4 py-2.5 text-[14px] hover:border-steel">Change password</button>
        </form>
      </div>
    </div>
  );
}
