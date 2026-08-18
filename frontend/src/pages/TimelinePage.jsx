import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { Plus, ChevronLeft, ChevronRight, Edit2, Trash2, Clock, List, Columns3, ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "../components/common/Modal";
import { Badge } from "../components/common/Badge";
import { PageHeader } from "../components/common/PageHeader";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Textarea } from "../components/common/Textarea";
import { Btn } from "../components/common/Btn";
import { formatDate } from "../utils/format";
import { taskService, weddingService } from "../services/dataService";
import { useAuth } from "../context/AuthContext";

const columns = [
  { id: "todo", label: "To Do", color: "bg-gray-100" },
  { id: "inprogress", label: "In Progress", color: "bg-blue-100" },
  { id: "done", label: "Done", color: "bg-emerald-100" },
];

const apiStatusToView = { PENDING: "todo", IN_PROGRESS: "inprogress", COMPLETED: "done" };
const viewStatusToApi = { todo: "PENDING", inprogress: "IN_PROGRESS", done: "COMPLETED" };
const apiPriorityToView = { HIGH: "high", MEDIUM: "medium", LOW: "low" };
const viewPriorityToApi = { high: "HIGH", medium: "MEDIUM", low: "LOW" };

const mapTask = (t) => ({
  id: t.id,
  title: t.taskName || "",
  description: t.description || "",
  priority: apiPriorityToView[t.priority] || "medium",
  status: apiStatusToView[t.status] || "todo",
  dueDate: t.dueDate || "",
  assignee: t.assignedTo?.fullName || t.assignedToId || "",
  weddingId: t.weddingId,
  weddingTitle: t.wedding?.title || "",
});

