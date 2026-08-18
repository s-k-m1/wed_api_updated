import { Link } from "react-router";
import { Heart, Facebook, Instagram, Twitter, Linkedin } from "lucide-react";
import { FOOTER_LINKS, SOCIAL_ICONS } from "../../data/landingContent";

const socialIcons = [Facebook, Instagram, Twitter, Linkedin];

export function LandingFooter() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <footer className="border-t border-border bg-card" aria-label="Footer">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("home");
              }}
              className="flex items-center gap-2.5"
              aria-label="WedPlan Pro home"
            >
              <span className="size-9 rounded-xl bg-primary flex items-center justify-center">
                <Heart size={18} fill="white" className="text-white" />
              </span>
              <span className="text-lg font-bold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>
                WedPlan Pro
              </span>
            </a>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-xs">
              Your complete wedding and event management solution — plan, track, and celebrate effortlessly.
            </p>
            <div className="mt-5 flex gap-2.5">
              {SOCIAL_ICONS.map((social, i) => {
                const Icon = socialIcons[i];
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow us on ${social.label}`}
                    className="size-9 rounded-xl border border-border bg-background text-muted-foreground flex items-center justify-center transition-colors hover:text-primary hover:border-primary/40 hover:bg-secondary"
                  >
                    <Icon size={16} />
                  </a>
                );
              })}
            </div>
          </div>

          {FOOTER_LINKS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">{group.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo(link.href.replace("#", ""));
                      }}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">Get Started</h3>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              Ready to plan your dream celebration? Create your free account today.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all"
              >
                Register Free
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium bg-secondary text-secondary-foreground border border-border hover:bg-accent transition-all"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} WedPlan Pro. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a href="#home" onClick={(e) => { e.preventDefault(); scrollTo("home"); }} className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Privacy Policy
            </a>
            <a href="#home" onClick={(e) => { e.preventDefault(); scrollTo("home"); }} className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
