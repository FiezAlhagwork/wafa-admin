// The waitlist for the development preview (/dev/shell). Never imported outside /dev.
// Each preview gets its own copy (`createWaitlistStore`), so adding a shop really changes it.

import type { AddWaitlistBody, AdminLookup, ReviewWaitlistBody, WaitlistEntry, WaitlistStatus } from "@/lib/api/types";
import { businessTypes, governorates } from "./mock-merchants";

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

type Person = { id: number; name: string };
type Review = { status: WaitlistStatus; by: Person; hours: number; reason?: string };
type Seed = [business: string, owner: string, phone: string, typeId: number, governorateId: number, hours: number, address: string | null, by?: Person, review?: Review];

const karim = { id: 3, name: "كريم الدعم" };
const samer = { id: 1, name: "سامر الحلبي" };

// The last two come from before the address was asked for (`null`)
const seeds: Seed[] = [
  ["فرن الضيعة", "مازن العلي", "+963944555666", 2, 4, 1.5, "حمص، الإنشاءات، شارع الملعب جنب صيدلية الشفاء", karim],
  ["كافيه زوايا", "رنا الأحمد", "+963933222111", 1, 1, 5, "دمشق، المزة، شارع الجلاء مقابل مدرسة الأمل"],
  ["صالون ريتا", "ريتا يوسف", "+963955111000", 3, 5, 30, "اللاذقية، الزراعة، قرب دوار الأزهري", undefined, { status: "verified", by: karim, hours: 20 }],
  ["مطعم بيت جدي", "فادي مرعي", "+963966777888", 4, 2, 52, "حلب، الفرقان، جنب جامع الرحمن", samer],
  ["بقالة الخير", "أبو سليم", "+963988000111", 10, 3, 80, "ش", undefined, { status: "rejected", by: samer, hours: 60, reason: "الرقم لا يرد والعنوان غير حقيقي" }],
  ["حلويات الأمير", "سليم الأمير", "+963999123123", 8, 1, 140, null],
  ["مكتبة القلم", "هبة قاسم", "+963911456456", 7, 6, 200, null, undefined, { status: "verified", by: samer, hours: 150 }],
];

/** `09…` and `+9639…` are the same number, as on the server. */
const normalize = (phone: string) => (phone.startsWith("0") ? `+963${phone.slice(1)}` : phone);

type Fields = Record<string, string[]>;
export type WaitlistResult =
  | { ok: true; data: WaitlistEntry }
  | { ok: false; fields: Fields }
  | { ok: false; notFound: true };

export function createWaitlistStore() {
  const lookup = (items: { id: number; name: string }[], id: number) => {
    const found = items.find((item) => item.id === id);
    return { id, name: found?.name ?? "" };
  };
  // The first one is the shop in the audit log seeds (`waitlist_entry:42`)
  let entries: WaitlistEntry[] = seeds.map(([business, owner, phone, typeId, governorateId, hours, address, by, review], index) => ({
    id: 42 + index,
    owner_name: owner,
    phone,
    business_name: business,
    business_type: lookup(businessTypes, typeId),
    governorate: lookup(governorates, governorateId),
    address,
    source: by ? "dashboard" : "website",
    added_by: by ?? null,
    status: review?.status ?? "new",
    status_reason: review?.reason ?? null,
    reviewed_by: review?.by ?? null,
    reviewed_at: review ? hoursAgo(review.hours) : null,
    created_at: hoursAgo(hours),
  }));
  const counted = () => entries.filter((entry) => entry.status !== "rejected");

  return {
    /**
     * Newest first. Without `status` every entry but the rejected ones, like the server. `q`: a number (either form)
     * or a part of the shop's or the owner's name or of the address.
     */
    list(q: string, status?: WaitlistStatus) {
      const text = q.trim();
      const phone = normalize(text.replace(/[\s-]/g, ""));
      return [...entries]
        .filter((entry) => (status ? entry.status === status : entry.status !== "rejected"))
        .filter((entry) =>
          text
            ? entry.business_name.includes(text) ||
              entry.owner_name.includes(text) ||
              (entry.address ?? "").includes(text) ||
              entry.phone.includes(phone)
            : true,
        )
        .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    },

    /** `meta.total`: the entries that aren't rejected, whatever the filter. */
    total: () => counted().length,

    /**
     * PATCH: any move is allowed. A reason is required to reject (3–255) and optional otherwise; back to `new` clears
     * the reason and who reviewed it.
     */
    review(id: number, body: ReviewWaitlistBody, actor: Person): WaitlistResult {
      const entry = entries.find((item) => item.id === id);
      if (!entry) return { ok: false, notFound: true };
      const reason = body.reason?.trim() ?? "";
      if (!["new", "verified", "rejected"].includes(body.status)) return { ok: false, fields: { status: ["in"] } };
      if (body.status === "rejected" && !reason) return { ok: false, fields: { reason: ["required"] } };
      if (reason && (reason.length < 3 || reason.length > 255)) return { ok: false, fields: { reason: [reason.length < 3 ? "min" : "max"] } };
      const next: WaitlistEntry =
        body.status === "new"
          ? { ...entry, status: "new", status_reason: null, reviewed_by: null, reviewed_at: null }
          : {
              ...entry,
              status: body.status,
              status_reason: body.status === "rejected" ? reason : null,
              reviewed_by: actor,
              reviewed_at: new Date().toISOString(),
            };
      entries = entries.map((item) => (item.id === id ? next : item));
      return { ok: true, data: next };
    },

    /**
     * The server's rules: names 2–80, an address 5–200, a number not already on the list (rejected ones included),
     * an active type and governorate.
     */
    add(body: AddWaitlistBody, types: AdminLookup[], actor: { id: number; name: string }): WaitlistResult {
      const fields: Fields = {};
      for (const key of ["owner_name", "business_name"] as const) {
        const value = body[key]?.trim() ?? "";
        if (value.length < 2) fields[key] = [value ? "min" : "required"];
        else if (value.length > 80) fields[key] = ["max"];
      }
      const address = body.address?.trim() ?? "";
      if (address.length < 5) fields.address = [address ? "min" : "required"];
      else if (address.length > 200) fields.address = ["max"];
      const phone = normalize(body.phone);
      if (entries.some((entry) => entry.phone === phone)) fields.phone = ["taken"];
      if (!types.some((type) => type.id === body.business_type_id && type.is_active)) fields.business_type_id = ["invalid"];
      if (!governorates.some((item) => item.id === body.governorate_id && item.is_active)) fields.governorate_id = ["invalid"];
      if (Object.keys(fields).length > 0) return { ok: false, fields };

      const entry: WaitlistEntry = {
        id: Math.max(0, ...entries.map((item) => item.id)) + 1,
        owner_name: body.owner_name.trim(),
        phone,
        business_name: body.business_name.trim(),
        business_type: lookup(types, body.business_type_id),
        governorate: lookup(governorates, body.governorate_id),
        address,
        source: "dashboard",
        added_by: actor,
        status: "new",
        status_reason: null,
        reviewed_by: null,
        reviewed_at: null,
        created_at: new Date().toISOString(),
      };
      entries = [entry, ...entries];
      return { ok: true, data: entry };
    },
  };
}