export default function TimelinePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("kanban");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", priority: "medium", status: "todo", dueDate: "", assignee: "", weddingId: "" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [taskRes, weddingRes] = await Promise.allSettled([
          taskService.list({ limit: 100 }),
          weddingService.list({ limit: 100 }),
        ]);
        if (taskRes.status === "fulfilled") setTasks((taskRes.value.data.data || []).map(mapTask));
        if (weddingRes.status === "fulfilled") setWeddings(weddingRes.value.data.data || []);
      } catch { /* ignore */ } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const grouped = useMemo(() => ({
    todo: tasks.filter(t => t.status === "todo"),
    inprogress: tasks.filter(t => t.status === "inprogress"),
    done: tasks.filter(t => t.status === "done"),
  }), [tasks]);

  const openAdd = () => {
    setEditItem(null);
    setForm({ title: "", description: "", priority: "medium", status: "todo", dueDate: "", assignee: "", weddingId: weddings[0]?.id || "" });
    setShowModal(true);
  };

  const openEdit = (t) => {
    setEditItem(t);
    setForm({ title: t.title, description: t.description, priority: t.priority, status: t.status, dueDate: t.dueDate || "", assignee: t.assignee || "", weddingId: t.weddingId || weddings[0]?.id || "" });
    setShowModal(true);
  };

  const toApiPayload = (formData) => ({
    taskName: formData.title,
    description: formData.description || undefined,
    priority: viewPriorityToApi[formData.priority] || "MEDIUM",
    status: viewStatusToApi[formData.status] || "PENDING",
    dueDate: formData.dueDate || undefined,
    weddingId: formData.weddingId || undefined,
    assignedToId: formData.assignee || undefined,
  });

  const save = async () => {
    if (!form.title) { toast.error("Title required"); return; }
    if (!form.weddingId) { toast.error("Please select a wedding"); return; }
    const payload = toApiPayload(form);
    try {
      if (editItem) {
        const res = await taskService.update(editItem.id, payload);
        setTasks(ts => ts.map(t => t.id === editItem.id ? mapTask(res.data.data) : t));
        toast.success("Task updated!");
      } else {
        const res = await taskService.create(payload);
        setTasks(ts => [...ts, mapTask(res.data.data)]);
        toast.success("Task added!");
      }
      setShowModal(false);
    } catch {
      toast.error("Failed to save task");
    }
  };

  const moveTask = async (id, newStatus) => {
    const apiStatus = viewStatusToApi[newStatus] || "PENDING";
    try {
      await taskService.update(id, { status: apiStatus });
      setTasks(ts => ts.map(t => t.id === id ? { ...t, status: newStatus } : t));
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update task");
    }
  };

  const del = async (id) => {
    try {
      await taskService.remove(id);
      setTasks(ts => ts.filter(t => t.id !== id));
      toast.success("Task removed.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove task");
    }
  };

  const statusOrder = { todo: 0, inprogress: 1, done: 2 };
  const sortedTasks = [...tasks].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Timeline & Tasks" sub="Manage your wedding tasks">
        <div className="flex items-center gap-2">
          <div className="bg-card border border-border rounded-xl flex">
            <button onClick={() => setView("kanban")} className={`p-2 rounded-l-xl transition-colors ${view === "kanban" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}><Columns3 size={15} /></button>
            <button onClick={() => setView("list")} className={`p-2 rounded-r-xl transition-colors ${view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}><List size={15} /></button>
          </div>
          <Btn variant="primary" onClick={openAdd}><Plus size={15} /> Add Task</Btn>
        </div>
      </PageHeader>

      {view === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map(col => (
            <div key={col.id} className="bg-card rounded-2xl border border-border shadow-sm">
              <div className={`px-4 py-3 rounded-t-2xl ${col.color} bg-opacity-50`}>
                <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
                  <Clock size={14} />
                  {col.label}
                  <span className="text-xs text-muted-foreground font-normal">({grouped[col.id].length})</span>
                </h3>
              </div>
              <div className="p-3 space-y-3 min-h-[200px]">
                {grouped[col.id].map(t => (
                  <div key={t.id} className="bg-white rounded-xl border border-border p-3 shadow-sm">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="font-medium text-sm text-foreground">{t.title}</p>
                      <Badge status={t.priority} />
                    </div>
                    {t.description && <p className="text-xs text-muted-foreground mb-2">{t.description}</p>}
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                      <span>{t.weddingTitle || t.assignee}</span>
                      {t.dueDate && <span>{formatDate(t.dueDate)}</span>}
                    </div>
                    <div className="flex items-center gap-1">
                      {col.id !== "todo" && <Btn variant="ghost" size="sm" onClick={() => moveTask(t.id, col.id === "done" ? "inprogress" : "todo")}><ArrowLeft size={12} /></Btn>}
                      {col.id !== "done" && <Btn variant="ghost" size="sm" onClick={() => moveTask(t.id, col.id === "todo" ? "inprogress" : "done")}><ArrowRight size={12} /></Btn>}
                      {user?.role !== "CLIENT" && <Btn variant="ghost" size="sm" onClick={() => openEdit(t)}><Edit2 size={12} /></Btn>}
                      <Btn variant="ghost" size="sm" onClick={() => del(t.id)}><Trash2 size={12} className="text-destructive" /></Btn>
                    </div>
                  </div>
                ))}
                {grouped[col.id].length === 0 && <div className="text-center py-8 text-muted-foreground text-sm">No tasks</div>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  {["Task", "Wedding", "Priority", "Status", "Due Date", "Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedTasks.map(t => (
                  <tr key={t.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">
                      {t.title}
                      {t.description && <p className="text-xs text-muted-foreground">{t.description}</p>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{t.weddingTitle || "-"}</td>
                    <td className="px-4 py-3"><Badge status={t.priority} /></td>
                    <td className="px-4 py-3"><Badge status={t.status} /></td>
                    <td className="px-4 py-3 text-muted-foreground">{t.dueDate ? formatDate(t.dueDate) : "-"}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {t.status !== "todo" && <Btn variant="ghost" size="sm" onClick={() => moveTask(t.id, t.status === "done" ? "inprogress" : "todo")}><ArrowLeft size={12} /></Btn>}
                        {t.status !== "done" && <Btn variant="ghost" size="sm" onClick={() => moveTask(t.id, t.status === "todo" ? "inprogress" : "done")}><ArrowRight size={12} /></Btn>}
                        {user?.role !== "CLIENT" && <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => openEdit(t)}><Edit2 size={14} className="text-muted-foreground" /></button>}
                        <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => del(t.id)}><Trash2 size={14} className="text-destructive" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sortedTasks.length === 0 && <div className="text-center py-12 text-muted-foreground">No data found</div>}
          </div>
        </div>
      )}

      {showModal && (
        <Modal title={editItem ? "Edit Task" : "Add Task"} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <FormField label="Wedding *">
              <Select value={form.weddingId} onChange={e => setForm({ ...form, weddingId: e.target.value })}>
                <option value="">Select wedding...</option>
                {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
              </Select>
            </FormField>
            <FormField label="Title *"><Input placeholder="Task title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></FormField>
            <FormField label="Description"><Input placeholder="Brief description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Priority"><Select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </Select></FormField>
              <FormField label="Status"><Select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="todo">To Do</option><option value="inprogress">In Progress</option><option value="done">Done</option>
              </Select></FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Due Date"><Input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></FormField>
              <FormField label="Assignee ID"><Input placeholder="User UUID" value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })} /></FormField>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={save}>{editItem ? "Update" : "Add Task"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
