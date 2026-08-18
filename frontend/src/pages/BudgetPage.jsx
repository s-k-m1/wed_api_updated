import { useState, useEffect, useMemo } from "react";
import { Plus, Wallet, TrendingUp, CreditCard, CheckCircle, AlertCircle, XCircle, Banknote, RefreshCw } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Tooltip, CartesianGrid, XAxis, YAxis, BarChart, Bar } from "recharts";
import { toast } from "sonner";
import { Modal } from "../components/common/Modal";
import { Badge } from "../components/common/Badge";
import { Pagination } from "../components/common/Pagination";
import { StatCard } from "../components/common/StatCard";
import { PageHeader } from "../components/common/PageHeader";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Btn } from "../components/common/Btn";
import { fmt, formatDate } from "../utils/format";
import { PIE_COLORS } from "../utils/constants";
import { useAuth } from "../context/AuthContext";
import { budgetService, expenseService, paymentService, weddingService } from "../services/dataService";

const PAGE_SIZE = 10;
const tabs = [
  { id: "overview", label: "Overview" },
  { id: "expenses", label: "Expenses" },
  { id: "payments", label: "Payments" },
];

const mapExpense = (e) => ({
  id: e.id,
  weddingId: e.weddingId || "",
  category: e.category || "",
  description: e.description || "",
  amount: Number(e.amount) || 0,
  date: e.expenseDate || "",
  paid: (e.paymentStatus || "").toUpperCase() === "PAID",
});

const mapPayment = (p) => ({
  id: p.id,
  weddingId: p.weddingId || "",
  vendorId: p.vendorId || null,
  vendorName: p.vendorName || "",
  amount: Number(p.amount) || 0,
  method: p.paymentMethod || "CARD",
  status: (p.paymentStatus || "PENDING").toUpperCase(),
  date: p.paymentDate || "",
  paidDate: p.paidDate || "",
  transactionId: p.transactionId || "",
  paymentType: p.paymentType || "TEST_GATEWAY",
  notes: p.notes || "",
});

