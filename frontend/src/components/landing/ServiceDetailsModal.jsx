import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  X, Star, Store, MapPin, Phone, Clock, Loader2, ShieldCheck, CalendarHeart,
  UserRoundPlus, LogIn, Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "../common/Modal";
import { Btn } from "../common/Btn";
import { ImageWithFallback } from "../common/ImageWithFallback";
import { vendorService, vendorReviewService } from "../../services/dataService";
import { useAuth } from "../../context/AuthContext";
import { BOOK_CATEGORY_KEY } from "../../utils/constants";

const fmtNpr = (v) => (v == null || isNaN(v) ? "—" : `Rs. ${Number(v).toLocaleString("en-IN")}`);

export function ServiceDetailsModal({ service, onClose, onBook }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [vendors, setVendors] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    setVendors(null);
    setReviews(null);
    setError(false);
    Promise.all([
      vendorService.listPublic({ category: service.category, limit: 20, sortBy: "startingPrice", sortOrder: "asc" }),
      vendorReviewService.listPublic({ category: service.category, limit: 20 }),
    ])
      .then(([vRes, rRes]) => {
        if (!mounted) return;
        setVendors(vRes.data.data || []);
        setReviews(rRes.data.data || []);
      })
      .catch(() => { if (mounted) setError(true); });
    return () => { mounted = false; };
  }, [service.category]);

  const loading = vendors === null || reviews === null;
  const avgRating = reviews && reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const handleBookNow = () => {
    if (user) {
      onBook(service.category);
      return;
    }
    toast.info("You need an account to book. Please register or login first.");
  };

  return (
    <Modal title={`${service.category} Services`} onClose={onClose}>
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-border bg-muted/40 p-3 text-center">
            <p className="text-lg font-bold text-primary">{service.vendorCount}</p>
            <p className="text-xs text-muted-foreground">Verified partners</p>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 p-3 text-center">
            <p className="text-lg font-bold text-primary">{service.startingFrom != null ? fmtNpr(service.startingFrom) : "—"}</p>
            <p className="text-xs text-muted-foreground">Starting price</p>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 p-3 text-center">
            <p className="text-lg font-bold text-primary flex items-center justify-center gap-1">
              {avgRating != null ? <><Star size={14} className="fill-amber-400 text-amber-400" />{avgRating}</> : "—"}
            </p>
            <p className="text-xs text-muted-foreground">Avg. rating</p>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 text-muted-foreground py-10">
            <Loader2 size={18} className="animate-spin" /> Loading {service.category} partners...
          </div>
        )}
        {error && !loading && (
          <p className="text-center text-sm text-muted-foreground py-10">
            Details are temporarily unavailable. Please try again later.
          </p>
        )}

        {!loading && !error && (
          <>
            <div>
              <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Store size={16} className="text-primary" /> Approved partners in {service.category}
              </h4>
              {vendors.length ? (
                <div className="space-y-2.5">
                  {vendors.map((v) => (
                    <div key={v.id} className="flex items-center gap-3 rounded-xl border border-border p-3 hover:border-primary/40 transition-colors">
                      <div className="size-14 rounded-xl bg-secondary overflow-hidden flex-shrink-0">
                        {v.logo ? (
                          <ImageWithFallback src={v.logo} alt={v.vendorName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><Store size={18} className="text-primary" /></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-foreground truncate">{v.vendorName}</p>
                        <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                          {v.address && <><MapPin size={10} /> {v.address} · </>}
                          <ShieldCheck size={10} className="text-emerald-500" /> Approved
                          {v.responseTime ? <> · <Clock size={10} /> {v.responseTime}</> : null}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-semibold text-foreground">{fmtNpr(v.startingPrice)}</p>
                        <p className="text-xs text-amber-500 flex items-center gap-1 justify-end">
                          {v.averageRating != null ? <><Star size={10} className="fill-amber-400 text-amber-400" />{Number(v.averageRating).toFixed(1)}</> : "New"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No approved partners in this category yet — check back soon.</p>
              )}
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Star size={16} className="text-amber-400" /> Reviews ({reviews.length})
              </h4>
              {reviews.length ? (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div key={r.id} className="rounded-xl border border-border bg-muted/30 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground">{r.reviewer}</p>
                        <div className="flex items-center gap-1" aria-label={`Rated ${r.rating} out of 5`}>
                          {Array.from({ length: 5 }, (_, n) => (
                            <Star key={n} size={13} className={n < r.rating ? "text-amber-400" : "text-muted"} fill={n < r.rating ? "#FBBF24" : "none"} />
                          ))}
                        </div>
                      </div>
                      {r.vendorName && <p className="text-xs text-muted-foreground mt-0.5">via {r.vendorName}</p>}
                      {r.review && <p className="text-sm text-muted-foreground mt-2 leading-relaxed">“{r.review}”</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No reviews yet for {service.category} services.</p>
              )}
            </div>
          </>
        )}

        <div className="border-t border-border pt-5">
          {user ? (
            <Btn className="w-full justify-center" onClick={() => handleBookNow()}>
              <CalendarHeart size={16} /> Book {service.category} Now
            </Btn>
          ) : (
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Wallet size={15} className="text-primary flex-shrink-0" />
                An account is required to complete your booking. Already have one? Just sign in — otherwise create a free account in under a minute.
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <Btn variant="secondary" className="w-full justify-center" onClick={() => { sessionStorage.setItem(BOOK_CATEGORY_KEY, service.category); navigate("/register"); }}>
                  <UserRoundPlus size={16} /> Create an Account
                </Btn>
                <Btn className="w-full justify-center" onClick={() => { sessionStorage.setItem(BOOK_CATEGORY_KEY, service.category); navigate("/login"); }}>
                  <LogIn size={16} /> I Already Have an Account
                </Btn>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
