import { useState, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, Clock, Heart, Plus, Edit2, Trash2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "../components/common/Badge";
import { PageHeader } from "../components/common/PageHeader";
import { Modal } from "../components/common/Modal";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { Btn } from "../components/common/Btn";
import { formatDate } from "../utils/format";
import { calendarEventService } from "../services/dataService";
import { useAuth } from "../context/AuthContext";

const typeColors = {
  WEDDING: { bg: "bg-rose-500", light: "bg-rose-100 text-rose-700", dot: "bg-rose-500" },
  MEETING: { bg: "bg-amber-500", light: "bg-amber-100 text-amber-700", dot: "bg-amber-500" },
  PAYMENT: { bg: "bg-emerald-500", light: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  TASK: { bg: "bg-blue-500", light: "bg-blue-100 text-blue-700", dot: "bg-blue-500" },
  OTHER: { bg: "bg-gray-500", light: "bg-gray-100 text-gray-700", dot: "bg-gray-500" },
};

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const mapEvent = (e) => {
  const raw = e.startDateTime || "";
  const dt = raw ? new Date(raw) : null;
  return {
    id: e.id,
    title: e.title,
    description: e.description || "",
    rawDate: raw.slice(0, 10),
    date: dt && !isNaN(dt.getTime()) ? `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}` : raw.slice(0, 10),
    time: dt ? dt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "",
    type: e.eventType || "OTHER",
    location: e.location || "",
  };
};

export default function CalendarPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", eventType: "MEETING", date: "", time: "", location: "" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await calendarEventService.list({ limit: 100 });
        setEvents((res.data.data || []).map(mapEvent));
      } catch { setEvents([]); } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const calendarDays = useMemo(() => {
    const days = [];
    for (let i = 0; i < firstDayOfWeek; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }, [firstDayOfWeek, daysInMonth]);

  const isWeddingDay = (title) => !title.includes(" - ") && /Wedding$/.test(title);

  const getEventsForDay = (day) => {
    if (!day) return [];
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return events.filter(e => e.date === dateStr || e.rawDate === dateStr);
  };

  const hasWeddingDay = (day) => getEventsForDay(day).some(e => isWeddingDay(e.title));

  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  const todayDay = today.getDate();
  const isCurrentMonth = month === today.getMonth() && year === today.getFullYear();

  const upcomingEvents = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return events
      .filter(e => e.date && new Date(e.date) >= t)
      .sort((a, b) => new Date(a.date) - new Date(b.date) || a.time.localeCompare(b.time))
      .slice(0, 8);
  }, [events]);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToday = () => { const d = new Date(); setCurrentDate(new Date(d.getFullYear(), d.getMonth(), 1)); setSelectedDay(d.getDate()); };

  const monthLabel = currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const openAdd = () => {
    setEditItem(null);
    setForm({ title: "", description: "", eventType: "MEETING", date: "", time: "", location: "" });
    setShowModal(true);
  };

  const openEditEvent = (e) => {
    setEditItem(e);
    setForm({ title: e.title, description: e.description, eventType: e.type, date: e.date, time: e.time, location: e.location });
    setShowModal(true);
  };

  const saveEvent = async () => {
    if (!form.title || !form.date) { toast.error("Title and date are required"); return; }
    const payload = {
      title: form.title,
      description: form.description || undefined,
      eventType: form.eventType,
      startDateTime: form.time ? new Date(`${form.date}T${form.time}`).toISOString() : new Date(form.date).toISOString(),
      location: form.location || undefined,
    };
    try {
      if (editItem) {
        const res = await calendarEventService.update(editItem.id, payload);
        setEvents(es => es.map(e => e.id === editItem.id ? mapEvent(res.data.data) : e));
        toast.success("Event updated!");
      } else {
        const res = await calendarEventService.create(payload);
        setEvents(es => [...es, mapEvent(res.data.data)]);
        toast.success("Event created!");
      }
      setShowModal(false);
    } catch { toast.error("Failed to save event"); }
  };

  const deleteEvent = async (id) => {
    if (!confirm("Delete this event?")) return;
    try { await calendarEventService.remove(id); } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete event");
      return;
    }
    setEvents(es => es.filter(e => e.id !== id));
    toast.success("Event deleted");
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div>
      <PageHeader title="Calendar" sub={`View and manage wedding events`} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold text-foreground">{monthLabel}</h3>
                <button onClick={goToday} className="text-xs font-medium px-2.5 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors">Today</button>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-muted transition-colors"><ChevronLeft size={16} className="text-muted-foreground" /></button>
                <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-muted transition-colors"><ChevronRight size={16} className="text-muted-foreground" /></button>
              </div>
            </div>

            <div className="p-4">
              <div className="grid grid-cols-7 gap-px">
                {weekDays.map(d => (
                  <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>
                ))}
                  {calendarDays.map((day, i) => {
                  const dayEvents = getEventsForDay(day);
                  const isToday = day === todayDay && isCurrentMonth;
                  const isSelected = selectedDay === day && month === new Date().getMonth();
                  const isWeddingDate = day ? hasWeddingDay(day) : false;
                  return (
                    <div
                      key={i}
                      onClick={() => day && setSelectedDay(day)}
                      className={`min-h-[90px] p-1.5 cursor-pointer transition-all border-b border-r border-border/50 relative group ${isSelected ? "bg-primary/5" : isWeddingDate ? "bg-rose-50/60" : isToday ? "bg-primary/8" : "hover:bg-muted/30"} ${!day ? "pointer-events-none" : ""}`}
                    >
                      {day && (
                        <>
                          <div className={`size-7 flex items-center justify-center rounded-full text-sm font-medium mx-auto mb-1 relative ${isToday ? "bg-primary text-white shadow-sm" : isSelected ? "bg-primary/20 text-primary" : isWeddingDate ? "text-rose-600 font-bold ring-2 ring-rose-400 ring-offset-1" : "text-foreground"}`}>
                            {day}
                            {isWeddingDate && <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-rose-500 ring-1 ring-white" />}
                          </div>
                          <div className="space-y-0.5">
                            {dayEvents.slice(0, 3).map(e => {
                              const tc = typeColors[e.type] || typeColors.OTHER;
                              return (
                                <div
                                  key={e.id}
                                  title={e.title}
                                  className="group/event relative"
                                >
                                  <div className={`text-[10px] px-1.5 py-0.5 rounded-md text-white truncate leading-relaxed ${tc.bg} bg-opacity-90 hover:bg-opacity-100 transition-all`}>
                                    {e.title}
                                  </div>
                                  <div className="hidden group-hover/event:flex absolute z-10 left-0 top-full mt-1 bg-popover border border-border rounded-xl shadow-lg p-3 w-56 flex-col gap-1.5">
                                    <p className="text-xs font-semibold text-foreground">{e.title}</p>
                                    {e.time && <p className="text-[11px] text-muted-foreground flex items-center gap-1"><Clock size={10} /> {e.time}</p>}
                                    {e.description && <p className="text-[11px] text-muted-foreground">{e.description}</p>}
                                  </div>
                                </div>
                              );
                            })}
                            {dayEvents.length > 3 && (
                              <span className="text-[10px] text-muted-foreground font-medium px-1">+{dayEvents.length - 3} more</span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Upcoming Events</h3>
              <Btn variant="primary" size="sm" onClick={openAdd}><Plus size={14} /> Add</Btn>
            </div>
            <div className="space-y-3">
              {upcomingEvents.map(e => {
                const tc = typeColors[e.type] || typeColors.OTHER;
                return (
                  <div key={e.id} className="group flex items-start gap-3 p-2.5 rounded-xl hover:bg-muted/50 transition-colors">
                    <div className={`size-10 rounded-xl flex items-center justify-center flex-shrink-0 ${tc.light}`}>
                      {e.type === "WEDDING" ? <Heart size={16} /> : e.type === "PAYMENT" ? <span className="text-xs font-bold">$</span> : <CalendarDays size={16} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{e.title}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <CalendarDays size={11} />
                        <span>{e.date ? formatDate(e.date) : ""}</span>
                        {e.time && <><Clock size={11} /><span>{e.time}</span></>}
                      </div>
                      {e.location && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin size={10} /> {e.location}</p>}
                    </div>
                    <div className="hidden group-hover:flex items-center gap-0.5">
                      {user?.role !== "CLIENT" && <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => openEditEvent(e)}><Edit2 size={12} className="text-muted-foreground" /></button>}
                      <button className="p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => deleteEvent(e.id)}><Trash2 size={12} className="text-destructive" /></button>
                    </div>
                  </div>
                );
              })}
              {upcomingEvents.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No upcoming events</p>}
            </div>
          </div>

          {selectedDay && (
            <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <CalendarDays size={15} className="text-primary" />
                {formatDate(`${year}-${String(month + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`)}
              </h3>
              {(() => {
                const dayEvts = getEventsForDay(selectedDay);
                const weddings = dayEvts.filter(e => isWeddingDay(e.title));
                const others = dayEvts.filter(e => !isWeddingDay(e.title));
                return (
                  <div className="space-y-3">
                    {weddings.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-rose-600 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                          <Heart size={12} /> {weddings.length} Wedding{weddings.length > 1 ? "s" : ""} on this day
                        </p>
                        <div className="space-y-1.5">
                          {weddings.map(e => {
                            const coupleName = e.title.replace(/ Wedding$/, "");
                            return (
                              <div key={e.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200">
                                <div className="size-2.5 rounded-full bg-rose-500" />
                                <div className="flex-1">
                                  <p className="text-sm font-semibold text-rose-900">{coupleName}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {others.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Other Events</p>
                        <div className="space-y-1.5">
                          {others.map(e => {
                            const tc = typeColors[e.type] || typeColors.OTHER;
                            return (
                              <div key={e.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted/50 transition-colors group/item">
                                <div className={`size-2.5 rounded-full ${tc.dot}`} />
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-foreground">{e.title}</p>
                                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                    {e.time && <span>{e.time}</span>}
                                    {e.location && <span>{e.location}</span>}
                                  </div>
                                </div>
                                <div className="hidden group-hover/item:flex items-center gap-0.5">
                                  {user?.role !== "CLIENT" && <button className="p-1 rounded-lg hover:bg-muted" onClick={() => openEditEvent(e)}><Edit2 size={11} className="text-muted-foreground" /></button>}
                                  <button className="p-1 rounded-lg hover:bg-muted" onClick={() => deleteEvent(e.id)}><Trash2 size={11} className="text-destructive" /></button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {dayEvts.length === 0 && <p className="text-sm text-muted-foreground text-center py-3">No events on this day</p>}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title={editItem ? "Edit Event" : "Add Event"} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <FormField label="Title *"><Input placeholder="Event title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></FormField>
            <FormField label="Description"><textarea className="flex h-20 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground" placeholder="Add details..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Type">
                <Select value={form.eventType} onChange={e => setForm({ ...form, eventType: e.target.value })}>
                  <option value="WEDDING">Wedding</option>
                  <option value="MEETING">Meeting</option>
                  <option value="PAYMENT">Payment</option>
                  <option value="TASK">Task</option>
                  <option value="OTHER">Other</option>
                </Select>
              </FormField>
              <FormField label="Location"><Input placeholder="Venue / place" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Date *"><Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></FormField>
              <FormField label="Time"><Input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} /></FormField>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn variant="primary" onClick={saveEvent}>{editItem ? "Update" : "Add Event"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
