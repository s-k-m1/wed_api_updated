import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { Bell, Menu } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { useAuth } from "../../context/AuthContext";
import { notificationService } from "../../services/dataService";
import { roleBadge } from "../../config/rbac";

const pageTitles = {
  dashboard: "Dashboard",
  weddings: "Weddings",
  couples: "Couples",
  guests: "Guests",
  invitations: "Invitations",
  rsvp: "RSVP",
  vendors: "Vendors",
  venues: "Venues",
  seating: "Seating Planner",
  budget: "Budget",
  timeline: "Timeline & Tasks",
  calendar: "Calendar",
  reports: "Reports",
  notifications: "Notifications",
  notices: "Notices",
  portal: "Portal",
  profile: "Profile",
  settings: "Settings",
};

export function DashboardLayout() {
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const current = location.pathname.split("/")[1] || "dashboard";
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let active = true;
    notificationService
      .unreadCount()
      .then((res) => {
        if (active) setUnread(res.data.data?.count ?? 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex h-screen bg-background overflow-hidden" style={{ fontFamily: "Inter, sans-serif" }}>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <div className="hidden lg:flex relative">
        <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
      </div>

      <div className={`fixed inset-y-0 left-0 z-50 lg:hidden transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <Sidebar collapsed={false} setCollapsed={() => {}} onMobileClose={() => setMobileOpen(false)} />
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex items-center justify-between px-5 py-3.5 bg-card border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 rounded-xl hover:bg-muted transition-colors" onClick={() => setMobileOpen(true)}>
              <Menu size={20} />
            </button>
            <h1 className="font-semibold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>{pageTitles[current] || "Dashboard"}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-xl hover:bg-muted transition-colors" onClick={() => navigate("/notifications")}>
              <Bell size={18} className="text-muted-foreground" />
              {unread > 0 && (
                <span className="absolute top-0.5 right-0.5 size-4 bg-destructive text-white text-[10px] rounded-full flex items-center justify-center">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </button>
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-muted transition-colors" onClick={() => navigate("/profile")}>
              <div className="size-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">{user?.fullName?.charAt(0)?.toUpperCase() || "U"}</div>
              <span className="text-sm font-medium text-foreground hidden sm:block">{user?.fullName || "User"}</span>
              {user?.role && (() => {
                const b = roleBadge[user.role];
                return b ? <span className={`hidden sm:inline-block text-[10px] font-medium px-1.5 py-0.5 rounded ${b.class}`}>{b.label}</span> : null;
              })()}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-5 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

