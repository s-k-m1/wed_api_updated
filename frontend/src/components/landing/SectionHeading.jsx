import { Reveal } from "./Reveal";

export function SectionHeading({ eyebrow, title, description, align = "center" }) {
  return (
    <Reveal>
      <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : "text-left"}`}>
        <span className="inline-block px-3 py-1 rounded-full bg-secondary border border-border text-sm font-medium text-primary">
          {eyebrow}
        </span>
        <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>
          {title}
        </h2>
        {description && <p className="mt-4 text-muted-foreground text-lg">{description}</p>}
      </div>
    </Reveal>
  );
}
