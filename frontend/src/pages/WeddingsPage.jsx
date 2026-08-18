import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router";
import { Plus, ChevronLeft, Eye, Edit2, Trash2, Heart, Check, FileText } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "../components/common/Modal";
import { Badge } from "../components/common/Badge";
import { StatCard } from "../components/common/StatCard";
import { Pagination } from "../components/common/Pagination";
import { PageHeader } from "../components/common/PageHeader";
import { SearchBar } from "../components/common/SearchBar";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Textarea } from "../components/common/Textarea";
import { Btn } from "../components/common/Btn";
import { fmt, formatDate } from "../utils/format";
import { weddingService, reportService } from "../services/dataService";
import { useAuth } from "../context/AuthContext";

const PAGE_SIZE = 10;
const timelineSteps = ["Venue Booked", "Catering Confirmed", "Invitations Sent", "Vendor Contracts Signed", "Final Guest Count"];

const mapWedding = (w) => ({
  id: w.id,
  couple: w.title || "",
  date: w.weddingDate || "",
  venue: w.venueName || (w.venue?.venueName) || "",
  status: (w.status || "planning").toLowerCase(),
  budget: w.budget || 0,
  guests: w.guestCount ?? w.expectedGuest ?? 0,
  progress: w.progressPercentage ?? 0,
});

const reportTypes = ["WEDDING_SUMMARY", "BUDGET_SUMMARY", "GUEST_SUMMARY", "RSVP_SUMMARY", "VENDOR_SUMMARY", "EXPENSE_SUMMARY"];

