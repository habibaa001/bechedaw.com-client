import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
export const authClient = createAuthClient({ plugins: [jwtClient()] });
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
function message(body: unknown): string {
  if (
    typeof body === "object" &&
    body !== null &&
    "message" in body &&
    typeof body.message === "string"
  )
    return body.message;
  return "Request failed. Please try again.";
}
let cached: { token: string; until: number } | null = null;
let fetching: Promise<string> | null = null;
export function clearToken() {
  cached = null;
  fetching = null;
}
async function token(): Promise<string> {
  if (cached && cached.until > Date.now()) return cached.token;
  if (!fetching)
    fetching = (async () => {
      const result = await authClient.token();
      if (result.error || !result.data?.token)
        throw new ApiError(
          401,
          result.error?.message ?? "Sign in to continue.",
        );
      cached = { token: result.data.token, until: Date.now() + 8 * 60_000 };
      return cached.token;
    })().finally(() => {
      fetching = null;
    });
  return fetching;
}
export async function api<T>(
  path: string,
  options: RequestInit = {},
  secured = false,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type"))
    headers.set("Content-Type", "application/json");
  if (secured) headers.set("Authorization", `Bearer ${await token()}`);
  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) clearToken();
    throw new ApiError(res.status, message(data));
  }
  return data as T;
}
export const json = (method: string, body?: unknown): RequestInit => ({
  method,
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});
export function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}
export async function download(path: string, filename: string) {
  const res = await fetch(`/api${path}`, {
    headers: { Authorization: `Bearer ${await token()}` },
    credentials: "same-origin",
  });
  if (!res.ok)
    throw new ApiError(res.status, message(await res.json().catch(() => null)));
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const money = (v: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(v);
export const date = (v: string) =>
  new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(new Date(v));
export function query(params: Record<string, string | number | undefined>) {
  const value = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") value.set(k, String(v));
  });
  return value.toString();
}
export async function fileData(file: File, document = false): Promise<string> {
  const types = document
    ? ["application/pdf", "image/png", "image/jpeg", "image/webp"]
    : ["image/png", "image/jpeg", "image/webp"];
  if (!types.includes(file.type))
    throw new Error(
      "Choose a supported JPG, PNG, WebP" +
        (document ? " or PDF" : "") +
        " file.",
    );
  if (file.size > (document ? 1_400_000 : 1_050_000))
    throw new Error(
      "File exceeds the upload size limit (about 1 MB for images, 1.4 MB for documents).",
    );
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Unable to read file"));
    reader.onerror = () => reject(new Error("File could not be read"));
    reader.readAsDataURL(file);
  });
}
