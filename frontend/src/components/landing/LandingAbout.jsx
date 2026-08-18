import { useEffect, useState } from "react";
import { Heart, Target, Eye, Sparkles, Users, CalendarDays, Loader2 } from "lucide-react";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { Card } from "../ui/card";
import { publicInfoService } from "../../services/dataService";

const missionVision = [
  {
    icon: Target,
    title: "Our Mission",
    description: "To make world-class wedding and event planning accessible to every couple in Nepal through technology and expert care.",
  },
  {
    icon: Eye,
    title: "Our Vision",
    description: "To be the most trusted event management platform, turning every celebration into an unforgettable story.",
  },
];

export function LandingAbout() {
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(false);

  useEffect(() => {
    let mounted = true;
    publicInfoService
      .stats()
      .then((res) => { if (mounted) setStats(res.data.data); })
      .catch(() => { if (mounted) setStatsError(true); });
    return () => { mounted = false; };
  }, []);

  const statCards = stats
    ? [
        { label: "Projects", value: stats.weddings },
        { label: "Events Completed", value: stats.completedWeddings },
        { label: "Happy Customers", value: stats.clients },
        { label: "Trusted Partners", value: stats.vendors + stats.venues },
      ]
    : [];

  return (
    <section id="about" className="py-20 lg:py-28 scroll-mt-24" aria-label="About">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <Reveal variant="left" className="relative">
            <div className="relative rounded-3xl overflow-hidden aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] shadow-xl border border-border"
              style={{ background: "linear-gradient(135deg, #B76E79 0%, #D4A5AD 50%, #E8B4BC 100%)" }}>
              <div
                className="absolute inset-0 opacity-15"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 20% 50%, white 1.5px, transparent 1.5px), radial-gradient(circle at 80% 20%, white 1.5px, transparent 1.5px)",
                  backgroundSize: "40px 40px",
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Heart size={72} fill="white" className="text-white opacity-95" />
              </div>
              <div className="absolute bottom-6 left-6 right-6">
                <div
                  className="relative rounded-2xl p-[1.5px] shadow-2xl shadow-black/30"
                  style={{ background: "linear-gradient(135deg, #E9C9A0 0%, rgba(255,255,255,0.25) 45%, #E9C9A0 100%)" }}
                >
                  <div
                    className="relative rounded-2xl overflow-hidden backdrop-blur-xl px-6 py-5"
                    style={{ background: "linear-gradient(150deg, rgba(34,18,24,0.78) 0%, rgba(20,10,14,0.88) 100%)" }}
                  >
                    <div className="absolute inset-[5px] rounded-xl border border-white/15 pointer-events-none" />
                    <div className="absolute -top-10 -right-10 size-28 rounded-full opacity-25 blur-2xl" style={{ background: "#B76E79" }} />
                    <div className="relative">
                      <div className="flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#E9C9A0]">
                        <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#E9C9A0]/70" />
                        Est. 2020
                        <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#E9C9A0]/70" />
                      </div>
                      <div className="mt-3 flex items-center gap-3.5">
                        <span className="relative shrink-0">
                          <span className="absolute inset-0 rounded-full bg-[#B76E79] blur-md opacity-70" />
                          <span
                            className="relative size-12 rounded-full flex items-center justify-center text-white shadow-lg"
                            style={{ background: "linear-gradient(135deg, #C98A94, #8C4F5C)" }}
                          >
                            <Sparkles size={22} />
                          </span>
                        </span>
                        <div>
                          <p className="text-white text-[17px] font-bold leading-snug" style={{ fontFamily: "Playfair Display, serif" }}>
                            Your Dream Wedding,
                            <br />Our Expertise
                          </p>
                          <p className="text-white/70 text-xs mt-1 tracking-wide">Trusted by couples across Nepal</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-2 mt-3 text-[#E9C9A0] text-[10px] tracking-[0.5em]">
                        ✦ ❦ ✦
                      </div>
                      <div className="relative mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
                        <div className="text-center">
                          <p className="text-white font-bold text-sm">{stats ? stats.weddings : "50+"}</p>
                          <p className="text-[9px] uppercase tracking-widest text-white/50 mt-0.5">Weddings</p>
                        </div>
                        <div className="text-center border-x border-white/10">
                          <p className="text-white font-bold text-sm">{stats ? stats.vendors + stats.venues : "80+"}</p>
                          <p className="text-[9px] uppercase tracking-widest text-white/50 mt-0.5">Partners</p>
                        </div>
                        <div className="text-center">
                          <p className="text-white font-bold text-sm">6+</p>
                          <p className="text-[9px] uppercase tracking-widest text-white/50 mt-0.5">Years</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal variant="right">
              <SectionHeading
                align="left"
                eyebrow="About Us"
                title="We Make Celebrations Effortless"
                description="WedPlan Pro is a complete event management platform built for modern couples. Plan every detail of your wedding in one place."
              />
            </Reveal>

            <div className="mt-8 grid sm:grid-cols-2 gap-4">
              {missionVision.map((item, i) => (
                <Reveal key={item.title} variant="right" delay={i * 100} className="h-full">
                  <Card className="group relative p-6 h-full overflow-hidden rounded-2xl border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-primary/30 transition-all duration-300">
                    <div
                      className="absolute inset-0 opacity-[0.06] group-hover:opacity-[0.12] transition-opacity duration-300"
                      style={{ background: "linear-gradient(135deg, #B76E79 0%, #D4A5AD 50%, #E8B4BC 100%)" }}
                    />
                    <item.icon className="absolute -bottom-5 -right-5 size-24 text-primary/5 group-hover:text-primary/10 transition-colors duration-300" />
                    <div className="relative">
                      <div className="relative inline-flex">
                        <span className="absolute inset-0 rounded-xl bg-primary blur-md opacity-30 group-hover:opacity-60 transition-opacity duration-300" />
                        <span
                          className="relative size-11 rounded-xl text-white flex items-center justify-center shadow-lg shadow-primary/25"
                          style={{ background: "linear-gradient(135deg, #B76E79 0%, #8C4F5C 100%)" }}
                        >
                          <item.icon size={20} />
                        </span>
                      </div>
                      <h3 className="font-semibold text-foreground mt-4" style={{ fontFamily: "Playfair Display, serif" }}>{item.title}</h3>
                      <div className="h-px w-10 bg-gradient-to-r from-primary to-transparent my-3" />
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                    </div>
                  </Card>
                </Reveal>
              ))}
            </div>

            <Reveal variant="right" delay={250}>
              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {statCards.map((stat) => (
                  <div
                    key={stat.label}
                    className="relative overflow-hidden bg-gradient-to-br from-card to-muted/40 rounded-2xl p-4 border border-border shadow-sm text-center hover:-translate-y-1 hover:shadow-lg hover:border-primary/30 transition-all duration-300 group"
                  >
                    <span className="absolute top-2.5 right-3 text-[11px] text-primary/20 group-hover:text-primary/40 transition-colors">✦</span>
                    <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-primary via-[#C78B96] to-rose-400">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
                    <div className="h-0.5 w-6 mx-auto mt-2.5 bg-gradient-to-r from-primary/60 to-transparent rounded-full group-hover:w-10 transition-all duration-300" />
                  </div>
                ))}
                {!stats && !statsError && (
                  <div className="col-span-2 sm:col-span-4 flex items-center justify-center gap-2 text-muted-foreground py-6">
                    <Loader2 size={16} className="animate-spin" /> Loading live platform stats...
                  </div>
                )}
                {statsError && (
                  <div className="col-span-2 sm:col-span-4 text-center text-xs text-muted-foreground py-4">
                    Platform stats are temporarily unavailable.
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal variant="right" delay={350}>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-2"><Sparkles size={15} className="text-primary" /> Award-winning team</span>
                <span className="flex items-center gap-2"><Users size={15} className="text-primary" /> Trusted professionals</span>
                <span className="flex items-center gap-2"><CalendarDays size={15} className="text-primary" /> 6+ years of events</span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
