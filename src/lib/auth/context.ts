import "server-only";
import { isDatabaseConfigured } from "@/lib/db";
import { hasPermission, type Permission } from "@/lib/security/rbac";
import {
  getVerifiedSession,
  type VerifiedSessionContext,
} from "@/lib/security/session";
import type { AuthenticatedSessionUser } from "@/types/ecotracker";

export class ApiAuthError extends Error {
  constructor(message = "Authentication required.") {
    super(message);
    this.name = "ApiAuthError";
  }
}

export class ApiForbiddenError extends Error {
  constructor(message = "You do not have permission to perform this action.") {
    super(message);
    this.name = "ApiForbiddenError";
  }
}

export class ApiNotFoundError extends Error {
  constructor(message = "Requested resource was not found.") {
    super(message);
    this.name = "ApiNotFoundError";
  }
}

export class ApiConflictError extends Error {
  constructor(message = "Resource conflict or duplicate submission.") {
    super(message);
    this.name = "ApiConflictError";
  }
}

export class ApiValidationError extends Error {
  public readonly details?: unknown;
  constructor(message = "Invalid request payload.", details?: unknown) {
    super(message);
    this.name = "ApiValidationError";
    this.details = details;
  }
}

export class ApiServiceUnavailableError extends Error {
  constructor(
    message = "Database connection is not configured for this environment."
  ) {
    super(message);
    this.name = "ApiServiceUnavailableError";
  }
}

/**
 * Resolves the authenticated server-side session and enforces tenant membership
 * and optional RBAC permission. Never trusts organizationId from client requests.
 */
export async function requireAuthContext(
  requiredPermission?: Permission
): Promise<VerifiedSessionContext> {
  if (!isDatabaseConfigured()) {
    throw new ApiServiceUnavailableError();
  }

  const session = await getVerifiedSession();
  if (!session) {
    throw new ApiAuthError("Authentication required.");
  }

  if (requiredPermission && !hasPermission(session.role, requiredPermission)) {
    throw new ApiForbiddenError(
      `Role "${session.role}" is not permitted to perform "${requiredPermission}".`
    );
  }

  return session;
}

export async function getOptionalAuthUser(): Promise<AuthenticatedSessionUser | null> {
  try {
    const session = await getVerifiedSession();
    return session?.user ?? null;
  } catch {
    return null;
  }
}
