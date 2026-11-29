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

type Issue = { type?: string; loc?: (string | number)[]; msg?: string; ctx?: Record<string, unknown> };

function describe(issue: Issue) {
  const ctx = issue.ctx ?? {};
  switch (issue.type) {
    case "missing":
      return "es obligatorio";
    case "int_parsing":
    case "int_from_float":
      return "debe ser un número entero";
    case "float_parsing":
      return "debe ser un número";
    case "greater_than":
      return `debe ser mayor que ${ctx.gt}`;
    case "greater_than_equal":
      return `debe ser al menos ${ctx.ge}`;
    case "less_than":
      return `debe ser menor que ${ctx.lt}`;
    case "less_than_equal":
      return `debe ser como máximo ${ctx.le}`;
    case "too_short":
      return `debe tener al menos ${ctx.min_length} elemento(s)`;
    default:
      return String(issue.msg);
  }
}

function messageOf(detail: unknown, status: number) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return (detail as Issue[])
      .map((issue) => {
        const field = (issue.loc ?? []).filter((part) => part !== "body").join(".");
        return field ? `${field}: ${describe(issue)}` : describe(issue);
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
