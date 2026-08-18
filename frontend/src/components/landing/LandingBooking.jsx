import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { CalendarHeart, CheckCircle2, Loader2, Wallet, X, User, Sparkles, ShieldCheck, CircleAlert, Building2, Store, Check, BadgeCheck, Phone } from "lucide-react";
import { toast } from "sonner";
import { SectionHeading } from "./SectionHeading";
import { Card } from "../ui/card";
import { ServicePicker } from "./ServicePicker";
import { bookingRequestService, venueService, vendorService, publicInfoService } from "../../services/dataService";
import { useAuth } from "../../context/AuthContext";
import { BOOK_CATEGORY_KEY, BOOK_VENUE_KEY, BOOK_SERVICES_KEY } from "../../utils/constants";

const MIN_GUESTS = 1;
const MAX_GUESTS = 5000;

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  weddingDate: "",
  expectedGuest: "",
  preferredLocation: "",
  message: "",
  budget: "",
  paymentMethod: "",
  paymentNumber: "",
  paymentUsername: "",
  paymentPassword: "",
  depositAmount: "",
};

const fmtNpr = (v) => {
  const n = Number(v || 0);
  return "NPR " + n.toLocaleString("en-IN");
};

const venueRate = (v) => {
  const raw = v?.priceRange;
  if (!raw) return 0;
  const num = Number(String(raw).replace(/,/g, ""));
  if (!isNaN(num)) return num;
  const m = String(raw).match(/^(\d[\d,]*)\s*-/);
  return m ? Number(m[1].replace(/,/g, "")) : 0;
};

const txnMeta = (method) => {
  switch (method) {
    case "ESEWA": return { label: "eSewa Transaction ID", placeholder: "e.g. eSewa Txn 8F2K1" };
    case "KHALTI": return { label: "Khalti Transaction ID", placeholder: "e.g. Khalti Txn 5J2M4" };
    case "BANK_TRANSFER": return { label: "Bank Reference / UTR", placeholder: "e.g. Bank ref UTR 9X2K" };
    case "CHEQUE": return { label: "Cheque Number", placeholder: "e.g. Cheque 0045712" };
    case "CARD": return { label: "Card Reference", placeholder: "e.g. Card ref 4X2K" };
    default: return { label: "Transaction / Reference ID", placeholder: "e.g. eSewa Txn 8F2K1" };
  }
};

const walletMeta = (method) => {
  if (method === "ESEWA") return { title: "eSewa", userPh: "eSewa username or email", passPh: "eSewa password" };
  if (method === "KHALTI") return { title: "Khalti", userPh: "Khalti username or mobile", passPh: "Khalti password" };
  return null;
};

