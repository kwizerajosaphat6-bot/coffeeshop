export type Category = { id: number; name: string; sortOrder: number };
export type Product = {
  id: number;
  name: string;
  description: string;
  priceCents: number;
  categoryId: number;
  categoryName: string;
  imageUrl: string;
  tags: string;
  calories: number;
  prepTime: number;
  isAvailable: boolean;
  isFeatured: boolean;
};

export const statusStyles: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  Preparing: "bg-blue-100 text-blue-800 border-blue-200",
  Ready: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Completed: "bg-stone-100 text-stone-700 border-stone-200",
  Cancelled: "bg-red-100 text-red-700 border-red-200",
  Confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Active: "bg-emerald-100 text-emerald-800 border-emerald-200",
  "On Leave": "bg-amber-100 text-amber-800 border-amber-200",
};

export function money(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format((cents || 0) / 100);
}

function reportRequestError(message: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ember:api-error", { detail: message }));
  }
}

async function requestJson(path: string, method: string, body?: unknown) {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The server could not be reached.";
    reportRequestError(message);
    throw new Error(message, { cause: error });
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.error || `Request failed (${response.status})`;
    reportRequestError(message);
    throw new Error(message);
  }
  return data;
}

export const getJson = (path: string) => requestJson(path, "GET");
export const postJson = (path: string, body: unknown) => requestJson(path, "POST", body);
export const patchJson = (path: string, body: unknown) => requestJson(path, "PATCH", body);
export const deleteJson = (path: string) => requestJson(path, "DELETE");
