import { useAuth } from "../context/AuthContext";
import { can } from "../config/rbac";

/**
 * Renders children only if the current user's role satisfies the permission
 * or is included in `allow`. Use `fallback` to render something else (or null).
 */
export function RoleGate({ allow, permission, children, fallback = null }) {
  const { user } = useAuth();
  const role = user?.role;
  const allowedByList = !allow || (role && allow.includes(role));
  const allowedByPerm = !permission || can(role, permission);
  return allowedByList && allowedByPerm ? children : fallback;
}

export default RoleGate;
