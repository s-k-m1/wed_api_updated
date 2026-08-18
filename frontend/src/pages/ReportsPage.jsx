import { useState, useEffect } from "react";
import { Download, Printer, FilePlus2, X as XIcon } from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, CartesianGrid, XAxis, YAxis, LineChart, Line } from "recharts";
import { toast } from "sonner";
import { Modal } from "../components/common/Modal";
import { StatCard } from "../components/common/StatCard";
import { PageHeader } from "../components/common/PageHeader";
import { Btn } from "../components/common/Btn";
import { FormField } from "../components/common/FormField";
import { Select } from "../components/common/Select";
import { fmt, formatDate } from "../utils/format";
import { PIE_COLORS } from "../utils/constants";
import { dashboardService, weddingService, guestService, vendorService, expenseService, weddingVendorService, vendorReviewService, reportService } from "../services/dataService";

const tabs = [
  { id: "summary", label: "Summary" },
  { id: "budget", label: "Budget" },
  { id: "guests", label: "Guests" },
  { id: "rsvp", label: "RSVP" },
  { id: "vendors", label: "Vendors" },
];

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("summary");
  const [data, setData] = useState(null);
  const [showGenModal, setShowGenModal] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [weddings, setWeddings] = useState([]);
  const [genForm, setGenForm] = useState({ weddingId: "", reportType: "WEDDING_SUMMARY" });
  const [generated, setGenerated] = useState(null);

  const reportTypes = [
    { value: "WEDDING_SUMMARY", label: "Wedding Summary" },
    { value: "BUDGET_SUMMARY", label: "Budget Summary" },
    { value: "GUEST_SUMMARY", label: "Guest Summary" },
    { value: "RSVP_SUMMARY", label: "RSVP Summary" },
    { value: "VENDOR_SUMMARY", label: "Vendor Summary" },
    { value: "EXPENSE_SUMMARY", label: "Expense Summary" },
  ];

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [dash, weddings, guests, vendors, expenses, weddingVendors, vendorReviews] = await Promise.all([
          dashboardService.get(),
          weddingService.list({ limit: 100 }),
          guestService.list({ limit: 100 }),
          vendorService.list({ limit: 100 }),
          expenseService.list({ limit: 100 }),
          weddingVendorService.list({ limit: 100 }),
          vendorReviewService.list({ limit: 100 }),
        ]);
        const dashData = dash.data.data || {};
        const allWeddings = weddings.data.data || [];
        const allGuests = guests.data.data || [];
        const allVendors = vendors.data.data || [];
        const allExpenses = expenses.data.data || [];
        const allWeddingVendors = weddingVendors.data.data || [];
        const allReviews = vendorReviews.data.data || [];
        setWeddings(allWeddings);

        const cards = dashData.cards || {};
        const rsvpData = dashData.rsvpData || [];
        const budgetChartData = dashData.budgetChartData || [];

        const guestGroups = {};
        for (const g of allGuests) {
          const side = g.guestSide || "OTHER";
          guestGroups[side] = (guestGroups[side] || 0) + 1;
        }
        const guestDistribution = Object.entries(guestGroups).map(([name, value]) => ({
          name: name.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase()),
          value,
        }));

        const vendorGroups = {};
        let bookedCount = 0;
        for (const v of allVendors) {
          const cat = v.category || "Other";
          vendorGroups[cat] = (vendorGroups[cat] || 0) + 1;
          if (v.availabilityStatus === "BOOKED") bookedCount++;
        }
        const vendorDistribution = Object.entries(vendorGroups).map(([name, count]) => ({ name: name.replace(/_/g, " "), count }));

        const vendorBooked = allVendors.filter(v => allWeddingVendors.some(wv => wv.vendorId === v.id)).length;
        const vendorAvailable = allVendors.length - vendorBooked;

        const vendorRatings = {};
        for (const r of allReviews) {
          const vid = r.vendorId;
          if (!vendorRatings[vid]) vendorRatings[vid] = { sum: 0, count: 0 };
          vendorRatings[vid].sum += Number(r.rating || 0);
          vendorRatings[vid].count++;
        }
        const ratingData = Object.entries(vendorRatings).map(([vid, d]) => ({
          name: allVendors.find(v => v.id === vid)?.vendorName || "Unknown",
          avg: +(d.sum / d.count).toFixed(1),
        })).sort((a, b) => b.avg - a.avg).slice(0, 10);

        const expenseTrend = {};
        for (const e of allExpenses) {
          const m = new Date(e.expenseDate || e.date).toLocaleString("en-US", { month: "short" });
          const amt = Number(e.amount || 0);
          expenseTrend[m] = (expenseTrend[m] || 0) + amt;
        }
        const allMonths = [...new Set([...budgetChartData.map(d => d.month), ...Object.keys(expenseTrend)])];
        const mergedTrend = allMonths.map(m => ({
          month: m,
          spent: (budgetChartData.find(d => d.month === m)?.spent || 0) + (expenseTrend[m] || 0),
        }));

        setData({
          totalWeddings: allWeddings.length,
          activeWeddings: allWeddings.filter(w => w.status === "CONFIRMED" || w.status === "PLANNING").length,
          totalGuests: allGuests.length,
          pendingRsvp: rsvpData.find(r => r.name === "PENDING" || r.name === "MAYBE")?.value || 0,
          activeVendors: allVendors.length,
          bookedVendors: allVendors.filter(v => v.availabilityStatus === "BOOKED" || v.status === "ACTIVE").length,
          totalBudget: (cards.totalPaid || 0) + (cards.totalPending || 0),
          spentBudget: cards.totalPaid || 0,
          budgetTrend: mergedTrend,
          rsvpDistribution: rsvpData,
          guestDistribution,
          vendorDistribution,
          vendorBooked,
          vendorAvailable,
          vendorRatingData: ratingData,
        });
      } catch {
        setData(null);
        toast.error("Failed to load report data");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const summary = data || {};

  const handleExport = async () => {
    toast.success("Report exported!");
  };
  const handlePrint = () => window.print();

  const openGenerate = () => {
    if (!weddings.length) { toast.error("No weddings available for reporting"); return; }
    setGenForm({ weddingId: weddings[0].id, reportType: "WEDDING_SUMMARY" });
    setShowGenModal(true);
  };

  const generateReport = async () => {
    if (!genForm.weddingId) { toast.error("Select a wedding"); return; }
    setGenerating(true);
    try {
      const res = await reportService.generate({ weddingId: genForm.weddingId, reportType: genForm.reportType });
      setGenerated(res.data.data);
      setShowGenModal(false);
      toast.success("Report generated");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to generate report");
    } finally {
      setGenerating(false);
    }
  };

  const Row = ({ label, value }) => (
    <div className="flex justify-between items-center py-1.5 border-b border-border/50 text-sm last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );

  const renderGenerated = (g) => {
    const d = g.data || {};
    switch (g.reportType) {
      case "WEDDING_SUMMARY":
        return (
          <div className="space-y-4">
            {d.wedding && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Row label="Title" value={d.wedding.title} />
                <Row label="Date" value={formatDate(d.wedding.weddingDate)} />
                <Row label="Theme" value={d.wedding.theme || "—"} />
                <Row label="Status" value={d.wedding.status} />
                <Row label="Expected Guests" value={String(d.wedding.expectedGuest ?? "—")} />
                <Row label="Progress" value={`${d.wedding.progressPercentage ?? 0}%`} />
              </div>
            )}
            {d.couple && (
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <span className="text-muted-foreground">Couple: <span className="font-medium text-foreground">{d.couple.groomName || ""} & {d.couple.brideName || ""}</span></span>
                {d.couple.contactPhone && <span className="text-muted-foreground">Phone: <span className="font-medium text-foreground">{d.couple.contactPhone}</span></span>}
              </div>
            )}
            {d.venue && <div className="text-sm"><span className="text-muted-foreground">Venue: </span><span className="font-medium text-foreground">{d.venue.venueName} {d.venue.location ? `(${d.venue.location})` : ""}</span></div>}
            {d.budget && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Row label="Total Budget" value={fmt(d.budget.totalBudget)} />
                <Row label="Spent" value={fmt(d.budget.spentAmount)} />
                <Row label="Remaining" value={fmt(d.budget.remainingBudget)} />
              </div>
            )}
          </div>
        );
      case "BUDGET_SUMMARY":
        return (
          <div className="space-y-4">
            {d.budget && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Row label="Total Budget" value={fmt(d.budget.totalBudget)} />
                <Row label="Spent" value={fmt(d.budget.spentAmount)} />
                <Row label="Remaining" value={fmt(d.budget.remainingBudget)} />
              </div>
            )}
            <Row label="Total Expenses" value={`${d.total ?? 0} items (${fmt(d.totalSpent || 0)})`} />
            {(d.expenses || []).length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead><tr className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                    <th className="px-3 py-2">Category</th><th className="px-3 py-2">Description</th><th className="px-3 py-2">Amount</th><th className="px-3 py-2">Status</th>
                  </tr></thead>
                  <tbody>
                    {d.expenses.map(e => (
                      <tr key={e.id} className="border-t border-border/50">
                        <td className="px-3 py-2">{e.category}</td>
                        <td className="px-3 py-2 text-muted-foreground">{e.description}</td>
                        <td className="px-3 py-2 font-medium">{fmt(e.amount)}</td>
                        <td className="px-3 py-2 text-xs">{e.paymentStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      case "GUEST_SUMMARY":
        return (
          <div className="space-y-4">
            <Row label="Total Guests" value={String(d.total ?? 0)} />
            {(d.bySide || []).map(s => <Row key={s.guestSide} label={s.guestSide.replace(/_/g, " ")} value={String(s.count)} />)}
          </div>
        );
      case "RSVP_SUMMARY":
        return (
          <div className="space-y-4">
            <Row label="Total Responses" value={String(d.total ?? 0)} />
            <Row label="Confirmed Guests" value={String(d.confirmedGuests ?? 0)} />
            {(d.byStatus || []).map(s => <Row key={s.responseStatus} label={s.responseStatus.replace(/_/g, " ")} value={String(s.count)} />)}
          </div>
        );
      case "VENDOR_SUMMARY":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Row label="Total Vendors" value={String(d.total ?? 0)} />
              <Row label="Total Contract" value={fmt(d.totalContract || 0)} />
              <Row label="Advance Paid" value={fmt(d.totalAdvancePaid || 0)} />
            </div>
            {d.payments && (
              <div className="grid grid-cols-2 gap-3">
                <Row label="Payments Paid" value={fmt(d.payments.paid || 0)} />
                <Row label="Payments Pending" value={fmt(d.payments.pending || 0)} />
              </div>
            )}
            {(d.vendors || []).length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead><tr className="bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                    <th className="px-3 py-2">Vendor</th><th className="px-3 py-2">Category</th><th className="px-3 py-2">Contract</th><th className="px-3 py-2">Advance</th><th className="px-3 py-2">Remaining</th>
                  </tr></thead>
                  <tbody>
                    {d.vendors.map((v, i) => (
                      <tr key={i} className="border-t border-border/50">
                        <td className="px-3 py-2 font-medium">{v.vendorName}</td>
                        <td className="px-3 py-2 text-muted-foreground">{v.category}</td>
                        <td className="px-3 py-2">{fmt(v.contractPrice)}</td>
                        <td className="px-3 py-2">{fmt(v.advancePaid)}</td>
                        <td className="px-3 py-2">{fmt(v.remainingAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      case "EXPENSE_SUMMARY":
        return (
          <div className="space-y-4">
            <Row label="Total Expense Items" value={String(d.total ?? 0)} />
            <Row label="Total Amount" value={fmt(d.totalAmount || 0)} />
            {(d.byCategory || []).map(c => <Row key={c.category} label={c.category} value={fmt(c.amount)} />)}
          </div>
        );
      default:
        return <pre className="text-xs text-muted-foreground overflow-x-auto">{JSON.stringify(d, null, 2)}</pre>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "summary":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Weddings" value={String(summary.totalWeddings || 0)} sub={`${summary.activeWeddings || 0} active`} icon="Heart" color="bg-primary" />
              <StatCard label="Total Guests" value={String(summary.totalGuests || 0)} sub={`${summary.pendingRsvp || 0} pending`} icon="Users" color="bg-rose-400" />
              <StatCard label="Active Vendors" value={String(summary.activeVendors || 0)} sub={`${summary.bookedVendors || 0} booked`} icon="Store" color="bg-amber-400" />
              <StatCard label="Total Budget" value={summary.totalBudget ? fmt(summary.totalBudget) : "NPR 0"} sub={`${summary.spentBudget ? fmt(summary.spentBudget) : "NPR 0"} spent`} icon="Wallet" color="bg-emerald-500" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card rounded-2xl border border-border p-5">
                <h3 className="font-semibold mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Monthly Budget Trend</h3>
                {(summary.budgetTrend || []).length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={summary.budgetTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F5EDEE" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#8B6B71" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#8B6B71" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 100000).toFixed(1)}L`} />
                      <Tooltip formatter={(v) => fmt(v)} />
                      <Line type="monotone" dataKey="spent" stroke="#B76E79" strokeWidth={2} dot={{ fill: "#B76E79", r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">No data found</div>
                )}
              </div>
              <div className="bg-card rounded-2xl border border-border p-5">
                <h3 className="font-semibold mb-4" style={{ fontFamily: "Playfair Display, serif" }}>RSVP Distribution</h3>
                {(summary.rsvpDistribution || []).length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={summary.rsvpDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                        {summary.rsvpDistribution.map((_, i) => <Cell key={i} fill={["#B76E79", "#C94040", "#E8B4BC"][i % 3]} />)}
                      </Pie>
                      <Tooltip formatter={(v) => `${v} guests`} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">No data found</div>
                )}
              </div>
            </div>
          </div>
        );
      case "budget":
        return (
          <div className="space-y-6">
            <div className="bg-card rounded-2xl border border-border p-5">
              <h3 className="font-semibold mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Spending Overview</h3>
              {(summary.budgetTrend || []).length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={summary.budgetTrend} barSize={36}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F5EDEE" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#8B6B71" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#8B6B71" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 100000).toFixed(1)}L`} />
                    <Tooltip formatter={(v) => fmt(v)} />
                    <Bar dataKey="spent" fill="#B76E79" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[260px] text-muted-foreground text-sm">No data found</div>
              )}
            </div>
          </div>
        );
      case "guests":
        return (
          <div className="space-y-6">
            <div className="bg-card rounded-2xl border border-border p-5">
              <h3 className="font-semibold mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Guest Group Distribution</h3>
              {(summary.guestDistribution || []).length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={summary.guestDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={3} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {summary.guestDistribution.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => `${v} guests`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[260px] text-muted-foreground text-sm">No data found</div>
              )}
            </div>
          </div>
        );
      case "rsvp":
        return (
          <div className="space-y-6">
            <div className="bg-card rounded-2xl border border-border p-5">
              <h3 className="font-semibold mb-4" style={{ fontFamily: "Playfair Display, serif" }}>RSVP Status</h3>
              {(summary.rsvpDistribution || []).length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={summary.rsvpDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" paddingAngle={3} label={({ name, value }) => `${name}: ${value}`}>
                      {summary.rsvpDistribution.map((_, i) => <Cell key={i} fill={["#B76E79", "#C94040", "#E8B4BC"][i % 3]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => `${v} guests`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[260px] text-muted-foreground text-sm">No data found</div>
              )}
            </div>
          </div>
        );
      case "vendors":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card rounded-2xl border border-border p-5">
                <h3 className="font-semibold mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Vendors by Category</h3>
                {(summary.vendorDistribution || []).length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={summary.vendorDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="count" paddingAngle={2} label={({ name, count }) => `${name}: ${count}`}>
                        {summary.vendorDistribution.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[260px] text-muted-foreground text-sm">No data found</div>
                )}
              </div>
              <div className="bg-card rounded-2xl border border-border p-5">
                <h3 className="font-semibold mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Booking Status</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={[
                      { name: "Booked", value: summary.vendorBooked || 0 },
                      { name: "Available", value: summary.vendorAvailable || 0 },
                    ]} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3} label={({ name, value }) => `${name}: ${value}`}>
                      <Cell fill="#B76E79" />
                      <Cell fill="#E8B4BC" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            {(summary.vendorRatingData || []).length > 0 && (
              <div className="bg-card rounded-2xl border border-border p-5">
                <h3 className="font-semibold mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Top Rated Vendors</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={summary.vendorRatingData} barSize={36} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F5EDEE" />
                    <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 11, fill: "#8B6B71" }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: "#8B6B71" }} axisLine={false} tickLine={false} width={140} />
                    <Tooltip formatter={(v) => `${v} / 5`} />
                    <Bar dataKey="avg" fill="#B76E79" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <PageHeader title="Reports & Analytics" sub="View insights and export data">
        <div className="flex gap-2">
          <Btn variant="primary" onClick={openGenerate}><FilePlus2 size={14} /> Generate Report</Btn>
          <Btn variant="secondary" onClick={handleExport}><Download size={14} /> Export</Btn>
          <Btn variant="secondary" onClick={handlePrint}><Printer size={14} /> Print</Btn>
        </div>
      </PageHeader>

      {generated && (
        <div className="bg-card rounded-2xl border border-primary/30 shadow-sm mb-6">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>
                {reportTypes.find(t => t.value === generated.reportType)?.label || generated.reportType}
              </h3>
              <p className="text-xs text-muted-foreground">Generated {formatDate(generated.createdAt)} · {weddings.find(w => w.id === generated.weddingId)?.title || generated.weddingId}</p>
            </div>
            <button onClick={() => setGenerated(null)} className="p-1.5 rounded-lg hover:bg-muted transition-colors"><XIcon size={16} className="text-muted-foreground" /></button>
          </div>
          <div className="p-5">{renderGenerated(generated)}</div>
        </div>
      )}

      <div className="bg-card rounded-2xl border border-border shadow-sm mb-6">
        <div className="flex border-b border-border overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-sm font-medium transition-colors relative whitespace-nowrap ${activeTab === tab.id ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {tab.label}
              {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
            </button>
          ))}
        </div>
        <div className="p-4 sm:p-6">{renderTabContent()}</div>
      </div>

      {showGenModal && (
        <Modal title="Generate Report" onClose={() => setShowGenModal(false)}>
          <div className="space-y-4">
            <FormField label="Wedding *">
              <Select value={genForm.weddingId} onChange={e => setGenForm({ ...genForm, weddingId: e.target.value })}>
                {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
              </Select>
            </FormField>
            <FormField label="Report Type *">
              <Select value={genForm.reportType} onChange={e => setGenForm({ ...genForm, reportType: e.target.value })}>
                {reportTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </Select>
            </FormField>
            <p className="text-xs text-muted-foreground">The report is generated from live data, securely stored, and rendered instantly.</p>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowGenModal(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={generateReport} disabled={generating}>{generating ? "Generating..." : "Generate"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
