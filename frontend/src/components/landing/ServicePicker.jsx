import { useState } from "react";
import { Eye, X, Check, MapPin, Phone, Clock, Star, Store } from "lucide-react";

const fmtNpr = (v) => {
  const n = Number(v || 0);
  return "NPR " + n.toLocaleString("en-IN");
};

const groupByCategory = (vendors) => {
  const groups = {};
  for (const v of vendors) {
    const cat = v.category || "Other";
    (groups[cat] = groups[cat] || []).push(v);
  }
  return groups;
};

export function ServicePicker({ vendors, selectedVendorIds, onToggle }) {
  const [choose, setChoose] = useState("");
  const [details, setDetails] = useState(null);

  const vendorGroups = groupByCategory(vendors);
  const allSelected = vendors.filter((v) => selectedVendorIds.has(v.id));

  const handleSelect = (id) => {
    setChoose("");
    if (!id) return;
    const v = vendors.find((x) => x.id === id);
    if (v) setDetails(v);
  };

  const selectCls = "w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40";

  return (
    <div className="space-y-5">
      <div>
        <label className="text-sm font-medium text-foreground block mb-1.5">Choose a Service</label>
        <select value={choose} onChange={(e) => handleSelect(e.target.value)} className={selectCls}>
          <option value="">Select a service to see its details...</option>
          {Object.entries(vendorGroups).map(([cat, list]) => (
            <optgroup key={cat} label={cat}>
              {list.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.vendorName} — {Number(v.startingPrice) ? fmtNpr(v.startingPrice) : "On request"}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {allSelected.length > 0 && (
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
            Selected services ({allSelected.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {allSelected.map((v) => (
              <span key={v.id} className="inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/5 px-3 py-2 text-sm">
                <span className="text-foreground">{v.vendorName}</span>
                <span className="text-xs font-semibold text-primary">{fmtNpr(v.startingPrice)}</span>
                <button
                  type="button"
                  onClick={() => setDetails(v)}
                  className="p-0.5 rounded text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={`View ${v.vendorName} details`}
                >
                  <Eye size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => onToggle(v)}
                  className="p-0.5 rounded text-muted-foreground hover:text-red-600 transition-colors"
                  aria-label={`Remove ${v.vendorName}`}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {details && (
        <div className="rounded-xl border border-border p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-11 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                <Store size={18} className="text-primary" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-foreground truncate">{details.vendorName}</p>
                <p className="text-xs text-muted-foreground">{details.category}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDetails(null)}
              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Close service details"
            >
              <X size={15} />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-2 mt-4 text-sm">
            {Number(details.startingPrice) ? (
              <p className="flex items-center gap-2">
                <span className="text-muted-foreground">Starting rate:</span>
                <span className="font-semibold text-primary">{fmtNpr(details.startingPrice)}</span>
              </p>
            ) : null}
            {details.averageRating != null ? (
              <p className="flex items-center gap-2">
                <span className="text-muted-foreground">Rating:</span>
                <span className="flex items-center gap-1 font-medium text-amber-500">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  {Number(details.averageRating).toFixed(1)}
                </span>
              </p>
            ) : null}
            {details.address && (
              <p className="flex items-center gap-2 text-muted-foreground">
                <MapPin size={13} className="text-primary shrink-0" /> {details.address}
              </p>
            )}
            {details.phone && (
              <p className="flex items-center gap-2 text-muted-foreground">
                <Phone size={13} className="text-primary shrink-0" /> {details.phone}
              </p>
            )}
            {details.responseTime && (
              <p className="flex items-center gap-2 text-muted-foreground">
                <Clock size={13} className="text-primary shrink-0" /> Responds in {details.responseTime}
              </p>
            )}
          </div>

          {details.notes && <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{details.notes}</p>}

          <button
            type="button"
            onClick={() => onToggle(details)}
            className={"mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all " +
              (selectedVendorIds.has(details.id)
                ? "border border-border text-muted-foreground hover:bg-muted/50"
                : "bg-primary text-primary-foreground hover:opacity-90")}
          >
            {selectedVendorIds.has(details.id) ? <><X size={14} /> Remove from booking</> : <><Check size={14} /> Add to my booking</>}
          </button>
        </div>
      )}
    </div>
  );
}