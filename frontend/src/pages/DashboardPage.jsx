import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, Heart, Users, Store, Wallet, BarChart as BarChart2, CalendarCheck, Check, X as XIcon, CalendarHeart, Send, Megaphone } from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, CartesianGrid, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { Btn } from "../components/common/Btn";
import { Badge } from "../components/common/Badge";
import { StatCard } from "../components/common/StatCard";
import { Modal } from "../components/common/Modal";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Textarea } from "../components/common/Textarea";
import { dashboardService, weddingService, taskService, bookingRequestService, notificationService } from "../services/dataService";
import { fmt, formatDate } from "../utils/format";
import RoleGate from "../components/RoleGate";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cards, setCards] = useState(null);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [tasksByStatus, setTasksByStatus] = useState([]);
  const [rsvpData, setRsvpData] = useState([]);
  const [budgetChartData, setBudgetChartData] = useState([]);
  const [adminStats, setAdminStats] = useState(null);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNotify, setShowNotify] = useState(false);
  const [sending, setSending] = useState(false);
  const [notifyForm, setNotifyForm] = useState({ target: "ALL", title: "", message: "", priority: "MEDIUM" });

  useEffect(() => {
    const id = setTimeout(() => setLoading(false), 10000);
    const fetchData = async () => {
      try {
        const res = await dashboardService.get();
        const d = res.data.data;
        setCards(d.cards || {});
        setUpcomingEvents(d.upcomingEvents || []);
        setTasksByStatus(d.tasksByStatus || []);
        setRsvpData(d.rsvpData || []);
        setBudgetChartData(d.budgetChartData || []);
        setAdminStats(d.adminStats || null);

        if (!d.upcomingEvents || d.upcomingEvents.length === 0) {
          try {
            const wedRes = await weddingService.list();
            setUpcomingEvents(wedRes.data.data || []);
          } catch {}
        }
        if (!d.tasksByStatus || d.tasksByStatus.length === 0) {
          try {
            const taskRes = await taskService.list();
            setTasksByStatus(taskRes.data.data || []);
          } catch {}
        }
        if (user?.role === "ADMIN" || user?.role === "PLANNER") {
          try {
            const brRes = await bookingRequestService.list({ limit: 100 });
            setBookingRequests((brRes.data.data || []).filter(r => r.status === "PENDING"));
          } catch {}
        }
      } catch {
        setCards(null);
        try {
          const [wedRes, taskRes] = await Promise.all([weddingService.list(), taskService.list()]);
          setUpcomingEvents(wedRes.data.data || []);
          setTasksByStatus(taskRes.data.data || []);
        } catch {}
      } finally {
        setLoading(false);
        clearTimeout(id);
      }
    };
    fetchData();
    return () => clearTimeout(id);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const upcomingWeddingsList = upcomingEvents.map((w) => {
    const c = w.couple || {};
    return {
      id: w.id,
      couple: w.title || `${c.groomName || ""} & ${c.brideName || ""}`.trim() || "Wedding",
      date: w.weddingDate || w.createdAt || "",
      venue: w.venue?.venueName || "",
      status: (w.status || "planning").toLowerCase(),
      progress: w.progressPercentage ?? 0,
    };
  });

  const decideBooking = async (req, status) => {
    try {
      await bookingRequestService.update(req.id, { status });
      setBookingRequests(rs => rs.filter(r => r.id !== req.id));
      toast.success(status === "APPROVED" ? `Booking approved — wedding created for ${req.clientName}` : "Booking request rejected");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update booking request");
    }
  };

  const taskList = tasksByStatus.slice(0, 4).map((t) => ({
    text: t.taskName || t.title || "",
    done: (t.status || "").toUpperCase() === "COMPLETED",
  }));

  const sendNotification = async () => {
    if (!notifyForm.title.trim() || !notifyForm.message.trim()) {
      toast.error("Title and message are required");
      return;
    }
    setSending(true);
    try {
      const res = await notificationService.broadcast({
        target: notifyForm.target,
        title: notifyForm.title.trim(),
        message: notifyForm.message.trim(),
        priority: notifyForm.priority,
      });
      toast.success(`Notification sent to ${res.data.data.count} user(s)`);
      setShowNotify(false);
      setNotifyForm({ target: "ALL", title: "", message: "", priority: "MEDIUM" });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  const upcomingCount = cards?.weddings ?? upcomingWeddingsList.length;
  const pendingTasksCount = tasksByStatus.filter((t) => (t.status || "").toLowerCase() !== "done").length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl p-6 text-white" style={{ background: "linear-gradient(135deg, #B76E79, #D4A5AD)" }}>
        <p className="text-white/80 text-sm">{new Date().getHours() < 12 ? "Good morning," : new Date().getHours() < 17 ? "Good afternoon," : "Good evening,"}</p>
        <h2 className="text-2xl font-bold mt-0.5 flex items-center gap-2" style={{ fontFamily: "Playfair Display, serif" }}>{user?.fullName || "User"} 👋
          {user?.role && (() => {
            const labels = { ADMIN: "System Admin", PLANNER: "Planner", CLIENT: "User" };
            const colors = { ADMIN: "bg-purple-500/30 text-purple-100", PLANNER: "bg-blue-500/30 text-blue-100", CLIENT: "bg-green-500/30 text-green-100" };
            return <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${(colors[user.role] || "bg-white/20 text-white/80")}`}>{(labels[user.role] || user.role)}</span>;
          })()}
        </h2>
        <p className="text-white/70 text-sm mt-1">
          {user?.role === "CLIENT" ? (
            <>Your wedding{upcomingCount > 1 ? "s are" : " is"} being planned. Stay tuned for updates.</>
          ) : (
            <>You have <span className="text-white font-semibold">{upcomingCount} upcoming weddings</span> and{" "}
            <span className="text-white font-semibold">{pendingTasksCount} tasks</span> this week.</>
          )}
        </p>
        <div className="flex gap-3 mt-4 flex-wrap">
          {user?.role === "CLIENT" && (
            <Btn onClick={() => navigate("/")} className="!bg-white !text-primary hover:!bg-white/90" size="sm">
              <CalendarHeart size={13} /> Book a Service <ArrowRight size={13} />
            </Btn>
          )}
          <Btn variant="secondary" size="sm" onClick={() => navigate("/weddings")} className="!bg-white/20 !text-white !border-white/30 hover:!bg-white/30">
            View Weddings <ArrowRight size={13} />
          </Btn>
          {user?.role !== "CLIENT" && (
            <Btn variant="secondary" size="sm" onClick={() => navigate("/timeline")} className="!bg-white/20 !text-white !border-white/30 hover:!bg-white/30">
              My Tasks <ArrowRight size={13} />
            </Btn>
          )}
          <RoleGate allow={["ADMIN", "PLANNER"]} fallback={null}>
            <Btn variant="secondary" size="sm" onClick={() => setShowNotify(true)} className="!bg-white/20 !text-white !border-white/30 hover:!bg-white/30">
              <Megaphone size={13} /> Send Notification
            </Btn>
          </RoleGate>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Weddings" value={String(cards?.weddings ?? upcomingWeddingsList.length)} sub={`${upcomingWeddingsList.length} upcoming`} icon="Heart" color="bg-primary" onClick={() => navigate("/weddings")} hint="View all weddings" />
        <StatCard label="Total Guests" value={String(cards?.guests ?? 0)} sub={`${cards?.guests || 0} guests`} icon="Users" color="bg-rose-400" onClick={() => navigate("/guests")} hint="View all guests" />
        {user?.role !== "CLIENT" && (
          <StatCard label="Active Vendors" value={String(cards?.vendors ?? 0)} sub={`${cards?.vendors || 0} vendors`} icon="Store" color="bg-amber-400" onClick={() => navigate("/vendors")} hint="View all vendors" />
        )}
        <StatCard label="Total Budget" value={fmt((cards?.totalPaid || 0) + (cards?.totalPending || 0))} sub={cards?.totalPaid ? `${fmt(cards.totalPaid)} paid` : "No expenses"} icon="Wallet" color="bg-emerald-500" onClick={() => navigate("/budget")} hint="View budget" />
      </div>
      {adminStats && (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Planners" value={String(adminStats.totalPlanners)} sub={`${adminStats.plannerProgress.length} active`} icon="Users" color="bg-blue-500" />
        <StatCard label="Total Clients" value={String(adminStats.totalClients)} sub="registered users" icon="Users" color="bg-green-500" />
      </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-sm">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>Upcoming Weddings</h3>
            <Btn variant="ghost" size="sm" onClick={() => navigate("/weddings")}>View All <ArrowRight size={13} /></Btn>
          </div>
          <div className="divide-y divide-border">
            {upcomingWeddingsList.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No data found</div>
            ) : (
              upcomingWeddingsList.map((w) => (
                <div key={w.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-muted/40 cursor-pointer transition-colors" onClick={() => navigate("/weddings")}>
                  <div className="size-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                    <Heart size={16} className="text-primary" fill="#B76E79" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">{w.couple}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(w.date)} · {w.venue}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <Badge status={w.status} />
                    <div className="mt-1.5 w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${w.progress || 0}%` }} />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
          <h3 className="font-semibold text-foreground mb-4" style={{ fontFamily: "Playfair Display, serif" }}>RSVP Overview</h3>
          {rsvpData.length > 0 ? (
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={rsvpData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                {rsvpData.map((_, i) => <Cell key={i} fill={["#B76E79", "#C94040", "#E8B4BC"][i]} />)}
              </Pie>
              <Tooltip formatter={(v) => `${v} guests`} />
            </PieChart>
          </ResponsiveContainer>
          ) : (
          <div className="text-center py-10 text-muted-foreground text-sm">No RSVP data yet</div>
          )}
          <div className="space-y-2 mt-2">
            {rsvpData.map((r, i) => (
              <div key={r.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="size-2.5 rounded-full" style={{ background: ["#B76E79", "#C94040", "#E8B4BC"][i] }} />
                  <span className="text-muted-foreground">{r.name}</span>
                </div>
                <span className="font-semibold">{r.value}</span>
              </div>
            ))}
          </div>
          <Btn variant="secondary" size="sm" className="w-full justify-center mt-4" onClick={() => navigate("/rsvp")}>Manage RSVP</Btn>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-sm p-5">
          <h3 className="font-semibold text-foreground mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Budget Expenditure</h3>
          {budgetChartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={budgetChartData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F5EDEE" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#8B6B71" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#8B6B71" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 100000}L`} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Bar dataKey="spent" fill="#B76E79" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          ) : (
          <div className="text-center py-12 text-muted-foreground text-sm">No budget data yet</div>
          )}
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
          <h3 className="font-semibold text-foreground mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Today's Tasks</h3>
          {taskList.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">No data found</div>
          ) : (
            <div className="space-y-3">
              {taskList.map((t, i) => (
                <label key={i} className="flex items-start gap-3 cursor-pointer group">
                  <input type="checkbox" checked={t.done} className="mt-0.5 accent-primary" readOnly />
                  <span className={`text-sm ${t.done ? "line-through text-muted-foreground" : "text-foreground"}`}>{t.text}</span>
                </label>
              ))}
            </div>
          )}
          <Btn variant="secondary" size="sm" className="w-full justify-center mt-4" onClick={() => navigate("/timeline")}>All Tasks</Btn>
        </div>
      </div>

      {adminStats && adminStats.plannerProgress.length > 0 && (
      <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
        <h3 className="font-semibold text-foreground mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Planner Progress</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b border-border">
                <th className="pb-2 font-medium">Planner</th>
                <th className="pb-2 font-medium">Email</th>
                <th className="pb-2 font-medium">Weddings</th>
                <th className="pb-2 font-medium">Avg Progress</th>
              </tr>
            </thead>
            <tbody>
              {adminStats.plannerProgress.map((p) => (
                <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="py-2.5 text-foreground font-medium">{p.name}</td>
                  <td className="py-2.5 text-muted-foreground">{p.email}</td>
                  <td className="py-2.5">{p.weddingCount}</td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${p.avgProgress}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{p.avgProgress}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {adminStats && adminStats.users && adminStats.users.length > 0 && (
      <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
        <h3 className="font-semibold text-foreground mb-4" style={{ fontFamily: "Playfair Display, serif" }}>All Users</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b border-border">
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Email</th>
                <th className="pb-2 font-medium">Role</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {adminStats.users.map((u) => {
                const roleCls = { ADMIN: "bg-purple-100 text-purple-700", PLANNER: "bg-blue-100 text-blue-700", CLIENT: "bg-green-100 text-green-700" };
                const statusCls = { ACTIVE: "bg-green-100 text-green-700", INACTIVE: "bg-gray-100 text-gray-600", SUSPENDED: "bg-red-100 text-red-700" };
                return (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-2.5 text-foreground font-medium">{u.fullName}</td>
                    <td className="py-2.5 text-muted-foreground">{u.email}</td>
                    <td className="py-2.5"><span className={`text-xs font-medium px-1.5 py-0.5 rounded ${roleCls[u.role] || ""}`}>{u.role}</span></td>
                    <td className="py-2.5"><span className={`text-xs font-medium px-1.5 py-0.5 rounded ${statusCls[u.status] || ""}`}>{u.status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {(user?.role === "ADMIN" || user?.role === "PLANNER") && (
      <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>
            Booking Requests {bookingRequests.length > 0 && <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary ml-1">{bookingRequests.length} pending</span>}
          </h3>
        </div>
        {bookingRequests.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground text-sm">No pending booking requests</div>
        ) : (
          <div className="space-y-3">
            {bookingRequests.map(req => (
              <div key={req.id} className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-border p-4 hover:bg-muted/30 transition-colors">
                <div className="size-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                  <CalendarCheck size={16} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-foreground">{req.clientName}</p>
                  <p className="text-xs text-muted-foreground">{req.email || req.phone || ""}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDate(req.weddingDate)} · {req.expectedGuest ? `${req.expectedGuest} guests` : ""} · Budget {fmt(Number(req.budget) || 0)}
                  </p>
                  {req.preferredLocation && <p className="text-xs text-muted-foreground">Location: {req.preferredLocation}</p>}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Btn variant="primary" size="sm" onClick={() => decideBooking(req, "APPROVED")}><Check size={12} /> Approve</Btn>
                  <Btn variant="danger" size="sm" onClick={() => decideBooking(req, "REJECTED")}><XIcon size={12} /> Reject</Btn>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      )}

      <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
        <h3 className="font-semibold text-foreground mb-4" style={{ fontFamily: "Playfair Display, serif" }}>Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          {[
            { icon: Heart, label: "Add Wedding", path: "/weddings" },
            { icon: Users, label: "Add Guest", path: "/guests" },
            { icon: Store, label: "Add Vendor", path: "/vendors" },
            { icon: Wallet, label: "Add Expense", path: "/budget" },
            { icon: BarChart2, label: "View Reports", path: "/reports" },
          ].filter((a) => user?.role !== "CLIENT" || !a.label.startsWith("Add ")).map((a) => (
            <Btn key={a.label} variant="secondary" onClick={() => navigate(a.path)}>
              <a.icon size={15} />{a.label}
            </Btn>
          ))}
        </div>
      </div>

      {showNotify && (
        <Modal title="Send Notification" onClose={() => setShowNotify(false)}>
          <div className="space-y-4">
            <FormField label="Send to">
              <Select value={notifyForm.target} onChange={e => setNotifyForm({ ...notifyForm, target: e.target.value })}>
                <option value="ALL">All Users</option>
                <option value="CLIENT">All Clients</option>
                <option value="PLANNER">All Planners</option>
                <option value="ADMIN">All Admins</option>
              </Select>
            </FormField>
            <FormField label="Priority">
              <Select value={notifyForm.priority} onChange={e => setNotifyForm({ ...notifyForm, priority: e.target.value })}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </Select>
            </FormField>
            <FormField label="Title">
              <Input placeholder="Notification title" value={notifyForm.title} onChange={e => setNotifyForm({ ...notifyForm, title: e.target.value })} />
            </FormField>
            <FormField label="Message">
              <Textarea rows={4} placeholder="Write your message..." value={notifyForm.message} onChange={e => setNotifyForm({ ...notifyForm, message: e.target.value })} />
            </FormField>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowNotify(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={sendNotification} disabled={sending}>
                <Send size={14} /> {sending ? "Sending..." : "Send"}
              </Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
