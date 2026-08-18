import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router";
import {
  Users, UserPlus, KeyRound, Trash2, Pencil, Check, X as XIcon, ShieldCheck,
  CalendarCheck, Store, Building2, LayoutDashboard, Search, Lock, Grid3x3, Heart,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { userService } from "../services/authService";
import {
  dashboardService, bookingRequestService, weddingService, venueService, vendorService,
  seatingTableService, seatingAssignmentService, guestService,
} from "../services/dataService";
import { PageHeader } from "../components/common/PageHeader";
import { Btn } from "../components/common/Btn";
import { Badge } from "../components/common/Badge";
import { StatCard } from "../components/common/StatCard";
import { Modal } from "../components/common/Modal";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Pagination } from "../components/common/Pagination";
import { fmt, formatDate } from "../utils/format";

const ROLE_CLS = {
  ADMIN: "bg-purple-100 text-purple-700",
  PLANNER: "bg-blue-100 text-blue-700",
  CLIENT: "bg-green-100 text-green-700",
};
const STATUS_CLS = {
  ACTIVE: "bg-emerald-100 text-emerald-700",
  INACTIVE: "bg-gray-100 text-gray-600",
  SUSPENDED: "bg-red-100 text-red-700",
};
const APPROVAL_CLS = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-600",
};

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Users", icon: Users },
  { id: "bookings", label: "Booking Requests", icon: CalendarCheck },
  { id: "seating", label: "Seating", icon: Grid3x3 },
  { id: "venues", label: "Venues", icon: Building2 },
  { id: "vendors", label: "Vendors", icon: Store },
];

