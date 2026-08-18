import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Plus, Edit2, Trash2, Users, CheckCircle, X, AlertCircle, Heart, ChevronDown, ChevronUp, UserCheck, UserX, Clock } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "../components/common/Modal";
import { Badge } from "../components/common/Badge";
import { Pagination } from "../components/common/Pagination";
import { PageHeader } from "../components/common/PageHeader";
import { SearchBar } from "../components/common/SearchBar";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Btn } from "../components/common/Btn";
import { formatDate } from "../utils/format";
import { guestService, weddingService, coupleService, rsvpService } from "../services/dataService";
import { StatCard } from "../components/common/StatCard";

const PAGE_SIZE = 10;

const mapGuest = (g) => ({
  id: g.id,
  name: g.fullName || "",
  phone: g.phone || "",
  group: g.guestSide || "",
  meal: g.mealPreference || g.meal || "",
  vip: g.vip ?? false,
  weddingId: g.weddingId,
});

export default function GuestsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [rsvpFilter, setRsvpFilter] = useState("all");
  const [weddingFilter, setWeddingFilter] = useState(searchParams.get("weddingId") || "all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [rsvpStats, setRsvpStats] = useState({ accepted: 0, declined: 0, pending: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", group: "Groom's Family", rsvp: "pending", meal: "Veg", table: "", weddingId: "" });
  const [weddingInfo, setWeddingInfo] = useState({});
  const [expanded, setExpanded] = useState({});
  const searchTimer = useRef(null);

  const fetchData = async (p, q = search, wid = weddingFilter) => {
    const params = { page: p, limit: PAGE_SIZE };
    if (q) params.q = q;
    if (wid !== "all") params.weddingId = wid;
    try {
      const res = await guestService.list(params);
      const items = res.data.data || [];
      setGuests(items.map(mapGuest));
      setTotal(res.data.meta?.total ?? items.length);
      setTotalPages(res.data.meta?.totalPages ?? 1);
    } catch {
      setGuests([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const [weddingRes, coupleRes] = await Promise.all([
          weddingService.list({ limit: 100 }),
          coupleService.list({ limit: 100 }),
        ]);
        const info = {};
        (weddingRes.data.data || []).forEach(w => {
          info[w.id] = { title: w.title, guestCount: w.guestCount ?? w.expectedGuest ?? 0 };
        });
        (coupleRes.data.data || []).forEach(c => {
          if (info[c.weddingId]) {
            info[c.weddingId].groomName = c.groomName;
            info[c.weddingId].brideName = c.brideName;
          }
        });
        setWeddingInfo(info);
        setExpanded({});
      } catch {}
      fetchData(1);
    };
    init();
    Promise.all([
      rsvpService.list({ limit: 1, responseStatus: "ACCEPTED" }),
      rsvpService.list({ limit: 1, responseStatus: "DECLINED" }),
      rsvpService.list({ limit: 1, responseStatus: "PENDING" }),
      rsvpService.list({ limit: 1, responseStatus: "MAYBE" }),
    ]).then(([acc, dec, pend, maybe]) => {
      setRsvpStats({
        accepted: acc.data.meta?.total ?? 0,
        declined: dec.data.meta?.total ?? 0,
        pending: (pend.data.meta?.total ?? 0) + (maybe.data.meta?.total ?? 0),
      });
    }).catch(() => {});
  }, []);

  useEffect(() => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => { setPage(1); fetchData(1); }, 300);
    return () => clearTimeout(searchTimer.current);
  }, [search, weddingFilter]);

  const changePage = (p) => {
    setPage(p);
    fetchData(p);
  };

  const filtered = useMemo(() =>
    guests.filter(g => rsvpFilter === "all" || g.rsvp === rsvpFilter),
  [guests, rsvpFilter]);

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
    for (const g of filtered) {
      if (weddingFilter !== "all" && g.weddingId !== weddingFilter) continue;
      const nameMatch = !q || g.name?.toLowerCase().includes(q);
      const weddingMatch = matchingWeddings.has(g.weddingId);
      if (nameMatch || weddingMatch) {
        if (!groups[g.weddingId]) groups[g.weddingId] = [];
        groups[g.weddingId].push(g);
      }
    }
    return groups;
  }, [filtered, search, weddingFilter, weddingInfo]);

  const weddingOrder = useMemo(() =>
    Object.keys(grouped).sort((a, b) => (weddingInfo[a]?.title || "").localeCompare(weddingInfo[b]?.title || "")),
  [grouped, weddingInfo]);

  const totalStats = useMemo(() => ({
    total,
    accepted: rsvpStats.accepted,
    declined: rsvpStats.declined,
    pending: rsvpStats.pending,
  }), [total, rsvpStats]);

  const openAdd = (wid) => { setEditItem(null); setForm({ name: "", phone: "", group: "Groom's Family", meal: "Veg", table: "", vip: false, weddingId: wid || "" }); setShowModal(true); };
  const openEdit = (g) => { setEditItem(g); setForm({ name: g.name, phone: g.phone, group: g.group, meal: g.meal, table: g.table, vip: g.vip, weddingId: g.weddingId }); setShowModal(true); };

  const toApiPayload = (formData) => {
    const payload = {
      fullName: formData.name,
      phone: formData.phone || undefined,
      guestSide: formData.group,
      mealPreference: formData.meal,
      vip: formData.vip,
      weddingId: formData.weddingId || undefined,
    };
    return payload;
  };

  const save = async () => {
    if (!form.name) { toast.error("Name required"); return; }
    if (!form.weddingId) { toast.error("Select the wedding for this guest"); return; }
    const payload = toApiPayload(form);
    try {
      if (editItem) {
        await guestService.update(editItem.id, payload);
        toast.success("Guest updated!");
      } else {
        await guestService.create(payload);
        toast.success("Guest added!");
      }
      setShowModal(false);
      fetchData(page);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save guest");
    }
  };

  const del = async (id) => {
    try {
      await guestService.remove(id);
      toast.success("Guest removed.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove guest");
    }
    fetchData(page);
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
      <PageHeader title="Guest Management" sub={(weddingFilter !== "all" && weddingInfo[weddingFilter] ? `${weddingInfo[weddingFilter].title} — ` : "") + `${totalStats.total} guests · ${totalStats.pending} pending RSVP`}>
        <Btn variant="primary" onClick={() => openAdd(null)}><Plus size={15} /> Add Guest</Btn>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Guests" value={String(totalStats.total)} sub="All weddings" icon="Users" color="bg-primary" />
        <StatCard label="Accepted" value={String(totalStats.accepted)} sub={`${totalStats.total ? Math.round(totalStats.accepted / totalStats.total * 100) : 0}%`} icon="UserCheck" color="bg-emerald-500" />
        <StatCard label="Declined" value={String(totalStats.declined)} sub={`${totalStats.total ? Math.round(totalStats.declined / totalStats.total * 100) : 0}%`} icon="UserX" color="bg-destructive" />
        <StatCard label="Pending" value={String(totalStats.pending)} sub="Awaiting response" icon="Clock" color="bg-amber-400" />
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search guests..." /></div>
          <Select value={rsvpFilter} onChange={e => setRsvpFilter(e.target.value)} className="sm:w-32">
            <option value="all">All RSVPs</option>
            <option value="accepted">Accepted</option>
            <option value="declined">Declined</option>
            <option value="pending">Pending</option>
          </Select>
          <Select value={weddingFilter} onChange={e => setWeddingFilter(e.target.value)} className="sm:w-44">
            <option value="all">All Couples</option>
            {Object.entries(weddingInfo).map(([id, info]) => (
              <option key={id} value={id}>{info.title}</option>
            ))}
          </Select>
        </div>
      </div>

      {weddingOrder.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No guests found</div>
      ) : (
        <div className="space-y-4">
          {weddingOrder.map(wid => {
            const info = weddingInfo[wid] || { title: "Unknown", groomName: "", brideName: "" };
            const weddingGuests = grouped[wid];
            const accepted = weddingGuests.filter(g => g.rsvp === "accepted").length;
            const declined = weddingGuests.filter(g => g.rsvp === "declined").length;
            const pendingCount = weddingGuests.filter(g => g.rsvp === "pending").length;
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
                    <div className="flex items-center gap-2">
                      <Btn variant="secondary" size="sm" onClick={() => openAdd(wid)}><Plus size={12} /> Add Guest</Btn>
                      <button className="p-2 rounded-lg hover:bg-muted transition-colors" onClick={() => setExpanded(prev => ({ ...prev, [wid]: !prev[wid] }))}>
                        {isExpanded ? <ChevronUp size={18} className="text-muted-foreground" /> : <ChevronDown size={18} className="text-muted-foreground" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-3 ml-[60px]">
                    <span className="flex items-center gap-1.5 text-sm"><Users size={14} className="text-primary" /> {weddingGuests.length} guests</span>
                    <span className="flex items-center gap-1.5 text-sm"><UserCheck size={14} className="text-emerald-500" /> {accepted}</span>
                    <span className="flex items-center gap-1.5 text-sm"><UserX size={14} className="text-destructive" /> {declined}</span>
                    <span className="flex items-center gap-1.5 text-sm"><Clock size={14} className="text-amber-500" /> {pendingCount} pending</span>
                  </div>
                </div>
                {isExpanded && (
                  <div className="overflow-x-auto mt-3 border-t border-border">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/30">
                          {["Name", "Phone", "Group", "VIP", "Meal", "Actions"].map(h => (
                            <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {weddingGuests.map(g => (
                          <tr key={g.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                            <td className="px-4 py-2.5 font-medium text-foreground">{g.name}</td>
                            <td className="px-4 py-2.5 text-muted-foreground">{g.phone}</td>
                            <td className="px-4 py-2.5 text-muted-foreground">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-xs font-medium">{g.group.replace(/_/g, " ")}</span>
                            </td>
                            <td className="px-4 py-2.5"><Badge status={g.vip ? "vip" : "standard"} /></td>
                            <td className="px-4 py-2.5 text-muted-foreground">{g.meal}</td>
                            <td className="px-4 py-2.5">
                              <div className="flex items-center gap-1">
                                <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => openEdit(g)}><Edit2 size={14} className="text-muted-foreground" /></button>
                                <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => del(g.id)}><Trash2 size={14} className="text-destructive" /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {weddingGuests.length === 0 && <p className="text-center py-6 text-muted-foreground text-sm">No guests for this wedding yet</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} total={total} limit={PAGE_SIZE} onChange={changePage} className="mt-6" />

      {showModal && (
        <Modal title={editItem ? "Edit Guest" : "Add Guest"} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <FormField label="Wedding *">
              <Select value={form.weddingId} onChange={e => setForm({ ...form, weddingId: e.target.value })}>
                <option value="">Select wedding...</option>
                {Object.entries(weddingInfo).map(([id, info]) => (
                  <option key={id} value={id}>{info.title}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Name *"><Input placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Phone"><Input placeholder="98XXXXXXXX" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></FormField>
              <FormField label="Group"><Select value={form.group} onChange={e => setForm({ ...form, group: e.target.value })}>
                <option>Groom's Family</option><option>Bride's Family</option><option>Friends</option><option>Groom's Friends</option><option>Bride's Friends</option><option>Colleagues</option><option>Others</option>
              </Select></FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Meal Preference"><Select value={form.meal} onChange={e => setForm({ ...form, meal: e.target.value })}>
                <option>Veg</option><option>Non-Veg</option><option>Vegan</option>
              </Select></FormField>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground cursor-pointer">
                  <input type="checkbox" checked={form.vip} onChange={e => setForm({ ...form, vip: e.target.checked })} className="accent-primary" />
                  VIP Guest
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={save}>{editItem ? "Update" : "Add Guest"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
