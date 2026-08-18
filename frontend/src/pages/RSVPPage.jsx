import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { Check, X, AlertCircle, Users, CheckCircle, ClipboardList, Heart, ChevronDown, ChevronUp, UserCheck, UserX, Clock } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "../components/common/Badge";
import { StatCard } from "../components/common/StatCard";
import { PageHeader } from "../components/common/PageHeader";
import { SearchBar } from "../components/common/SearchBar";
import { Btn } from "../components/common/Btn";
import { formatDate } from "../utils/format";
import { guestService, weddingService, coupleService } from "../services/dataService";

const guestSideLabels = {
  BRIDE_FAMILY: "Bride's Family",
  GROOM_FAMILY: "Groom's Family",
  FRIENDS: "Friends",
  OFFICE: "Colleagues",
  VIP: "VIP",
  OTHERS: "Others",
};

const mapGuest = (g) => ({
  id: g.id,
  name: g.fullName,
  phone: g.phone,
  group: guestSideLabels[g.guestSide] || g.guestSide || "Others",
  rsvp: (g.responseStatus || "pending").toLowerCase(),
  meal: g.mealPreference || "-",
  responseDate: g.responseDate,
  weddingId: g.weddingId,
});

export default function RSVPPage() {
  const navigate = useNavigate();
  const [rsvps, setRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [weddingInfo, setWeddingInfo] = useState({});
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [guestRes, weddingRes, coupleRes] = await Promise.all([
          guestService.list({ limit: 100 }),
          weddingService.list({ limit: 20 }),
          coupleService.list({ limit: 20 }),
        ]);
        const info = {};
        (weddingRes.data.data || []).forEach(w => {
          info[w.id] = { title: w.title };
        });
        (coupleRes.data.data || []).forEach(c => {
          if (info[c.weddingId]) {
            info[c.weddingId].groomName = c.groomName;
            info[c.weddingId].brideName = c.brideName;
          }
        });
        setWeddingInfo(info);
        setExpanded({});
        setRsvps((guestRes.data.data || []).map(mapGuest));
      } catch {
        setRsvps([]);
        toast.error(err?.response?.data?.message || "Failed to load RSVPs");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const grouped = useMemo(() => {
    const q = search.toLowerCase().trim();
    const tokens = q ? q.split(/[\s&]+/).filter(Boolean) : [];
    const matchingWeddings = new Set();
    for (const [wid, info] of Object.entries(weddingInfo)) {
      const combined = ((info.title || "") + " " + (info.groomName || "") + " " + (info.brideName || "")).toLowerCase();
      if (tokens.length > 0 && tokens.every(t => combined.includes(t))) {
        matchingWeddings.add(wid);
      }
    }
    const groups = {};
    for (const r of rsvps) {
      if (activeTab !== "all" && r.rsvp !== activeTab) continue;
      const nameMatch = !q || r.name?.toLowerCase().includes(q);
      const weddingMatch = matchingWeddings.has(r.weddingId);
      if (nameMatch || weddingMatch) {
        if (!groups[r.weddingId]) groups[r.weddingId] = [];
        groups[r.weddingId].push(r);
      }
    }
    return groups;
  }, [rsvps, search, activeTab, weddingInfo]);

  const weddingOrder = useMemo(() =>
    Object.keys(grouped).sort((a, b) => (weddingInfo[a]?.title || "").localeCompare(weddingInfo[b]?.title || "")),
  [grouped, weddingInfo]);

  const stats = useMemo(() => ({
    total: rsvps.length,
    accepted: rsvps.filter(r => r.rsvp === "accepted").length,
    declined: rsvps.filter(r => r.rsvp === "declined").length,
    pending: rsvps.filter(r => r.rsvp === "pending").length,
  }), [rsvps]);

  const markAccepted = async (id) => {
    try {
      await guestService.update(id, { responseStatus: "ACCEPTED", responseDate: new Date().toISOString().split("T")[0] });
      setRsvps(rs => rs.map(r => r.id === id ? { ...r, rsvp: "accepted", responseDate: new Date().toISOString().split("T")[0] } : r));
      toast.success("Marked as accepted");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update RSVP");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="RSVP Management" sub="Track guest responses">
        <div className="flex gap-2">
          <Btn variant="secondary" size="sm"><ClipboardList size={14} /> Export</Btn>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Responses" value={String(stats.total)} icon="Users" color="bg-primary" />
        <StatCard label="Accepted" value={String(stats.accepted)} sub={stats.total ? `${Math.round(stats.accepted / stats.total * 100)}%` : "0%"} icon="CheckCircle" color="bg-emerald-500" />
        <StatCard label="Declined" value={String(stats.declined)} sub={stats.total ? `${Math.round(stats.declined / stats.total * 100)}%` : "0%"} icon="X" color="bg-destructive" />
        <StatCard label="Pending" value={String(stats.pending)} sub="Awaiting response" icon="AlertCircle" color="bg-amber-400" />
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search by name or couple..." /></div>
          <div className="flex rounded-lg border border-border overflow-hidden">
            {[
              { id: "all", label: "All" },
              { id: "accepted", label: "Accepted" },
              { id: "declined", label: "Declined" },
              { id: "pending", label: "Pending" },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === tab.id ? "bg-primary text-white" : "bg-card text-muted-foreground hover:bg-muted"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {weddingOrder.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No RSVPs found</div>
      ) : (
        <div className="space-y-4">
          {weddingOrder.map(wid => {
            const info = weddingInfo[wid] || { title: "Unknown", groomName: "", brideName: "" };
            const weddingRsvps = grouped[wid];
            const accepted = weddingRsvps.filter(r => r.rsvp === "accepted").length;
            const declined = weddingRsvps.filter(r => r.rsvp === "declined").length;
            const pendingCount = weddingRsvps.filter(r => r.rsvp === "pending").length;
            const isExpanded = expanded[wid] !== false;
            return (
              <div key={wid} className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
                <div className="p-5 pb-0">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Heart size={20} className="text-primary" />
                      </div>
                      <div>
                        {info.groomName && info.brideName ? (
                          <>
                            <h3 className="font-bold text-lg text-foreground">{info.groomName} <span className="text-muted-foreground font-light">&</span> {info.brideName}</h3>
                            <p className="text-sm text-muted-foreground">{info.title}</p>
                          </>
                        ) : (
                          <h3 className="font-bold text-lg text-foreground">{info.title}</h3>
                        )}
                      </div>
                    </div>
                    <button className="p-2 rounded-lg hover:bg-muted transition-colors" onClick={() => setExpanded(prev => ({ ...prev, [wid]: !prev[wid] }))}>
                      {isExpanded ? <ChevronUp size={18} className="text-muted-foreground" /> : <ChevronDown size={18} className="text-muted-foreground" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-4 mt-3 ml-[60px]">
                    <span className="flex items-center gap-1.5 text-sm"><Users size={14} className="text-primary" /> {weddingRsvps.length} responses</span>
                    <span className="flex items-center gap-1.5 text-sm"><UserCheck size={14} className="text-emerald-500" /> {accepted}</span>
                    <span className="flex items-center gap-1.5 text-sm"><UserX size={14} className="text-destructive" /> {declined}</span>
                    <span className="flex items-center gap-1.5 text-sm"><Clock size={14} className="text-amber-500" /> {pendingCount} pending</span>
                  </div>
                </div>
                {isExpanded && (
                  <div className="overflow-x-auto mt-3 border-t border-border">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/40">
                          {["Name", "Phone", "Group", "Status", "Meal", "Response Date", "Actions"].map(h => (
                            <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {weddingRsvps.map(r => (
                          <tr key={r.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                            <td className="px-4 py-3 font-medium text-foreground">{r.name}</td>
                            <td className="px-4 py-3 text-muted-foreground">{r.phone}</td>
                            <td className="px-4 py-3 text-muted-foreground">{r.group}</td>
                            <td className="px-4 py-3"><Badge status={r.rsvp === "accepted" ? "confirmed" : r.rsvp === "declined" ? "cancelled" : r.rsvp} /></td>
                            <td className="px-4 py-3">{r.meal}</td>
                            <td className="px-4 py-3 text-muted-foreground">{r.responseDate ? formatDate(r.responseDate) : "-"}</td>
                            <td className="px-4 py-3">
                              {r.rsvp === "pending" && (
                                <Btn variant="primary" size="sm" onClick={() => markAccepted(r.id)}>
                                  <Check size={12} /> Accept
                                </Btn>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {weddingRsvps.length === 0 && <p className="text-center py-6 text-muted-foreground text-sm">No RSVPs for this wedding</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