const emptyUserForm = { fullName: "", email: "", phone: "", role: "CLIENT", status: "ACTIVE", password: "", plannerId: "" };

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState(() => new URLSearchParams(location.search).get("tab") || "overview");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t) setTab(t);
  }, [location.search]);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;
    dashboardService.get()
      .then((res) => setStats(res.data.data))
      .catch(() => toast.error("Failed to load admin stats"))
      .finally(() => setLoading(false));
  }, [user?.role]);

  if (user?.role !== "ADMIN") {
    return (
      <div className="flex items-center justify-center min-h-[50vh] gap-2 text-muted-foreground">
        <Lock size={18} /> Admin access only
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" sub="Manage users, booking requests and content approvals from one place" />

      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={"inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors " + (tab === t.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground")}
            >
              <Icon size={15} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "overview" && <OverviewTab stats={stats} loading={loading} />}
      {tab === "users" && <UsersTab onNavigate={() => setTab("users")} />}
      {tab === "bookings" && <BookingsTab />}
      {tab === "seating" && <SeatingTab />}
      {tab === "venues" && <ApprovalsTab kind="venues" />}
      {tab === "vendors" && <ApprovalsTab kind="vendors" />}
    </div>
  );
}

function OverviewTab({ stats, loading }) {
  const navigate = useNavigate();
  const [pendingCounts, setPendingCounts] = useState({ bookings: 0, venues: 0, vendors: 0 });

  useEffect(() => {
    let active = true;
    Promise.all([
      bookingRequestService.list({ status: "PENDING", limit: 1 }),
      venueService.list({ approvalStatus: "PENDING", limit: 1 }),
      vendorService.list({ approvalStatus: "PENDING", limit: 1 }),
    ])
      .then(([b, v, ven]) => {
        if (!active) return;
        setPendingCounts({
          bookings: b.data.meta?.total || 0,
          venues: v.data.meta?.total || 0,
          vendors: ven.data.meta?.total || 0,
        });
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center min-h-[30vh]"><div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  const adminStats = stats?.adminStats;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Planners" value={String(adminStats?.totalPlanners ?? 0)} sub="Registered planners" icon="Users" color="bg-blue-500" />
        <StatCard label="Clients" value={String(adminStats?.totalClients ?? 0)} sub="Registered clients" icon="UserCheck" color="bg-green-500" />
        <StatCard label="Weddings" value={String(stats?.cards?.weddings ?? 0)} sub={`${stats?.cards?.weddings ?? 0} weddings`} icon="Heart" color="bg-primary" onClick={() => navigate("/weddings")} hint="View weddings" />
        <StatCard label="Total from All Weddings" value={fmt(adminStats?.totalWeddingBudget ?? 0)} sub={`${fmt(adminStats?.totalWeddingSpent ?? 0)} spent`} icon="Wallet" color="bg-emerald-500" onClick={() => navigate("/budget")} hint="View budget" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <PendingCard icon={CalendarCheck} label="Pending booking requests" count={pendingCounts.bookings} color="bg-amber-400" onClick={() => navigate("/admin?tab=bookings")} />
        <PendingCard icon={Building2} label="Pending venue approvals" count={pendingCounts.venues} color="bg-purple-400" onClick={() => navigate("/admin?tab=venues")} />
        <PendingCard icon={Store} label="Pending vendor approvals" count={pendingCounts.vendors} color="bg-rose-400" onClick={() => navigate("/admin?tab=vendors")} />
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><ShieldCheck size={16} className="text-primary" /> Planner Workload</h3>
        {adminStats?.plannerProgress?.length ? (
          <div className="space-y-4">
            {adminStats.plannerProgress.map((p) => (
              <div key={p.id}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="font-medium text-foreground">{p.name}</span>
                  <span className="text-xs text-muted-foreground">{p.weddingCount} weddings · {p.avgProgress}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${p.avgProgress}%` }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No planners with weddings yet.</p>
        )}
      </div>
    </div>
  );
}

function PendingCard({ icon: Icon, label, count, color, onClick }) {
  return (
    <button onClick={onClick} className="bg-card rounded-2xl border border-border shadow-sm p-5 flex items-center gap-4 text-left hover:shadow-md hover:border-primary/40 transition-all cursor-pointer">
      <div className={`p-3 rounded-xl ${color}`}><Icon size={22} className="text-white" /></div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold text-foreground">{count}</p>
      </div>
    </button>
  );
}

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [planners, setPlanners] = useState([]);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyUserForm);
  const [saving, setSaving] = useState(false);
  const [showReset, setShowReset] = useState(null);
  const [resetPassword, setResetPassword] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userService.list({ limit: 10, page, q: query || undefined });
      setUsers(res.data.data);
      setMeta(res.data.meta);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [page, query]);

  useEffect(() => {
    fetchUsers();
    userService.list({ role: "PLANNER", limit: 100 })
      .then((res) => setPlanners(res.data.data || []))
      .catch(() => {});
  }, [fetchUsers]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyUserForm);
    setShowCreate(true);
  };

  const openEdit = (u) => {
    setEditing(u);
    setForm({ fullName: u.fullName, email: u.email, phone: u.phone || "", role: u.role, status: u.status, password: "", plannerId: u.plannerId || "" });
    setShowCreate(true);
  };

  const save = async () => {
    if (!form.fullName.trim() || !form.email.trim()) {
      toast.error("Name and email are required");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        const payload = { fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone, role: form.role, status: form.status, plannerId: form.plannerId || undefined };
        if (form.password) payload.password = form.password;
        await userService.update(editing.id, payload);
        toast.success("User updated");
      } else {
        if (!form.password) { toast.error("Password is required for new users"); setSaving(false); return; }
        await userService.create({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone,
          role: form.role,
          status: form.status,
          password: form.password,
          plannerId: form.plannerId || undefined,
        });
        toast.success("User created");
      }
      setShowCreate(false);
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save user");
    } finally {
      setSaving(false);
    }
  };

  const removeUser = async (u) => {
    if (!window.confirm(`Delete user "${u.fullName}"?`)) return;
    try {
      await userService.remove(u.id);
      toast.success("User deleted");
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete user");
    }
  };

  const resetPw = async () => {
    if (!resetPassword || resetPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setSaving(true);
    try {
      await userService.resetPassword(showReset.id, { newPassword: resetPassword });
      toast.success(`Password reset for ${showReset.fullName}`);
      setShowReset(null);
      setResetPassword("");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to reset password");
    } finally {
      setSaving(false);
    }
  };

  const meId = useAuth().user?.id;

  const searchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <form onSubmit={searchSubmit} className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search users by name or email..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>
        <Btn onClick={openCreate}><UserPlus size={15} /> Add User</Btn>
      </div>

      {loading && !users.length ? (
        <div className="flex items-center justify-center py-12"><div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border bg-secondary/40">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email / Phone</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Assigned Planner</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">No users found</td></tr>
                ) : users.map((u) => {
                  const planner = planners.find((p) => p.id === u.plannerId);
                  return (
                    <tr key={u.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{u.fullName}</p>
                        <p className="text-xs text-muted-foreground">{u.id === meId ? "You" : ""}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <p>{u.email}</p>
                        {u.phone && <p className="text-xs">{u.phone}</p>}
                      </td>
                      <td className="px-4 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded ${ROLE_CLS[u.role] || ""}`}>{u.role}</span></td>
                      <td className="px-4 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded ${STATUS_CLS[u.status] || ""}`}>{u.status}</span></td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{planner?.fullName || (u.role === "CLIENT" ? "Unassigned" : "—")}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => openEdit(u)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Edit user"><Pencil size={14} /></button>
                          <button onClick={() => { setShowReset(u); setResetPassword(""); }} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Reset password"><KeyRound size={14} /></button>
                          {u.id !== meId && (
                            <button onClick={() => removeUser(u)} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-600 transition-colors" title="Delete user"><Trash2 size={14} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {meta && <Pagination page={page} totalPages={meta.totalPages} total={meta.total} limit={meta.limit} onChange={setPage} />}
        </div>
      )}

      {showCreate && (
        <Modal title={editing ? "Edit User" : "Add User"} onClose={() => setShowCreate(false)}>
          <div className="space-y-4">
            <FormField label="Full name"><Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="e.g. Ramita Shrestha" /></FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="user@example.com" /></FormField>
              <FormField label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="98XXXXXXXX" /></FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Role">
                <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="CLIENT">Client</option>
                  <option value="PLANNER">Planner</option>
                  <option value="ADMIN">Admin</option>
                </Select>
              </FormField>
              <FormField label="Status">
                <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="SUSPENDED">Suspended</option>
                </Select>
              </FormField>
            </div>
            {form.role === "CLIENT" && (
              <FormField label="Assign planner">
                <Select value={form.plannerId} onChange={(e) => setForm({ ...form, plannerId: e.target.value })}>
                  <option value="">Unassigned</option>
                  {planners.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                </Select>
              </FormField>
            )}
            <FormField label={editing ? "New password (leave blank to keep current)" : "Password"}>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" />
            </FormField>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Btn>
              <Btn onClick={save} disabled={saving}>{saving ? "Saving..." : editing ? "Save Changes" : "Create User"}</Btn>
            </div>
          </div>
        </Modal>
      )}

      {showReset && (
        <Modal title={`Reset password — ${showReset.fullName}`} onClose={() => setShowReset(null)}>
          <div className="space-y-4">
            <FormField label="New password">
              <Input type="password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} placeholder="Min 6 characters" />
            </FormField>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowReset(null)}>Cancel</Btn>
              <Btn onClick={resetPw} disabled={saving}><KeyRound size={14} /> {saving ? "Resetting..." : "Reset Password"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function BookingsTab() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [planners, setPlanners] = useState([]);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookingRequestService.list({ limit: 10, page, status: statusFilter === "ALL" ? undefined : statusFilter });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load booking requests");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchRows();
    userService.list({ role: "PLANNER", limit: 100 })
      .then((res) => setPlanners(res.data.data || []))
      .catch(() => {});
  }, [fetchRows]);

  const decide = async (row, status, plannerId) => {
    try {
      const payload = { status };
      if (plannerId) payload.plannerId = plannerId;
      const res = await bookingRequestService.update(row.id, payload);
      toast.success(status === "APPROVED" ? `Booking approved — wedding created for ${row.clientName}` : "Booking request rejected");
      if (status === "APPROVED" && res.data.data?.weddingId && plannerId) {
        await weddingService.assignPlanner(res.data.data.weddingId, { plannerId: plannerId }).catch(() => {});
      }
      fetchRows();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update booking request");
    }
  };

  const approveWithPlanner = async (row, plannerId) => {
    if (!plannerId) { toast.error("Select a planner to assign"); return; }
    await decide(row, "APPROVED", plannerId);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["PENDING", "APPROVED", "REJECTED", "ALL"].map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={"rounded-full px-4 py-1.5 text-xs font-medium border transition-colors " + (statusFilter === s ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40")}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading && !rows.length ? (
        <div className="flex items-center justify-center py-12"><div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : rows.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-10 text-center text-muted-foreground text-sm">No booking requests</div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="bg-card rounded-2xl border border-border shadow-sm p-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="size-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                  <CalendarCheck size={16} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-foreground">{r.clientName}</p>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded ${APPROVAL_CLS[r.status] || ""}`}>{r.status}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{r.email || r.phone}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDate(r.weddingDate)} · {r.expectedGuest ? `${r.expectedGuest} guests` : ""} · Budget {fmt(Number(r.budget) || 0)}
                    {r.preferredLocation ? ` · ${r.preferredLocation}` : ""}
                  </p>
                </div>
                <div className="flex gap-2 flex-shrink-0 items-center">
                  <button onClick={() => setExpanded(expanded === r.id ? null : r.id)} className="text-xs text-primary hover:underline">Details</button>
                  {r.status === "PENDING" && (
                    <>
                      <select
                        value=""
                        onChange={(e) => approveWithPlanner(r, e.target.value)}
                        className="rounded-xl border border-border bg-background px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <option value="">Approve + assign…</option>
                        {planners.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                      </select>
                      <Btn variant="danger" size="sm" onClick={() => decide(r, "REJECTED")}><XIcon size={12} /> Reject</Btn>
                    </>
                  )}
                </div>
              </div>
              {expanded === r.id && (
                <div className="mt-3 pt-3 border-t border-border grid sm:grid-cols-2 gap-3 text-sm">
                  <p className="text-muted-foreground">Message: <span className="text-foreground">{r.message || "—"}</span></p>
                  <p className="text-muted-foreground">Venue: <span className="text-foreground">{r.venueId || "Not selected"}</span></p>
                  <p className="text-muted-foreground col-span-2">Vendors: <span className="text-foreground">{r.vendorIds ? r.vendorIds.split(",").length + " selected" : "None selected"}</span></p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {meta && <Pagination page={page} totalPages={meta.totalPages} total={meta.total} limit={meta.limit} onChange={setPage} />}
    </div>
  );
}

function SeatingTab() {
  const [weddings, setWeddings] = useState([]);
  const [tables, setTables] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [guests, setGuests] = useState([]);
  const [weddingId, setWeddingId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    weddingService.list({ limit: 100 })
      .then((res) => setWeddings(res.data.data || []))
      .catch(() => setWeddings([]));
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = weddingId ? { weddingId } : {};
      const [tablesRes, assignmentsRes, guestsRes] = await Promise.all([
        seatingTableService.list({ ...params, limit: 100 }),
        seatingAssignmentService.list({ ...params, limit: 1000 }),
        guestService.list({ ...params, limit: 1000 }),
      ]);
      setTables(tablesRes.data.data || []);
      setAssignments(assignmentsRes.data.data || []);
      setGuests(guestsRes.data.data || []);
    } catch {
      setTables([]);
      setAssignments([]);
      setGuests([]);
      toast.error("Failed to load seating data");
    } finally {
      setLoading(false);
    }
  }, [weddingId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const weddingTitle = (id) => weddings.find((w) => w.id === id)?.title || "Unknown wedding";

  const namesByTable = {};
  assignments.forEach((a) => {
    if (!namesByTable[a.tableId]) namesByTable[a.tableId] = [];
    namesByTable[a.tableId].push(a);
  });

  const assignedGuestIds = new Set(assignments.map((a) => a.guestId));
  const unassigned = guests.filter((g) => !assignedGuestIds.has(g.id));
  const assignedTotal = assignments.length;

  const tablesByWedding = {};
  tables.forEach((t) => {
    const key = t.weddingId || "none";
    if (!tablesByWedding[key]) tablesByWedding[key] = [];
    tablesByWedding[key].push(t);
  });

  const unassignedByWedding = {};
  unassigned.forEach((g) => {
    const key = g.weddingId || "none";
    if (!unassignedByWedding[key]) unassignedByWedding[key] = [];
    unassignedByWedding[key].push(g);
  });

  return (
    <div className="space-y-4">
      <div className="bg-card rounded-2xl border border-border p-4">
        <label className="text-xs font-medium text-muted-foreground block mb-1.5">Wedding</label>
        <select
          value={weddingId}
          onChange={(e) => setWeddingId(e.target.value)}
          className="w-full max-w-md rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        >
          <option value="">All weddings</option>
          {weddings.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
        </select>
      </div>

      {loading && !tables.length && (
        <div className="flex items-center justify-center py-12"><div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-6">
          {Object.entries(tablesByWedding).map(([wid, weddingTables]) => (
            <div key={wid} className="bg-card rounded-2xl border border-border shadow-sm p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Heart size={14} className="text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm">{weddingTitle(wid)}</h3>
                  <p className="text-xs text-muted-foreground">{weddingTables.length} table{weddingTables.length > 1 ? "s" : ""}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {weddingTables.map((t) => {
                  const names = namesByTable[t.id] || [];
                  const count = names.length;
                  const pct = t.capacity ? Math.round((count / t.capacity) * 100) : count > 0 ? 100 : 0;
                  return (
                    <div key={t.id} className={`rounded-xl border-2 p-4 text-center ${pct >= 100 ? "border-destructive/50 bg-destructive/5" : "border-border bg-background"}`}>
                      <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">{t.tableName}</p>
                      <div className="size-10 mx-auto rounded-xl bg-secondary flex items-center justify-center mb-2">
                        <Grid3x3 size={18} className="text-primary" />
                      </div>
                      <p className="text-lg font-bold text-foreground">{count}/{t.capacity || "∞"}</p>
                      <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${pct >= 100 ? "bg-destructive" : "bg-primary"}`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{count > 0 ? `${count} guest${count > 1 ? "s" : ""}` : "Empty"}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {tables.length === 0 && !loading && (
            <div className="col-span-full text-center py-16 text-muted-foreground bg-card rounded-2xl border border-border">
              <Grid3x3 size={40} className="mx-auto mb-3 opacity-40" />
              <p>No seating tables found</p>
            </div>
          )}

          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <h3 className="font-semibold text-foreground px-5 pt-4 pb-2">Guest Assignments</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground border-b border-border bg-secondary/40">
                    <th className="px-4 py-3 font-medium">Guest</th>
                    <th className="px-4 py-3 font-medium">Wedding</th>
                    <th className="px-4 py-3 font-medium">Table</th>
                    <th className="px-4 py-3 font-medium">Seat</th>
                    <th className="px-4 py-3 font-medium">Side</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.slice(0, 50).map((a) => (
                    <tr key={a.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="px-4 py-2.5 font-medium text-foreground">{a.guestName}{a.vip ? " ⭐" : ""}</td>
                      <td className="px-4 py-2.5 text-xs text-foreground">{weddingTitle(a.weddingId)}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{a.tableName || a.tableId}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{a.seatNo || "—"}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{a.guestSide || "—"}</td>
                    </tr>
                  ))}
                  {assignments.length === 0 && (
                    <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No guests assigned yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
            <h3 className="font-semibold text-foreground mb-1">Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Tables</span><span className="font-medium text-foreground">{tables.length}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Guests assigned</span><span className="font-medium text-foreground">{assignedTotal} of {guests.length}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Unassigned guests</span><span className="font-medium text-foreground">{unassigned.length}</span></div>
            </div>
            <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-primary" style={{ width: `${guests.length ? Math.round((assignedTotal / guests.length) * 100) : 0}%` }} />
            </div>
            <p className="text-xs text-muted-foreground mt-2">Seat planning coverage across {weddings.length} weddings</p>
          </div>

          <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
            <h3 className="font-semibold text-foreground mb-3">Unassigned Guests</h3>
            {unassigned.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">All guests assigned</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(unassignedByWedding).map(([wid, weddingGuests]) => (
                  <div key={wid}>
                    <p className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                      <span className="size-1.5 rounded-full bg-amber-400" /> {weddingTitle(wid)}
                      <span className="text-muted-foreground font-normal">({weddingGuests.length})</span>
                    </p>
                    <div className="space-y-1.5">
                      {weddingGuests.map((g) => (
                        <div key={g.id} className="bg-muted/30 rounded-lg px-3 py-1.5 text-sm text-muted-foreground">
                          {g.fullName}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ApprovalsTab({ kind }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("PENDING");
  const [loading, setLoading] = useState(true);

  const service = kind === "venues" ? venueService : vendorService;
  const nameKey = kind === "venues" ? "venueName" : "vendorName";

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.list({ limit: 10, page, approvalStatus: filter === "ALL" ? undefined : filter });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (err) {
      toast.error(err?.response?.data?.message || `Failed to load ${kind}`);
    } finally {
      setLoading(false);
    }
  }, [service, kind, page, filter]);

  useEffect(() => { fetchRows(); }, [fetchRows]);

  const decide = async (row, approvalStatus) => {
    try {
      await service.update(row.id, { approvalStatus });
      toast.success(`${row[nameKey]} ${approvalStatus === "APPROVED" ? "approved" : "rejected"}`);
      fetchRows();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update approval");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex itemscenter justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["PENDING", "APPROVED", "REJECTED", "ALL"].map((s) => (
            <button
              key={s}
              onClick={() => { setFilter(s); setPage(1); }}
              className={"rounded-full px-4 py-1.5 text-xs font-medium border transition-colors " + (filter === s ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40")}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading && !rows.length ? (
        <div className="flex items-center justify-center py-12"><div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : rows.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-10 text-center text-muted-foreground text-sm">No rows found</div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="bg-card rounded-2xl border border-border shadow-sm p-4 flex items-center gap-3">
              <div className="size-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                {kind === "venues" ? <Building2 size={16} className="text-primary" /> : <Store size={16} className="text-primary" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground">{r[nameKey]}</p>
                <p className="text-xs text-muted-foreground">
                  {r.location || r.address || r.category || ""}
                  {r.startingPrice ? ` · From ${fmt(Number(r.startingPrice))}` : ""}
                </p>
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded ${APPROVAL_CLS[r.approvalStatus] || ""}`}>{r.approvalStatus}</span>
              {r.approvalStatus === "PENDING" && (
                <div className="flex gap-2 flex-shrink-0">
                  <Btn size="sm" onClick={() => decide(r, "APPROVED")}><Check size={12} /> Approve</Btn>
                  <Btn variant="danger" size="sm" onClick={() => decide(r, "REJECTED")}><XIcon size={12} /> Reject</Btn>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {meta && <Pagination page={page} totalPages={meta.totalPages} total={meta.total} limit={meta.limit} onChange={setPage} />}
    </div>
  );
}