// Centralized role-based access control configuration.
// Single source of truth for roles, labels, badges, and navigation visibility.

export const ROLES = {
  ADMIN: "ADMIN",
  PLANNER: "PLANNER",
  CLIENT: "CLIENT",
};

export const ROLE_LABELS = {
  ADMIN: "System Admin",
  PLANNER: "Planner",
  CLIENT: "User",
};

export const ROLE_BADGES = {
  ADMIN: { label: "System Admin", class: "bg-purple-100 text-purple-700" },
  PLANNER: { label: "Planner", class: "bg-blue-100 text-blue-700" },
  CLIENT: { label: "User", class: "bg-green-100 text-green-700" },
};

// Navigation config. `roles` restricts visibility; omit for "all roles".
export const NAV_CONFIG = [
  { id: "dashboard", label: "Dashboard", roles: ["ADMIN", "PLANNER", "CLIENT"] },
  { id: "admin", label: "Admin", roles: ["ADMIN"] },
  { id: "weddings", label: "Weddings", roles: ["ADMIN", "PLANNER", "CLIENT"] },
  { id: "history", label: "History", roles: ["ADMIN", "PLANNER", "CLIENT"] },
  { id: "couples", label: "Couples", roles: ["ADMIN", "PLANNER"] },
  { id: "guests", label: "Guests", roles: ["ADMIN", "PLANNER", "CLIENT"] },
  { id: "invitations", label: "Invitations", roles: ["ADMIN", "PLANNER", "CLIENT"] },
  { id: "rsvp", label: "RSVP", roles: ["ADMIN", "PLANNER", "CLIENT"] },
  { id: "vendors", label: "Vendors", roles: ["ADMIN", "PLANNER"] },
  { id: "venues", label: "Venues", roles: ["ADMIN", "PLANNER"] },
  { id: "seating", label: "Seating Planner", roles: ["ADMIN", "PLANNER"] },
  { id: "budget", label: "Budget", roles: ["ADMIN", "PLANNER", "CLIENT"] },
  { id: "timeline", label: "Timeline & Tasks", roles: ["ADMIN", "PLANNER"] },
  { id: "calendar", label: "Calendar", roles: ["ADMIN", "PLANNER"] },
  { id: "reports", label: "Reports", roles: ["ADMIN", "PLANNER"] },
  { id: "notifications", label: "Notifications", roles: ["ADMIN", "PLANNER", "CLIENT"] },
  { id: "notices", label: "Notices", roles: ["ADMIN", "PLANNER", "CLIENT"] },
  { id: "portal", label: "Portal", roles: ["ADMIN", "PLANNER", "CLIENT"] },
];

export const BOTTOM_NAV_CONFIG = [
  { id: "profile", label: "Profile", roles: ["ADMIN", "PLANNER", "CLIENT"] },
  { id: "settings", label: "Settings", roles: ["ADMIN", "PLANNER", "CLIENT"] },
];

// Administrative actions that should only be available to specific roles.
export const PERMISSIONS = {
  MANAGE_USERS: ["ADMIN"],
  APPROVE_VENDOR: ["ADMIN"],
  APPROVE_VENUE: ["ADMIN"],
  MANAGE_VENDORS: ["ADMIN", "PLANNER"],
  MANAGE_VENUES: ["ADMIN", "PLANNER"],
  MANAGE_BOOKING_REQUESTS: ["ADMIN", "PLANNER"],
  MANAGE_NOTICES: ["ADMIN"],
  VIEW_REPORTS: ["ADMIN", "PLANNER"],
  MANAGE_SETTINGS: ["ADMIN"],
};

export function can(role, permission) {
  if (!permission) return true;
  const allowed = PERMISSIONS[permission];
  if (!allowed) return true;
  return allowed.includes(role);
}

export function navForRole(role) {
  return NAV_CONFIG.filter((item) => !item.roles || item.roles.includes(role));
}

export function bottomNavForRole(role) {
  return BOTTOM_NAV_CONFIG.filter((item) => !item.roles || item.roles.includes(role));
}

export function roleLabel(role) {
  return ROLE_LABELS[role] || role;
}

export function roleBadge(role) {
  return ROLE_BADGES[role] || { label: role, class: "bg-gray-100 text-gray-700" };
}
