import { createClient, requireOwner } from "@/lib/supabase/server";
import { money } from "@/lib/money";
import { saveService, deleteService, saveCategory } from "../actions";

const unitLabel: Record<string, string> = {
  one_off: "one-off",
  monthly: "per month",
  hourly: "per hour",
  per_item: "each",
};

type Service = {
  id?: string;
  category_id: string | null;
  name: string;
  client_description: string | null;
  deliverables: string[];
  unit: string;
  price: number;
  cost: number;
  is_from_price: boolean;
  active: boolean;
  sort: number;
};

function ServiceForm({ s, categories }: { s: Service; categories: { id: string; name: string }[] }) {
  return (
    <form action={saveService} className="grid gap-4 sm:grid-cols-2">
      {s.id && <input type="hidden" name="id" value={s.id} />}
      <label className="label sm:col-span-2">
        Name
        <input name="name" defaultValue={s.name} required className="field" />
      </label>
      <label className="label sm:col-span-2">
        What the client reads
        <input name="client_description" defaultValue={s.client_description ?? ""} className="field" />
      </label>
      <label className="label sm:col-span-2">
        Deliverables (one per line)
        <textarea name="deliverables" rows={4} defaultValue={s.deliverables.join("\n")} className="field" />
      </label>
      <label className="label">
        Price (₦)
        <input name="price" inputMode="decimal" defaultValue={s.price} className="field" />
      </label>
      <label className="label">
        Your cost (₦) <span className="text-xs">never shown to clients</span>
        <input name="cost" inputMode="decimal" defaultValue={s.cost} className="field" />
      </label>
      <label className="label">
        Charged
        <select name="unit" defaultValue={s.unit} className="field">
          <option value="one_off">One-off</option>
          <option value="monthly">Per month</option>
          <option value="hourly">Per hour</option>
          <option value="per_item">Per item</option>
        </select>
      </label>
      <label className="label">
        Category
        <select name="category_id" defaultValue={s.category_id ?? ""} className="field">
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label className="label">
        Order
        <input name="sort" type="number" defaultValue={s.sort} className="field" />
      </label>
      <div className="flex flex-col justify-end gap-2 text-[15px]">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="is_from_price" defaultChecked={s.is_from_price} className="h-5 w-5" />
          Show as &quot;from&quot; price
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="active" defaultChecked={s.active} className="h-5 w-5" />
          Available in the quote builder
        </label>
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn">{s.id ? "Save changes" : "Add service"}</button>
      </div>
    </form>
  );
}

export default async function ServicesPage() {
  await requireOwner();
  const supabase = await createClient();
  const [{ data: categories }, { data: services }] = await Promise.all([
    supabase.from("service_categories").select("id, name, sort").order("sort"),
    supabase.from("services").select("*").order("sort"),
  ]);
  const cats = categories ?? [];
  const groups = [
    ...cats.map((c) => ({ id: c.id as string | null, name: c.name })),
    { id: null, name: "No category" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Services &amp; prices</h1>
        <p className="max-w-2xl text-slate">
          Your rate card. Prices here fill new quotes; you can still change them on any single quote.
          Quotes you&apos;ve already sent never change when you edit these.
        </p>
      </div>

      {groups.map((g) => {
        const list = (services ?? []).filter((s) => s.category_id === g.id);
        if (g.id === null && !list.length) return null;
        return (
          <section key={g.id ?? "none"} className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">{g.name}</h2>
            {list.map((s) => {
              const margin = s.price > 0 ? Math.round(((s.price - s.cost) / s.price) * 100) : null;
              return (
                <details key={s.id} className="card group p-0">
                  <summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-6 py-4">
                    <span className="font-semibold">
                      {s.name}
                      {!s.active && <span className="ml-2 rounded-full bg-ivory px-2 py-0.5 text-xs text-slate">hidden</span>}
                    </span>
                    <span className="flex items-center gap-4 text-sm">
                      <span className={s.price === 0 ? "text-red-700" : ""}>
                        {s.price === 0 ? "No price set" : `${s.is_from_price ? "from " : ""}${money(s.price)} ${unitLabel[s.unit] ?? ""}`}
                      </span>
                      {margin !== null && <span className="text-slate">{margin}% margin</span>}
                      <span className="text-blue-ink group-open:hidden">Edit</span>
                      <span className="hidden text-blue-ink group-open:inline">Close</span>
                    </span>
                  </summary>
                  <div className="border-t border-ivory-line p-6">
                    <ServiceForm s={s} categories={cats} />
                    <form action={deleteService} className="mt-4 border-t border-ivory-line pt-4">
                      <input type="hidden" name="id" value={s.id} />
                      <button className="text-sm text-red-700 underline">
                        Delete this service (sent quotes keep their copy)
                      </button>
                    </form>
                  </div>
                </details>
              );
            })}
          </section>
        );
      })}

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 text-xl font-semibold">Add a service</h2>
          <ServiceForm
            s={{ category_id: cats[0]?.id ?? null, name: "", client_description: "", deliverables: [], unit: "one_off", price: 0, cost: 0, is_from_price: false, active: true, sort: 100 }}
            categories={cats}
          />
        </div>
        <div className="card">
          <h2 className="mb-4 text-xl font-semibold">Categories</h2>
          <div className="flex flex-col gap-3">
            {cats.map((c) => (
              <form key={c.id} action={saveCategory} className="flex gap-2">
                <input type="hidden" name="id" value={c.id} />
                <label className="sr-only" htmlFor={`cat-${c.id}`}>Category name</label>
                <input id={`cat-${c.id}`} name="name" defaultValue={c.name} className="field" />
                <label className="sr-only" htmlFor={`cats-${c.id}`}>Order</label>
                <input id={`cats-${c.id}`} name="sort" type="number" defaultValue={c.sort} className="field w-20" />
                <button className="btn-ghost">Save</button>
              </form>
            ))}
            <form action={saveCategory} className="flex gap-2 border-t border-ivory-line pt-3">
              <label className="sr-only" htmlFor="cat-new">New category</label>
              <input id="cat-new" name="name" placeholder="New category" className="field" />
              <input type="hidden" name="sort" value={cats.length + 1} />
              <button className="btn">Add</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
