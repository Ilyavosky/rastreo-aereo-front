const BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

export const apiUrl = (path: string) => `${BASE}${path}`;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

type Issue = { loc?: (string | number)[]; msg?: string };

function messageOf(detail: unknown, status: number) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return (detail as Issue[])
      .map((issue) => {
        const field = (issue.loc ?? []).filter((part) => part !== "body").join(".");
        return field ? `${field}: ${issue.msg}` : String(issue.msg);
      })
      .join(" · ");
  }
  return `El servidor respondió con el error ${status}`;
}

type Options = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
};

export async function api<T>(path: string, { method = "GET", body, query }: Options = {}): Promise<T> {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => value !== undefined && params.set(key, String(value)));
  const suffix = params.size ? `?${params}` : "";

  let response: Response;
  try {
    response = await fetch(apiUrl(path) + suffix, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("No se pudo conectar con el servidor. Revisa que el backend esté en marcha.", 0);
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => undefined)) as { detail?: unknown } | undefined;
    throw new ApiError(messageOf(payload?.detail, response.status), response.status);
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}
