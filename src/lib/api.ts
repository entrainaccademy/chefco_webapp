const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

/**
 * Same-origin path used by calls made from the browser. next.config.ts
 * rewrites it to BACKEND_API_URL, so the backend's Set-Cookie response is
 * attributed to this app's own domain instead of a third-party one — without
 * that, the auth cookie is invisible to this app's own server components.
 */
export const API_URL = "/api";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parseError(res: Response) {
  try {
    const body = await res.json();
    return body?.error?.message ?? res.statusText;
  } catch {
    return res.statusText;
  }
}

/** For use in client components: sends the browser's auth cookie along. */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  if (!res.ok) {
    throw new ApiError(res.status, await parseError(res));
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

/** Uploads a single file and returns its public URL. */
export async function apiUpload(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/uploads`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  if (!res.ok) {
    throw new ApiError(res.status, await parseError(res));
  }

  return res.json();
}

/** Resolves a backend-relative path (e.g. "/uploads/x.jpg") to an absolute URL. */
export function resolveAssetUrl(pathOrUrl: string) {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  if (pathOrUrl.startsWith("/images/")) return pathOrUrl;
  return `${BACKEND_API_URL.replace(/\/api$/, "")}${pathOrUrl}`;
}

/**
 * For use in server components: forwards the incoming request's cookie
 * header. Talks directly to the real backend (not the "/api" rewrite path,
 * which only browsers go through) — a plain server-to-server HTTPS call has
 * no notion of cookie domains or CORS, so there's nothing to proxy here.
 */
export async function apiFetchServer<T>(path: string, cookieHeader: string): Promise<T> {
  const res = await fetch(`${BACKEND_API_URL}${path}`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new ApiError(res.status, await parseError(res));
  }

  return res.json() as Promise<T>;
}
