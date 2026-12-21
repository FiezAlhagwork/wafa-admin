/**
 * The waiting list before launch. The lists for the form and the count are read on the server; the sign-up is sent
 * from the visitor's browser, because the backend allows 10 tries an hour per IP and through our server every
 * visitor would share one. Types are written here by hand: the website takes nothing from lib/api.
 */

export type Lookup = { id: number; name: string };

export type WaitlistLookups = {
  governorates: Lookup[];
  business_types: Lookup[];
};

export type WaitlistEntry = {
  owner_name: string;
  /** `+9639XXXXXXXX`, as normalizePhone writes it. */
  phone: string;
  business_name: string;
  business_type_id: number;
  governorate_id: number;
  /** The area, the street and the nearest landmark: 5 to 200 characters. */
  address: string;
  /** The hidden field bots fill in (honeypot). People leave it empty. */
  website: string;
};

export type JoinResult =
  /** 201 for a new shop, 200 for a number already on the list: both with the count after it. */
  | { ok: true; count: number | null }
  /** 422: the rules each field broke (`required`, `min`, `format`...). */
  | { ok: false; reason: "fields"; fields: Record<string, string[]> }
  | { ok: false; reason: "rateLimited" }
  | { ok: false; reason: "failed" };

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

/**
 * A Syrian mobile number in the form the backend stores, `+9639XXXXXXXX`, or null when it isn't one. The same steps
 * as the backend's PhoneNumber::normalize, so the form accepts exactly what it does: `0933 123 456`, `933123456`,
 * `+963-933-123456`, `00963933123456`.
 */
export function normalizePhone(value: string): string | null {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("963")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  // Syrian mobile numbers are nine digits and always start with 9
  return /^9\d{8}$/.test(digits) ? `+963${digits}` : null;
}

async function getData<T>(path: string, revalidate: number): Promise<T | null> {
  if (!apiUrl) return null;
  try {
    const response = await fetch(`${apiUrl}/api/v1/public/${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate },
      // A backend that doesn't answer must not hold the page (or the build) up
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { data?: T };
    return body.data ?? null;
  } catch {
    return null;
  }
}

/** Governorates and business types for the form, or null: the form then says it can't load. Server only. */
export async function getWaitlistLookups(): Promise<WaitlistLookups | null> {
  const data = await getData<WaitlistLookups>("lookups", 300);
  return data && Array.isArray(data.governorates) && Array.isArray(data.business_types) ? data : null;
}

/** How many shops are waiting, or null: the count is then left out. Server only. */
export async function getWaitlistCount(): Promise<number | null> {
  const data = await getData<{ waiting_count: number }>("waitlist/count", 60);
  return typeof data?.waiting_count === "number" ? data.waiting_count : null;
}

/**
 * Joins the list, from the browser. A number already on it answers like a new one, so there is no
 * "already registered" case.
 */
export async function joinWaitlist(entry: WaitlistEntry): Promise<JoinResult> {
  if (!apiUrl) return { ok: false, reason: "failed" };
  try {
    const response = await fetch(`${apiUrl}/api/v1/public/waitlist`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    });
    if (response.ok) {
      const body = (await response.json().catch(() => null)) as { data?: { waiting_count?: unknown } } | null;
      const count = body?.data?.waiting_count;
      return { ok: true, count: typeof count === "number" ? count : null };
    }
    if (response.status === 429) return { ok: false, reason: "rateLimited" };
    if (response.status === 422) {
      const body = (await response.json().catch(() => null)) as {
        error?: { details?: { fields?: Record<string, string[]> } };
      } | null;
      const fields = body?.error?.details?.fields;
      if (fields) return { ok: false, reason: "fields", fields };
    }
    return { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}
