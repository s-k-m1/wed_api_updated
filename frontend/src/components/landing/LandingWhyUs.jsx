import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { Card } from "../ui/card";
import { WHY_US } from "../../data/landingContent";

export function LandingWhyUs() {
  return (
    <section id="why-us" className="py-20 lg:py-28 scroll-mt-24" aria-label="Why choose us">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Why Choose Us"
          title="The Partner You Can Trust"
          description="We combine professional expertise with a modern platform so your planning is stress-free."
        />

        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WHY_US.map((feature, i) => (
            <Reveal key={feature.title} delay={(i % 3) * 80} className="h-full">
              <Card className="p-6 h-full bg-card rounded-2xl border border-border shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40">
                <div className="flex items-start gap-4">
                  <span className="size-11 rounded-xl bg-secondary border border-border text-primary flex items-center justify-center flex-shrink-0">
                    <feature.icon size={22} />
                  </span>
                  <div>
                    <h3 className="font-semibold text-foreground">{feature.title}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
