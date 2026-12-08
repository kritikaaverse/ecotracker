import { handleApiError, ok } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { getPermissionsForRole } from "@/lib/security/rbac";

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    return ok({
      user: ctx.user,
      permissions: getPermissionsForRole(ctx.role),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
