import { connection } from "next/server";
import { ok } from "@/lib/api/response";
import { isDatabaseConfigured, prisma } from "@/lib/db";

export async function GET() {
  await connection();
  const databaseConfigured = isDatabaseConfigured();
  let databaseReachable = false;

  if (databaseConfigured) {
    try {
      if (typeof prisma.$queryRaw === "function") {
        await prisma.$queryRaw`SELECT 1`;
      }
      databaseReachable = true;
    } catch {
      databaseReachable = false;
    }
  }

  return ok({
    status: databaseConfigured && !databaseReachable ? "degraded" : "healthy",
    databaseConfigured,
    databaseReachable,
    demoModeEnabled: process.env.ALLOW_DEMO_MODE === "true",
    timestamp: new Date().toISOString(),
  });
}
