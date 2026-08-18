import { useState, useEffect, useRef } from "react";
import { Plus, ChevronLeft, Edit2, Trash2, Building2, MapPin, Users, DollarSign, Phone, User as UserIcon, Check, X as XIcon } from "lucide-react";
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
import { venueService } from "../services/dataService";
import RoleGate from "../components/RoleGate";

const PAGE_SIZE = 10;

const mapVenue = (v) => ({
  id: v.id,
  venueName: v.venueName || "Unnamed Venue",
  address: v.address || "",
  location: v.location || "",
  capacity: v.capacity != null ? Number(v.capacity) : 0,
  priceRange: v.priceRange || "",
  gallery: v.gallery ? String(v.gallery).split(",").map(s => s.trim()).filter(Boolean) : [],
  contactPerson: v.contactPerson || "",
  contactPhone: v.contactPhone || "",
  availabilityStatus: (v.availabilityStatus || "AVAILABLE").toLowerCase(),
  approvalStatus: (v.approvalStatus || "PENDING").toLowerCase(),
  notes: v.notes || "",
});

export default function VenuesPage() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [form, setForm] = useState({ venueName: "", address: "", location: "", capacity: "", priceRange: "", contactPerson: "", contactPhone: "", availabilityStatus: "available", notes: "", gallery: "" });
  const searchTimer = useRef(null);

  const fetchData = async (p, q = search) => {
    const params = { page: p, limit: PAGE_SIZE };
    if (q) params.q = q;
    try {
      const res = await venueService.list(params);
      const items = res.data.data || [];
      setVenues(items.map(mapVenue));
      setTotal(res.data.meta?.total ?? items.length);
      setTotalPages(res.data.meta?.totalPages ?? 1);
    } catch {
      setVenues([]);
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
  }, [search]);

  const changePage = (p) => {
    setPage(p);
    fetchData(p);
  };

  const filtered = venues;

  const openAdd = () => {
    setEditItem(null);
    setForm({ venueName: "", address: "", location: "", capacity: "", priceRange: "", contactPerson: "", contactPhone: "", availabilityStatus: "available", notes: "", gallery: "" });
    setShowModal(true);
  };

  const openEdit = (v) => {
    setEditItem(v);
    setForm({
      venueName: v.venueName, address: v.address, location: v.location, capacity: String(v.capacity || ""),
      priceRange: v.priceRange, contactPerson: v.contactPerson, contactPhone: v.contactPhone,
      availabilityStatus: v.availabilityStatus, notes: v.notes, gallery: v.gallery ? v.gallery.join(", ") : "",
    });
    setShowModal(true);
  };

  const save = async () => {
    if (!form.venueName) { toast.error("Venue name required"); return; }
    const payload = {
      venueName: form.venueName,
      address: form.address || undefined,
      location: form.location || undefined,
      capacity: form.capacity ? Number(form.capacity) : undefined,
      priceRange: form.priceRange || undefined,
      contactPerson: form.contactPerson || undefined,
      contactPhone: form.contactPhone || undefined,
      availabilityStatus: form.availabilityStatus.toUpperCase(),
      notes: form.notes || undefined,
      gallery: form.gallery ? form.gallery.split(",").map(s => s.trim()).filter(Boolean).join(",") : undefined,
    };
    try {
      if (editItem) {
        await venueService.update(editItem.id, payload);
        toast.success("Venue updated!");
      } else {
        await venueService.create(payload);
        toast.success("Venue added!");
      }
      setShowModal(false);
      fetchData(page);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save venue");
    }
  };

  const setApproval = async (id, status) => {
    try {
      await venueService.update(id, { approvalStatus: status });
      if (detailItem?.id === id) setDetailItem({ ...detailItem, approvalStatus: status.toLowerCase() });
      fetchData(page);
      toast.success(status === "APPROVED" ? "Venue approved" : "Venue rejected");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update approval");
    }
  };

  const setAvailability = async (v, status) => {
    try {
      await venueService.update(v.id, { availabilityStatus: status });
      if (detailItem?.id === v.id) setDetailItem({ ...detailItem, availabilityStatus: status.toLowerCase() });
      fetchData(page);
      toast.success(status === "BOOKED" ? "Venue booked" : "Venue marked available");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update venue");
    }
  };

  const del = async (id) => {
    try {
      await venueService.remove(id);
      if (detailItem?.id === id) setDetailItem(null);
      toast.success("Venue removed.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove venue");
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
        <h1 className="font-display text-xl font-bold" style={{ fontFamily: "Playfair Display, serif" }}>Venue Details</h1>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            {detailItem.gallery.length > 0 && (
              <>
                <div className="relative">
                  <img src={detailItem.gallery[galleryIdx]} alt={detailItem.venueName} className="w-full h-56 object-cover" onError={e => { e.target.style.display = "none"; }} />
                  {detailItem.gallery.length > 1 && (
                    <span className="absolute bottom-3 right-3 text-xs bg-black/55 text-white px-2 py-1 rounded-lg backdrop-blur-sm">{galleryIdx + 1} / {detailItem.gallery.length}</span>
                  )}
                </div>
                {detailItem.gallery.length > 1 && (
                  <div className="flex gap-2 px-4 py-3 overflow-x-auto bg-muted/30">
                    {detailItem.gallery.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setGalleryIdx(i)}
                        className={`relative shrink-0 w-24 h-16 rounded-lg overflow-hidden border-2 transition-colors ${i === galleryIdx ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}
                        aria-label={`View photo ${i + 1}`}
                      >
                        <img src={img} alt={`${detailItem.venueName} photo ${i + 1}`} className="w-full h-full object-cover" onError={e => { e.target.style.display = "none"; }} />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="size-12 rounded-xl bg-secondary flex items-center justify-center">
                  <Building2 size={20} className="text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>{detailItem.venueName}</h2>
                  <div className="flex gap-2 mt-1 flex-wrap">
                    <Badge status={detailItem.availabilityStatus} />
                    <Badge status={detailItem.approvalStatus} />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><p className="text-muted-foreground">Address</p><p className="font-medium">{detailItem.address}</p></div>
                <div><p className="text-muted-foreground">Location</p><p className="font-medium">{detailItem.location || "—"}</p></div>
                <div><p className="text-muted-foreground">Capacity</p><p className="font-medium">{detailItem.capacity ? `${detailItem.capacity} guests` : "—"}</p></div>
                <div><p className="text-muted-foreground">Price Range</p><p className="font-medium">{detailItem.priceRange || "—"}</p></div>
                <div><p className="text-muted-foreground">Contact Person</p><p className="font-medium">{detailItem.contactPerson || "—"}</p></div>
                <div><p className="text-muted-foreground">Contact Phone</p><p className="font-medium">{detailItem.contactPhone || "—"}</p></div>
                {detailItem.notes && <div className="col-span-2"><p className="text-muted-foreground">Notes</p><p className="font-medium">{detailItem.notes}</p></div>}
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-card rounded-2xl border border-border p-5">
            <h3 className="font-semibold mb-3" style={{ fontFamily: "Playfair Display, serif" }}>Actions</h3>
            <div className="space-y-2">
              <RoleGate allow={["ADMIN", "PLANNER"]} fallback={null}>
                {detailItem.availabilityStatus !== "booked" && (
                  <Btn variant="primary" className="w-full justify-center" onClick={() => setAvailability(detailItem, "BOOKED")}><Check size={14} /> Mark Booked</Btn>
                )}
                {detailItem.availabilityStatus === "booked" && (
                  <Btn variant="secondary" className="w-full justify-center" onClick={() => setAvailability(detailItem, "AVAILABLE")}><Check size={14} /> Mark Available</Btn>
                )}
                <Btn variant="secondary" className="w-full justify-center" onClick={() => { setDetailItem(null); openEdit(detailItem); }}><Edit2 size={14} /> Edit</Btn>
                <Btn variant="danger" className="w-full justify-center" onClick={() => del(detailItem.id)}><Trash2 size={14} /> Remove</Btn>
              </RoleGate>
              <RoleGate allow={["ADMIN"]} fallback={null}>
                {detailItem.approvalStatus === "pending" && (
                  <>
                    <Btn variant="primary" className="w-full justify-center" onClick={() => setApproval(detailItem.id, "APPROVED")}><Check size={14} /> Approve</Btn>
                    <Btn variant="danger" className="w-full justify-center" onClick={() => setApproval(detailItem.id, "REJECTED")}><XIcon size={14} /> Reject</Btn>
                  </>
                )}
              </RoleGate>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader title="Venues" sub="Browse and manage wedding venues">
        <RoleGate allow={["ADMIN", "PLANNER"]} fallback={null}>
          <Btn variant="primary" onClick={openAdd}><Plus size={15} /> Add Venue</Btn>
        </RoleGate>
      </PageHeader>

      <div className="mb-4"><SearchBar value={search} onChange={setSearch} placeholder="Search venues..." /></div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(v => (
          <div key={v.id} className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-md transition-shadow cursor-pointer" onClick={() => { setGalleryIdx(0); setDetailItem(v); }}>
            <div className="relative">
              {v.gallery.length > 0 ? (
                <img src={v.gallery[0]} alt={v.venueName} className="w-full h-40 object-cover" onError={e => { e.target.style.display = "none"; }} />
              ) : (
                <div className="w-full h-40 bg-secondary flex items-center justify-center"><Building2 size={32} className="text-primary/40" /></div>
              )}
              <div className="absolute top-2 right-2 flex gap-1">
                <Badge status={v.availabilityStatus} />
                {v.approvalStatus !== "approved" && <Badge status={v.approvalStatus} />}
              </div>
            </div>
            <div className="p-4">
              <h4 className="font-semibold text-foreground text-sm mb-1">{v.venueName}</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5"><MapPin size={11} />{v.address}</div>
                <div className="flex items-center gap-1.5"><Users size={11} />{v.capacity ? `Up to ${v.capacity} guests` : "Capacity N/A"}</div>
                {v.priceRange && <div className="flex items-center gap-1.5"><DollarSign size={11} />{v.priceRange}</div>}
              </div>
              <div className="flex gap-2 mt-4" onClick={e => e.stopPropagation()}>
                <RoleGate allow={["ADMIN", "PLANNER"]} fallback={null}>
                  <Btn variant="secondary" size="sm" onClick={() => openEdit(v)}><Edit2 size={12} /> Edit</Btn>
                  <Btn variant="ghost" size="sm" onClick={() => del(v.id)}><Trash2 size={12} className="text-destructive" /></Btn>
                </RoleGate>
                <RoleGate allow={["ADMIN"]} fallback={null}>
                  {v.approvalStatus === "pending" && (
                    <>
                      <Btn variant="primary" size="sm" onClick={() => setApproval(v.id, "APPROVED")}><Check size={12} /></Btn>
                      <Btn variant="danger" size="sm" onClick={() => setApproval(v.id, "REJECTED")}><XIcon size={12} /></Btn>
                    </>
                  )}
                </RoleGate>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="col-span-full text-center py-12 text-muted-foreground">No venues found</div>}
      </div>
      <Pagination page={page} totalPages={totalPages} total={total} limit={PAGE_SIZE} onChange={changePage} className="mb-6 bg-card rounded-2xl border border-border" />

      {showModal && (
        <Modal title={editItem ? "Edit Venue" : "Add Venue"} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <FormField label="Venue Name *"><Input placeholder="Venue name" value={form.venueName} onChange={e => setForm({ ...form, venueName: e.target.value })} /></FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Address"><Input placeholder="Street, City" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></FormField>
              <FormField label="Location"><Input placeholder="e.g. Kathmandu" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Capacity"><Input type="number" placeholder="500" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} /></FormField>
              <FormField label="Price Range"><Input placeholder="e.g. Rs. 1.5L - 3L" value={form.priceRange} onChange={e => setForm({ ...form, priceRange: e.target.value })} /></FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Contact Person"><Input placeholder="Manager name" value={form.contactPerson} onChange={e => setForm({ ...form, contactPerson: e.target.value })} /></FormField>
              <FormField label="Contact Phone"><Input placeholder="98XXXXXXXX" value={form.contactPhone} onChange={e => setForm({ ...form, contactPhone: e.target.value })} /></FormField>
            </div>
            <FormField label="Availability"><Select value={form.availabilityStatus} onChange={e => setForm({ ...form, availabilityStatus: e.target.value })}>
              <option value="available">Available</option><option value="busy">Busy</option><option value="booked">Booked</option>
            </Select></FormField>
            <FormField label="Notes"><Textarea rows={2} placeholder="Additional details..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></FormField>
            <FormField label="Gallery Image URLs"><Textarea rows={2} placeholder="https://img1.jpg, https://img2.jpg (comma separated)" value={form.gallery} onChange={e => setForm({ ...form, gallery: e.target.value })} /></FormField>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={save}>{editItem ? "Update" : "Add Venue"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