export default function BudgetPage() {
  const { user } = useAuth();
  const [weddings, setWeddings] = useState([]);
  const [weddingId, setWeddingId] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [allExpenses, setAllExpenses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [allPayments, setAllPayments] = useState([]);
  const [cashboxTick, setCashboxTick] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [expPage, setExpPage] = useState(1);
  const [expTotal, setExpTotal] = useState(0);
  const [expTotalPages, setExpTotalPages] = useState(1);
  const [payPage, setPayPage] = useState(1);
  const [payTotal, setPayTotal] = useState(0);
  const [payTotalPages, setPayTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ category: "Venue", description: "", amount: "", date: "", paid: false });

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [payForm, setPayForm] = useState({ amount: "", method: "CARD", notes: "", date: "" });
  const [gatewayItem, setGatewayItem] = useState(null);
  const [processing, setProcessing] = useState(false);

  const canCreate = user?.role === "ADMIN" || user?.role === "PLANNER";

  useEffect(() => {
    const init = async () => {
      try {
        const res = await weddingService.list({ limit: 100 });
        const list = res.data.data || [];
        setWeddings(list);
        if (list.length === 1) setWeddingId(list[0].id);
        else if (list.length > 1) setWeddingId(list[0].id);
      } catch {
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!weddings.length && weddingId === "") return;
    const wid = weddingId ? { weddingId } : {};
    const fetchCashbox = async () => {
      try {
        const [pRes, eRes] = await Promise.all([
          paymentService.list({ ...wid, limit: 1000 }),
          expenseService.list({ ...wid, limit: 1000 }),
        ]);
        setAllPayments((pRes.data.data || []).map(mapPayment));
        setAllExpenses((eRes.data.data || []).map(mapExpense));
      } catch {
        setAllPayments([]);
        setAllExpenses([]);
      }
    };
    fetchCashbox();
  }, [weddingId, weddings.length, cashboxTick]);

  useEffect(() => {
    if (!weddings.length && weddingId === "") return;
    const fetchExpenses = async (p) => {
      try {
        const res = await expenseService.list({ ...(weddingId ? { weddingId } : {}), page: p, limit: PAGE_SIZE });
        const items = res.data.data || [];
        setExpenses(items.map(mapExpense));
        setExpTotal(res.data.meta?.total ?? items.length);
        setExpTotalPages(res.data.meta?.totalPages ?? 1);
      } catch {
        setExpenses([]);
        setExpTotal(0);
      }
    };
    fetchExpenses(1);
  }, [weddingId, weddings.length, activeTab]);

  useEffect(() => {
    if (!weddings.length && weddingId === "") return;
    const fetchPayments = async (p) => {
      try {
        const res = await paymentService.list({ ...(weddingId ? { weddingId } : {}), page: p, limit: PAGE_SIZE });
        const items = res.data.data || [];
        setPayments(items.map(mapPayment));
        setPayTotal(res.data.meta?.total ?? items.length);
        setPayTotalPages(res.data.meta?.totalPages ?? 1);
      } catch {
        setPayments([]);
        setPayTotal(0);
      }
    };
    fetchPayments(1);
  }, [weddingId, weddings.length, activeTab]);

  const totalBudget = allExpenses.reduce((s, e) => s + e.amount, 0);
  const totalPaid = allExpenses.filter(e => e.paid).reduce((s, e) => s + e.amount, 0);
  const totalUnpaid = allExpenses.filter(e => !e.paid).reduce((s, e) => s + e.amount, 0);
  const paidCount = allExpenses.filter(e => e.paid).length;
  const pendingCount = allExpenses.filter(e => !e.paid).length;

  const payTotalAmt = payments.reduce((s, p) => s + p.amount, 0);
  const payPaid = payments.filter(p => p.status === "PAID").reduce((s, p) => s + p.amount, 0);
  const payPending = payments.filter(p => p.status !== "PAID").reduce((s, p) => s + p.amount, 0);

  const cashIn = allPayments.filter(p => p.status === "PAID").reduce((s, p) => s + p.amount, 0);
  const cashOut = allExpenses.filter(e => e.paid).reduce((s, e) => s + e.amount, 0);
  const cashboxBalance = cashIn - cashOut;

  const changeExpPage = (p) => {
    setExpPage(p);
    expenseService.list({ ...(weddingId ? { weddingId } : {}), page: p, limit: PAGE_SIZE })
      .then(res => {
        const items = res.data.data || [];
        setExpenses(items.map(mapExpense));
        setExpTotal(res.data.meta?.total ?? items.length);
        setExpTotalPages(res.data.meta?.totalPages ?? 1);
      })
      .catch(() => setExpenses([]));
  };

  const changePayPage = (p) => {
    setPayPage(p);
    paymentService.list({ ...(weddingId ? { weddingId } : {}), page: p, limit: PAGE_SIZE })
      .then(res => {
        const items = res.data.data || [];
        setPayments(items.map(mapPayment));
        setPayTotal(res.data.meta?.total ?? items.length);
        setPayTotalPages(res.data.meta?.totalPages ?? 1);
      })
      .catch(() => setPayments([]));
  };

  const budgetChartData = useMemo(() => {
    const grouped = {};
    allExpenses.forEach(e => {
      if (!e.date) return;
      const m = new Date(e.date).toLocaleString("en-US", { month: "short" });
      grouped[m] = (grouped[m] || 0) + e.amount;
    });
    return Object.entries(grouped).map(([month, spent]) => ({ month, spent }));
  }, [allExpenses]);

  const expensePieData = useMemo(() => {
    const grouped = {};
    allExpenses.forEach(e => { grouped[e.category] = (grouped[e.category] || 0) + e.amount; });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [allExpenses]);

  const openAdd = () => { setEditItem(null); setForm({ category: "Venue", description: "", amount: "", date: "", paid: false }); setShowModal(true); };
  const openEdit = (e) => { setEditItem(e); setForm({ category: e.category, description: e.description, amount: String(e.amount), date: e.date, paid: e.paid }); setShowModal(true); };

  const toApiPayload = (formData) => ({
    weddingId: weddingId || undefined,
    category: formData.category,
    description: formData.description,
    amount: Number(formData.amount),
    expenseDate: formData.date,
    paymentStatus: formData.paid ? "PAID" : "PENDING",
  });

  const save = async () => {
    if (!form.description || !form.amount) { toast.error("Fill required fields"); return; }
    if (!weddingId) { toast.error("No wedding selected"); return; }
    const payload = toApiPayload(form);
    setProcessing(true);
    try {
      if (editItem) {
        const res = await expenseService.update(editItem.id, payload);
        setExpenses(es => es.map(e => e.id === editItem.id ? mapExpense(res.data.data) : e));
        toast.success("Expense updated!");
      } else {
        const res = await expenseService.create(payload);
        setExpenses(es => [...es, mapExpense(res.data.data)]);
        toast.success("Expense added!");
      }
      setShowModal(false);
      setCashboxTick(t => t + 1);
      changeExpPage(expPage);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save expense");
    } finally {
      setProcessing(false);
    }
  };

  const markPaid = async (id) => {
    try {
      await expenseService.update(id, { paymentStatus: "PAID" });
      toast.success("Marked as paid");
      setCashboxTick(t => t + 1);
      changeExpPage(expPage);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to mark as paid");
    }
  };

  const openAddPayment = () => { setPayForm({ amount: "", method: "CARD", notes: "", date: "" }); setShowPaymentModal(true); };

  const createPayment = async () => {
    if (!payForm.amount || Number(payForm.amount) <= 0) { toast.error("Enter a valid amount"); return; }
    if (!weddingId) { toast.error("No wedding selected"); return; }
    setProcessing(true);
    try {
      await paymentService.create({
        weddingId,
        amount: Number(payForm.amount),
        paymentMethod: payForm.method,
        paymentDate: payForm.date || undefined,
        notes: payForm.notes || undefined,
      });
      toast.success("Payment created — complete it via the gateway");
      setShowPaymentModal(false);
      setCashboxTick(t => t + 1);
      changePayPage(payPage);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create payment");
    } finally {
      setProcessing(false);
    }
  };

  const processOutcome = async (outcome) => {
    setProcessing(true);
    try {
      await paymentService.dummyPay(gatewayItem.id, outcome);
      if (outcome === "SUCCESS") toast.success("Payment successful — transaction recorded");
      else if (outcome === "FAILED") toast.error("Payment failed");
      else toast.info("Payment cancelled");
      setGatewayItem(null);
      setCashboxTick(t => t + 1);
      changePayPage(payPage);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gateway error");
    } finally {
      setProcessing(false);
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
      case "overview":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Budget" value={fmt(totalBudget)} icon="Wallet" color="bg-primary" />
              <StatCard label="Total Paid" value={fmt(totalPaid)} sub={`${paidCount} expenses`} icon="CheckCircle" color="bg-emerald-500" />
              <StatCard label="Pending" value={fmt(totalUnpaid)} sub={`${pendingCount} expenses`} icon="AlertCircle" color="bg-amber-400" />
              <StatCard label="Paid %" value={totalBudget ? `${Math.round(totalPaid / totalBudget * 100)}%` : "0%"} icon="TrendingUp" color="bg-rose-400" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card rounded-2xl border border-border p-5">
                <h3 className="font-semibold mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Monthly Spending</h3>
                {budgetChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={budgetChartData} barSize={32}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F5EDEE" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#8B6B71" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#8B6B71" }} axisLine={false} tickLine={false} tickFormatter={v => `${v / 100000}L`} />
                      <Tooltip formatter={(v) => fmt(v)} />
                      <Bar dataKey="spent" fill="#B76E79" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">No data found</div>
                )}
              </div>
              <div className="bg-card rounded-2xl border border-border p-5">
                <h3 className="font-semibold mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Expense Breakdown</h3>
                {expensePieData.length > 0 ? (
                  <PieChart width={200} height={200}>
                    <Pie data={expensePieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                      {expensePieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => fmt(v)} />
                  </PieChart>
                ) : (
                  <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">No data found</div>
                )}
                <div className="flex flex-wrap gap-3 mt-3 justify-center">
                  {expensePieData.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-1.5 text-xs">
                      <div className="size-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-muted-foreground">{d.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case "expenses":
        return (
          <div>
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      {["Category", "Description", "Amount", "Date", "Status", "Actions"].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map(e => (
                      <tr key={e.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-medium text-foreground">{e.category}</td>
                        <td className="px-4 py-3 text-muted-foreground">{e.description}</td>
                        <td className="px-4 py-3">{fmt(e.amount)}</td>
                        <td className="px-4 py-3 text-muted-foreground">{formatDate(e.date)}</td>
                        <td className="px-4 py-3"><Badge status={e.paid ? "paid" : "unpaid"} /></td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            {!e.paid && <Btn variant="primary" size="sm" onClick={() => markPaid(e.id)}><CheckCircle size={12} /> Mark Paid</Btn>}
                            {user?.role !== "CLIENT" && <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => openEdit(e)}><CreditCard size={14} className="text-muted-foreground" /></button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {expenses.length === 0 && <div className="text-center py-12 text-muted-foreground">No data found</div>}
              </div>
              <Pagination page={expPage} totalPages={expTotalPages} total={expTotal} limit={PAGE_SIZE} onChange={changeExpPage} />
            </div>
          </div>
        );
      case "payments":
        return (
          <div className="space-y-4">
            <div className="flex justify-end">
              {canCreate && <Btn variant="primary" size="sm" onClick={openAddPayment}><Plus size={14} /> New Payment</Btn>}
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-teal-50 to-amber-50 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="size-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
                  <Wallet size={24} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-emerald-800 uppercase tracking-widest">Cash Box</p>
                  <p className={`text-3xl font-bold ${cashboxBalance >= 0 ? "text-emerald-700" : "text-red-600"}`}>{fmt(cashboxBalance)}</p>
                  <p className="text-[11px] text-emerald-700/70 mt-0.5">Auto-loaded — paid payments in, paid expenses out</p>
                </div>
              </div>
              <div className="text-right space-y-1.5">
                <p className="text-sm text-emerald-700"><span className="font-semibold">{fmt(cashIn)}</span> received ({allPayments.filter(p => p.status === "PAID").length} payments)</p>
                <p className="text-sm text-red-500"><span className="font-semibold">{fmt(cashOut)}</span> spent ({allExpenses.filter(e => e.paid).length} expenses)</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-card rounded-2xl border border-border p-5">
                <p className="text-sm text-muted-foreground">Total Paid</p>
                <p className="text-2xl font-bold text-emerald-600">{fmt(payPaid)}</p>
              </div>
              <div className="bg-card rounded-2xl border border-border p-5">
                <p className="text-sm text-muted-foreground">Total Pending</p>
                <p className="text-2xl font-bold text-destructive">{fmt(payPending)}</p>
              </div>
              <div className="bg-card rounded-2xl border border-border p-5">
                <p className="text-sm text-muted-foreground">Payment Progress</p>
                <div className="mt-2">
                  <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${payTotalAmt ? Math.round(payPaid / payTotalAmt * 100) : 0}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{payTotalAmt ? Math.round(payPaid / payTotalAmt * 100) : 0}% complete</p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      {["Date", "Amount", "Method", "Status", "Transaction", "Actions"].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map(p => (
                      <tr key={p.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 text-muted-foreground">{formatDate(p.paidDate || p.date)}</td>
                        <td className="px-4 py-3 font-semibold text-foreground">{fmt(p.amount)}</td>
                        <td className="px-4 py-3 text-muted-foreground">{p.method.replace(/_/g, " ")}</td>
                        <td className="px-4 py-3"><Badge status={p.status === "PAID" ? "paid" : p.status === "FAILED" ? "rejected" : p.status === "CANCELLED" ? "cancelled" : "pending"} /></td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {p.transactionId ? <span className="font-mono">{p.transactionId}</span> : <span className="italic">—</span>}
                          {p.paymentType && <div className="text-[11px] opacity-70">{p.paymentType.replace(/_/g, " ")}</div>}
                        </td>
                        <td className="px-4 py-3">
                          {p.status !== "PAID" ? (
                            <Btn variant="primary" size="sm" onClick={() => setGatewayItem(p)}>
                              <Banknote size={12} /> {p.status === "PENDING" ? "Pay Now" : p.status === "FAILED" ? "Retry" : "Re-process"}
                            </Btn>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-600"><CheckCircle size={12} /> Completed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {payments.length === 0 && <div className="text-center py-12 text-muted-foreground">No payments yet</div>}
              </div>
              <Pagination page={payPage} totalPages={payTotalPages} total={payTotal} limit={PAGE_SIZE} onChange={changePayPage} />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <PageHeader title="Budget Management" sub="Track expenses and payments">
        <div className="flex items-center gap-2">
          {weddings.length > 1 && (
            <Select value={weddingId} onChange={e => setWeddingId(e.target.value)} className="w-56">
              <option value="">All weddings</option>
              {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
            </Select>
          )}
          <Btn variant="primary" onClick={openAdd}><Plus size={15} /> Add Expense</Btn>
        </div>
      </PageHeader>

      <div className="bg-card rounded-2xl border border-border shadow-sm mb-6">
        <div className="flex border-b border-border">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-sm font-medium transition-colors relative ${activeTab === tab.id ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              {tab.label}
              {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
            </button>
          ))}
        </div>
        <div className="p-6">{renderTabContent()}</div>
      </div>

      {showModal && (
        <Modal title={editItem ? "Edit Expense" : "Add Expense"} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Category"><Select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                <option>Venue</option><option>Catering</option><option>Photography</option><option>Decoration</option><option>Entertainment</option><option>Invitations</option><option>Transport</option><option>Others</option>
              </Select></FormField>
              <FormField label="Date"><Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></FormField>
            </div>
            <FormField label="Description *"><Input placeholder="What is this for?" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></FormField>
            <FormField label="Amount (NPR) *"><Input type="number" placeholder="100000" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></FormField>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="paid" checked={form.paid} onChange={e => setForm({ ...form, paid: e.target.checked })} className="accent-primary" />
              <label htmlFor="paid" className="text-sm font-medium text-foreground">Mark as paid</label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={save} disabled={processing}>{processing ? "Saving..." : editItem ? "Update" : "Add Expense"}</Btn>
            </div>
          </div>
        </Modal>
      )}

      {showPaymentModal && (
        <Modal title="New Payment" onClose={() => setShowPaymentModal(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Amount (NPR) *"><Input type="number" placeholder="100000" value={payForm.amount} onChange={e => setPayForm({ ...payForm, amount: e.target.value })} /></FormField>
              <FormField label="Method"><Select value={payForm.method} onChange={e => setPayForm({ ...payForm, method: e.target.value })}>
              <option value="CASH">Cash</option><option value="BANK_TRANSFER">Bank Transfer</option><option value="CARD">Card</option><option value="CHEQUE">Cheque</option><option value="ESEWA">eSewa</option><option value="KHALTI">Khalti</option>
            </Select></FormField>
            </div>
            <FormField label="Payment Date"><Input type="date" value={payForm.date} onChange={e => setPayForm({ ...payForm, date: e.target.value })} /></FormField>
            <FormField label="Notes"><Input placeholder="Optional note" value={payForm.notes} onChange={e => setPayForm({ ...payForm, notes: e.target.value })} /></FormField>
            {payForm.amount && Number(payForm.amount) > 0 && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5">
                <p className="text-xs text-emerald-800">
                  Cash Box now <span className="font-bold">{fmt(cashboxBalance)}</span> → after success <span className="font-bold">{fmt(cashboxBalance + Number(payForm.amount))}</span>
                  <span className="ml-1 text-emerald-600">(auto-loaded)</span>
                </p>
              </div>
            )}
            {allPayments.length > 0 && (
              <div className="rounded-xl border border-border bg-muted/20 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-border">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">All Payments ({allPayments.length})</p>
                  <p className="text-[11px] text-muted-foreground">auto-refreshes</p>
                </div>
                <div className="max-h-44 overflow-y-auto divide-y divide-border">
                  {allPayments.slice().reverse().map(p => (
                    <div key={p.id} className="flex items-center justify-between px-3 py-2 text-sm">
                      <div>
                        <p className="font-medium text-foreground">{fmt(p.amount)}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatDate(p.date || p.paidDate)} · {p.method.replace(/_/g, " ")}{p.paymentType && p.paymentType !== "TEST_GATEWAY" ? ` · ${p.paymentType.replace(/_/g, " ")}` : ""}
                        </p>
                      </div>
                      <Badge status={p.status === "PAID" ? "paid" : p.status === "FAILED" ? "rejected" : p.status === "CANCELLED" ? "cancelled" : "pending"} />
                    </div>
                  ))}
                </div>
              </div>
            )}
            <p className="text-xs text-muted-foreground">The payment is created in PENDING state. You will complete it through the simulated payment gateway.</p>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowPaymentModal(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={createPayment} disabled={processing}>{processing ? "Creating..." : "Create Payment"}</Btn>
            </div>
          </div>
        </Modal>
      )}

      {gatewayItem && (
        <Modal title="Payment Gateway (Simulated)" onClose={() => setGatewayItem(null)}>
          <div className="space-y-4">
            <div className="rounded-xl bg-muted/40 p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Amount due</p>
                <p className="text-2xl font-bold text-foreground">{fmt(gatewayItem.amount)}</p>
              </div>
              <CreditCard size={32} className="text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              This is the <span className="font-semibold text-foreground">dummy payment gateway</span>. In production this step would
              redirect to a real provider (e.g. eSewa, Khalti, Stripe). Choose the outcome to simulate the provider response.
            </p>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => processOutcome("SUCCESS")}
                disabled={processing}
                className="flex flex-col items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 py-4 hover:bg-emerald-100 transition-colors disabled:opacity-50"
              >
                <CheckCircle size={22} />
                <span className="text-sm font-semibold">Success</span>
              </button>
              <button
                onClick={() => processOutcome("FAILED")}
                disabled={processing}
                className="flex flex-col items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 text-destructive py-4 hover:bg-destructive/10 transition-colors disabled:opacity-50"
              >
                <XCircle size={22} />
                <span className="text-sm font-semibold">Failed</span>
              </button>
              <button
                onClick={() => processOutcome("CANCELLED")}
                disabled={processing}
                className="flex flex-col items-center gap-2 rounded-xl border border-border bg-muted/40 text-muted-foreground py-4 hover:bg-muted transition-colors disabled:opacity-50"
              >
                <RefreshCw size={22} />
                <span className="text-sm font-semibold">Cancel</span>
              </button>
            </div>
            {processing && <p className="text-xs text-muted-foreground text-center">Contacting gateway...</p>}
          </div>
        </Modal>
      )}
    </div>
  );
}
