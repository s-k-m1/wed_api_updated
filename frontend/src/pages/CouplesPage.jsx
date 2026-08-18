import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { Plus, ChevronLeft, Edit2, Trash2, Heart, CalendarDays, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "../components/common/Modal";
import { Badge } from "../components/common/Badge";
import { StatCard } from "../components/common/StatCard";
import { PageHeader } from "../components/common/PageHeader";
import { SearchBar } from "../components/common/SearchBar";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Textarea } from "../components/common/Textarea";
import { Btn } from "../components/common/Btn";
import { fmt, formatDate } from "../utils/format";
import { coupleService, weddingService } from "../services/dataService";
import { useAuth } from "../context/AuthContext";

const mapCouple = (c) => ({
  ...c,
  groom: c.groomName ?? c.groom,
  bride: c.brideName ?? c.bride,
  phone: c.groomPhone || c.bridePhone || "",
  email: c.groomEmail || c.brideEmail || "",
  weddingDate: c.weddingDate ?? c.date,
});

export default function CouplesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [couples, setCouples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [form, setForm] = useState({ groom: "", bride: "", phone: "", email: "", address: "", weddingDate: "", notes: "" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coupleRes, weddingRes] = await Promise.all([
          coupleService.list({ limit: 50 }),
          weddingService.list({ limit: 50 }),
        ]);
        const dateMap = {};
        (weddingRes.data.data || []).forEach(w => {
          if (w.date || w.weddingDate) dateMap[w.id] = w.date || w.weddingDate;
        });
        setCouples((coupleRes.data.data || []).map(c => ({
          ...mapCouple(c),
          weddingDate: dateMap[c.weddingId] || c.weddingDate || c.date || "",
        })));
      } catch {
        setCouples([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = couples.filter(c => `${c.groom} ${c.bride}`.toLowerCase().includes(search.toLowerCase()));

  const openAdd = () => {
    setEditItem(null);
    setForm({ groom: "", bride: "", phone: "", email: "", address: "", weddingDate: "", notes: "" });
    setShowModal(true);
  };

  const openEdit = (c) => { setEditItem(c); setForm({ groom: c.groom, bride: c.bride, phone: c.phone, email: c.email, address: c.address, weddingDate: c.weddingDate, notes: c.notes }); setShowModal(true); };

  const save = async () => {
    if (!form.groom || !form.bride) { toast.error("Fill in both names"); return; }
    if (!form.phone) { toast.error("Phone number is required"); return; }
    if (!form.email) { toast.error("Email is required"); return; }
    try {
      let res;
      if (editItem) {
        res = await coupleService.update(editItem.id, { groomName: form.groom, brideName: form.bride, groomPhone: form.phone, groomEmail: form.email, address: form.address, weddingDate: form.weddingDate, notes: form.notes });
        setCouples(cs => cs.map(c => c.id === editItem.id ? mapCouple(res.data.data) : c));
      } else {
        res = await coupleService.create({ groomName: form.groom, brideName: form.bride, groomPhone: form.phone, groomEmail: form.email, address: form.address, weddingDate: form.weddingDate, notes: form.notes });
        setCouples(cs => [...cs, mapCouple(res.data.data)]);
      }

      setShowModal(false);
      toast.success(editItem ? "Couple updated!" : "Couple added!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save couple");
    }
  };

  const del = async (id) => {
    try {
      await coupleService.remove(id);
      setCouples(cs => cs.filter(c => c.id !== id));
      toast.success("Removed.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove couple");
    }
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
        <h1 className="font-display text-xl font-bold" style={{ fontFamily: "Playfair Display, serif" }}>Couple Details</h1>
      </div>
      <div className="bg-card rounded-2xl border border-border p-6 max-w-2xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="size-16 rounded-2xl bg-secondary flex items-center justify-center">
            <Heart size={28} className="text-primary" fill="#B76E79" />
          </div>
          <div>
            <h2 className="text-xl font-bold" style={{ fontFamily: "Playfair Display, serif" }}>{detailItem.groom} & {detailItem.bride}</h2>
            <p className="text-muted-foreground text-sm">Wedding: {formatDate(detailItem.weddingDate)}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-muted-foreground">Groom</p><p className="font-medium">{detailItem.groom}</p></div>
          <div><p className="text-muted-foreground">Bride</p><p className="font-medium">{detailItem.bride}</p></div>
          <div><p className="text-muted-foreground">Phone</p><p className="font-medium">{detailItem.phone}</p></div>
          <div><p className="text-muted-foreground">Email</p><p className="font-medium">{detailItem.email}</p></div>
          <div className="col-span-2"><p className="text-muted-foreground">Address</p><p className="font-medium">{detailItem.address}</p></div>
          {detailItem.notes && <div className="col-span-2"><p className="text-muted-foreground">Notes</p><p className="font-medium">{detailItem.notes}</p></div>}
        </div>
        <div className="flex gap-3 mt-6">
          {user?.role !== "CLIENT" && <Btn variant="primary" onClick={() => { setDetailItem(null); openEdit(detailItem); }}><Edit2 size={14} /> Edit</Btn>}
          <Btn variant="danger" onClick={() => { del(detailItem.id); setDetailItem(null); }}><Trash2 size={14} /> Remove</Btn>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader title="Couples" sub="Manage couple profiles">
        <Btn variant="primary" onClick={openAdd}><Plus size={15} /> Add Couple</Btn>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Couples" value={String(couples.length)} icon="Heart" color="bg-primary" />
        <StatCard label="Upcoming Weddings" value={String(couples.filter(c => new Date(c.weddingDate) > new Date()).length)} icon="CalendarDays" color="bg-amber-400" />
        <StatCard label="Completed" value={String(couples.filter(c => new Date(c.weddingDate) < new Date()).length)} icon="CheckCircle" color="bg-emerald-500" />
      </div>

      <div className="mb-4"><SearchBar value={search} onChange={setSearch} placeholder="Search couples..." /></div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {["Groom", "Bride", "Phone", "Email", "Wedding Date", "Actions"].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="border-b border-border hover:bg-muted/20 transition-colors cursor-pointer" onClick={() => setDetailItem(c)}>
                <td className="px-4 py-3"><span className="flex items-center gap-2 font-medium text-foreground"><Heart size={14} className="text-primary" /> {c.groom}</span></td>
                <td className="px-4 py-3 font-medium text-foreground">{c.bride}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.phone || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.email || "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.weddingDate ? formatDate(c.weddingDate) : "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    {user?.role !== "CLIENT" && <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => openEdit(c)}><Edit2 size={14} className="text-muted-foreground" /></button>}
                    <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => del(c.id)}><Trash2 size={14} className="text-destructive" /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">No couples found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal title={editItem ? "Edit Couple" : "Add Couple"} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Groom Name *"><Input placeholder="Groom" value={form.groom} onChange={e => setForm({ ...form, groom: e.target.value })} /></FormField>
              <FormField label="Bride Name *"><Input placeholder="Bride" value={form.bride} onChange={e => setForm({ ...form, bride: e.target.value })} /></FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Phone *"><Input placeholder="98XXXXXXXX" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></FormField>
              <FormField label="Email *"><Input type="email" placeholder="couple@gmail.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></FormField>
            </div>
            <FormField label="Address"><Input placeholder="City, Nepal" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></FormField>
            <FormField label="Wedding Date"><Input type="date" value={form.weddingDate} onChange={e => setForm({ ...form, weddingDate: e.target.value })} /></FormField>
            <FormField label="Notes"><Textarea rows={2} placeholder="Special requests..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></FormField>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={save}>{editItem ? "Update" : "Add Couple"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
