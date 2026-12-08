import "server-only";
import type { AuditAction, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export interface AuditLogInput {
  organizationId: string;
  actorId: string | null;
  actorEmail: string;
  actorName: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
}

const REDACTED_KEYS = new Set([
  "password",
  "passwordHash",
  "token",
  "tokenHash",
  "secret",
  "sessionSecret",
  "cookie",
]);

function sanitizeAuditObject(
  obj: Record<string, unknown> | null | undefined
): Prisma.InputJsonValue | undefined {
  if (!obj) return undefined;
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (REDACTED_KEYS.has(key)) {
      out[key] = "[REDACTED]";
    } else if (val !== undefined) {
      out[key] = val;
    }
  }
  return out as Prisma.InputJsonValue;
}

export async function writeAuditLog(
  input: AuditLogInput,
  tx?: Prisma.TransactionClient
): Promise<void> {
  const client = tx ?? prisma;
  await client.auditLog.create({
    data: {
      organizationId: input.organizationId,
      actorId: input.actorId,
      actorEmail: input.actorEmail,
      actorName: input.actorName,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      beforeState: sanitizeAuditObject(input.beforeState),
      afterState: sanitizeAuditObject(input.afterState),
      metadata: sanitizeAuditObject(input.metadata),
    },
  });
}
