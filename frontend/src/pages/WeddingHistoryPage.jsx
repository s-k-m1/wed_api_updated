import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { Heart, CalendarDays, MapPin, Users, CheckCircle, X } from "lucide-react";
import { StatCard } from "../components/common/StatCard";
import { PageHeader } from "../components/common/PageHeader";
import { Pagination } from "../components/common/Pagination";
import { formatDate } from "../utils/format";
import { weddingService, coupleService } from "../services/dataService";

const PAGE_SIZE = 10;

export default function WeddingHistoryPage() {
  const [weddings, setWeddings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  const fetchData = async (p) => {
    try {
      const [wRes, cRes] = await Promise.all([
        weddingService.list({ page: p, limit: PAGE_SIZE, status: "COMPLETED" }),
        coupleService.list({ limit: 100 }),
      ]);
      const coupleMap = {};
      (cRes.data.data || []).forEach(c => {
        if (c.weddingId) coupleMap[c.weddingId] = c;
      });
      const items = (wRes.data.data || []);
      setWeddings(items.map(w => ({
        ...w,
        couple: coupleMap[w.id] || null,
        groomName: coupleMap[w.id]?.groomName || "",
        brideName: coupleMap[w.id]?.brideName || "",
      })));
      setTotal(wRes.data.meta?.total ?? items.length);
      setTotalPages(wRes.data.meta?.totalPages ?? 1);
    } catch {
      setWeddings([]);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Wedding History" sub={`${weddings.length} completed celebrations`} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Completed Weddings" value={String(weddings.length)} icon="CheckCircle" color="bg-emerald-500" />
        <StatCard label="Total Couples" value={String(weddings.length)} icon="Heart" color="bg-primary" />
      </div>

      {weddings.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Heart size={48} className="mx-auto mb-4 text-muted-foreground/30" />
          <p className="text-lg font-medium">No completed weddings yet</p>
          <p className="text-sm mt-1">Past weddings will appear here once their date passes</p>
        </div>
      ) : (
        <div className="space-y-4">
          {weddings.map(w => (
            <div key={w.id} className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="size-14 rounded-2xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <CheckCircle size={24} className="text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  {w.groomName && w.brideName ? (
                    <>
                      <h3 className="font-bold text-lg text-foreground">{w.groomName} <span className="text-muted-foreground font-light">&</span> {w.brideName}</h3>
                      <p className="text-sm text-muted-foreground">{w.title}</p>
                    </>
                  ) : (
                    <h3 className="font-bold text-lg text-foreground">{w.title}</h3>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5"><CalendarDays size={14} /> {formatDate(w.weddingDate)}</span>
                    <span className="flex items-center gap-1.5"><Users size={14} /> {w.guestCount ?? w.expectedGuest ?? 0} guests</span>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">Completed</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} total={total} limit={PAGE_SIZE} onChange={changePage} className="mt-6 bg-card rounded-2xl border border-border" />
    </div>
  );
}
