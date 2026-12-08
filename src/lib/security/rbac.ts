import type { MembershipRole } from "@/types/ecotracker";

export type Permission =
  | "org:read"
  | "org:update"
  | "members:read"
  | "members:manage"
  | "members:manage_admins"
  | "settings:read"
  | "settings:update"
  | "activity:read"
  | "activity:create"
  | "activity:update"
  | "activity:delete"
  | "activity:verify"
  | "factor:read"
  | "factor:manage"
  | "initiative:read"
  | "initiative:manage"
  | "scenario:read"
  | "scenario:manage"
  | "audit:read"
  | "report:export";

const ROLE_PERMISSIONS: Record<MembershipRole, ReadonlySet<Permission>> = {
  OWNER: new Set<Permission>([
    "org:read",
    "org:update",
    "members:read",
    "members:manage",
    "members:manage_admins",
    "settings:read",
    "settings:update",
    "activity:read",
    "activity:create",
    "activity:update",
    "activity:delete",
    "activity:verify",
    "factor:read",
    "factor:manage",
    "initiative:read",
    "initiative:manage",
    "scenario:read",
    "scenario:manage",
    "audit:read",
    "report:export",
  ]),
  ADMIN: new Set<Permission>([
    "org:read",
    "org:update",
    "members:read",
    "members:manage",
    "settings:read",
    "settings:update",
    "activity:read",
    "activity:create",
    "activity:update",
    "activity:delete",
    "activity:verify",
    "factor:read",
    "factor:manage",
    "initiative:read",
    "initiative:manage",
    "scenario:read",
    "scenario:manage",
    "audit:read",
    "report:export",
  ]),
  ANALYST: new Set<Permission>([
    "org:read",
    "settings:read",
    "activity:read",
    "activity:create",
    "activity:update",
    "factor:read",
    "initiative:read",
    "initiative:manage",
    "scenario:read",
    "scenario:manage",
    "audit:read",
    "report:export",
  ]),
  VIEWER: new Set<Permission>([
    "org:read",
    "settings:read",
    "activity:read",
    "factor:read",
    "initiative:read",
    "scenario:read",
    "audit:read",
    "report:export",
  ]),
};

export function hasPermission(
  role: MembershipRole,
  permission: Permission
): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function getPermissionsForRole(role: MembershipRole): Permission[] {
  return Array.from(ROLE_PERMISSIONS[role] ?? []);
}

export function canAssignRole(
  actorRole: MembershipRole,
  targetCurrentRole: MembershipRole | null,
  newRole: MembershipRole
): boolean {
  if (actorRole === "OWNER") return true;
  if (actorRole === "ADMIN") {
    // Admins cannot modify Owners or promote/demote Admins or Owners
    if (targetCurrentRole === "OWNER" || targetCurrentRole === "ADMIN") {
      return false;
    }
    return newRole === "ANALYST" || newRole === "VIEWER";
  }
  return false;
}
