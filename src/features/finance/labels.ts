import { formatCount, type CountForms } from "@/lib/format";

const paymentForms: CountForms = ["دفعة واحدة", "دفعتان", "دفعات", "دفعة", "دفعة"];

/** "دفعتان", "5 دفعات": the count under each month, package and method. */
export const paymentCount = (count: number) => formatCount(count, paymentForms);
