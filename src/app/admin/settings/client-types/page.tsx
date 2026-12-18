import { createClient, requireOwner } from "@/lib/supabase/server";
import { saveClientType } from "../actions";

type Payment = { label: string; pct: number; when: string };

export default async function ClientTypesPage() {
  await requireOwner();
  const supabase = await createClient();
  const { data: types } = await supabase.from("client_types").select("*").order("sort");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Client types</h1>
        <p className="max-w-2xl text-slate">
          Picking a client type in the builder fills in the currency, tax and payment terms. Change the defaults here.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {types?.map((t) => {
          const schedule = (t.payment_schedule as Payment[] | null) ?? [];
          return (
            <form key={t.id} action={saveClientType} className="card grid gap-4 sm:grid-cols-2">
              <input type="hidden" name="id" value={t.id} />
              <label className="label">
                Name
                <input name="name" defaultValue={t.name} required className="field" />
              </label>
              <label className="label">
                Who it&apos;s for
                <input name="description" defaultValue={t.description ?? ""} className="field" />
              </label>
              <label className="label">
                Currency
                <select name="currency" defaultValue={t.currency} className="field">
                  <option value="NGN">NGN (₦)</option>
                  <option value="USD">USD ($)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </label>
              <label className="label">
                Billing
                <select name="billing" defaultValue={t.billing} className="field">
                  <option value="one_off">One-off project</option>
                  <option value="monthly">Monthly</option>
                </select>
              </label>
              <label className="label">
                Tax rate (%)
                <input name="tax_pct" inputMode="decimal" defaultValue={Number(t.tax_rate) * 100} className="field" />
              </label>
              <label className="label">
                Tax label on the quote
                <input name="tax_label" defaultValue={t.tax_label ?? ""} placeholder="e.g. VAT (7.5%)" className="field" />
              </label>
              <label className="label sm:col-span-2">
                Payment terms (one line)
                <input name="payment_terms" defaultValue={t.payment_terms ?? ""} className="field" />
              </label>
              <label className="label sm:col-span-2">
                Payment schedule, one payment per line: Label | % | When
                <textarea
                  name="payment_schedule"
                  rows={3}
                  defaultValue={schedule.map((p) => `${p.label} | ${p.pct} | ${p.when}`).join("\n")}
                  className="field font-mono text-sm"
                />
              </label>
              <div className="flex flex-col gap-2 text-[15px] sm:col-span-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="show_po_number" defaultChecked={t.show_po_number} className="h-5 w-5" />
                  Ask for a PO number
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="show_wht" defaultChecked={t.show_wht} className="h-5 w-5" />
                  Show a withholding tax note
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="active" defaultChecked={t.active} className="h-5 w-5" />
                  Available in the builder
                </label>
              </div>
              <div className="sm:col-span-2">
                <button className="btn">Save {t.name}</button>
              </div>
            </form>
          );
        })}
      </div>
    </div>
  );
}