export default function WeddingsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [weddings, setWeddings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, confirmed: 0, planning: 0, completed: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [form, setForm] = useState({ couple: "", date: "", venue: "", status: "planning", budget: "", guests: "" });
  const searchTimer = useRef(null);

  const fetchData = async (p, q = search, status = statusFilter) => {
    const params = { page: p, limit: PAGE_SIZE };
    if (q) params.q = q;
    if (status !== "all") params.status = status.toUpperCase();
    try {
      const res = await weddingService.list(params);
      const items = res.data.data || [];
      setWeddings(items.map(mapWedding));
      setTotal(res.data.meta?.total ?? items.length);
      setTotalPages(res.data.meta?.totalPages ?? 1);
    } catch {
      setWeddings([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(1);
  }, []);

  useEffect(() => {
    Promise.all([
      weddingService.list({ limit: 1 }),
      weddingService.list({ limit: 1, status: "CONFIRMED" }),
      weddingService.list({ limit: 1, status: "PLANNING" }),
      weddingService.list({ limit: 1, status: "COMPLETED" }),
    ]).then(([all, conf, plan, comp]) => {
      setStats({
        total: all.data.meta?.total ?? 0,
        confirmed: conf.data.meta?.total ?? 0,
        planning: plan.data.meta?.total ?? 0,
        completed: comp.data.meta?.total ?? 0,
      });
    }).catch(() => {});
  }, []);

  useEffect(() => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => { setPage(1); fetchData(1); }, 300);
    return () => clearTimeout(searchTimer.current);
  }, [search, statusFilter]);

  const changePage = (p) => {
    setPage(p);
    fetchData(p);
  };

  const openAdd = () => {
    setEditItem(null);
    setForm({ couple: "", date: "", venue: "", status: "planning", budget: "", guests: "" });
    setShowModal(true);
  };

  const openEdit = (w) => {
    setEditItem(w);
    setForm({
      couple: w.couple,
      date: w.date,
      venue: w.venue,
      status: w.status,
      budget: String(w.budget || ""),
      guests: String(w.guests || ""),
    });
    setShowModal(true);
  };

  const toApiPayload = (formData) => {
    const payload = {
      title: formData.couple,
      weddingDate: formData.date,
      status: formData.status,
      expectedGuest: formData.guests ? Number(formData.guests) : undefined,
    };
    if (user?.role === "PLANNER" && !editItem) payload.plannerId = user.id;
    if (formData.venue && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(formData.venue)) {
      payload.venueId = formData.venue;
    }
    return payload;
  };

  const save = async () => {
    if (!form.couple || !form.date) { toast.error("Please fill required fields"); return; }
    try {
      const payload = toApiPayload(form);
      if (editItem) {
        await weddingService.update(editItem.id, payload);
        toast.success("Wedding updated!");
      } else {
        await weddingService.create(payload);
        toast.success("Wedding added!");
      }
      setShowModal(false);
      fetchData(page);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save wedding");
    }
  };

  const del = async (id) => {
    try {
      await weddingService.remove(id);
      toast.success("Wedding removed.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove wedding");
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

  if (detailItem) return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Btn variant="secondary" size="sm" onClick={() => setDetailItem(null)}><ChevronLeft size={14} /> Back</Btn>
        <h1 className="font-display text-xl font-bold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>Wedding Details</h1>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="size-14 rounded-2xl bg-secondary flex items-center justify-center">
                <Heart size={24} className="text-primary" fill="#B76E79" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>{detailItem.couple}</h2>
                <Badge status={detailItem.status} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Date</p><p className="font-medium">{detailItem.date}</p></div>
              <div><p className="text-muted-foreground">Venue</p><p className="font-medium">{detailItem.venue}</p></div>
              <div><p className="text-muted-foreground">Budget</p><p className="font-medium">{fmt(detailItem.budget)}</p></div>
              <div><p className="text-muted-foreground">Guests</p><p className="font-medium">{detailItem.guests}</p></div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1"><span className="text-muted-foreground">Progress</span><span className="font-medium">{detailItem.progress}%</span></div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${detailItem.progress}%` }} />
              </div>
            </div>
          </div>
          <div className="bg-card rounded-2xl border border-border p-6">
            <h3 className="font-semibold mb-3" style={{ fontFamily: "Playfair Display, serif" }}>Wedding Timeline</h3>
            {timelineSteps.map((step, i) => (
              <div key={step} className="flex items-center gap-3 mb-3">
                <div className={`size-7 rounded-full flex items-center justify-center text-xs font-bold ${i < Math.round(detailItem.progress / 20) ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                  {i < Math.round(detailItem.progress / 20) ? <Check size={12} /> : i + 1}
                </div>
                <span className={`text-sm ${i < Math.round(detailItem.progress / 20) ? "text-foreground font-medium" : "text-muted-foreground"}`}>{step}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-card rounded-2xl border border-border p-5">
            <h3 className="font-semibold mb-3" style={{ fontFamily: "Playfair Display, serif" }}>Actions</h3>
            <div className="space-y-2">
              {user?.role !== "CLIENT" && <Btn variant="primary" className="w-full justify-center" onClick={() => { openEdit(detailItem); setDetailItem(null); }}><Edit2 size={14} /> Edit Wedding</Btn>}
              <Btn variant="secondary" className="w-full justify-center" onClick={async () => { try { await reportService.create({ weddingId: detailItem.id, reportType: reportTypes[Math.floor(Math.random() * reportTypes.length)] }); toast.success("Report generated"); navigate("/reports"); } catch { toast.error("Failed to generate report"); } }}><FileText size={14} /> Generate Report</Btn>
              <Btn variant="danger" className="w-full justify-center" onClick={() => { del(detailItem.id); setDetailItem(null); }}><Trash2 size={14} /> Remove Wedding</Btn>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader title="Wedding Management" sub="Manage all weddings in one place">
        {user?.role !== "CLIENT" && <Btn variant="primary" onClick={openAdd}><Plus size={15} /> Add Wedding</Btn>}
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Weddings" value={String(stats.total)} sub={`${stats.total - stats.completed} active`} icon="Heart" color="bg-primary" />
        <StatCard label="Confirmed" value={String(stats.confirmed)} icon="CheckCircle" color="bg-emerald-500" />
        <StatCard label="Planning" value={String(stats.planning)} icon="Clock" color="bg-amber-400" />
        <StatCard label="Completed" value={String(stats.completed)} icon="Star" color="bg-rose-400" />
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-3">
          <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search weddings..." /></div>
          <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="sm:w-40">
            <option value="all">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="planning">Planning</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {["Couple", "Date", "Venue", "Guests", "Budget", "Status", "Progress", "Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weddings.map(w => (
                <tr key={w.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <button className="font-medium text-foreground hover:text-primary text-left" onClick={() => setDetailItem(w)}>{w.couple}</button>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(w.date)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{w.venue}</td>
                  <td className="px-4 py-3"><button className="text-primary hover:underline font-medium" onClick={() => navigate(`/guests?weddingId=${w.id}`)}>{w.guests} guest{w.guests !== 1 ? 's' : ''}</button></td>
                  <td className="px-4 py-3">{fmt(w.budget)}</td>
                  <td className="px-4 py-3"><Badge status={w.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${w.progress}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{w.progress}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => setDetailItem(w)}><Eye size={14} className="text-muted-foreground" /></button>
                      {user?.role !== "CLIENT" && <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => openEdit(w)}><Edit2 size={14} className="text-muted-foreground" /></button>}
                      <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => del(w.id)}><Trash2 size={14} className="text-destructive" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {weddings.length === 0 && !loading && <div className="text-center py-12 text-muted-foreground">No data found</div>}
        </div>
        <Pagination page={page} totalPages={totalPages} total={total} limit={PAGE_SIZE} onChange={changePage} />
      </div>

      {showModal && (
        <Modal title={editItem ? "Edit Wedding" : "Add Wedding"} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <FormField label="Couple Names *"><Input placeholder="Bride & Groom" value={form.couple} onChange={e => setForm({ ...form, couple: e.target.value })} /></FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Wedding Date *"><Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></FormField>
              <FormField label="Status"><Select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="planning">Planning</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </Select></FormField>
            </div>
            <FormField label="Venue"><Input placeholder="Venue name" value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })} /></FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Budget (NPR)"><Input type="number" placeholder="1000000" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} /></FormField>
              <FormField label="Guest Count"><Input type="number" placeholder="300" value={form.guests} onChange={e => setForm({ ...form, guests: e.target.value })} /></FormField>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={save}>{editItem ? "Update" : "Add Wedding"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
