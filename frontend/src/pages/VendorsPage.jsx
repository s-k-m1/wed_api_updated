import { useState, useEffect, useRef } from "react";
import { Plus, ChevronLeft, Edit2, Trash2, Store, Phone, Mail, DollarSign, Star, Globe, Clock, Check, X as XIcon, BadgeCheck } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "../components/common/Modal";
import { Badge } from "../components/common/Badge";
import { Pagination } from "../components/common/Pagination";
import { PageHeader } from "../components/common/PageHeader";
import { SearchBar } from "../components/common/SearchBar";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Textarea } from "../components/common/Textarea";
import { Btn } from "../components/common/Btn";
import { fmt } from "../utils/format";
import { vendorService } from "../services/dataService";
import RoleGate from "../components/RoleGate";

const PAGE_SIZE = 10;
const categories = ["All", "Photography", "Entertainment", "Decoration", "Catering", "Transport", "Venue", "Others"];

const mapVendor = (v) => ({
  id: v.id,
  vendorName: v.vendorName || "Unnamed Vendor",
  category: v.category || "",
  phone: v.phone || "",
  email: v.email || "",
  website: v.website || "",
  address: v.address || "",
  startingPrice: v.startingPrice ? Number(v.startingPrice) : 0,
  averageRating: v.averageRating != null ? Number(v.averageRating) : 0,
  availabilityStatus: (v.availabilityStatus || "AVAILABLE").toLowerCase(),
  approvalStatus: (v.approvalStatus || "PENDING").toLowerCase(),
  responseTime: v.responseTime || "",
  notes: v.notes || "",
  logo: v.logo || "",
});

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [form, setForm] = useState({ vendorName: "", category: "Photography", phone: "", email: "", website: "", address: "", startingPrice: "", averageRating: "", availabilityStatus: "available", responseTime: "", notes: "" });
  const searchTimer = useRef(null);

  const fetchData = async (p, q = search, cat = categoryFilter) => {
    const params = { page: p, limit: PAGE_SIZE };
    if (q) params.q = q;
    if (cat !== "All") params.category = cat;
    try {
      const res = await vendorService.list(params);
      const items = res.data.data || [];
      setVendors(items.map(mapVendor));
      setTotal(res.data.meta?.total ?? items.length);
      setTotalPages(res.data.meta?.totalPages ?? 1);
    } catch {
      setVendors([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(1);
  }, []);

  useEffect(() => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => { setPage(1); fetchData(1); }, 300);
    return () => clearTimeout(searchTimer.current);
  }, [search, categoryFilter]);

  const changePage = (p) => {
    setPage(p);
    fetchData(p);
  };

  const filtered = vendors;

  const openAdd = () => {
    setEditItem(null);
    setForm({ vendorName: "", category: "Photography", phone: "", email: "", website: "", address: "", startingPrice: "", averageRating: "", availabilityStatus: "available", responseTime: "", notes: "" });
    setShowModal(true);
  };

  const openEdit = (v) => {
    setEditItem(v);
    setForm({
      vendorName: v.vendorName, category: v.category, phone: v.phone, email: v.email, website: v.website,
      address: v.address, startingPrice: String(v.startingPrice || ""), averageRating: String(v.averageRating || ""),
      availabilityStatus: v.availabilityStatus, responseTime: v.responseTime, notes: v.notes,
    });
    setShowModal(true);
  };

  const save = async () => {
    if (!form.vendorName) { toast.error("Vendor name required"); return; }
    const payload = {
      vendorName: form.vendorName,
      category: form.category,
      phone: form.phone || undefined,
      email: form.email || undefined,
      website: form.website || undefined,
      address: form.address || undefined,
      startingPrice: form.startingPrice ? Number(form.startingPrice) : undefined,
      averageRating: form.averageRating ? Number(form.averageRating) : undefined,
      availabilityStatus: form.availabilityStatus.toUpperCase(),
      responseTime: form.responseTime || undefined,
      notes: form.notes || undefined,
    };
    try {
      if (editItem) {
        await vendorService.update(editItem.id, payload);
        toast.success("Vendor updated!");
      } else {
        await vendorService.create(payload);
        toast.success("Vendor added!");
      }
      setShowModal(false);
      fetchData(page);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save vendor");
    }
  };

  const setApproval = async (id, status) => {
    try {
      await vendorService.update(id, { approvalStatus: status });
      if (detailItem?.id === id) setDetailItem({ ...detailItem, approvalStatus: status.toLowerCase() });
      fetchData(page);
      toast.success(status === "APPROVED" ? "Vendor approved" : "Vendor rejected");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update approval");
    }
  };

  const del = async (id) => {
    try {
      await vendorService.remove(id);
      if (detailItem?.id === id) setDetailItem(null);
      toast.success("Vendor removed.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove vendor");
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
        <h1 className="font-display text-xl font-bold" style={{ fontFamily: "Playfair Display, serif" }}>Vendor Details</h1>
      </div>
      <div className="bg-card rounded-2xl border border-border p-6 max-w-2xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="size-14 rounded-2xl bg-secondary flex items-center justify-center overflow-hidden">
            {detailItem.logo ? <img src={detailItem.logo} alt={detailItem.vendorName} className="w-full h-full object-cover" /> : <Store size={24} className="text-primary" />}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>{detailItem.vendorName}</h2>
            <div className="flex flex-wrap gap-2 mt-1">
              <Badge status={detailItem.availabilityStatus} />
              <Badge status={detailItem.approvalStatus} />
            </div>
          </div>
           {isAdmin && detailItem.approvalStatus === "pending" && (
            <RoleGate allow={["ADMIN"]} fallback={null}>
              <div className="flex gap-2">
                <Btn variant="primary" size="sm" onClick={() => setApproval(detailItem.id, "APPROVED")}><Check size={12} /> Approve</Btn>
                <Btn variant="danger" size="sm" onClick={() => setApproval(detailItem.id, "REJECTED")}><XIcon size={12} /> Reject</Btn>
              </div>
            </RoleGate>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-muted-foreground">Category</p><p className="font-medium">{detailItem.category}</p></div>
          <div><p className="text-muted-foreground">Starting Price</p><p className="font-medium">{fmt(detailItem.startingPrice)}</p></div>
          <div><p className="text-muted-foreground">Rating</p><p className="font-medium flex items-center gap-1"><Star size={12} className="text-amber-400 fill-amber-400" />{detailItem.averageRating ? detailItem.averageRating.toFixed(1) : "—"}</p></div>
          <div><p className="text-muted-foreground">Response Time</p><p className="font-medium">{detailItem.responseTime || "—"}</p></div>
          <div><p className="text-muted-foreground">Phone</p><p className="font-medium">{detailItem.phone || "—"}</p></div>
          <div><p className="text-muted-foreground">Email</p><p className="font-medium">{detailItem.email || "—"}</p></div>
          {detailItem.website && <div><p className="text-muted-foreground">Website</p><p className="font-medium text-primary">{detailItem.website}</p></div>}
          {detailItem.address && <div><p className="text-muted-foreground">Address</p><p className="font-medium">{detailItem.address}</p></div>}
          {detailItem.notes && <div className="col-span-2"><p className="text-muted-foreground">Notes</p><p className="font-medium">{detailItem.notes}</p></div>}
        </div>
        <div className="flex gap-3 mt-6">
          <RoleGate allow={["ADMIN", "PLANNER"]} fallback={null}>
            <Btn variant="primary" onClick={() => { setDetailItem(null); openEdit(detailItem); }}><Edit2 size={14} /> Edit</Btn>
            <Btn variant="danger" onClick={() => del(detailItem.id)}><Trash2 size={14} /> Remove</Btn>
          </RoleGate>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader title="Vendors" sub="Manage wedding vendors and suppliers">
        <RoleGate allow={["ADMIN", "PLANNER"]} fallback={null}>
          <Btn variant="primary" onClick={openAdd}><Plus size={15} /> Add Vendor</Btn>
        </RoleGate>
      </PageHeader>

      <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${categoryFilter === cat ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mb-4"><SearchBar value={search} onChange={setSearch} placeholder="Search vendors..." /></div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(v => (
          <div key={v.id} className="bg-card rounded-2xl border border-border p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setDetailItem(v)}>
            <div className="flex items-center gap-3 mb-3">
              <div className="size-11 rounded-xl bg-secondary flex items-center justify-center overflow-hidden">
                {v.logo ? <img src={v.logo} alt={v.vendorName} className="w-full h-full object-cover" /> : <Store size={18} className="text-primary" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground text-sm truncate">{v.vendorName}</p>
                <p className="text-xs text-muted-foreground">{v.category}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <Badge status={v.availabilityStatus} />
              {v.approvalStatus !== "approved" && <Badge status={v.approvalStatus} />}
            </div>
            <div className="space-y-1 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5"><DollarSign size={11} />{fmt(v.startingPrice)}</div>
              <div className="flex items-center gap-1.5"><Star size={11} className="text-amber-400 fill-amber-400" />{v.averageRating ? v.averageRating.toFixed(1) : "—"}</div>
              {v.phone && <div className="flex items-center gap-1.5"><Phone size={11} />{v.phone}</div>}
            </div>
            <div className="flex gap-2 mt-4" onClick={e => e.stopPropagation()}>
              <RoleGate allow={["ADMIN", "PLANNER"]} fallback={null}>
                <Btn variant="secondary" size="sm" onClick={() => openEdit(v)}><Edit2 size={12} /> Edit</Btn>
              </RoleGate>
              <RoleGate allow={["ADMIN"]} fallback={null}>
                {v.approvalStatus === "pending" && (
                  <>
                    <Btn variant="primary" size="sm" onClick={() => setApproval(v.id, "APPROVED")}><Check size={12} /></Btn>
                    <Btn variant="danger" size="sm" onClick={() => setApproval(v.id, "REJECTED")}><XIcon size={12} /></Btn>
                  </>
                )}
              </RoleGate>
              <RoleGate allow={["ADMIN", "PLANNER"]} fallback={null}>
                <Btn variant="ghost" size="sm" onClick={() => del(v.id)}><Trash2 size={12} className="text-destructive" /></Btn>
              </RoleGate>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="col-span-full text-center py-12 text-muted-foreground">No vendors found</div>}
      </div>
      <Pagination page={page} totalPages={totalPages} total={total} limit={PAGE_SIZE} onChange={changePage} className="mb-6 bg-card rounded-2xl border border-border" />

      {showModal && (
        <Modal title={editItem ? "Edit Vendor" : "Add Vendor"} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <FormField label="Vendor Name *"><Input placeholder="Business name" value={form.vendorName} onChange={e => setForm({ ...form, vendorName: e.target.value })} /></FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Category"><Select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {categories.filter(c => c !== "All").map(c => <option key={c} value={c}>{c}</option>)}
              </Select></FormField>
              <FormField label="Availability"><Select value={form.availabilityStatus} onChange={e => setForm({ ...form, availabilityStatus: e.target.value })}>
                <option value="available">Available</option><option value="busy">Busy</option><option value="booked">Booked</option>
              </Select></FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Phone"><Input placeholder="98XXXXXXXX" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></FormField>
              <FormField label="Email"><Input type="email" placeholder="vendor@gmail.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Starting Price (NPR)"><Input type="number" placeholder="100000" value={form.startingPrice} onChange={e => setForm({ ...form, startingPrice: e.target.value })} /></FormField>
              <FormField label="Rating (0-5)"><Input type="number" step="0.1" min="0" max="5" placeholder="4.5" value={form.averageRating} onChange={e => setForm({ ...form, averageRating: e.target.value })} /></FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Website"><Input placeholder="https://..." value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} /></FormField>
              <FormField label="Response Time"><Input placeholder="e.g. Within 24 hours" value={form.responseTime} onChange={e => setForm({ ...form, responseTime: e.target.value })} /></FormField>
            </div>
            <FormField label="Address"><Input placeholder="Street, City" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></FormField>
            <FormField label="Notes"><Textarea rows={2} placeholder="Additional details..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></FormField>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={save}>{editItem ? "Update" : "Add Vendor"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
