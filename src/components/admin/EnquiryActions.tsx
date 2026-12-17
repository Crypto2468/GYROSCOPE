"use client";

/**
 * Status dropdown and delete button for one enquiry.
 */
import { useRouter } from "next/navigation";
import { deleteEnquiry, setEnquiryStatus } from "@/app/actions/admin";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { inputCls } from "@/components/admin/ui";

export function EnquiryActions({ id, status }: { id: string; status: "NEW" | "CONTACTED" | "CLOSED" }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="Status"
        defaultValue={status}
        className={`${inputCls} w-auto py-1.5`}
        onChange={async (e) => { await setEnquiryStatus(id, e.target.value as typeof status); router.refresh(); }}
      >
        <option value="NEW">New</option>
        <option value="CONTACTED">Contacted</option>
        <option value="CLOSED">Closed</option>
      </select>
      <ConfirmButton danger confirmLabel="Delete" className="text-[13px] text-danger-soft" onConfirm={async () => { await deleteEnquiry(id); router.refresh(); }}>
        Delete
      </ConfirmButton>
    </div>
  );
}