export function LandingBooking() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [errors, setErrors] = useState({});
  const [budgetTouched, setBudgetTouched] = useState(false);
  const [depositTouched, setDepositTouched] = useState(false);
  const [category, setCategory] = useState(() => sessionStorage.getItem(BOOK_CATEGORY_KEY) || "");

  const [venues, setVenues] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [planners, setPlanners] = useState([]);
  const [selectedPlannerId, setSelectedPlannerId] = useState("");
  const [servicesLoading, setServicesLoading] = useState(true);
  const [selectedVenueId, setSelectedVenueId] = useState("");
  const [selectedVendorIds, setSelectedVendorIds] = useState(() => new Set());
  const [showVenuePicker, setShowVenuePicker] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      venueService.listPublic({ limit: 100 }),
      vendorService.listPublic({ limit: 200 }),
      publicInfoService.planners(),
    ])
      .then(([vRes, venRes, pRes]) => {
        if (!mounted) return;
        setVenues((vRes.data.data || []).filter((v) => v.approvalStatus !== "REJECTED"));
        setVendors((venRes.data.data || []).filter((v) => v.approvalStatus !== "REJECTED"));
        setPlanners(Array.isArray(pRes.data?.data) ? pRes.data.data : []);
      })
      .catch(() => toast.error("Could not load venues and services"))
      .finally(() => { if (mounted) setServicesLoading(false); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const venueId = sessionStorage.getItem(BOOK_VENUE_KEY);
    const servicesRaw = sessionStorage.getItem(BOOK_SERVICES_KEY);
    let serviceIds = [];
    try {
      serviceIds = servicesRaw ? JSON.parse(servicesRaw) : [];
    } catch (e) {
      serviceIds = [];
    }
    setSelectedVenueId(venueId || "");
    setSelectedVendorIds(new Set(Array.isArray(serviceIds) ? serviceIds.filter((id) => !!id) : []));
    setShowVenuePicker(!venueId);
    setBudgetTouched(false);
  }, []);

  const availableVenues = venues.filter((v) => v.availabilityStatus !== "BOOKED");
  const selectedVenue = availableVenues.find((v) => v.id === selectedVenueId);
  const venueCost = venueRate(selectedVenue);
  const servicesTotal = vendors
    .filter((v) => selectedVendorIds.has(v.id))
    .reduce((s, v) => s + (Number(v.startingPrice) || 0), 0);
  const estimate = venueCost + servicesTotal;

  useEffect(() => {
    if (servicesLoading || budgetTouched) return;
    if (!selectedVenue && selectedVendorIds.size === 0) return;
    if (estimate > 0) setForm((f) => ({ ...f, budget: String(estimate) }));
  }, [servicesLoading]);

  useEffect(() => {
    if (depositTouched) return;
    const b = Number(form.budget || 0);
    if (b > 0) setForm((f) => ({ ...f, depositAmount: String(Math.round(b * 0.6)) }));
  }, [form.budget, depositTouched]);

  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    if (errors[key]) setErrors((er) => ({ ...er, [key]: "" }));
  };

  const setGuests = (e) => {
    const g = e.target.value;
    setForm((f) => ({ ...f, expectedGuest: g }));
    if (errors.expectedGuest) setErrors((er) => ({ ...er, expectedGuest: "" }));
  };

  const selectVenue = (v) => {
    setSelectedVenueId(v.id);
    setErrors((er) => ({ ...er, venue: "" }));
    if (!budgetTouched) {
      const total = venueRate(v) + servicesTotal;
      setForm((f) => ({ ...f, budget: String(total) }));
    }
  };

  const toggleService = (v) => {
    const willAdd = !selectedVendorIds.has(v.id);
    setSelectedVendorIds((prev) => {
      const next = new Set(prev);
      if (willAdd) next.add(v.id);
      else next.delete(v.id);
      return next;
    });
    const delta = willAdd ? (Number(v.startingPrice) || 0) : -(Number(v.startingPrice) || 0);
    if (!budgetTouched) {
      const total = venueCost + servicesTotal + delta;
      setForm((f) => ({ ...f, budget: String(total) }));
    }
  };

  const clearCategory = () => {
    sessionStorage.removeItem(BOOK_CATEGORY_KEY);
    sessionStorage.removeItem(BOOK_VENUE_KEY);
    sessionStorage.removeItem(BOOK_SERVICES_KEY);
    setCategory("");
  };

  const validate = () => {
    const er = {};
    if (!form.fullName.trim()) er.fullName = "Full name is required";
    else if (form.fullName.trim().length < 3) er.fullName = "Please enter your full name (min 3 characters)";
    if (!form.email.trim()) er.email = "Email address is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er.email = "Enter a valid email, e.g. you@example.com";
    if (!form.phone.trim()) er.phone = "Phone number is required";
    else if (!/^[0-9+\-\s]{7,15}$/.test(form.phone.trim())) er.phone = "Enter a valid phone number, e.g. 98XXXXXXXX";
    if (!form.weddingDate) er.weddingDate = "Wedding date is required";
    else if (new Date(form.weddingDate) < new Date(new Date().setHours(0, 0, 0, 0))) er.weddingDate = "Wedding date must be today or in the future";
    if (!form.expectedGuest) er.expectedGuest = "Expected guests is required";
    else if (Number(form.expectedGuest) < MIN_GUESTS) er.expectedGuest = `Expected guests must be at least ${MIN_GUESTS}`;
    else if (Number(form.expectedGuest) > MAX_GUESTS) er.expectedGuest = `Expected guests can be at most ${MAX_GUESTS}`;
    if (!form.preferredLocation.trim()) er.preferredLocation = "Preferred location is required";
    if (availableVenues.length && !selectedVenueId) er.venue = "Please select your preferred venue";
    const budgetNum = Number(form.budget || 0);
    if (!form.budget || String(form.budget).trim() === "" || form.budget === "0") er.budget = "Choose a venue or services to build your estimate, or enter one manually";
    else if (budgetNum < 0) er.budget = "Budget must be a positive number";
    const minDeposit = Math.round(budgetNum * 0.6);
    const depositNum = Number(form.depositAmount);
    if (!form.depositAmount || String(form.depositAmount).trim() === "" || !(depositNum > 0)) {
      er.depositAmount = `A deposit of at least 60% of your budget (${fmtNpr(minDeposit)}) is required`;
    } else if (depositNum < minDeposit) {
      er.depositAmount = `Deposit must be at least 60% of your budget (${fmtNpr(minDeposit)})`;
    } else if (depositNum > budgetNum) {
      er.depositAmount = "Deposit cannot exceed your estimated budget";
    }
    if (!form.paymentMethod) er.paymentMethod = "Select a payment method for your deposit";
    if (form.paymentMethod !== "CASH" && !form.paymentNumber.trim()) er.paymentNumber = "Enter the payment transaction ID or reference";
    if (form.paymentMethod === "ESEWA" || form.paymentMethod === "KHALTI") {
      const wTitle = form.paymentMethod === "ESEWA" ? "eSewa" : "Khalti";
      if (!form.paymentUsername.trim()) er.paymentUsername = `Enter your ${wTitle} username`;
      if (!form.paymentPassword.trim()) er.paymentPassword = `Enter your ${wTitle} password`;
    }
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setSubmitting(true);
    try {
      const res = await bookingRequestService.createPublic({
        clientName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        weddingDate: form.weddingDate,
        expectedGuest: Number(form.expectedGuest),
        budget: Number(form.budget),
        preferredLocation: form.preferredLocation.trim(),
        venueId: selectedVenueId || undefined,
        vendorIds: [...selectedVendorIds].join(","),
        plannerId: selectedPlannerId || undefined,
        message: form.message.trim() || (category ? `I'd like to book ${category} services.` : undefined),
        paymentMethod: form.paymentMethod || undefined,
        paymentNumber: form.paymentNumber.trim() || undefined,
        depositAmount: form.depositAmount ? Number(form.depositAmount) : undefined,
      });
      clearCategory();
      setSubmitted(res.data.data);
      toast.success("Booking request submitted successfully!");
    } catch (err) {
      const details = err.response?.data?.details;
      if (Array.isArray(details) && details.length) {
        toast.error(details[0].msg || "Please check the highlighted fields");
      } else {
        toast.error(err.response?.data?.message || "Failed to submit booking request");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = (hasError) =>
    "w-full rounded-xl border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition-colors " +
    (hasError
      ? "border-red-300 focus:border-red-400 focus:ring-red-300/40"
      : "border-border focus:border-primary/40 focus:ring-primary/40");

  const FieldError = ({ k }) =>
    errors[k] ? (
      <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
        <CircleAlert size={12} className="shrink-0" /> {errors[k]}
      </p>
    ) : null;

  const today = new Date().toISOString().slice(0, 10);

  return (
    <section id="booking" className="py-20 lg:py-28 scroll-mt-24" aria-label="Book your wedding">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Booking Registration"
          title="Book Your Wedding Date"
          description="Register your wedding with us and our planning team will review your request. Pick a venue, add the services you need, and we'll estimate your budget as you go."
        />

        <div className="mt-12 grid lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            <Card className="p-6 bg-card rounded-2xl border border-border shadow-sm">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><CalendarHeart size={18} className="text-primary" /> How it works</h3>
              <ol className="space-y-4 text-sm text-muted-foreground">
                {[
                  "Choose your venue and add the services you need.",
                  "Your budget estimate updates as you make your selections.",
                  "Pick your preferred planner after setting your budget.",
                  "Our team reviews your request (usually within 24 hours).",
                  "Once approved, your wedding is created with your chosen planner.",
                ].map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="size-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </Card>
            <Card className="p-6 bg-card rounded-2xl border border-border shadow-sm">
              <h3 className="font-semibold text-foreground mb-3 text-sm">What we need from you</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><Building2 size={14} className="text-primary" /> Your preferred venue (fixed rate shown)</p>
                <p className="flex items-center gap-2"><Store size={14} className="text-primary" /> The services you'd like us to arrange</p>
                <p className="flex items-center gap-2"><CalendarHeart size={14} className="text-primary" /> Your wedding date (must be in the future)</p>
                <p className="flex items-center gap-2"><Wallet size={14} className="text-primary" /> Your expected budget</p>
              </div>
            </Card>
          </div>

          <Card className="lg:col-span-3 p-6 sm:p-8 bg-card rounded-2xl border border-border shadow-sm">
            {submitted ? (
              <div className="text-center py-10">
                <CheckCircle2 size={56} className="mx-auto text-emerald-500 mb-4" />
                <h3 className="text-2xl font-bold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>Booking Request Submitted!</h3>
                <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                  Thank you, <span className="font-semibold text-foreground">{submitted.clientName}</span>! Our team will review your request for{" "}
                  <span className="font-semibold text-foreground">{new Date(submitted.weddingDate).toLocaleDateString()}</span> and get back to you at{" "}
                  <span className="font-semibold text-foreground">{submitted.email}</span>.
                </p>
                <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-muted/50 px-4 py-2 text-sm">
                  <span className="text-muted-foreground">Reference:</span>
                  <span className="font-mono font-semibold text-foreground">{submitted.id.slice(0, 8).toUpperCase()}</span>
                </div>
                <div className="mt-2 inline-flex items-center gap-2 rounded-xl bg-muted/50 px-4 py-2 text-sm">
                  <span className="text-muted-foreground">Estimated Budget:</span>
                  <span className="font-mono font-semibold text-foreground">{fmtNpr(submitted.budget)}</span>
                </div>
                {submitted.depositAmount && (
                  <div className="mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2 text-sm">
                    <Wallet size={14} className="text-emerald-600" />
                    <span className="text-muted-foreground">Deposit paid via {submitted.paymentMethod?.replace(/_/g, " ")}:</span>
                    <span className="font-mono font-semibold text-emerald-600">{fmtNpr(submitted.depositAmount)}</span>
                  </div>
                )}
                {submitted.planner?.fullName && (
                  <div className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary/10 border border-primary/30 px-4 py-2 text-sm">
                    <BadgeCheck size={14} className="text-primary" />
                    <span className="text-muted-foreground">Preferred planner:</span>
                    <span className="font-semibold text-foreground">{submitted.planner.fullName}</span>
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-6">Keep this reference for any follow-ups. You can also check the status on your dashboard after signing in.</p>
                {user ? (
                  <button
                    onClick={() => navigate("/portal")}
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground px-6 py-3 text-sm font-semibold hover:opacity-90 transition-all"
                  >
                    Track this request in my portal <CalendarHeart size={16} />
                  </button>
                ) : (
                  <button
                    onClick={() => navigate("/login")}
                    className="mt-6 text-sm font-medium text-primary hover:underline"
                  >
                    Sign in to track this request
                  </button>
                )}
                <button
                  onClick={() => { setSubmitted(null); setForm(initialForm); setBudgetTouched(false); setErrors({}); setSelectedVenueId(""); setSelectedVendorIds(new Set()); setSelectedPlannerId(""); }}
                  className="mt-6 text-sm font-medium text-primary hover:underline"
                >
                  Submit another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-7">
                {category && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/5 px-4 py-3">
                    <p className="text-sm text-foreground">
                      Booking for <span className="font-semibold text-primary">{category}</span> services — we'll include this in your request.
                    </p>
                    <button type="button" onClick={clearCategory} className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" aria-label="Remove selected service">
                      <X size={15} />
                    </button>
                  </div>
                )}

                <div>
                  <h4 className="flex items-center gap-2 font-semibold text-foreground"><User size={16} className="text-primary" /> Contact Details</h4>
                  <p className="text-xs text-muted-foreground mb-4">How we can reach you about your booking</p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-foreground block mb-1.5">Full Name <span className="text-primary">*</span></label>
                      <input className={inputCls(errors.fullName)} placeholder="Groom & Bride names — e.g. Aarav & Anisha" value={form.fullName} onChange={set("fullName")} />
                      <FieldError k="fullName" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground block mb-1.5">Email Address <span className="text-primary">*</span></label>
                      <input className={inputCls(errors.email)} type="email" placeholder="you@example.com" value={form.email} onChange={set("email")} />
                      <FieldError k="email" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground block mb-1.5">Phone Number <span className="text-primary">*</span></label>
                      <input className={inputCls(errors.phone)} type="tel" placeholder="98XXXXXXXX" value={form.phone} onChange={set("phone")} />
                      <FieldError k="phone" />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <h4 className="flex items-center gap-2 font-semibold text-foreground"><CalendarHeart size={16} className="text-primary" /> Wedding Details</h4>
                  <p className="text-xs text-muted-foreground mb-4">Tell us about your big day</p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-foreground block mb-1.5">Wedding Date <span className="text-primary">*</span></label>
                      <input className={inputCls(errors.weddingDate)} type="date" min={today} value={form.weddingDate} onChange={set("weddingDate")} />
                      <FieldError k="weddingDate" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground block mb-1.5">Expected Guests <span className="text-primary">*</span></label>
                      <input className={inputCls(errors.expectedGuest)} type="number" min={MIN_GUESTS} max={MAX_GUESTS} placeholder="300" value={form.expectedGuest} onChange={setGuests} />
                      <FieldError k="expectedGuest" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium text-foreground block mb-1.5">Preferred Location <span className="text-primary">*</span></label>
                      <input className={inputCls(errors.preferredLocation)} placeholder="e.g. Kathmandu, Pokhara, Lalitpur, Butwal" value={form.preferredLocation} onChange={set("preferredLocation")} />
                      <FieldError k="preferredLocation" />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <h4 className="flex items-center gap-2 font-semibold text-foreground"><Building2 size={16} className="text-primary" /> Choose Your Venue</h4>
                  <p className="text-xs text-muted-foreground mb-4">Select your preferred venue — its fixed rate is added to your budget estimate.</p>
                  {servicesLoading ? (
                    <p className="text-sm text-muted-foreground py-2">Loading venues...</p>
                  ) : availableVenues.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-2">No venues available yet.</p>
                  ) : !showVenuePicker && selectedVenue ? (
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="rounded-xl border border-primary bg-primary/5 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium text-sm">{selectedVenue.venueName}</p>
                          <Check size={16} className="text-primary shrink-0" />
                        </div>
                        <p className="text-xs text-muted-foreground">{selectedVenue.location || selectedVenue.address}</p>
                        <p className="text-sm font-semibold mt-1.5">Fixed rate: <span className="text-primary">{venueCost > 0 ? fmtNpr(venueCost) : "On request"}</span></p>
                        <button
                          type="button"
                          onClick={() => setShowVenuePicker(true)}
                          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          Change venue
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {availableVenues.map((v) => {
                        const active = v.id === selectedVenueId;
                        const rate = venueRate(v);
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => { selectVenue(v); setShowVenuePicker(false); }}
                            className={"text-left rounded-xl border p-3 transition-colors " + (active ? "border-primary bg-primary/5" : "border-border hover:border-primary/40")}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium text-sm">{v.venueName}</p>
                              {active && <Check size={16} className="text-primary shrink-0" />}
                            </div>
                            <p className="text-xs text-muted-foreground">{v.location || v.address}</p>
                            <p className="text-sm font-semibold mt-1.5">Fixed rate: <span className="text-primary">{rate > 0 ? fmtNpr(rate) : "On request"}</span></p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <FieldError k="venue" />
                </div>

                <div className="pt-6 border-t border-border">
                  <h4 className="flex items-center gap-2 font-semibold text-foreground"><Store size={16} className="text-primary" /> Select Services</h4>
                  <p className="text-xs text-muted-foreground mb-4">Pick a service from the dropdown to see its details, then add it to your booking — your estimate grows with each one.</p>
                  {servicesLoading ? (
                    <p className="text-sm text-muted-foreground py-2">Loading services...</p>
                  ) : vendors.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-2">No services available yet.</p>
                  ) : (
                    <ServicePicker
                      vendors={vendors}
                      selectedVendorIds={selectedVendorIds}
                      onToggle={toggleService}
                    />
                  )}
                </div>

                <div className="pt-6 border-t border-border">
                  <h4 className="flex items-center gap-2 font-semibold text-foreground"><Wallet size={16} className="text-primary" /> Budget Estimate</h4>
                  <p className="text-xs text-muted-foreground mb-4">Based on your venue and selected services. You can adjust the figure manually.</p>
                  <div className="grid sm:grid-cols-2 gap-4 items-start">
                    <div>
                      <label className="text-sm font-medium text-foreground block mb-1.5">Estimated Budget (NPR) <span className="text-primary">*</span></label>
                      <input
                        className={inputCls(errors.budget)}
                        type="number"
                        min="0"
                        placeholder="e.g. 2250000"
                        value={form.budget}
                        onChange={(e) => { setBudgetTouched(true); set("budget")(e); }}
                      />
                      {selectedVenueId || selectedVendorIds.size ? (
                        <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-2 flex-wrap">
                          <span>Auto estimate: <span className="font-medium text-foreground">{fmtNpr(estimate)}</span></span>
                          {budgetTouched && (
                            <button
                              type="button"
                              onClick={() => { setBudgetTouched(false); setForm((f) => ({ ...f, budget: String(estimate) })); }}
                              className="inline-flex items-center gap-1 text-primary hover:underline"
                            >
                              Use that
                            </button>
                          )}
                        </p>
                      ) : null}
                      <FieldError k="budget" />
                    </div>
                    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Estimate Summary</p>
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between"><span className="text-muted-foreground">Venue fixed rate</span><span className="font-medium text-foreground">{fmtNpr(venueCost)}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Selected services</span><span className="font-medium text-foreground">{fmtNpr(servicesTotal)}</span></div>
                        <div className="flex justify-between border-t border-primary/10 pt-2 mt-2 text-base">
                          <span className="font-semibold text-foreground">Estimated total</span>
                          <span className="font-bold text-primary">{fmtNpr(estimate)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <h4 className="flex items-center gap-2 font-semibold text-foreground"><BadgeCheck size={16} className="text-primary" /> Choose Your Planner</h4>
                  <p className="text-xs text-muted-foreground mb-4">
                    Pick the planner you'd like to manage your wedding — they'll be assigned once your booking is approved.
                    {selectedPlannerId ? "" : " You can skip this and we'll assign the best available planner."}
                  </p>
                  {servicesLoading ? (
                    <p className="text-sm text-muted-foreground py-2">Loading planners...</p>
                  ) : planners.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-2">Planners list coming soon — we'll assign the best one for you.</p>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {planners.map((p) => {
                        const active = p.id === selectedPlannerId;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setSelectedPlannerId(active ? "" : p.id)}
                            className={"text-left rounded-xl border p-3 transition-colors " + (active ? "border-primary bg-primary/5" : "border-border hover:border-primary/40")}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="size-9 rounded-full bg-secondary flex items-center justify-center shrink-0 overflow-hidden">
                                {p.profilePhoto ? (
                                  <img src={p.profilePhoto} alt={p.fullName} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                                ) : (
                                  <span className="font-bold text-primary text-xs" style={{ fontFamily: "Playfair Display, serif" }}>
                                    {String(p.fullName || "P").split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("")}
                                  </span>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm flex items-center gap-1.5">
                                  {p.fullName}
                                  <BadgeCheck size={13} className="text-primary shrink-0" />
                                </p>
                                <p className="text-xs text-muted-foreground">{p.weddingsCount || 0} weddings planned · {p.clientsCount || 0} clients{p.phone ? ` · ${p.phone}` : ""}</p>
                              </div>
                              {active && <Check size={16} className="text-primary shrink-0" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t border-border">
                  <h4 className="flex items-center gap-2 font-semibold text-foreground"><Wallet size={16} className="text-primary" /> Payment Option</h4>
                  <p className="text-xs text-muted-foreground mb-4">A deposit of at least <span className="font-semibold text-foreground">60% of your estimated budget</span> is compulsory to confirm your booking — it is auto-loaded below and recorded against your wedding once approved.</p>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium text-foreground block mb-1.5">Payment Method <span className="text-primary">*</span></label>
                      <select className={inputCls(errors.paymentMethod)} value={form.paymentMethod} onChange={set("paymentMethod")}>
                        <option value="">Select...</option>
                        {["CASH", "BANK_TRANSFER", "CARD", "CHEQUE", "ESEWA", "KHALTI"].map((m) => (
                          <option key={m} value={m}>{m.replace(/_/g, " ")}</option>
                        ))}
                      </select>
                      <FieldError k="paymentMethod" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground block mb-1.5">Deposit Amount (NPR) <span className="text-primary">*</span></label>
                      <input
                        className={inputCls(errors.depositAmount)}
                        type="number"
                        min="0"
                        placeholder={form.budget ? `e.g. ${Math.round(Number(form.budget) * 0.6).toLocaleString("en-IN")}` : "e.g. 600000"}
                        value={form.depositAmount}
                        onChange={(e) => { setDepositTouched(true); set("depositAmount")(e); }}
                      />
                      {form.budget && (
                        <>
                          <p className="text-xs text-muted-foreground mt-1.5">Minimum 60%: {fmtNpr(Math.round(Number(form.budget) * 0.6))}</p>
                          {!depositTouched && (
                            <p className="text-xs text-emerald-600 mt-0.5 flex items-center gap-1"><CircleAlert size={11} /> Auto-loaded 60% of your budget</p>
                          )}
                        </>
                      )}
                      <FieldError k="depositAmount" />
                    </div>
                    {form.paymentMethod !== "CASH" && (
                      <div>
                        <label className="text-sm font-medium text-foreground block mb-1.5">{txnMeta(form.paymentMethod).label} <span className="text-primary">*</span></label>
                        <input className={inputCls(errors.paymentNumber)} placeholder={txnMeta(form.paymentMethod).placeholder} value={form.paymentNumber} onChange={set("paymentNumber")} />
                        <FieldError k="paymentNumber" />
                      </div>
                    )}
                    {(() => { const wallet = walletMeta(form.paymentMethod); return wallet ? (
                      <div className="sm:col-span-3 rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Pay via {wallet.title} — enter your {wallet.title} credentials</p>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-sm font-medium text-foreground block mb-1.5">{wallet.title} Username <span className="text-primary">*</span></label>
                            <input className={inputCls(errors.paymentUsername)} type="text" autoComplete="off" placeholder={wallet.userPh} value={form.paymentUsername} onChange={set("paymentUsername")} />
                            <FieldError k="paymentUsername" />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground block mb-1.5">{wallet.title} Password <span className="text-primary">*</span></label>
                            <input className={inputCls(errors.paymentPassword)} type="password" autoComplete="off" placeholder={wallet.passPh} value={form.paymentPassword} onChange={set("paymentPassword")} />
                            <FieldError k="paymentPassword" />
                          </div>
                        </div>
                      </div>
                    ) : null; })()}
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <h4 className="flex items-center gap-2 font-semibold text-foreground"><Sparkles size={16} className="text-primary" /> Your Message</h4>
                  <p className="text-xs text-muted-foreground mb-4">Optional — tell us about your dream wedding</p>
                  <textarea className={inputCls(false)} rows={3} placeholder="Theme, rituals, preferred vendors, special requests..." value={form.message} onChange={set("message")} />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground px-6 py-3 text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-60"
                  >
                    {submitting ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : <><CalendarHeart size={16} /> Submit Booking Request</>}
                  </button>
                  <p className="text-xs text-muted-foreground mt-3 text-center flex items-center justify-center gap-1.5">
                    <ShieldCheck size={13} className="text-primary shrink-0" /> Your details are kept private. By submitting, you agree to be contacted by our planning team.
                  </p>
                </div>
              </form>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}