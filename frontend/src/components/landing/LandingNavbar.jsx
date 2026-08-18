import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Heart, Menu, X, LayoutDashboard, LogOut, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Btn } from "../common/Btn";
import { NAV_LINKS } from "../../data/landingContent";
import { BOOK_CATEGORY_KEY } from "../../utils/constants";

export function LandingNavbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const scrollTo = (id) => {
    const wasOpen = mobileOpen;
    setMobileOpen(false);
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: wasOpen ? "auto" : "smooth" });
    });
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate("/");
  };

  const handleDashboard = () => {
    setMobileOpen(false);
    navigate("/dashboard");
  };

  const handleBookNow = () => {
    setMobileOpen(false);
    if (!user) {
      sessionStorage.setItem(BOOK_CATEGORY_KEY, "");
      navigate("/login");
      return;
    }
    sessionStorage.setItem(BOOK_CATEGORY_KEY, "");
    window.dispatchEvent(new StorageEvent("storage"));
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-card/90 backdrop-blur-md shadow-sm border-b border-border" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16 lg:h-[72px]">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("home");
            }}
            className="flex items-center gap-2.5 flex-shrink-0"
            aria-label="WedPlan Pro home"
          >
            <span className="size-9 rounded-xl bg-primary flex items-center justify-center shadow-sm">
              <Heart size={18} fill="white" className="text-white" />
            </span>
            <span className="text-lg font-bold text-foreground leading-tight" style={{ fontFamily: "Playfair Display, serif" }}>
              WedPlan Pro
            </span>
          </a>

          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(link.id);
                }}
                aria-current={active === link.id ? "page" : undefined}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  active === link.id ? "text-primary bg-secondary" : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                }`}
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-2.5">
            {user ? (
              <>
                <Btn variant="secondary" size="sm" onClick={handleDashboard}>
                  <LayoutDashboard size={15} /> Dashboard
                </Btn>
                <Btn variant="secondary" size="sm" onClick={() => navigate("/profile")}>
                  <User size={15} /> Profile
                </Btn>
                <Btn variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut size={15} /> Logout
                </Btn>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Login
                </Link>
                <Btn variant="secondary" size="sm" onClick={() => navigate("/register")}>
                  Register
                </Btn>
              </>
            )}
            <Btn size="sm" onClick={handleBookNow}>
              Book Now
            </Btn>
          </div>

          <button
            className="lg:hidden p-2 rounded-xl hover:bg-secondary transition-colors text-foreground"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute left-0 top-0 h-full w-1/3 min-w-[200px] max-w-[320px] bg-card border-r border-border shadow-2xl flex flex-col">
            <div className="flex items-center justify-between h-16 px-4 border-b border-border">
              <span className="text-base font-bold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>
                Menu
              </span>
              <button
                className="p-2 rounded-xl hover:bg-secondary transition-colors text-foreground"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X size={22} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(link.id);
                  }}
                  aria-current={active === link.id ? "page" : undefined}
                  className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active === link.id ? "text-primary bg-secondary" : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="border-t border-border px-3 py-4 flex flex-col gap-2">
              {user ? (
                <>
                  <Btn variant="secondary" className="w-full justify-center" onClick={handleDashboard}>
                    <LayoutDashboard size={16} /> Dashboard
                  </Btn>
                  <Btn variant="secondary" className="w-full justify-center" onClick={() => { setMobileOpen(false); navigate("/profile"); }}>
                    <User size={16} /> Profile
                  </Btn>
                  <Btn variant="ghost" className="w-full justify-center text-destructive" onClick={handleLogout}>
                    <LogOut size={16} /> Logout
                  </Btn>
                </>
              ) : (
                <>
                  <Btn variant="secondary" className="w-full justify-center" onClick={() => navigate("/login")}>
                    Login
                  </Btn>
                  <Btn variant="secondary" className="w-full justify-center" onClick={() => navigate("/register")}>
                    Register
                  </Btn>
                </>
              )}
              <Btn className="w-full justify-center" onClick={handleBookNow}>
                Book Now
              </Btn>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
