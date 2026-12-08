import type { ApiErrorEnvelope, ApiSuccessEnvelope } from "@/lib/api/response";

export class ClientApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ClientApiError";
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const headers = new Headers(options?.headers);
  if (
    options?.body &&
    typeof options.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: "same-origin",
  });

  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    if (!res.ok) {
      throw new ClientApiError(
        res.status,
        "HTTP_ERROR",
        `Request failed with status ${res.status}.`
      );
    }
    return undefined as T;
  }

  const json = (await res.json()) as
    | ApiSuccessEnvelope<T>
    | ApiErrorEnvelope;

  if (!res.ok || !json.ok) {
    const errPayload = !json.ok ? json.error : undefined;
    throw new ClientApiError(
      res.status,
      errPayload?.code ?? "API_ERROR",
      errPayload?.message ?? `Request failed (${res.status}).`
    );
  }

  return json.data;
}
