export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// All admin calls go through here. The login session is an httpOnly cookie, so no token handling in JS.
export async function adminFetch<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`/api/admin${path}`, {
    method: init.method ?? "GET",
    credentials: "same-origin",
    headers: init.body === undefined ? undefined : { "Content-Type": "application/json" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.error ?? "Request failed");
  return body as T;
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");

export interface AdminUser {
  id: number;
  email: string;
  name: string;
}

export interface MediaItem {
  name: string;
  url: string;
  size: number;
  uploadedAt: string;
  video: boolean;
}

// Multipart upload: the browser sets the Content-Type (with boundary) itself, so no headers here.
export async function uploadFiles(files: File[]): Promise<{ name: string; url: string; size: number }[]> {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  const res = await fetch("/api/admin/upload", { method: "POST", credentials: "same-origin", body: form });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.error ?? "Upload failed");
  return body;
}
