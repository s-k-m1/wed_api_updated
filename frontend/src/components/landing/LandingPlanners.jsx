import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { BadgeCheck, CalendarHeart, Loader2, Phone, Star, Users } from "lucide-react";
import { toast } from "sonner";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { Modal } from "../common/Modal";
import { publicInfoService, clientPortalService, weddingService } from "../../services/dataService";
import { useAuth } from "../../context/AuthContext";

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #B76E79 0%, #D4A5AD 100%)",
  "linear-gradient(135deg, #C9956C 0%, #E8B4BC 100%)",
  "linear-gradient(135deg, #8B6B71 0%, #C9956C 100%)",
];

function initials(name) {
  return String(name || "P")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");
}

function PlannerCard({ planner, onChoose, index }) {
  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
      <div className="relative h-28" style={{ background: AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length] }}>
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "radial-gradient(circle at 30% 40%, white 1.5px, transparent 1.5px)",
            backgroundSize: "32px 32px",
          }}
          aria-hidden="true"
        />
        {planner.profilePhoto ? (
          <img src={planner.profilePhoto} alt={planner.fullName} className="absolute inset-0 w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />
        ) : null}
        <div className="absolute -bottom-7 left-5 size-14 rounded-full border-4 border-card bg-secondary flex items-center justify-center overflow-hidden">
          {planner.profilePhoto ? (
            <img src={planner.profilePhoto} alt={planner.fullName} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />
          ) : (
            <span className="font-bold text-primary text-lg" style={{ fontFamily: "Playfair Display, serif" }}>{initials(planner.fullName)}</span>
          )}
        </div>
        <span className="absolute top-3 right-3 bg-white/85 backdrop-blur-sm text-primary text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
          <BadgeCheck size={13} /> Verified
        </span>
      </div>
      <div className="px-5 pb-5 pt-10 flex flex-col flex-1">
        <h3 className="font-bold text-foreground flex items-center gap-1.5" style={{ fontFamily: "Playfair Display, serif" }}>
          {planner.fullName}
        </h3>
        <p className="text-xs text-muted-foreground mt-0.5">Senior Wedding Planner</p>
        {planner.phone && (
          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1.5"><Phone size={11} /> {planner.phone}</p>
        )}
        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><CalendarHeart size={12} className="text-primary" /> {planner.weddingsCount || 0} weddings</span>
          <span className="flex items-center gap-1.5"><Users size={12} className="text-primary" /> {planner.clientsCount || 0} clients</span>
        </div>
        <div className="mt-auto pt-4">
          <button
            onClick={() => onChoose(planner)}
            className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Choose this planner
          </button>
        </div>
      </div>
    </div>
  );
}

export function LandingPlanners() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [planners, setPlanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    publicInfoService
      .planners()
      .then((res) => setPlanners(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => toast.error("Failed to load planners"))
      .finally(() => setLoading(false));
  }, []);

  const openChoose = (planner) => {
    if (!user) {
      toast.info("Please log in as a client to choose a planner");
      setTimeout(() => navigate("/login"), 600);
      return;
    }
    if (user.role !== "CLIENT") {
      toast.error("Only clients can choose a planner");
      return;
    }
    setSelected(planner);
  };

  const confirmChoose = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const portal = await clientPortalService.getMy();
      const wedding = portal.data?.data?.wedding;
      if (!wedding || !wedding.id) {
        toast.error("You need an active wedding before choosing a planner");
        setSubmitting(false);
        setSelected(null);
        return;
      }
      await weddingService.choosePlanner(wedding.id, selected.id);
      toast.success(`${selected.fullName} is now your wedding planner!`);
      setSelected(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to choose planner");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="planners" className="py-20 lg:py-28 scroll-mt-24 bg-muted/30" aria-label="Meet our planners">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Planners"
          title="Meet Your Wedding Planners"
          description="Browse our experienced planners and choose the one who suits your celebration best."
        />

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin text-primary" />
          </div>
        ) : planners.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">Planners list coming soon.</div>
        ) : (
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {planners.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 80}>
                <PlannerCard planner={p} index={i} onChoose={openChoose} />
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <Modal title="Choose your planner" onClose={() => !submitting && setSelected(null)}>
          <div className="flex items-start gap-4">
            <div className="size-14 rounded-xl bg-secondary flex items-center justify-center shrink-0 overflow-hidden">
              {selected.profilePhoto ? (
                <img src={selected.profilePhoto} alt={selected.fullName} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />
              ) : (
                <span className="font-bold text-primary text-lg" style={{ fontFamily: "Playfair Display, serif" }}>{initials(selected.fullName)}</span>
              )}
            </div>
            <div>
              <h3 className="font-bold text-foreground">{selected.fullName}</h3>
              <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1.5">
                <CalendarHeart size={14} className="text-primary" /> {selected.weddingsCount || 0} weddings planned · {selected.clientsCount || 0} happy clients
              </p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            {selected.fullName} will be assigned as your planner and will manage your wedding from planning to the big day.
          </p>
          <div className="flex justify-end gap-3 pt-5">
            <button type="button" className="px-4 py-2.5 rounded-xl border border-border text-sm font-semibold hover:bg-muted transition-colors" disabled={submitting} onClick={() => setSelected(null)}>Cancel</button>
            <button
              type="button"
              onClick={confirmChoose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <Star size={14} />}
              {submitting ? "Assigning..." : "Confirm planner"}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}