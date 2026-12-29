import type { Dictionary } from "@/lib/dictionary";

type Status = keyof Dictionary["status"];

export const statusStyles: Record<Status, string> = {
  review: "border-gold bg-[#fbf6ee] text-gold-deep",
  approved: "border-[#2f6b45] bg-[#eef6f0] text-[#24543a]",
  rejected: "border-danger bg-white text-danger",
  pending: "border-gold bg-[#fbf6ee] text-gold-deep",
  received: "border-[#2f6b45] bg-[#eef6f0] text-[#24543a]",
};

export function StatusBadge({ status, d }: { status: Status; d: Dictionary }) {
  return (
    <p role="status" className={`inline-block rounded-md border px-4 py-1 font-bold ${statusStyles[status]}`}>
      {d.status[status]}
    </p>
  );
}
