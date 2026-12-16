// The waitlist for the development preview (/dev/shell). Never imported outside /dev.
// Each preview gets its own copy (`createWaitlistStore`), so adding a shop really changes it.

import type { AddWaitlistBody, AdminLookup, WaitlistEntry } from "@/lib/api/types";
import { businessTypes, governorates } from "./mock-merchants";

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

type Seed = [business: string, owner: string, phone: string, typeId: number, governorateId: number, hours: number, by?: { id: number; name: string }];

const karim = { id: 3, name: "كريم الدعم" };
const samer = { id: 1, name: "سامر الحلبي" };

const seeds: Seed[] = [
  ["فرن الضيعة", "مازن العلي", "+963944555666", 2, 4, 1.5, karim],
  ["كافيه زوايا", "رنا الأحمد", "+963933222111", 1, 1, 5],
  ["صالون ريتا", "ريتا يوسف", "+963955111000", 3, 5, 30],
  ["مطعم بيت جدي", "فادي مرعي", "+963966777888", 4, 2, 52, samer],
  ["بقالة الخير", "أبو سليم", "+963988000111", 10, 3, 80],
  ["حلويات الأمير", "سليم الأمير", "+963999123123", 8, 1, 140],
  ["مكتبة القلم", "هبة قاسم", "+963911456456", 7, 6, 200],
];

/** `09…` and `+9639…` are the same number, as on the server. */
const normalize = (phone: string) => (phone.startsWith("0") ? `+963${phone.slice(1)}` : phone);

type Fields = Record<string, string[]>;
export type WaitlistResult = { ok: true; data: WaitlistEntry } | { ok: false; fields: Fields };

export function createWaitlistStore() {
  const lookup = (items: { id: number; name: string }[], id: number) => {
    const found = items.find((item) => item.id === id);
    return { id, name: found?.name ?? "" };
  };
  // The first one is the shop in the audit log seeds (`waitlist_entry:42`)
  let entries: WaitlistEntry[] = seeds.map(([business, owner, phone, typeId, governorateId, hours, by], index) => ({
    id: 42 + index,
    owner_name: owner,
    phone,
    business_name: business,
    business_type: lookup(businessTypes, typeId),
    governorate: lookup(governorates, governorateId),
    source: by ? "dashboard" : "website",
    added_by: by ?? null,
    created_at: hoursAgo(hours),
  }));

  return {
    /** Newest first. `q`: a number (either form) or a part of the shop's or the owner's name. */
    list(q: string) {
      const text = q.trim();
      const phone = normalize(text.replace(/[\s-]/g, ""));
      return [...entries]
        .filter((entry) =>
          text
            ? entry.business_name.includes(text) || entry.owner_name.includes(text) || entry.phone.includes(phone)
            : true,
        )
        .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    },

    /** The server's rules: names 2–80, a number not already on the list, an active type and governorate. */
    add(body: AddWaitlistBody, types: AdminLookup[], actor: { id: number; name: string }): WaitlistResult {
      const fields: Fields = {};
      for (const key of ["owner_name", "business_name"] as const) {
        const value = body[key]?.trim() ?? "";
        if (value.length < 2) fields[key] = [value ? "min" : "required"];
        else if (value.length > 80) fields[key] = ["max"];
      }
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
        source: "dashboard",
        added_by: actor,
        created_at: new Date().toISOString(),
      };
      entries = [entry, ...entries];
      return { ok: true, data: entry };
    },
  };
}
