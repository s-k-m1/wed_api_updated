import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { noticeService } from "../services/dataService";
import { PageHeader } from "../components/common/PageHeader";
import { Pagination } from "../components/common/Pagination";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import { Plus, Megaphone, Trash2, Edit2, Users, UserCog } from "lucide-react";
import NoticeDetailModal from "../components/notice/NoticeDetailModal";

const priorityColor = {
  HIGH: "bg-red-100 text-red-700 border-red-200",
  MEDIUM: "bg-yellow-100 text-yellow-700 border-yellow-200",
  LOW: "bg-green-100 text-green-700 border-green-200",
};

const targetLabel = {
  ALL: "Everyone",
  CLIENTS_ONLY: "Clients Only",
  PLANNERS_ONLY: "Planners Only",
};

export default function NoticesPage() {
  const { user } = useAuth();
  const canWrite = user?.role === "ADMIN" || user?.role === "PLANNER";
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    clientMessage: "",
    plannerMessage: "",
    targetType: "ALL",
    priority: "MEDIUM",
  });
  const [detailNotice, setDetailNotice] = useState(null);

  const fetchNotices = async (p = page) => {
    try {
      const res = await noticeService.list({ page: p, limit: 10 });
      setNotices(res.data.data || []);
      setTotal(res.data.meta?.total ?? res.data.data?.length ?? 0);
      setTotalPages(res.data.meta?.totalPages ?? 1);
    } catch {
      toast.error("Failed to load notices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotices(1); }, []);

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    const payload = {
      title: form.title,
      content: form.targetType === "PLANNERS_ONLY" ? (form.plannerMessage || form.content) : (form.clientMessage || form.content),
      clientMessage: form.clientMessage || null,
      plannerMessage: form.plannerMessage || null,
      targetType: form.targetType,
      priority: form.priority,
    };
    try {
      if (editing) {
        await noticeService.update(editing, payload);
        toast.success("Notice updated");
      } else {
        await noticeService.create(payload);
        toast.success("Notice created — notifications sent");
      }
      setOpen(false);
      setEditing(null);
      setForm({ title: "", content: "", clientMessage: "", plannerMessage: "", targetType: "ALL", priority: "MEDIUM" });
      fetchNotices();
    } catch {
      toast.error("Failed to save notice");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this notice?")) return;
    try {
      await noticeService.remove(id);
      toast.success("Notice deleted");
      fetchNotices();
    } catch {
      toast.error("Failed to delete notice");
    }
  };

  const openEdit = (notice) => {
    setEditing(notice.id);
    setForm({
      title: notice.title,
      content: notice.content || "",
      clientMessage: notice.clientMessage || "",
      plannerMessage: notice.plannerMessage || "",
      targetType: notice.targetType || "ALL",
      priority: notice.priority || "MEDIUM",
    });
    setOpen(true);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-muted-foreground">Loading notices...</p></div>;

  return (
    <div className="space-y-6">
      <PageHeader title="Notices" sub="System announcements and updates">
        {canWrite && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditing(null); setForm({ title: "", content: "", clientMessage: "", plannerMessage: "", targetType: "ALL", priority: "MEDIUM" }); } }}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-1 size-4" /> Create Notice</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing ? "Edit Notice" : "Create Notice"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                <div>
                  <label className="text-sm font-medium">Title</label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Notice title" />
                </div>
                <div>
                  <label className="text-sm font-medium">Target Audience</label>
                  <select
                    value={form.targetType}
                    onChange={(e) => setForm({ ...form, targetType: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  >
                    <option value="ALL">Everyone (Clients & Planners)</option>
                    <option value="CLIENTS_ONLY">Clients Only</option>
                    <option value="PLANNERS_ONLY">Planners Only</option>
                  </select>
                </div>
                {(form.targetType === "ALL" || form.targetType === "CLIENTS_ONLY") && (
                  <div>
                    <label className="text-sm font-medium flex items-center gap-1"><Users size={14} /> Message for Clients</label>
                    <Textarea value={form.clientMessage} onChange={(e) => setForm({ ...form, clientMessage: e.target.value })} placeholder="Message shown to client users..." rows={3} />
                  </div>
                )}
                {(form.targetType === "ALL" || form.targetType === "PLANNERS_ONLY") && (
                  <div>
                    <label className="text-sm font-medium flex items-center gap-1"><UserCog size={14} /> Message for Planners</label>
                    <Textarea value={form.plannerMessage} onChange={(e) => setForm({ ...form, plannerMessage: e.target.value })} placeholder="Message shown to planner users..." rows={3} />
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  >
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
                <p className="text-xs text-muted-foreground">Publishing will send notifications to all targeted users.</p>
                <Button onClick={handleSubmit} className="w-full">{editing ? "Update" : "Publish"}</Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </PageHeader>

      {notices.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">No notices yet.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {notices.map((notice) => {
            const displayMsg = user?.role === "PLANNER" && notice.plannerMessage
              ? notice.plannerMessage
              : user?.role === "CLIENT" && notice.clientMessage
                ? notice.clientMessage
                : notice.content;
            return (
              <Card key={notice.id} className="cursor-pointer hover:shadow-sm transition-shadow" onClick={() => setDetailNotice(notice)}>
                <CardHeader className="pb-2 flex flex-row items-start justify-between">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Megaphone size={18} className="text-primary" />
                    <CardTitle className="text-base">{notice.title}</CardTitle>
                    <Badge variant="outline" className={(priorityColor[notice.priority] || priorityColor.MEDIUM) + " text-xs"}>{notice.priority}</Badge>
                    <Badge variant="secondary" className="text-xs">{targetLabel[notice.targetType] || "Everyone"}</Badge>
                  </div>
                  {canWrite && (
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(notice)}><Edit2 size={14} /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(notice.id)}><Trash2 size={14} className="text-destructive" /></Button>
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{displayMsg}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>{new Date(notice.createdAt).toLocaleDateString()}</span>
                    {notice.clientMessage && notice.plannerMessage && (
                      <span className="flex gap-2">
                        <span className="flex items-center gap-1"><Users size={12} /> Client message available</span>
                        <span className="flex items-center gap-1"><UserCog size={12} /> Planner message available</span>
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} total={total} limit={10} onChange={(p) => { setPage(p); fetchNotices(p); }} />
      <NoticeDetailModal notice={detailNotice} open={!!detailNotice} onOpenChange={(v) => { if (!v) setDetailNotice(null); }} />
    </div>
  );
}
