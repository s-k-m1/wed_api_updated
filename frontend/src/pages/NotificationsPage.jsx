import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { Bell, Heart, DollarSign, ClipboardList, Store, CheckCheck, Check, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "../components/common/Badge";
import { Pagination } from "../components/common/Pagination";
import { PageHeader } from "../components/common/PageHeader";
import { SearchBar } from "../components/common/SearchBar";
import { Select } from "../components/common/Select";
import { Btn } from "../components/common/Btn";
import { formatDateTime } from "../utils/format";
import { notificationService, noticeService } from "../services/dataService";
import NoticeDetailModal from "../components/notice/NoticeDetailModal";

const typeConfig = {
  wedding: { icon: Heart, color: "bg-primary", bg: "bg-primary/10" },
  payment: { icon: DollarSign, color: "bg-emerald-500", bg: "bg-emerald-100" },
  rsvp: { icon: ClipboardList, color: "bg-amber-400", bg: "bg-amber-100" },
  vendor: { icon: Store, color: "bg-blue-400", bg: "bg-blue-100" },
};

const mapNotification = (n) => ({
    ...n,
    body: n.message ?? n.body,
    read: n.isRead ?? n.read,
    time: n.createdAt ?? n.time,
    title: n.title ?? (n.message ? n.message : "Notification"),
    type: n.type ?? "wedding",
  });

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [detailNotice, setDetailNotice] = useState(null);

  const openNoticeFromNotification = async (n) => {
    if (!n.noticeId) return;
    try {
      const res = await noticeService.getById(n.noticeId);
      setDetailNotice(res.data.data);
    } catch {
      toast.error("Could not load notice detail");
    }
  };

  const fetchData = async (p) => {
    try {
      const res = await notificationService.list({ page: p, limit: 10 });
      const items = res.data.data || [];
      setNotifications(items.map(mapNotification));
      setTotal(res.data.meta?.total ?? items.length);
      setTotalPages(res.data.meta?.totalPages ?? 1);
    } catch {
      setNotifications([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(1);
  }, []);

  const changePage = (p) => {
    setPage(p);
    fetchData(p);
  };

  const filtered = notifications.filter(n =>
    n.body?.toLowerCase().includes(search.toLowerCase()) &&
    (typeFilter === "all" || n.type === typeFilter)
  );

  const unreadCount = notifications.filter(n => !n.read).length;

  const markRead = async (id) => {
    try { await notificationService.markRead(id); } catch {}
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = async () => {
    try { await notificationService.markAllRead(); } catch {}
    setNotifications(ns => ns.map(n => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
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
      <PageHeader title="Notifications" sub={`${unreadCount} unread`}>
        {unreadCount > 0 && (
          <Btn variant="secondary" onClick={markAllRead}><CheckCheck size={14} /> Mark All Read</Btn>
        )}
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search notifications..." /></div>
        <Select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="sm:w-40">
          <option value="all">All Types</option>
          <option value="wedding">Wedding</option>
          <option value="rsvp">RSVP</option>
          <option value="payment">Payment</option>
          <option value="vendor">Vendor</option>
        </Select>
      </div>

      <div className="space-y-3">
        {filtered.map(n => {
          const config = typeConfig[n.type] || typeConfig.wedding;
          const Icon = config.icon;
          return (
            <div
              key={n.id}
              className={`bg-card rounded-2xl border p-4 flex items-start gap-4 transition-all hover:shadow-sm ${n.read ? "border-border" : "border-primary/30 bg-primary/[0.02]"} ${n.noticeId ? "cursor-pointer" : ""}`}
              onClick={n.noticeId ? () => openNoticeFromNotification(n) : undefined}
            >
              <div className={`size-10 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
                <Icon size={18} className={config.color.replace("bg-", "text-")} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className={`text-sm ${n.read ? "text-foreground" : "text-foreground font-semibold"}`}>{n.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{n.body}</p>
                  </div>
                  {!n.read && <div className="size-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground">{formatDateTime(n.time)}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground">{n.type}</span>
                    {!n.read && (
                      <button onClick={() => markRead(n.id)} className="text-xs text-primary hover:underline flex items-center gap-0.5">
                        <Check size={11} /> Read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-16">
            <Bell size={40} className="mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground">No notifications</p>
          </div>
        )}
      </div>
      <Pagination page={page} totalPages={totalPages} total={total} limit={10} onChange={changePage} className="mt-4 bg-card rounded-2xl border border-border" />
      <NoticeDetailModal notice={detailNotice} open={!!detailNotice} onOpenChange={(v) => { if (!v) setDetailNotice(null); }} />
    </div>
  );
}
