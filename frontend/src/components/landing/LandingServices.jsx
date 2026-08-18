import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowRight, Star, MapPin, Users, Building2, Search, Check, Plus,
  Camera, Sparkles, UtensilsCrossed, Music, Flower2, Gem, Car, Shirt,
  Lightbulb, HandHeart, PartyPopper, Cake, Store,
} from "lucide-react";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { Card } from "../ui/card";
import { ImageWithFallback } from "../common/ImageWithFallback";
import { vendorService, venueService } from "../../services/dataService";
import { BOOK_CATEGORY_KEY, BOOK_VENUE_KEY, BOOK_SERVICES_KEY } from "../../utils/constants";
import { useAuth } from "../../context/AuthContext";

const fmtNpr = (v) => {
  if (v == null || isNaN(v)) return "—";
  return `Rs. ${Number(v).toLocaleString("en-IN")}`;
};

const venueRateLabel = (v) => {
  const raw = v?.priceRange;
  if (!raw) return "On request";
  const str = String(raw).trim();
  const num = Number(str.replace(/,/g, ""));
  if (!isNaN(num) && num > 0) return `Rs. ${num.toLocaleString("en-IN")}`;
  const m = str.match(/^(\d[\d,]*)\s*-/);
  if (m) return `Rs. ${Number(m[1].replace(/,/g, "")).toLocaleString("en-IN")}+`;
  return str;
};

const CATEGORY_ICON = {
  "Photography": Camera,
  "Decoration": Sparkles,
  "Catering": UtensilsCrossed,
  "Music & Entertainment": Music,
  "Beauty & Spa": Flower2,
  "Jewelry": Gem,
  "Transportation": Car,
  "Wedding Attire": Shirt,
  "Lighting & Sound": Lightbulb,
  "Priest & Rituals": HandHeart,
  "Wedding Planning": PartyPopper,
  "Cakes & Sweets": Cake,
};

