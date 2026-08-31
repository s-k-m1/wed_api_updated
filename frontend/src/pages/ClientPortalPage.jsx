import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { clientPortalService, noticeService, venueService, vendorService, weddingService, paymentService, budgetService, publicInfoService } from "../services/dataService";
import { PageHeader } from "../components/common/PageHeader";
import { Modal } from "../components/common/Modal";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { toast } from "sonner";
import { Users, CalendarDays, Wallet, Check, ListChecks, Bell, UserCheck, Building2, Heart, TrendingUp, UserPlus, Megaphone, Plus, CalendarHeart, MapPin, Phone, Clock, History } from "lucide-react";
import { BOOK_CATEGORY_KEY } from "../utils/constants";
import NoticeDetailModal from "../components/notice/NoticeDetailModal";

const statusBadge = {
  PLANNING: "bg-blue-100 text-blue-700",
  CONFIRMED: "bg-green-100 text-green-700",
  COMPLETED: "bg-gray-100 text-gray-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const bookingStatusMeta = {
  PENDING: { class: "bg-amber-100 text-amber-700", label: "Pending review" },
  APPROVED: { class: "bg-green-100 text-green-700", label: "Approved — your wedding will be created soon" },
  REJECTED: { class: "bg-red-100 text-red-700", label: "Rejected — contact support or submit a new request" },
  CANCELLED: { class: "bg-gray-100 text-gray-700", label: "Cancelled" },
};

const fmtNpr = (v) => {
  if (v == null || isNaN(v)) return "—";
  return `Rs. ${Number(v).toLocaleString("en-IN")}`;
};

const venueRate = (v) => {
  const raw = v?.priceRange;
  if (!raw) return 0;
  const num = Number(String(raw).replace(/,/g, ""));
  if (!isNaN(num)) return num;
  const m = String(raw).match(/^(\d[\d,]*)\s*-/);
  return m ? Number(m[1].replace(/,/g, "")) : 0;
};

const venueRateLabel = (v) => {
  const val = venueRate(v);
  if (val > 0) return fmtNpr(val);
  return v?.priceRange ? String(v.priceRange) : "On request";
};

