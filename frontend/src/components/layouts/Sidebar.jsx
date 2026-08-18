import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { notificationService } from "../../services/dataService";
import {
  navForRole,
  bottomNavForRole,
  roleBadge,
  ROLE_LABELS,
} from "../../config/rbac";
import {
  LayoutDashboard, Heart, Users, UserCheck, Mail, ClipboardList,
  Store, Building2, Grid3x3, Wallet, Clock, CalendarDays, BarChart2,
  Bell, Megaphone, User, Settings, LogOut, ChevronLeft, ChevronRight, Monitor, BookOpen, Shield,
} from "lucide-react";

const ICONS = {
  dashboard: LayoutDashboard,
  admin: Shield,
  weddings: Heart,
  history: BookOpen,
  couples: Users,
  guests: UserCheck,
  invitations: Mail,
  rsvp: ClipboardList,
  vendors: Store,
  venues: Building2,
  seating: Grid3x3,
  budget: Wallet,
  timeline: Clock,
  calendar: CalendarDays,
  reports: BarChart2,
  notifications: Bell,
  notices: Megaphone,
  portal: Monitor,
  profile: User,
  settings: Settings,
};

export function Sidebar({ collapsed, setCollapsed, onMobileClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);

  const current = location.pathname.split("/")[1] || "dashboard";

  const visibleNavItems = navForRole(user?.role);
  const visibleBottomNav = bottomNavForRole(user?.role);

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

  const go = (id) => {
    navigate(`/${id}`);
    if (onMobileClose) onMobileClose();
  };

  const badge = user?.role ? roleBadge(user.role) : null;

  return (
    <aside
      className={`flex flex-col h-screen border-r border-border bg-card transition-all duration-300 flex-shrink-0 ${collapsed ? "w-16" : "w-60"}`}
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      <div className={`flex items-center gap-3 px-4 py-4 border-b border-border ${collapsed ? "justify-center" : ""}`}>
        <div className="size-9 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
          <Heart size={18} fill="white" className="text-white" />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="font-bold text-foreground text-sm leading-tight" style={{ fontFamily: "Playfair Display, serif" }}>WedPlan Pro</p>
            <p className="text-xs text-muted-foreground">Wedding Manager</p>
          </div>
        )}
        {!collapsed && (
          <button onClick={() => setCollapsed(true)} className="p-1 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
            <ChevronLeft size={16} />
          </button>
        )}
        {collapsed && (
          <button onClick={() => setCollapsed(false)} className="absolute -right-3 top-5 size-6 bg-card border border-border rounded-full flex items-center justify-center shadow-sm">
            <ChevronRight size={12} />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {visibleNavItems.map((item) => {
          const active = current === item.id;
          const Icon = ICONS[item.id];
          return (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative ${active ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground"} ${collapsed ? "justify-center" : ""}`}
            >
              {Icon && <Icon size={17} className="flex-shrink-0" />}
              {!collapsed && <span>{item.label}</span>}
              {item.id === "notifications" && unread > 0 && (
                <span className={`${collapsed ? "absolute top-1 right-1" : "ml-auto"} size-5 bg-destructive text-white text-xs rounded-full flex items-center justify-center`}>{unread}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-border pt-3 px-2 space-y-0.5">
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-3 py-2.5 mb-1">
            <div className="size-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
              {user.fullName?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{user.fullName || "User"}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email || ""}</p>
              {badge && (
                <span className={`inline-block mt-1 text-[10px] font-medium px-1.5 py-0.5 rounded ${badge.class}`}>{badge.label}</span>
              )}
            </div>
          </div>
        )}
        {collapsed && user && (
          <div className="flex justify-center mb-1">
            <div className="size-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
              {user.fullName?.charAt(0)?.toUpperCase() || "U"}
            </div>
          </div>
        )}
        {visibleBottomNav.map((item) => {
          const Icon = ICONS[item.id];
          return (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${current === item.id ? "bg-primary text-white" : "text-muted-foreground hover:bg-secondary hover:text-foreground"} ${collapsed ? "justify-center" : ""}`}
            >
              {Icon && <Icon size={17} className="flex-shrink-0" />}
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
        <button
          onClick={logout}
          title={collapsed ? "Logout" : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-all ${collapsed ? "justify-center" : ""}`}
        >
          <LogOut size={17} className="flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
