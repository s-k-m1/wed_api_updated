import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, Loader2, Quote, Star } from "lucide-react";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { Card } from "../ui/card";
import { publicInfoService } from "../../services/dataService";

const PALETTE = ["#B76E79", "#C9956C", "#8B6B71", "#D4A5AD", "#6B8E7B", "#7B8FA1"];
const initialsOf = (name) => (name || "?")
  .split(/\s+/)
  .map((w) => w[0])
  .slice(0, 2)
  .join("")
  .toUpperCase();

export function LandingTestimonials() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef(null);
  const total = (items || []).length;

  useEffect(() => {
    let mounted = true;
    publicInfoService
      .testimonials({ limit: 8 })
      .then((res) => { if (mounted) setItems(res.data.data || []); })
      .catch(() => { if (mounted) setError(true); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (paused || total < 2) return;
    timer.current = setInterval(() => setIndex((prev) => (prev + 1) % total), 4500);
    return () => clearInterval(timer.current);
  }, [paused, total]);

  const goTo = useCallback((i) => setIndex((i + total) % total), [total]);

  if (error) {
    return (
      <section id="testimonials" className="py-20 lg:py-28 scroll-mt-24 bg-secondary/40" aria-label="Testimonials">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Testimonials"
            title="Stories From Happy Couples"
            description="Real feedback from clients and partners on the platform."
          />
          <p className="mt-10 text-center text-muted-foreground">Testimonials are temporarily unavailable.</p>
        </div>
      </section>
    );
  }

  const testimonial = (items || [])[index] || null;

  return (
    <section id="testimonials" className="py-20 lg:py-28 scroll-mt-24 bg-secondary/40" aria-label="Testimonials">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Testimonials"
          title="Stories From Happy Couples"
          description="Real feedback from clients and partners on the platform."
        />

        <Reveal delay={150}>
          <div
            className="mt-14 max-w-3xl mx-auto"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            role="region"
            aria-roledescription="carousel"
            aria-label="Customer testimonials"
          >
            {items === null && (
              <div className="flex items-center justify-center gap-2 text-muted-foreground py-20">
                <Loader2 size={20} className="animate-spin" /> Loading reviews...
              </div>
            )}
            {testimonial && (
              <Card className="relative p-8 sm:p-12 bg-card rounded-3xl border border-border shadow-xl text-center">
                <Quote size={48} className="absolute top-6 left-6 text-accent opacity-80" aria-hidden="true" />
                <div className="flex justify-center gap-1 mb-5" aria-label={`Rated ${testimonial.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, n) => (
                    <Star key={n} size={18} className={n < testimonial.rating ? "text-amber-400" : "text-muted"} fill={n < testimonial.rating ? "#FBBF24" : "none"} />
                  ))}
                </div>
                <blockquote className="text-lg sm:text-xl text-foreground leading-relaxed" style={{ fontFamily: "Playfair Display, serif" }}>
                  “{testimonial.comment || "No comment provided."}”
                </blockquote>
                <div className="mt-8 flex items-center justify-center gap-3">
                  <span
                    className="size-12 rounded-full text-white flex items-center justify-center text-sm font-bold"
                    style={{ backgroundColor: PALETTE[index % PALETTE.length] }}
                  >
                    {initialsOf(testimonial.reviewer)}
                  </span>
                  <div className="text-left">
                    <p className="font-semibold text-foreground">{testimonial.reviewer}</p>
                    <p className="text-sm text-muted-foreground">Reviewed {testimonial.vendor}</p>
                  </div>
                </div>
              </Card>
            )}
            {testimonial === null && items !== null && !error && (
              <div className="text-center text-muted-foreground py-20">
                No reviews yet — be the first to share your experience after your wedding!
              </div>
            )}

            {total > 1 && (
              <div className="mt-6 flex items-center justify-center gap-4">
                <button
                  onClick={() => goTo(index - 1)}
                  className="p-2 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="flex gap-2" role="tablist" aria-label="Testimonial navigation">
                  {items.map((t, i) => (
                    <button
                      key={t.id}
                      role="tab"
                      aria-selected={i === index}
                      aria-label={`Go to testimonial ${i + 1}`}
                      onClick={() => goTo(i)}
                      className={`size-2.5 rounded-full transition-all ${i === index ? "w-7 bg-primary" : "bg-accent hover:bg-primary/50"}`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => goTo(index + 1)}
                  className="p-2 rounded-xl border border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
                  aria-label="Next testimonial"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