export default function ClientPortalPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshData = async () => {
    try {
      const res = await clientPortalService.getMy();
      setData(res.data.data);
    } catch { /* keep current data */ }
  };

  useEffect(() => {
    refreshData()
      .catch(() => toast.error("Failed to load portal"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-muted-foreground">Loading portal...</p></div>;

  if (!data) return <div className="flex items-center justify-center h-64"><p className="text-muted-foreground">No portal data found.</p></div>;

  if (data.role === "CLIENT") return <ClientView data={data} onRefresh={refreshData} />;
  if (data.role === "PLANNER") return <PlannerView data={data} />;
  return <AdminView data={data} />;
}

function ClientView({ data, onRefresh }) {
  const navigate = useNavigate();
  const w = data.wedding;
  const bookings = data.bookingRequests || [];

  const startBooking = () => {
    navigate("/");
    setTimeout(() => {
      sessionStorage.removeItem(BOOK_CATEGORY_KEY);
      document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
    }, 350);
  };

  const rsvpAccepted = data.rsvpSummary?.find(r => r.responseStatus === "ACCEPTED")?._count?.id || 0;
  const rsvpDeclined = data.rsvpSummary?.find(r => r.responseStatus === "DECLINED")?._count?.id || 0;
  const rsvpPending = data.rsvpSummary?.find(r => r.responseStatus === "PENDING")?._count?.id || 0;

  const [showPlannerModal, setShowPlannerModal] = useState(false);
  const [planners, setPlanners] = useState([]);
  const [plannerBusy, setPlannerBusy] = useState(false);
  const [recentNotices, setRecentNotices] = useState([]);
  const [detailNotice, setDetailNotice] = useState(null);

  useEffect(() => {
    noticeService.list({ limit: 5 }).then(r => setRecentNotices(r.data.data || [])).catch(() => {});
  }, []);

  const openPlannerPicker = async () => {
    try {
      const res = await publicInfoService.planners();
      setPlanners(Array.isArray(res.data?.data) ? res.data.data : []);
      setShowPlannerModal(true);
    } catch {
      toast.error("Failed to load planners");
    }
  };

  const pickPlanner = async (planner) => {
    if (!w?.id) { toast.error("You need an active wedding before choosing a planner"); return; }
    setPlannerBusy(true);
    try {
      await weddingService.choosePlanner(w.id, planner.id);
      toast.success(`${planner.fullName} is now your wedding planner`);
      setShowPlannerModal(false);
      onRefresh();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to choose planner");
    } finally {
      setPlannerBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Portal"
        sub={w ? "Your wedding overview" : "Track your booking requests and get started"}
      >
        <Button onClick={startBooking} className="gap-2">
          <CalendarHeart size={16} /> Book a Service
        </Button>
      </PageHeader>

      {!w && (
        <Card>
          <CardContent className="py-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
              <div>
                <h3 className="font-semibold text-lg">You don't have a wedding yet</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {bookings.length
                    ? `You have ${bookings.length} booking request${bookings.length > 1 ? "s" : ""} under review. Once approved, your wedding is created and a planner is assigned to you.`
                    : "Submit a booking request below and our planning team will review it — once approved, your wedding is created on the platform."}
                </p>
              </div>
              <Button onClick={startBooking} className="gap-2 flex-shrink-0">
                <CalendarHeart size={16} /> Start Booking
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {bookings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarHeart size={16} /> Booking Requests ({bookings.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {bookings.map(b => {
              const meta = bookingStatusMeta[b.status] || bookingStatusMeta.PENDING;
              const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString();
              const formatCurrency = (val) => 'NPR ' + Number(val || 0).toLocaleString('en-IN');
              return (
                <div key={b.id} className="rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{b.preferredLocation || "Wedding"}</span>
                      <Badge className={meta.class + " w-fit"}>{b.status}</Badge>
                    </div>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock size={12} /> {formatDate(b.createdAt)}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Wedding date</p>
                      <p className="font-medium">{formatDate(b.weddingDate)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Guests</p>
                      <p className="font-medium">{b.expectedGuest}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Budget</p>
                      <p className="font-medium">{formatCurrency(b.budget)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Deposit</p>
                      {b.depositAmount ? (
                        <p className="font-medium text-green-600">{formatCurrency(b.depositAmount)}</p>
                      ) : (
                        <p className="font-medium text-muted-foreground">—</p>
                      )}
                      {b.paymentMethod && <p className="text-[11px] text-muted-foreground">{b.paymentMethod.replace(/_/g, " ")}</p>}
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Reference</p>
                      <p className="font-mono font-medium">{b.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                  </div>
                  {b.paymentNumber && <p className="mt-2 text-xs text-muted-foreground">Transaction ID: <span className="font-mono">{b.paymentNumber}</span></p>}
                  {b.message && <p className="mt-3 text-sm text-muted-foreground">“{b.message}”</p>}
                  <p className="mt-3 text-xs text-muted-foreground">{meta.label}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {w && (
        <>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <Heart className="text-primary" size={20} />
            <div><p className="text-2xl font-bold">{w.progressPercentage ?? 0}%</p><p className="text-xs text-muted-foreground">Progress</p></div>
          </div>
          <Progress value={w.progressPercentage ?? 0} className="mt-3" />
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <Users className="text-blue-500" size={20} />
            <div><p className="text-2xl font-bold">{w.guestCount ?? 0}</p><p className="text-xs text-muted-foreground">Guests</p></div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <ListChecks className="text-amber-500" size={20} />
            <div><p className="text-2xl font-bold">{w.taskCount ?? 0}</p><p className="text-xs text-muted-foreground">Tasks</p></div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <Wallet className="text-green-500" size={20} />
            <div><p className="text-2xl font-bold">{fmtNpr(w.budget?.totalBudget || 0)}</p><p className="text-xs text-muted-foreground">Budget</p></div>
          </div>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarHeart size={16} /> Wedding Details
            <Badge className={(statusBadge[w.status] || "") + " ml-auto"} variant="outline">{w.status || "PENDING"}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            <div><dt className="text-xs text-muted-foreground">Title</dt><dd className="font-medium">{w.title || "Not set"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Date</dt><dd className="font-medium">{w.weddingDate ? new Date(w.weddingDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "Not set"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Venue</dt><dd className="font-medium">{w.venue?.venueName || "Not assigned"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Your Planner</dt>
              <dd className="font-medium flex items-center gap-2 flex-wrap">
                {w.planner?.fullName || "Not chosen yet"}
                <button type="button" onClick={openPlannerPicker} className="text-xs text-primary font-semibold hover:underline flex items-center gap-1">
                  <UserCheck size={12} /> {w.planner ? "Change" : "Choose"}
                </button>
              </dd>
            </div>
            {w.couple && (
              <>
                <div><dt className="text-xs text-muted-foreground">Groom</dt><dd className="font-medium">{w.couple.groomName || "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Bride</dt><dd className="font-medium">{w.couple.brideName || "—"}</dd></div>
              </>
            )}
            <div className={w.couple ? "sm:col-span-2" : ""}><dt className="text-xs text-muted-foreground">Theme</dt><dd className="font-medium">{w.theme || "Not set"}</dd></div>
          </dl>
        </CardContent>
      </Card>

      {/* Wedding Date & Time */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays size={16} /> Your Wedding Date</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-xl border border-primary/20">
            <CalendarDays size={32} className="text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Wedding Date</p>
              <p className="text-2xl font-bold text-foreground">{w.weddingDate ? new Date(w.weddingDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Not set'}</p>
              {w.venue && <p className="text-sm text-muted-foreground mt-1">at {w.venue.venueName}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <ServicePlanner wedding={w} />

      {/* Budget Overview */}
      {w.budget && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Wallet size={16} /> Budget Overview</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-muted/50 rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Total Budget</p>
                <p className="text-2xl font-bold text-foreground">NPR {Number(w.budget.totalBudget || 0).toLocaleString('en-IN')}</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Spent Amount</p>
                <p className="text-2xl font-bold text-red-600">NPR {Number(w.budget.spentAmount || 0).toLocaleString('en-IN')}</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Remaining</p>
                <p className="text-2xl font-bold text-green-600">NPR {Number(w.budget.remainingBudget || 0).toLocaleString('en-IN')}</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-4">
                <p className="text-xs text-muted-foreground">Utilization</p>
                <p className="text-2xl font-bold text-primary">{w.budget.totalBudget > 0 ? ((Number(w.budget.spentAmount || 0) / Number(w.budget.totalBudget)) * 100).toFixed(1) : 0}%</p>
              </div>
            </div>
            <Progress value={w.budget.totalBudget > 0 ? (Number(w.budget.spentAmount || 0) / Number(w.budget.totalBudget)) * 100 : 0} className="mt-2 h-2" />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><UserCheck size={16} /> RSVP Summary</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between"><span className="text-sm">Accepted</span><span className="font-medium text-green-600">{rsvpAccepted}</span></div>
              <div className="flex justify-between"><span className="text-sm">Declined</span><span className="font-medium text-red-600">{rsvpDeclined}</span></div>
              <div className="flex justify-between"><span className="text-sm">Pending</span><span className="font-medium text-amber-600">{rsvpPending}</span></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Users size={16} /> Guest List by Side</CardTitle></CardHeader>
          <CardContent>
            {data.guestSummary?.length ? (
              <div className="space-y-2">
                {data.guestSummary.map((g) => (
                  <div key={g.guestSide} className="flex justify-between">
                    <span className="text-sm">{g.guestSide.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}</span>
                    <span className="font-medium text-foreground">{g._count.id}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No guests yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History size={16} /> Wedding History {data.history?.length > 0 ? `(${data.history.length})` : ""}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.history?.length > 0 ? (
            <>
              {data.history.map((h) => (
                <div key={h.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <Check size={16} className="text-emerald-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {h.couple?.groomName ? `${h.couple.groomName} & ${h.couple.brideName}` : h.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {h.weddingDate ? new Date(h.weddingDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "Date not set"}
                        {h.venue?.venueName ? ` · ${h.venue.venueName}` : ""} · {h.guestCount ?? 0} guests
                      </p>
                    </div>
                  </div>
                  <Badge className={(statusBadge[h.status] || "") + " w-fit"}>{h.status === "COMPLETED" ? "Completed" : h.status}</Badge>
                </div>
              ))}
              <div className="pt-1">
                <Button variant="link" className="p-0 h-auto text-sm" onClick={() => navigate("/history")}>
                  View full history →
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              No weddings in your history yet — past weddings will appear here once completed.
            </p>
          )}
        </CardContent>
      </Card>
      </>
      )}

      {!w && !bookings.length && (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-muted-foreground text-sm">
              Submit your first booking request and our team will get back to you within 24 hours.
            </p>
          </CardContent>
        </Card>
      )}

      {showPlannerModal && (
        <Modal title={w.planner ? "Change your planner" : "Choose your planner"} onClose={() => !plannerBusy && setShowPlannerModal(false)}>
          {planners.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No available planners right now.</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {planners.map((p) => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/40 transition-colors">
                  <div className="size-11 rounded-full bg-secondary flex items-center justify-center shrink-0 overflow-hidden">
                    {p.profilePhoto ? (
                      <img src={p.profilePhoto} alt={p.fullName} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                    ) : (
                      <span className="font-bold text-primary text-sm" style={{ fontFamily: "Playfair Display, serif" }}>
                        {String(p.fullName || "P").split(/\s+/).filter(Boolean).slice(0, 2).map(s => s[0].toUpperCase()).join("")}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">{p.fullName}</p>
                    <p className="text-xs text-muted-foreground">{p.weddingsCount || 0} weddings · {p.clientsCount || 0} clients{p.phone ? ` · ${p.phone}` : ""}</p>
                  </div>
                  <Button
                    size="sm"
                    disabled={plannerBusy || w.planner?.id === p.id}
                    onClick={() => pickPlanner(p)}
                  >
                    {w.planner?.id === p.id ? "Current" : "Choose"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Notices</CardTitle>
          <Button size="sm" variant="outline" onClick={() => navigate("/notices")}>View All →</Button>
        </CardHeader>
        <CardContent>
          {recentNotices.length ? (
            <div className="space-y-2">
              {recentNotices.map(n => (
                <div
                  key={n.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg cursor-pointer hover:bg-muted transition-colors"
                  onClick={() => setDetailNotice(n)}
                >
                  <div>
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{(n.clientMessage || n.content || "").slice(0, 80)}{(n.clientMessage || n.content || "").length > 80 ? "..." : ""}</p>
                  </div>
                  <Badge variant="outline" className={(n.priority === "HIGH" ? "bg-red-100 text-red-700 border-red-200" : n.priority === "LOW" ? "bg-green-100 text-green-700 border-green-200" : "border-yellow-200 text-yellow-600")}>
                    {n.priority}
                  </Badge>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-muted-foreground py-4 text-center">No notices yet</p>}
        </CardContent>
      </Card>

      <NoticeDetailModal notice={detailNotice} open={!!detailNotice} onOpenChange={(v) => { if (!v) setDetailNotice(null); }} />
    </div>
  );
}

function ServicePlanner({ wedding }) {
  const ESSENTIAL = [
    "Catering", "Photography", "Decoration", "Music & Entertainment",
    "Beauty & Spa", "Wedding Attire", "Transportation", "Cakes & Sweets",
    "Priest & Rituals", "Lighting & Sound", "Wedding Planning", "Jewelry",
  ];

  const [venues, setVenues] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [budget, setBudget] = useState(() => {
    const b = wedding.budget;
    if (typeof b === "number") return b;
    if (b && typeof b.totalBudget === "number") return b.totalBudget;
    return 0;
  });
  const [weddingDate, setWeddingDate] = useState(wedding.weddingDate ? String(wedding.weddingDate).slice(0, 10) : "");
  const [savingDate, setSavingDate] = useState(false);
  const [selectedVenueId, setSelectedVenueId] = useState(wedding.venueId || wedding.venue?.id || "");
  const [selectedVendorIds, setSelectedVendorIds] = useState(() => {
    try {
      const raw = localStorage.getItem(`wedplan_vendors_${wedding.id}`);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  });
  const [availableIds, setAvailableIds] = useState(null);
  const [step, setStep] = useState(0);
  const [savingVenue, setSavingVenue] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [savingPayment, setSavingPayment] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      venueService.listPublic({ limit: 50 }),
      vendorService.listPublic({ limit: 200, sortBy: "startingPrice", sortOrder: "asc" }),
    ])
      .then(([vRes, venRes]) => {
        if (!mounted) return;
        setVenues(vRes.data.data || []);
        setVendors(venRes.data.data || []);
      })
      .catch(() => toast.error("Could not load available services"))
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const saveBudget = async () => {
    const budgetId = wedding.budget?.id;
    if (!budgetId) { toast.error("Budget record not found"); return; }
    try {
      await budgetService.update(budgetId, { totalBudget: Number(budget) || 0 });
      toast.success("Budget saved");
    } catch {
      toast.error("Could not save budget");
    }
  };

  const selectVenue = async (id) => {
    setSelectedVenueId(id);
    setSavingVenue(true);
    try {
      await weddingService.update(wedding.id, { venueId: id || null });
    } catch {
      toast.error("Could not save venue");
    } finally {
      setSavingVenue(false);
    }
  };

  const toggleVendor = (id) => {
    setSelectedVendorIds((prev) => {
      const v = vendors.find((x) => x.id === id);
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (v) {
          for (const sel of [...next]) {
            const sv = vendors.find((x) => x.id === sel);
            if (sv && sv.category === v.category) next.delete(sel);
          }
        }
        next.add(id);
      }
      try {
        localStorage.setItem(`wedplan_vendors_${wedding.id}`, JSON.stringify([...next]));
      } catch { /* ignore */ }
      return next;
    });
  };

  useEffect(() => {
    if (!weddingDate) { setAvailableIds(null); return; }
    let mounted = true;
    venueService.availableVenues(weddingDate)
      .then((res) => { if (!mounted) return; setAvailableIds(new Set((res.data.data || []).map((v) => v.id))); })
      .catch(() => { if (mounted) setAvailableIds(null); });
    return () => { mounted = false; };
  }, [weddingDate]);

  const saveDate = async () => {
    if (!weddingDate) { toast.error("Please choose your wedding date"); return; }
    setSavingDate(true);
    try {
      await weddingService.update(wedding.id, { weddingDate });
      toast.success("Wedding date saved");
    } catch {
      toast.error("Could not save date");
    } finally {
      setSavingDate(false);
    }
  };

  const availableCategories = ESSENTIAL.filter((cat) => vendors.some((v) => v.category === cat));
  const categoryCount = availableCategories.length;
  const paymentStep = categoryCount + 1;
  const isVenueStep = step === 0;
  const isPaymentStep = step === paymentStep;
  const currentCategory = (isVenueStep || isPaymentStep) ? null : availableCategories[step - 1];
  const finished = step > paymentStep;
  const advance = () => setStep((s) => Math.min(s + 1, paymentStep + 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const isAvailable = (v) => (availableIds ? availableIds.has(v.id) : true);
  const chosenVenue = venues.find((v) => v.id === selectedVenueId);
  const venueLocation = chosenVenue?.location || chosenVenue?.address || "";
  const vendorsForCategory = (cat) => {
    const list = vendors.filter((v) => v.category === cat);
    if (!venueLocation) return list;
    const venueCity = venueLocation.split(",")[0].trim().toLowerCase();
    const matched = list.filter((v) => {
      const vc = (v.location || v.address || "").split(",")[0].trim().toLowerCase();
      return !vc ? false : (venueCity.includes(vc) || vc.includes(venueCity));
    });
    return matched.length ? matched : list;
  };

  const venueCost = venueRate(chosenVenue);
  const selectedVendors = vendors.filter((v) => selectedVendorIds.has(v.id));
  const vendorsTotal = selectedVendors.reduce((s, v) => s + (Number(v.startingPrice) || 0), 0);
  const total = (Number.isFinite(venueCost) ? venueCost : 0) + vendorsTotal;
  const pct = budget > 0 ? Math.min(100, Math.round((total / budget) * 100)) : 0;
  const over = budget > 0 && total > budget;
  const deposit = Math.round(total * 0.2);

  const coveredCategories = new Set(selectedVendors.map((v) => v.category));
  const doneCount = (selectedVenueId ? 1 : 0) + availableCategories.filter((c) => coveredCategories.has(c)).length;
  const progressPct = (categoryCount + 1) > 0 ? Math.round((doneCount / (categoryCount + 1)) * 100) : 0;

  const chooseVenue = (v) => {
    if (!isAvailable(v) && availableIds) {
      toast.error(`${v.venueName} is booked on your date. Try the next available venue.`);
      return;
    }
    selectVenue(v.id);
    advance();
  };

  const suggestNextVenue = () => {
    const next = venues.find((v) => isAvailable(v) && v.id !== selectedVenueId);
    if (!next) { toast.error("No other venues are free on this date — try another date."); return; }
    setSelectedVenueId(next.id);
    toast.info(`Suggested: ${next.venueName}`);
  };

  const chooseVendor = (v) => {
    const willAdd = !selectedVendorIds.has(v.id);
    toggleVendor(v.id);
    if (willAdd) advance();
  };

  const payDepositNow = async () => {
    if (deposit <= 0) { toast.error("Add some services before paying a deposit."); return; }
    setSavingPayment(true);
    try {
      const res = await paymentService.khaltiPay({
        weddingId: wedding?.id,
        amount: deposit,
        returnUrl: `${window.location.origin}/payments/success`,
        notes: "Deposit payment",
      });
      const { paymentUrl } = res.data.data;
      if (paymentUrl) {
        window.location.href = paymentUrl;
        return;
      }
      setPaymentDone(true);
      toast.success("Deposit paid — thank you!");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Payment could not be processed");
    } finally {
      setSavingPayment(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Wallet size={16} /> Plan Services by Budget</CardTitle></CardHeader>
        <CardContent className="py-10 text-center text-muted-foreground">Loading services…</CardContent>
      </Card>
    );
  }

  if (!weddingDate) {
    return (
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays size={16} /> Set Your Wedding Date</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">We check venue availability against your date, so pick it first. You can change it later.</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="date"
              value={weddingDate}
              onChange={(e) => setWeddingDate(e.target.value)}
              className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
            <Button onClick={saveDate} disabled={savingDate} className="gap-2">{savingDate ? "Saving…" : "Save date"}</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Wallet size={16} /> Plan Services by Budget</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1">
            <label className="text-sm font-medium text-foreground block mb-1.5">Your Budget (NPR)</label>
            <input
              type="number"
              min="0"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <Button onClick={saveBudget} className="gap-2"><Check size={16} /> Save budget</Button>
        </div>

        <div>
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-muted-foreground">Estimated package cost</span>
            <span className={"font-semibold " + (over ? "text-red-600" : "text-foreground")}>
              {fmtNpr(total)} / {fmtNpr(Number(budget) || 0)}
            </span>
          </div>
          <Progress value={pct} className={"h-2 " + (over ? "[&>div]:bg-red-500" : "")} />
          {over ? (
            <p className="text-xs text-red-600 mt-1">Over budget by {fmtNpr(total - budget)}. Remove a service or raise your budget.</p>
          ) : budget > 0 ? (
            <p className="text-xs text-green-600 mt-1">{fmtNpr(budget - total)} remaining.</p>
          ) : null}
          <p className="text-xs text-muted-foreground mt-1">{progressPct}% of your plan covered.</p>
        </div>

        {!finished && !isPaymentStep && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Step {step + 1} of {paymentStep}
              </p>
              {step > 0 && (
                <button onClick={back} className="text-xs text-primary hover:underline">Back</button>
              )}
            </div>

            {isVenueStep ? (
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-1">1. Search and pick your venue</h4>
                <p className="text-xs text-muted-foreground mb-3">We only show venues free on {weddingDate}. Pick one to continue.</p>
                {venues.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No venues available yet.</p>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {venues.map((v) => {
                      const available = isAvailable(v);
                      const active = v.id === selectedVenueId;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={!available && !!availableIds}
                          onClick={() => chooseVenue(v)}
                          className={"text-left rounded-xl border p-3 transition-colors disabled:opacity-60 " + (active ? "border-primary bg-primary/5" : available ? "border-border hover:border-primary/40" : "border-red-200 bg-red-50/40")}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-medium text-sm">{v.venueName}</p>
                            {active && <Check size={16} className="text-primary" />}
                          </div>
                          <p className="text-xs text-muted-foreground">{v.location || v.address}</p>
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-sm font-semibold">Fixed rate: {venueRateLabel(v)}</p>
                            {availableIds && (available
                              ? <span className="text-[11px] text-green-600 font-medium">Available</span>
                              : <span className="text-[11px] text-red-600 font-medium">Booked on your date</span>)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="mt-3 flex justify-end">
                  <Button variant="ghost" size="sm" onClick={suggestNextVenue}>Suggest next available venue</Button>
                </div>
              </div>
            ) : (
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-1">{step + 1}. Add {currentCategory}</h4>
                <p className="text-xs text-muted-foreground mb-3">
                  Suggested for {chosenVenue ? <span className="font-medium text-foreground">{chosenVenue.venueName}</span> : "your wedding"}. Pick one to continue.
                </p>
                {(() => {
                  const list = vendorsForCategory(currentCategory);
                  if (list.length === 0) {
                    return <p className="text-sm text-muted-foreground">No {currentCategory} partners listed {venueLocation ? `near ${venueLocation}` : ""} yet.</p>;
                  }
                  return (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {list.map((v) => {
                        const active = selectedVendorIds.has(v.id);
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => chooseVendor(v)}
                            className={"flex items-center justify-between gap-2 rounded-xl border p-3 text-left transition-colors " + (active ? "border-primary bg-primary/5" : "border-border hover:border-primary/40")}
                          >
                            <div className="min-w-0">
                              <p className="font-medium text-sm truncate">{v.vendorName}</p>
                              <p className="text-xs text-muted-foreground">Fixed rate: {fmtNpr(v.startingPrice)}</p>
                            </div>
                            <span className={"shrink-0 inline-flex items-center gap-1 text-xs font-medium " + (active ? "text-primary" : "text-muted-foreground")}>
                              {active ? <><Check size={14} /> Added</> : "Add"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
                <div className="mt-3 flex justify-end">
                  <Button variant="ghost" size="sm" onClick={advance}>Skip this service</Button>
                </div>
              </div>
            )}
          </div>
        )}

        {isPaymentStep && (
          <div className="space-y-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
            <h4 className="text-sm font-semibold text-foreground">Almost done — secure your date with a deposit</h4>
            <p className="text-xs text-muted-foreground">Estimated total {fmtNpr(total)}. A 20% deposit ({fmtNpr(deposit)}) holds your venue and services.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CHEQUE">Cheque</option>
                <option value="ESEWA">eSewa</option>
                <option value="KHALTI">Khalti</option>
              </select>
              <Button onClick={payDepositNow} disabled={savingPayment || paymentDone} className="gap-2 flex-1">
                {savingPayment ? "Processing…" : paymentDone ? "Deposit paid" : `Pay deposit ${fmtNpr(deposit)}`}
              </Button>
            </div>
            {paymentDone && <p className="text-xs text-green-600">Deposit received — your planner will confirm the bookings.</p>}
            <button onClick={back} className="text-xs text-primary hover:underline">Back to services</button>
          </div>
        )}

        {finished && (
          <div className="space-y-4">
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
              <p className="text-sm font-semibold text-foreground">Your plan is complete</p>
              <p className="text-xs text-muted-foreground mt-1">
                {selectedVenueId ? "Venue selected. " : ""}{doneCount - (selectedVenueId ? 1 : 0)} service categories covered. Estimated cost {fmtNpr(total)}.
              </p>
            </div>

            {selectedVenueId && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">Venue</p>
                {(() => {
                  const v = venues.find((x) => x.id === selectedVenueId);
                  if (!v) return null;
                  return (
                    <div className="flex items-center justify-between rounded-xl border border-border p-3">
                      <div>
                        <p className="font-medium text-sm">{v.venueName}</p>
                        <p className="text-xs text-muted-foreground">{v.location || v.address}</p>
                      </div>
                      <p className="text-sm font-semibold">{venueRateLabel(v)}</p>
                    </div>
                  );
                })()}
              </div>
            )}

            {availableCategories.map((cat) => {
              const list = selectedVendors.filter((v) => v.category === cat);
              if (list.length === 0) return null;
              return (
                <div key={cat}>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">{cat}</p>
                  <div className="space-y-2">
                    {list.map((v) => (
                      <div key={v.id} className="flex items-center justify-between rounded-xl border border-border p-3">
                        <p className="font-medium text-sm">{v.vendorName}</p>
                        <p className="text-sm font-semibold">{fmtNpr(v.startingPrice)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="flex items-center justify-between pt-1">
              <span className="text-sm text-muted-foreground">Estimated total</span>
              <span className={"text-lg font-bold " + (over ? "text-red-600" : "text-foreground")}>{fmtNpr(total)}</span>
            </div>
            {!paymentDone && (
              <Button variant="outline" className="w-full" onClick={() => setStep(paymentStep)}>Proceed to payment</Button>
            )}
            <Button variant="outline" className="w-full" onClick={() => setStep(0)}>Edit plan</Button>
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Your venue and budget are saved to your wedding. Vendor selections are stored on this device and can be reviewed with your planner.
        </p>
      </CardContent>
    </Card>
  );
}

function PlannerView({ data }) {
  const navigate = useNavigate();
  const [recentNotices, setRecentNotices] = useState([]);

  useEffect(() => {
    noticeService.list({ limit: 5 }).then(r => setRecentNotices(r.data.data || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="Planner Portal" description="Manage your assigned clients" />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <UserPlus className="text-primary" size={20} />
            <div><p className="text-2xl font-bold">{data.stats.totalClients}</p><p className="text-xs text-muted-foreground">Total Clients</p></div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <CalendarDays className="text-blue-500" size={20} />
            <div><p className="text-2xl font-bold">{data.stats.totalWeddings}</p><p className="text-xs text-muted-foreground">Total Weddings</p></div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="text-green-500" size={20} />
            <div><p className="text-2xl font-bold">{data.stats.activeWeddings}</p><p className="text-xs text-muted-foreground">Active Weddings</p></div>
          </div>
        </CardContent></Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Megaphone className="text-rose-500" size={20} />
              <div><p className="text-2xl font-bold">{recentNotices.length}</p><p className="text-xs text-muted-foreground">Notices</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Notices</CardTitle>
          <Button size="sm" onClick={() => navigate("/notices")}>
            <Plus className="mr-1 size-4" /> Create Notice
          </Button>
        </CardHeader>
        <CardContent>
          {recentNotices.length ? (
            <div className="space-y-2">
              {recentNotices.map(n => (
                <div key={n.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.content?.slice(0, 80)}{n.content?.length > 80 ? "..." : ""}</p>
                  </div>
                  <Badge variant="outline" className="border-yellow-200 text-yellow-600">
                    {n.priority}
                  </Badge>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-muted-foreground py-4 text-center">No notices yet</p>}
          <Button variant="link" className="mt-2 w-full" onClick={() => navigate("/notices")}>View All Notices →</Button>
        </CardContent>
      </Card>

      {data.clients?.map(client => (
        <Card key={client.id}>
          <CardHeader><CardTitle className="flex items-center gap-2"><UserCheck size={16} /> {client.fullName}</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">{client.email}{client.phone ? ` | ${client.phone}` : ""}</p>
            {client.weddings?.length ? (
              <div className="space-y-3">
                {client.weddings.map(w => (
                  <div key={w.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{w.title || "Untitled wedding"}</p>
                      <p className="text-xs text-muted-foreground">{w.couple || "—"} | {w.venue || "No venue"} | {w.weddingDate ? new Date(w.weddingDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : "No date"}</p>
                    </div>
                    <div className="text-right">
                      <Badge className={(statusBadge[w.status] || "") + " text-xs"}>{w.status}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">{w.progressPercentage || 0}% | {w.guestCount || 0} guests</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-muted-foreground">No weddings yet</p>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AdminView({ data }) {
  const navigate = useNavigate();
  const [recentNotices, setRecentNotices] = useState([]);

  useEffect(() => {
    noticeService.list({ limit: 5 }).then(r => setRecentNotices(r.data.data || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Portal" description="System overview" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <UserPlus className="text-primary" size={20} />
            <div><p className="text-2xl font-bold">{data.stats.totalPlanners}</p><p className="text-xs text-muted-foreground">Planners</p></div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <Users className="text-blue-500" size={20} />
            <div><p className="text-2xl font-bold">{data.stats.totalClients}</p><p className="text-xs text-muted-foreground">Clients</p></div>
          </div>
        </CardContent></Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Megaphone className="text-rose-500" size={20} />
              <div><p className="text-2xl font-bold">{recentNotices.length}</p><p className="text-xs text-muted-foreground">Recent Notices</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Notices</CardTitle>
          <Button size="sm" onClick={() => navigate("/notices")}>
            <Plus className="mr-1 size-4" /> Create Notice
          </Button>
        </CardHeader>
        <CardContent>
          {recentNotices.length ? (
            <div className="space-y-2">
              {recentNotices.map(n => (
                <div key={n.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.content?.slice(0, 80)}{n.content?.length > 80 ? "..." : ""}</p>
                  </div>
                  <Badge variant="outline" className="border-yellow-200 text-yellow-600">
                    {n.priority}
                  </Badge>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-muted-foreground py-4 text-center">No notices yet</p>}
          <Button variant="link" className="mt-2 w-full" onClick={() => navigate("/notices")}>View All Notices →</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Planners & Clients</CardTitle></CardHeader>
        <CardContent>
          {data.groups?.map(p => (
            <div key={p.plannerId} className="mb-4 last:mb-0">
              <div className="flex items-center justify-between p-3 bg-primary/5 rounded-t-lg border border-border">
                <span className="font-semibold text-sm">{p.plannerName}</span>
                <span className="text-xs text-muted-foreground">{p.clientCount} clients · {p.weddingCount} weddings</span>
              </div>
              {p.clients?.map(c => (
                <div key={c.id} className="flex justify-between items-center p-2.5 pl-6 border-b border-x border-border last:rounded-b-lg text-sm">
                  <span>{c.fullName}</span>
                  <span className="text-xs text-muted-foreground">{c.email} · {c.weddings?.length || 0} wedding(s)</span>
                </div>
              ))}
            </div>
          ))}
          {data.unassignedClients?.length > 0 && (
            <div className="mt-4">
              <div className="p-3 bg-amber-50 rounded-t-lg border border-amber-200">
                <span className="font-semibold text-sm text-amber-700">Unassigned Clients</span>
              </div>
              {data.unassignedClients.map(c => (
                <div key={c.id} className="flex justify-between items-center p-2.5 pl-6 border-b border-x border-border last:rounded-b-lg text-sm">
                  <span>{c.fullName}</span>
                  <span className="text-xs text-muted-foreground">{c.email}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
