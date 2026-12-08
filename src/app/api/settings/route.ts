import type { NextRequest } from "next/server";
import { DEFAULT_WORKSPACE_SETTINGS } from "@/data/demoData";
import { handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { prisma } from "@/lib/db";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { updateOrganizationSettings } from "@/lib/services/governanceService";
import { UpdateSettingsSchema } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("settings:read");
    const limited = enforceRateLimit(
      request,
      "settings-read",
      "read",
      ctx.user.id
    );
    if (limited) return limited;

    const row = await prisma.organizationSettings.findUnique({
      where: { organizationId: ctx.activeOrganizationId },
    });

    return ok({
      settings: {
        alertThresholdPct:
          row?.alertThresholdPct ??
          DEFAULT_WORKSPACE_SETTINGS.alertThresholdPct,
        intensityTargetPerTonne:
          row?.intensityTargetPerTonne ??
          DEFAULT_WORKSPACE_SETTINGS.intensityTargetPerTonne,
        defaultUnitSystem:
          row?.defaultUnitSystem === "kilograms"
            ? "kilograms"
            : "metric-tonnes",
        notifyWeeklyDigest:
          row?.notifyWeeklyDigest ??
          DEFAULT_WORKSPACE_SETTINGS.notifyWeeklyDigest,
        notifySpikeAlerts:
          row?.notifySpikeAlerts ??
          DEFAULT_WORKSPACE_SETTINGS.notifySpikeAlerts,
        auditorName: ctx.user.name,
        auditorRole: ctx.role,
        auditorEmail: ctx.user.email,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("settings:update");
    const limited = enforceRateLimit(
      request,
      "settings-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const body = await parseJsonBody(request);
    const patch = UpdateSettingsSchema.parse(body);

    const updated = await updateOrganizationSettings(
      ctx.activeOrganizationId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      patch
    );

    return ok({
      settings: {
        alertThresholdPct: updated.alertThresholdPct,
        intensityTargetPerTonne: updated.intensityTargetPerTonne,
        defaultUnitSystem:
          updated.defaultUnitSystem === "kilograms"
            ? "kilograms"
            : "metric-tonnes",
        notifyWeeklyDigest: updated.notifyWeeklyDigest,
        notifySpikeAlerts: updated.notifySpikeAlerts,
        auditorName: ctx.user.name,
        auditorRole: ctx.role,
        auditorEmail: ctx.user.email,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
