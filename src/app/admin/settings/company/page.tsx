import { createClient, requireOwner } from "@/lib/supabase/server";
import { saveCompany } from "../actions";

export default async function CompanyPage() {
  await requireOwner();
  const supabase = await createClient();
  const { data: s } = await supabase.from("settings").select("*").eq("id", true).single();
  if (!s) return <p>Settings row is missing.</p>;
  const fx = (s.fx_rates as Record<string, number> | null) ?? {};

  const text = (name: keyof typeof s, label: string, hint?: string) => (
    <label className="label">
      {label} {hint && <span className="text-xs">{hint}</span>}
      <input name={name} defaultValue={(s[name] as string | number | null) ?? ""} className="field" />
    </label>
  );

  return (
    <form action={saveCompany} className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Company &amp; defaults</h1>
        <p className="max-w-2xl text-slate">Shown on every quote and PDF, and used for new quotes.</p>
      </div>

      <section className="card grid gap-4 sm:grid-cols-2">
        <h2 className="text-xl font-semibold sm:col-span-2">Company details</h2>
        {text("company_name", "Company name")}
        {text("tagline", "Tagline")}
        {text("email", "Email")}
        {text("whatsapp", "WhatsApp")}
        {text("phone", "Phone")}
        {text("locations", "Locations")}
        {text("address", "Registered address", "shown on formal quotes")}
        {text("rc_number", "RC number")}
        {text("tin", "TIN")}
        <label className="label sm:col-span-2">
          Bank details for transfers
          <textarea name="bank_details" rows={3} defaultValue={s.bank_details ?? ""} className="field" />
        </label>
      </section>

      <section className="card grid gap-4 sm:grid-cols-3">
        <h2 className="text-xl font-semibold sm:col-span-3">Quote defaults</h2>
        {text("quote_prefix", "Quote number prefix", "e.g. BO → BO-2027-001")}
        {text("validity_days", "Quotes valid for (days)")}
        {text("late_payment_days", "Pause work after overdue (days)")}
        {text("referral_discount_pct", "Referral discount (%)")}
        {text("rush_surcharge_pct", "Rush delivery fee (%)")}
        {text("ai_usage_markup_pct", "AI usage markup (%)")}
      </section>

      <section className="card grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-3">
          <h2 className="text-xl font-semibold">Exchange rates</h2>
          <p className="text-sm text-slate">Naira per 1 unit. Used to show prices to international clients.</p>
        </div>
        {(["USD", "GBP", "EUR"] as const).map((c) => (
          <label key={c} className="label">
            ₦ per 1 {c}
            <input name={`fx_${c}`} inputMode="decimal" defaultValue={fx[c] ?? ""} className="field" />
          </label>
        ))}
      </section>

      <div>
        <button className="btn">Save company settings</button>
      </div>
    </form>
  );
}
