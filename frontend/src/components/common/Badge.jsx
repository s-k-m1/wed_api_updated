const map = {
  confirmed: "bg-emerald-100 text-emerald-700",
  planning: "bg-blue-100 text-blue-700",
  completed: "bg-gray-100 text-gray-600",
  cancelled: "bg-red-100 text-red-600",
  accepted: "bg-emerald-100 text-emerald-700",
  declined: "bg-red-100 text-red-600",
  pending: "bg-amber-100 text-amber-700",
  booked: "bg-emerald-100 text-emerald-700",
  contacted: "bg-blue-100 text-blue-700",
  available: "bg-gray-100 text-gray-600",
  paid: "bg-emerald-100 text-emerald-700",
  partial: "bg-amber-100 text-amber-700",
  unpaid: "bg-red-100 text-red-600",
  high: "bg-red-100 text-red-600",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-blue-100 text-blue-700",
  todo: "bg-gray-100 text-gray-600",
  inprogress: "bg-blue-100 text-blue-700",
  done: "bg-emerald-100 text-emerald-700",
};

export function Badge({ status }) {
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${map[status] || "bg-muted text-muted-foreground"}`}>
      {status}
    </span>
  );
}
