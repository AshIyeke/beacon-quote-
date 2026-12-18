"use server";

import { revalidatePath } from "next/cache";
import { createClient, requireOwner } from "@/lib/supabase/server";

// ---------- small form helpers ----------
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const optStr = (f: FormData, k: string) => str(f, k) || null;
const num = (f: FormData, k: string) => {
  const n = Number(str(f, k).replace(/[,₦$£\s]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const bool = (f: FormData, k: string) => f.get(k) === "on";
const lines = (f: FormData, k: string) =>
  str(f, k).split("\n").map((s) => s.trim()).filter(Boolean);

async function db() {
  await requireOwner();
  return createClient();
}
function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

// ---------- services ----------
export async function saveService(f: FormData) {
  const supabase = await db();
  const row = {
    category_id: optStr(f, "category_id"),
    name: str(f, "name"),
    client_description: optStr(f, "client_description"),
    deliverables: lines(f, "deliverables"),
    unit: str(f, "unit") || "one_off",
    price: num(f, "price"),
    cost: num(f, "cost"),
    is_from_price: bool(f, "is_from_price"),
    active: bool(f, "active"),
    sort: num(f, "sort"),
  };
  if (!row.name) throw new Error("A service needs a name.");
  const id = optStr(f, "id");
  const { error } = id
    ? await supabase.from("services").update(row).eq("id", id)
    : await supabase.from("services").insert(row);
  fail(error);
  revalidatePath("/admin/settings/services");
}

export async function deleteService(f: FormData) {
  const supabase = await db();
  const { error } = await supabase.from("services").delete().eq("id", str(f, "id"));
  fail(error);
  revalidatePath("/admin/settings/services");
}

export async function saveCategory(f: FormData) {
  const supabase = await db();
  const name = str(f, "name");
  if (!name) return;
  const id = optStr(f, "id");
  const row = { name, sort: num(f, "sort") };
  const { error } = id
    ? await supabase.from("service_categories").update(row).eq("id", id)
    : await supabase.from("service_categories").insert(row);
  fail(error);
  revalidatePath("/admin/settings/services");
}

// ---------- client types ----------
/** Payment schedule is edited as one line per payment: "Label | 50 | When". */
function parseSchedule(text: string) {
  return text
    .split("\n")
    .map((l) => l.split("|").map((p) => p.trim()))
    .filter((p) => p[0])
    .map(([label, pct, when]) => ({ label, pct: Number(pct) || 0, when: when ?? "" }));
}

export async function saveClientType(f: FormData) {
  const supabase = await db();
  const schedule = parseSchedule(str(f, "payment_schedule"));
  const totalPct = schedule.reduce((s, p) => s + p.pct, 0);
  if (schedule.length && Math.round(totalPct) !== 100) {
    throw new Error(`Payment schedule adds up to ${totalPct}%, it must add up to 100%.`);
  }
  const row = {
    name: str(f, "name"),
    description: optStr(f, "description"),
    currency: str(f, "currency").toUpperCase() || "NGN",
    tax_rate: num(f, "tax_pct") / 100,
    tax_label: optStr(f, "tax_label"),
    show_wht: bool(f, "show_wht"),
    show_po_number: bool(f, "show_po_number"),
    payment_terms: optStr(f, "payment_terms"),
    payment_schedule: schedule,
    billing: str(f, "billing") === "monthly" ? "monthly" : "one_off",
    active: bool(f, "active"),
  };
  const { error } = await supabase.from("client_types").update(row).eq("id", str(f, "id"));
  fail(error);
  revalidatePath("/admin/settings/client-types");
}

// ---------- wording ----------
export async function saveTextBlock(f: FormData) {
  const supabase = await db();
  const row = {
    kind: str(f, "kind"),
    title: optStr(f, "title"),
    body: str(f, "body"),
    is_default: bool(f, "is_default"),
    sort: num(f, "sort"),
  };
  if (!row.body) throw new Error("Text can't be empty.");
  const id = optStr(f, "id");
  const { error } = id
    ? await supabase.from("text_blocks").update(row).eq("id", id)
    : await supabase.from("text_blocks").insert(row);
  fail(error);
  revalidatePath("/admin/settings/wording");
}

export async function deleteTextBlock(f: FormData) {
  const supabase = await db();
  const { error } = await supabase.from("text_blocks").delete().eq("id", str(f, "id"));
  fail(error);
  revalidatePath("/admin/settings/wording");
}

export async function savePhase(f: FormData) {
  const supabase = await db();
  const row = {
    name: str(f, "name"),
    duration_text: optStr(f, "duration_text"),
    description: optStr(f, "description"),
    client_approves: optStr(f, "client_approves"),
    sort: num(f, "sort"),
  };
  if (!row.name) throw new Error("A phase needs a name.");
  const id = optStr(f, "id");
  const { error } = id
    ? await supabase.from("timeline_phases").update(row).eq("id", id)
    : await supabase.from("timeline_phases").insert(row);
  fail(error);
  revalidatePath("/admin/settings/wording");
}

export async function deletePhase(f: FormData) {
  const supabase = await db();
  const { error } = await supabase.from("timeline_phases").delete().eq("id", str(f, "id"));
  fail(error);
  revalidatePath("/admin/settings/wording");
}

// ---------- company & defaults ----------
export async function saveCompany(f: FormData) {
  const supabase = await db();
  const fx: Record<string, number> = {};
  for (const cur of ["USD", "GBP", "EUR"]) {
    const v = num(f, `fx_${cur}`);
    if (v > 0) fx[cur] = v;
  }
  const row = {
    company_name: str(f, "company_name") || "Beacon Originals",
    tagline: optStr(f, "tagline"),
    email: optStr(f, "email"),
    whatsapp: optStr(f, "whatsapp"),
    phone: optStr(f, "phone"),
    locations: optStr(f, "locations"),
    address: optStr(f, "address"),
    rc_number: optStr(f, "rc_number"),
    tin: optStr(f, "tin"),
    bank_details: optStr(f, "bank_details"),
    quote_prefix: str(f, "quote_prefix") || "BO",
    validity_days: num(f, "validity_days") || 30,
    late_payment_days: num(f, "late_payment_days") || 14,
    referral_discount_pct: num(f, "referral_discount_pct"),
    rush_surcharge_pct: num(f, "rush_surcharge_pct"),
    ai_usage_markup_pct: num(f, "ai_usage_markup_pct"),
    fx_rates: fx,
  };
  const { error } = await supabase.from("settings").update(row).eq("id", true);
  fail(error);
  revalidatePath("/admin/settings/company");
}
