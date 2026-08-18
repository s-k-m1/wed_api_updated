import { useEffect, useState } from "react";
import { ArrowRight, Heart, Star, Users, Wallet } from "lucide-react";
import { Reveal } from "./Reveal";
import { Btn } from "../common/Btn";
import { publicInfoService } from "../../services/dataService";

export function LandingHero() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const [couplesCount, setCouplesCount] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let mounted = true;
    publicInfoService
      .stats()
      .then((res) => {
        if (!mounted) return;
        const d = res.data.data || {};
        setCouplesCount(d.clients ?? null);
        setStats(d);
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  return (
    <section id="home" className="relative overflow-hidden" aria-label="Hero">
      <div className="absolute inset-0 -z-10" style={{ background: "linear-gradient(135deg, #FFF8F9 0%, #F9EEF0 45%, #F3E0E4 100%)" }} />
      <div
        className="absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 30%, rgba(183,110,121,0.14) 0, transparent 42%), radial-gradient(circle at 85% 75%, rgba(212,165,173,0.22) 0, transparent 45%)",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 lg:pt-36 pb-16 lg:pb-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="text-center lg:text-left">
            <Reveal>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border border-border text-sm font-medium text-primary">
                <Heart size={14} fill="currentColor" /> Your Perfect Wedding, Perfectly Planned
              </span>
            </Reveal>

            <Reveal delay={100}>
              <h1 className="mt-6 text-4xl sm:text-5xl xl:text-6xl font-bold text-foreground leading-[1.15]" style={{ fontFamily: "Playfair Display, serif" }}>
                Plan the Wedding of Your{" "}
                <span className="text-primary relative inline-block">
                  Dreams
                  <svg className="absolute -bottom-1 left-0 w-full" viewBox="0 0 120 8" fill="none" aria-hidden="true">
                    <path d="M2 6C30 1 90 1 118 6" stroke="#E8B4BC" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </span>{" "}
                with Ease
              </h1>
            </Reveal>

            <Reveal delay={200}>
              <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0">
                From venue booking to guest management, budgets to timelines — WedPlan Pro brings everything
                together in one modern, beautiful platform.
              </p>
            </Reveal>

            <Reveal delay={300}>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                <Btn size="lg" onClick={() => scrollTo("booking")} className="px-8 py-3 text-base rounded-2xl shadow-md">
                  Book Your Event <ArrowRight size={18} />
                </Btn>
                <Btn variant="secondary" size="lg" onClick={() => scrollTo("services")} className="px-8 py-3 text-base rounded-2xl">
                  Explore Services
                </Btn>
              </div>
            </Reveal>

            <Reveal delay={400}>
              <div className="mt-10 flex items-center justify-center lg:justify-start gap-3">
                <div className="flex -space-x-2" aria-hidden="true">
                  <span className="size-9 rounded-full border-2 border-card bg-primary flex items-center justify-center text-white">
                    <Users size={15} />
                  </span>
                  <span className="size-9 rounded-full border-2 border-card bg-accent flex items-center justify-center text-white">
                    <Users size={15} />
                  </span>
                  <span className="size-9 rounded-full border-2 border-card bg-muted-foreground flex items-center justify-center text-white">
                    <Users size={15} />
                  </span>
                </div>
                <div className="flex items-center gap-1" aria-label="Rated 5 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={15} className="text-amber-400" fill="#FBBF24" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  Trusted by{" "}
                  <span className="font-semibold text-foreground">
                    {couplesCount != null ? `${couplesCount}+` : "many"}
                  </span>{" "}
                  happy couples
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal variant="scale" delay={200} className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl opacity-25 blur-2xl" style={{ background: "linear-gradient(135deg, #B76E79, #E8B4BC)" }} aria-hidden="true" />
              <div className="relative bg-card rounded-3xl shadow-2xl border border-border overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border bg-secondary/60">
                  <span className="size-2.5 rounded-full bg-destructive/70" />
                  <span className="size-2.5 rounded-full bg-amber-400" />
                  <span className="size-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-3 text-xs font-medium text-muted-foreground">wedplanpro.com/dashboard</span>
                </div>

                <div className="flex">
                  <div className="hidden sm:flex flex-col gap-1.5 p-4 border-r border-border w-40 bg-card">
                    {["Dashboard", "Weddings", "Guests", "Budget", "Calendar"].map((label, i) => (
                      <span
                        key={label}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium ${i === 0 ? "bg-primary text-white" : "text-muted-foreground"}`}
                      >
                        <Heart size={12} /> {label}
                      </span>
                    ))}
                  </div>

                  <div className="flex-1 p-5 space-y-4 bg-background">
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { icon: Heart, label: "Weddings", value: stats != null ? String(stats.weddings ?? 0) : "—" },
                        { icon: Users, label: "Clients", value: stats != null ? String(stats.clients ?? 0) : "—" },
                        { icon: Wallet, label: "Vendors", value: stats != null ? String(stats.vendors ?? 0) : "—" },
                      ].map((s) => (
                        <div key={s.label} className="bg-card rounded-2xl p-3 border border-border shadow-sm">
                          <s.icon size={16} className="text-primary mb-2" />
                          <p className="text-sm font-bold text-foreground leading-none">{s.value}</p>
                          <p className="text-[11px] text-muted-foreground mt-1">{s.label}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-card rounded-2xl p-4 border border-border shadow-sm">
                      <p className="text-xs font-semibold text-foreground mb-3">Event Progress</p>
                      <div className="space-y-2.5">
                        {[
                          { label: "Venue & Decoration", value: 85, color: "bg-primary" },
                          { label: "Guest Confirmations", value: 62, color: "bg-accent" },
                          { label: "Budget Allocation", value: 74, color: "bg-muted-foreground" },
                        ].map((bar) => (
                          <div key={bar.label}>
                            <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
                              <span>{bar.label}</span>
                              <span>{bar.value}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                              <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${bar.value}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-card rounded-2xl p-4 border border-border shadow-sm flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="size-9 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-bold">
                          AS
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-foreground">Aarav & Sristi</p>
                          <p className="text-[11px] text-muted-foreground">Mar 2026 · Kathmandu</p>
                        </div>
                      </div>
                      <span className="px-2 py-1 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700">
                        Confirmed
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
