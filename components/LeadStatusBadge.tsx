import clsx from "clsx";

const config: Record<string, { label: string; cls: string }> = {
  pending:   { label: "Čaka",      cls: "badge-warning" },
  approved:  { label: "Odobrena",  cls: "badge-info" },
  rejected:  { label: "Zavrnjena", cls: "badge-danger" },
  confirmed: { label: "Potrjena",  cls: "badge-info" },
  completed: { label: "Dokončana", cls: "badge-success" },
};

export default function LeadStatusBadge({ status }: { status: string }) {
  const c = config[status] ?? { label: status, cls: "badge-muted" };
  return <span className={clsx("badge", c.cls)}>{c.label}</span>;
}
