import { useEffect, useState } from "react";
import { Heart, CalendarDays, MapPin, ZoomIn } from "lucide-react";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { Modal } from "../common/Modal";
import api from "../../services/api";

const GRADIENTS = [
  "linear-gradient(135deg, #B76E79 0%, #D4A5AD 100%)",
  "linear-gradient(135deg, #D4A5AD 0%, #E8B4BC 100%)",
  "linear-gradient(135deg, #C9956C 0%, #E8B4BC 100%)",
  "linear-gradient(135deg, #8B6B71 0%, #C9956C 100%)",
];

const PHOTO_POOL = [
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1546032996-6dfacbacbf3f?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1580927752452-89d86da3fa0a?auto=format&fit=crop&w=900&q=80",
];

const FALLBACK_TILES = [
  { title: "Aarav & Sristi", date: "Mar 2025", venue: "Kathmandu" },
  { title: "Prabin & Anisha", date: "Apr 2025", venue: "Lalitpur" },
  { title: "Roshan & Nisha", date: "May 2025", venue: "Pokhara" },
  { title: "Sujan & Priya", date: "Jun 2025", venue: "Chitwan" },
  { title: "Kiran & Samjhana", date: "Jul 2025", venue: "Bhaktapur" },
  { title: "Bibek & Aashika", date: "Aug 2025", venue: "Kathmandu" },
];

function withPhoto(tile, index) {
  return { ...tile, photo: PHOTO_POOL[index % PHOTO_POOL.length] };
}

function coupleLabel(wedding) {
  const couple = wedding.couple || {};
  const names = `${couple.groomName || ""} & ${couple.brideName || ""}`.replace(/^ & | & $/, "").trim();
  return names || wedding.title || "Our Wedding";
}

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function TileImage({ tile }) {
  return (
    <>
      <img
        src={tile.photo}
        alt={`${tile.title} wedding photo`}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        onError={(e) => { e.currentTarget.style.display = "none"; }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" aria-hidden="true" />
    </>
  );
}

function Tile({ tile, onOpen, index }) {
  return (
    <button
      onClick={() => onOpen(tile)}
      className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-border shadow-sm group text-left focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:outline-none"
      style={{ background: GRADIENTS[index % GRADIENTS.length] }}
      aria-label={`View details about ${tile.title}`}
    >
      {tile.photo ? (
        <TileImage tile={tile} />
      ) : (
        <>
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: "radial-gradient(circle at 30% 40%, white 1.5px, transparent 1.5px)",
              backgroundSize: "32px 32px",
            }}
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent transition-opacity group-hover:from-black/60" />
        </>
      )}
      <div className="absolute bottom-0 inset-x-0 p-5">
        <p className="text-white font-bold flex items-center gap-1.5 drop-shadow" style={{ fontFamily: "Playfair Display, serif" }}>
          <Heart size={14} fill="white" /> {tile.title}
        </p>
        <p className="text-white/90 text-xs mt-1 flex items-center gap-1.5 drop-shadow">
          <CalendarDays size={12} /> {tile.date}
          {tile.venue ? <><span aria-hidden="true">·</span><MapPin size={12} /> {tile.venue}</> : null}
        </p>
      </div>
      <span className="absolute top-3 right-3 size-8 rounded-full bg-white/25 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true">
        <ZoomIn size={15} />
      </span>
    </button>
  );
}

export function LandingGallery() {
  const [tiles, setTiles] = useState(FALLBACK_TILES.map(withPhoto));
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api
      .get("/weddings/public/completed")
      .then((res) => {
        const weddings = Array.isArray(res.data?.data) ? res.data.data : [];
        if (weddings.length === 0) return;
        const mapped = weddings.map((w, i) => withPhoto({
          title: coupleLabel(w),
          date: formatDate(w.weddingDate),
          venue: w.venue?.venueName || w.venue?.location || "",
        }, i));
        setTiles([...mapped, ...FALLBACK_TILES.map((t, i) => withPhoto(t, mapped.length + i))].slice(0, 6));
      })
      .catch(() => setTiles(FALLBACK_TILES.map(withPhoto)));
  }, []);

  return (
    <section id="gallery" className="py-20 lg:py-28 scroll-mt-24" aria-label="Gallery">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Gallery"
          title="Moments We've Created"
          description="A glimpse into the celebrations we have planned for our clients."
        />

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tiles.map((tile, i) => (
            <Reveal key={`${tile.title}-${i}`} delay={(i % 3) * 80}>
              <Tile tile={tile} index={i} onOpen={setSelected} />
            </Reveal>
          ))}
        </div>
      </div>

      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <div
            className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-border relative"
            style={{ background: GRADIENTS[tiles.indexOf(selected) % GRADIENTS.length] }}
          >
            {selected.photo ? (
              <img
                src={selected.photo}
                alt={`${selected.title} wedding photo`}
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => { e.currentTarget.style.display = "none"; }}
              />
            ) : null}
            {!selected.photo && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Heart size={56} fill="white" className="text-white opacity-95" />
              </div>
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><CalendarDays size={15} className="text-primary" /> {selected.date}</span>
            {selected.venue && (
              <span className="flex items-center gap-1.5"><MapPin size={15} className="text-primary" /> {selected.venue}</span>
            )}
          </div>
        </Modal>
      )}
    </section>
  );
}