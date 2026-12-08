import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import {
  ApiAuthError,
  ApiConflictError,
  ApiForbiddenError,
  ApiNotFoundError,
  ApiServiceUnavailableError,
  ApiValidationError,
} from "@/lib/auth/context";
import { DomainValidationError } from "@/lib/domain/emissions";

export interface ApiSuccessEnvelope<T> {
  ok: true;
  data: T;
}

export interface ApiErrorEnvelope {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function ok<T>(data: T, status = 200, headers?: HeadersInit) {
  return NextResponse.json<ApiSuccessEnvelope<T>>(
    { ok: true, data },
    { status, headers }
  );
}

export function created<T>(data: T, headers?: HeadersInit) {
  return ok(data, 201, headers);
}

export function apiError(
  status: number,
  code: string,
  message: string,
  details?: unknown,
  headers?: HeadersInit
) {
  return NextResponse.json<ApiErrorEnvelope>(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status, headers }
  );
}

export async function parseJsonBody<T = unknown>(request: Request): Promise<T> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new ApiValidationError(
      "Request Content-Type must be application/json."
    );
  }
  try {
    return (await request.json()) as T;
  } catch {
    throw new ApiValidationError("Malformed JSON request body.");
  }
}

export function handleApiError(err: unknown) {
  unstable_rethrow(err);

  if (err instanceof ZodError) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      err.issues[0]?.message ?? "Request validation failed.",
      err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  if (err instanceof ApiValidationError) {
    return apiError(400, "VALIDATION_ERROR", err.message, err.details);
  }
  if (err instanceof DomainValidationError) {
    return apiError(400, "VALIDATION_ERROR", err.message);
  }
  if (err instanceof ApiAuthError) {
    return apiError(401, "UNAUTHORIZED", err.message);
  }
  if (err instanceof ApiForbiddenError) {
    return apiError(403, "FORBIDDEN", err.message);
  }
  if (err instanceof ApiNotFoundError) {
    return apiError(404, "NOT_FOUND", err.message);
  }
  if (err instanceof ApiConflictError) {
    return apiError(409, "CONFLICT", err.message);
  }
  if (err instanceof ApiServiceUnavailableError) {
    return apiError(503, "SERVICE_UNAVAILABLE", err.message);
  }

  // Handle known Prisma constraint errors safely without leaking internals
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    typeof (err as { code: unknown }).code === "string"
  ) {
    const code = (err as { code: string }).code;
    if (code === "P2002") {
      return apiError(
        409,
        "DUPLICATE_RECORD",
        "A matching record already exists."
      );
    }
    if (code === "P2025") {
      return apiError(404, "NOT_FOUND", "Requested record was not found.");
    }
  }

  // Never log secrets or return stack traces / DB details to client
  console.error("[API_ERROR]", err instanceof Error ? err.name : "UnknownError");
  return apiError(
    500,
    "INTERNAL_ERROR",
    "An unexpected server error occurred. Please try again."
  );
}
