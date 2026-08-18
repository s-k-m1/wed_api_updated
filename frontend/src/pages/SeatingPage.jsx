import { useState, useEffect, useMemo } from "react";
import { Users, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "../components/common/Badge";
import { PageHeader } from "../components/common/PageHeader";
import { SearchBar } from "../components/common/SearchBar";
import { seatingTableService, seatingAssignmentService, guestService, weddingService } from "../services/dataService";

const guestSideLabels = {
  BRIDE_FAMILY: "Bride's Family",
  GROOM_FAMILY: "Groom's Family",
  FRIENDS: "Friends",
  OFFICE: "Colleagues",
  VIP: "VIP",
  OTHERS: "Others",
};

export default function SeatingPage() {
  const [tables, setTables] = useState([]);
  const [guests, setGuests] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [selectedWeddingId, setSelectedWeddingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    weddingService.list({ limit: 100 })
      .then((res) => setWeddings(res.data.data || []))
      .catch(() => setWeddings([]));
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = selectedWeddingId ? { weddingId: selectedWeddingId } : {};
      const [tablesRes, guestsRes, assignmentsRes] = await Promise.all([
        seatingTableService.list({ ...params, limit: 100 }),
        guestService.list({ ...params, limit: 1000 }),
        seatingAssignmentService.list({ ...params, limit: 1000 }),
      ]);
      setTables((tablesRes.data.data || []).map((t) => ({
        id: t.id,
        label: t.tableName,
        capacity: t.capacity,
        weddingId: t.weddingId,
        type: (t.tableType || "regular").toLowerCase(),
        weddingTitle: t.weddingTitle,
      })));
      setGuests((guestsRes.data.data || []).map((g) => ({
        id: g.id,
        name: g.fullName,
        weddingId: g.weddingId,
        group: guestSideLabels[g.guestSide] || g.guestSide || "Others",
        vip: g.vip || false,
        meal: g.mealPreference || "-",
      })));
      setAssignments(assignmentsRes.data.data || []);
    } catch {
      setTables([]);
      setGuests([]);
      setAssignments([]);
      toast.error("Failed to load seating data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedWeddingId]);

  const guestNamesByTable = useMemo(() => {
    const map = {};
    assignments.forEach((a) => {
      if (!map[a.tableId]) map[a.tableId] = [];
      map[a.tableId].push(a.guestName || "Unknown");
    });
    return map;
  }, [assignments]);

  const assignedGuestIds = useMemo(() => {
    const ids = new Set();
    assignments.forEach((a) => ids.add(a.guestId));
    return ids;
  }, [assignments]);

  const unassignedGuests = useMemo(() =>
    guests.filter((g) => !assignedGuestIds.has(g.id)),
    [guests, assignedGuestIds]);

  const assignToTable = async (guestId, tableId) => {
    try {
      const res = await seatingAssignmentService.create({ guestId, tableId });
      setAssignments((as) => [...as, res.data.data]);
      toast.success("Guest assigned to table");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to assign guest");
    }
  };

  const removeFromTable = async (assignment) => {
    if (!confirm(`Remove ${assignment.guestName || "guest"} from table?`)) return;
    try {
      await seatingAssignmentService.remove(assignment.id);
      setAssignments((as) => as.filter((a) => a.id !== assignment.id));
      toast.success("Guest removed from table");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove guest");
    }
  };

  const weddingTitle = (id) => weddings.find((w) => w.id === id)?.title || "Unknown wedding";

  const tablesByWedding = {};
  tables.forEach((t) => {
    const key = t.weddingId || "none";
    if (!tablesByWedding[key]) tablesByWedding[key] = [];
    tablesByWedding[key].push(t);
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Seating Planner" sub="Arrange guests at tables">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="size-3 rounded bg-amber-200" /><span>VIP</span>
          <div className="size-3 rounded bg-secondary" /><span>Regular</span>
        </div>
      </PageHeader>

      <div className="bg-card rounded-2xl border border-border p-4 mb-6">
        <label className="text-xs font-medium text-muted-foreground block mb-1.5">Wedding</label>
        <select
          value={selectedWeddingId}
          onChange={(e) => { setSelectedWeddingId(e.target.value); setSelectedTable(null); }}
          className="w-full max-w-md rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        >
          <option value="">All weddings</option>
          {weddings.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          {Object.entries(tablesByWedding).map(([wid, weddingTables]) => (
            <div key={wid} className="mb-6">
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2" style={{ fontFamily: "Playfair Display, serif" }}>
                {weddingTitle(wid)}
                <span className="text-xs font-normal text-muted-foreground">{weddingTables.length} table{weddingTables.length > 1 ? "s" : ""}</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {weddingTables.map((t) => {
                  const names = guestNamesByTable[t.id] || [];
                  const count = names.length;
                  const pct = t.capacity ? Math.round((count / t.capacity) * 100) : 0;
                  return (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTable(t)}
                      className={`bg-card rounded-2xl border-2 p-4 cursor-pointer transition-all text-center ${selectedTable?.id === t.id ? "border-primary" : "border-border hover:border-primary/50"} ${t.type === "vip" ? "ring-2 ring-amber-200" : ""}`}
                    >
                      <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">{t.label}</p>
                      <div className="size-10 mx-auto rounded-xl bg-secondary flex items-center justify-center mb-2">
                        <Users size={18} className={t.type === "vip" ? "text-amber-600" : "text-primary"} />
                      </div>
                      <p className="text-lg font-bold text-foreground">{count}/{t.capacity || "∞"}</p>
                      <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${pct >= 100 ? "bg-destructive" : t.type === "vip" ? "bg-amber-400" : "bg-primary"}`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{count > 0 ? `${count} guest${count > 1 ? "s" : ""}` : "Empty"}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {tables.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Users size={40} className="mx-auto mb-3 opacity-40" />
              <p>No seating tables yet</p>
            </div>
          )}

          {selectedTable && (
            <div className="bg-card rounded-2xl border border-border p-5 mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>
                  {selectedTable.label} · <span className="text-sm text-muted-foreground font-normal">{(guestNamesByTable[selectedTable.id] || []).length}/{selectedTable.capacity || "∞"} guests</span>
                  <span className="text-xs text-muted-foreground font-normal block mt-0.5">{weddingTitle(selectedTable.weddingId)}</span>
                </h3>
                <Badge status={selectedTable.type === "vip" ? "high" : "medium"} />
              </div>
              {(guestNamesByTable[selectedTable.id] || []).length > 0 ? (
                <div className="space-y-2">
                  {assignments.filter((a) => a.tableId === selectedTable.id).map((a) => (
                    <div key={a.id} className="flex items-center justify-between bg-muted/40 rounded-xl px-4 py-2.5">
                      <span className="text-sm font-medium text-foreground">{a.guestName}</span>
                      <button onClick={() => removeFromTable(a)} className="text-xs text-destructive hover:underline">Remove</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground text-sm">No guests assigned yet</div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-foreground text-sm" style={{ fontFamily: "Playfair Display, serif" }}>Unassigned Guests</h3>
          <SearchBar value={search} onChange={setSearch} placeholder="Search guests..." />
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {unassignedGuests.filter((g) => g.name.toLowerCase().includes(search.toLowerCase())).map((g) => {
              const guestTables = tables.filter((t) => t.weddingId === g.weddingId && (!t.capacity || (guestNamesByTable[t.id] || []).length < t.capacity));
              return (
                <div key={g.id} className="bg-card rounded-xl border border-border p-3">
                  <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                    {g.name}
                    {g.vip && <Badge status="high" />}
                  </p>
                  <p className="text-xs text-muted-foreground">{g.group} · {g.meal}</p>
                  <p className="text-[11px] text-primary/80 mt-0.5">
                    <span className="size-1.5 inline-block rounded-full bg-amber-400 mr-1 align-middle" />
                    {weddingTitle(g.weddingId)}
                  </p>
                  {guestTables.length > 0 ? (
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {guestTables.slice(0, 4).map((t) => (
                        <button
                          key={t.id}
                          onClick={() => assignToTable(g.id, t.id)}
                          className="text-xs px-2 py-1 rounded-lg bg-secondary text-secondary-foreground hover:bg-accent transition-colors"
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground mt-2">No available tables for this wedding</p>
                  )}
                </div>
              );
            })}
            {unassignedGuests.filter((g) => g.name.toLowerCase().includes(search.toLowerCase())).length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">All guests assigned!</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}