export function LandingServices() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [venues, setVenues] = useState(null);
  const [vendors, setVendors] = useState(null);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const openBooking = (category, venueId, serviceIds) => {
    sessionStorage.setItem(BOOK_CATEGORY_KEY, category ?? "");
    if (venueId) sessionStorage.setItem(BOOK_VENUE_KEY, venueId);
    else sessionStorage.removeItem(BOOK_VENUE_KEY);
    if (serviceIds && serviceIds.length) sessionStorage.setItem(BOOK_SERVICES_KEY, JSON.stringify(serviceIds));
    else sessionStorage.removeItem(BOOK_SERVICES_KEY);
    window.dispatchEvent(new StorageEvent("storage"));
  };

  // Booking requires an account. If the visitor isn't signed in, stash the
  // intended category and send them to login — LoginPage returns them here
  // (navigating to "/") so the booking modal reopens automatically.
  const requireLogin = (category, venueId, serviceIds) => {
    if (user) {
      openBooking(category, venueId, serviceIds);
    } else {
      sessionStorage.setItem(BOOK_CATEGORY_KEY, category ?? "");
      if (venueId) sessionStorage.setItem(BOOK_VENUE_KEY, venueId);
      else sessionStorage.removeItem(BOOK_VENUE_KEY);
      if (serviceIds && serviceIds.length) sessionStorage.setItem(BOOK_SERVICES_KEY, JSON.stringify(serviceIds));
      else sessionStorage.removeItem(BOOK_SERVICES_KEY);
      navigate("/login");
    }
  };

  useEffect(() => {
    let mounted = true;
    Promise.all([
      venueService.listPublic({ limit: 50 }),
      vendorService.listPublic({ limit: 200, sortBy: "startingPrice", sortOrder: "asc" }),
    ])
      .then(([vnRes, vRes]) => {
        if (!mounted) return;
        setVenues(vnRes.data.data || []);
        setVendors(vRes.data.data || []);
      })
      .catch(() => {
        if (mounted) setError(true);
      });
    return () => { mounted = false; };
  }, []);

  const loading = venues === null || vendors === null;
  const filteredVenues = (venues || []).filter((v) => {
    if (!query.trim()) return true;
    const hay = `${v.venueName} ${v.location || ""} ${v.address || ""}`.toLowerCase();
    return hay.includes(query.trim().toLowerCase());
  });

  // Group venues by city so visitors can list all venues in a chosen city.
  const cityOf = (v) => (v.location || v.address || "").split(",")[0].trim();
  const citySet = new Set();
  const cityTokens = [];
  for (const v of filteredVenues) {
    const c = cityOf(v);
    if (c && !citySet.has(c)) { citySet.add(c); cityTokens.push(c); }
  }
  const [city, setCity] = useState("All");
  const shownVenues = city === "All" ? filteredVenues : filteredVenues.filter((v) => cityOf(v) === city);

  // Responsive page size: 6 on desktop, 4 on small screens (within 3–5).
  useEffect(() => {
    const update = () => setPageSize(window.innerWidth < 640 ? 4 : 6);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Reset to the first page whenever the filtered result set changes.
  useEffect(() => {
    setPage(1);
  }, [city, query, filteredVenues.length]);

  const totalPages = Math.max(1, Math.ceil(shownVenues.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedVenues = shownVenues.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <section id="services" className="py-20 lg:py-28 scroll-mt-24 bg-secondary/40" aria-label="Services">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Plan by Venue"
          title="Find Your Venue, Then Add Everything Else"
          description="Browse our handpicked venues. Inside each one you'll see the catering, photography, decoration and other services you can bundle — so your whole wedding comes together in one place."
        />

        {loading && (
          <div className="mt-14 flex items-center justify-center gap-2 text-muted-foreground py-16">
            <Building2 size={20} className="animate-pulse" /> Loading venues from the platform...
          </div>
        )}

        {error && !loading && (
          <div className="mt-14 text-center text-muted-foreground py-16">
            <p>Venues are currently being updated. Check back soon.</p>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="mt-10 max-w-md mx-auto relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search venues by name or location..."
                className="w-full rounded-full border border-border bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            {cityTokens.length > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {["All", ...cityTokens].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCity(c)}
                    className={"rounded-full px-4 py-1.5 text-xs font-medium border transition-colors " + (city === c ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary/40")}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}

            {shownVenues.length === 0 ? (
              <p className="mt-12 text-center text-muted-foreground">No venues match your filters.</p>
            ) : (
              <>
                <div className="mt-12 grid lg:grid-cols-2 gap-6">
                  {pagedVenues.map((v) => (
                    <VenueCard key={v.id} venue={v} vendors={vendors} allVenues={filteredVenues} onBook={(venueId, serviceIds) => requireLogin("Venue", venueId, serviceIds)} onPickCity={setCity} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="rounded-full border border-border px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Prev
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setPage(n)}
                        aria-current={n === currentPage ? "page" : undefined}
                        className={"h-8 min-w-8 rounded-full px-2 text-xs font-medium border transition-colors " + (n === currentPage ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40")}
                      >
                        {n}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="rounded-full border border-border px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}

            <div className="mt-12 text-center">
              <button
                onClick={() => requireLogin("")}
                className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-semibold hover:opacity-90 transition-all hover:gap-3"
              >
                Start Planning — Submit a Booking Request <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function VenueCard({ venue, vendors, allVenues, onBook, onPickCity }) {
  const [added, setAdded] = useState(() => new Set());

  const vCityRaw = (venue.location || venue.address || "").split(",")[0].trim();
  const venueCity = vCityRaw.toLowerCase();
  const sameCityVenues = (allVenues || []).filter((o) => {
    if (o.id === venue.id) return false;
    const oc = (o.location || o.address || "").split(",")[0].trim().toLowerCase();
    return oc && oc === venueCity;
  });
  const related = vendors.filter((v) => {
    if (!venueCity) return true;
    const vc = (v.location || v.address || "").split(",")[0].trim().toLowerCase();
    if (!vc) return false;
    return venueCity.includes(vc) || vc.includes(venueCity);
  });

  const byCategory = {};
  for (const v of related) {
    if (!v.category) continue;
    (byCategory[v.category] ||= []).push(v);
  }
  const categories = Object.keys(byCategory);

  const toggle = (id) => {
    setAdded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const gallery = venue.gallery ? String(venue.gallery).split(",")[0].trim() : null;

  const statusKey = (venue.availabilityStatus || "AVAILABLE").toUpperCase();
  const statusMeta = {
    AVAILABLE: { label: "Available", dot: "bg-emerald-400" },
    BUSY: { label: "Busy", dot: "bg-amber-400" },
    BOOKED: { label: "Booked", dot: "bg-rose-400" },
  }[statusKey] || { label: "Available", dot: "bg-emerald-400" };

  return (
    <Reveal className="h-full">
      <Card className="group h-full bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40">
        <div className="relative h-52 w-full overflow-hidden bg-secondary">
          {gallery ? (
            <ImageWithFallback src={gallery} alt={venue.venueName} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-secondary to-secondary/60">
              <Building2 size={40} className="text-primary/70" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />

          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
            <span className={"size-2 rounded-full " + statusMeta.dot} /> {statusMeta.label}
          </span>

          {venue.capacity ? (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
              <Users size={12} /> {venue.capacity} guests
            </span>
          ) : null}

          <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-xl font-semibold leading-tight text-white drop-shadow-sm">{venue.venueName}</h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-white/85">
                <MapPin size={12} /> <span className="truncate">{venue.location || venue.address || "—"}</span>
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow">
              {venueRateLabel(venue)}
            </span>
          </div>
        </div>

        <div className="flex flex-col flex-1 p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Fixed venue rate</p>
            <p className="text-xs text-muted-foreground">
              {categories.length} service {categories.length === 1 ? "category" : "categories"} available
            </p>
          </div>

          <div className="mt-4 flex items-center gap-2 text-foreground">
            <Sparkles size={15} className="text-primary" />
            <p className="text-sm font-semibold">Services you can add</p>
          </div>

          {categories.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No partner services listed for this venue yet.</p>
          ) : (
            <div className="mt-3 space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {categories.map((cat) => {
                const Icon = CATEGORY_ICON[cat] || Store;
                return (
                  <div key={cat} className="rounded-xl border border-border bg-secondary/40 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-background text-primary">
                          <Icon size={14} />
                        </span>
                        {cat}
                      </p>
                      <span className="text-[11px] text-muted-foreground">
                        {byCategory[cat].length} option{byCategory[cat].length > 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {byCategory[cat].map((v) => {
                        const active = added.has(v.id);
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => toggle(v.id)}
                            className={"w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors " + (active ? "border-primary bg-primary/5" : "border-border hover:border-primary/40 hover:bg-background")}
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-foreground">{v.vendorName}</p>
                              <p className="text-xs text-muted-foreground">From {fmtNpr(v.startingPrice)}</p>
                            </div>
                            <span className={"shrink-0 inline-flex items-center gap-1 text-xs font-medium " + (active ? "text-primary" : "text-muted-foreground")}>
                              {active ? <><Check size={13} /> Added</> : <><Plus size={13} /> Add</>}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {sameCityVenues.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
                Other venues in {vCityRaw || "this city"}
              </p>
              <div className="flex flex-wrap gap-2">
                {sameCityVenues.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => onPickCity && onPickCity(vCityRaw)}
                    className="rounded-full border border-border px-3 py-1 text-xs text-foreground hover:border-primary/40 transition-colors"
                  >
                    {o.venueName}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => onBook(venue.id, Array.from(added))}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground px-5 py-3 text-sm font-semibold hover:opacity-90 transition-all"
          >
            {added.size > 0 ? `Book ${venue.venueName} + ${added.size} service${added.size > 1 ? "s" : ""}` : `Book ${venue.venueName}`}
            <ArrowRight size={15} />
          </button>
        </div>
      </Card>
    </Reveal>
  );
}
