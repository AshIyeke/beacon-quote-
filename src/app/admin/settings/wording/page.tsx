import { createClient, requireOwner } from "@/lib/supabase/server";
import { saveTextBlock, deleteTextBlock, savePhase, deletePhase } from "../actions";

const kinds = [
  { kind: "included", title: "Always included", hint: "Added to every new quote's \"What's included\"." },
  { kind: "excluded", title: "Not included", hint: "Added to every new quote's \"Not included\"." },
  { kind: "terms", title: "Terms", hint: "Shown under \"Full scope and terms\"." },
  { kind: "payment_note", title: "Payment note", hint: "Shown under \"How to pay\"." },
  { kind: "intro", title: "Intro", hint: "Optional opening line for quotes." },
] as const;

export default async function WordingPage() {
  await requireOwner();
  const supabase = await createClient();
  const [{ data: blocks }, { data: phases }] = await Promise.all([
    supabase.from("text_blocks").select("*").order("sort"),
    supabase.from("timeline_phases").select("*").order("sort"),
  ]);

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Wording</h1>
        <p className="max-w-2xl text-slate">
          The words new quotes start with. Each quote gets its own copy, so you can still edit them per client.
        </p>
      </div>

      {kinds.map((k) => (
        <section key={k.kind} className="flex flex-col gap-3">
          <div>
            <h2 className="text-xl font-semibold">{k.title}</h2>
            <p className="text-sm text-slate">{k.hint}</p>
          </div>
          {blocks?.filter((b) => b.kind === k.kind).map((b) => (
            <div key={b.id} className="card flex flex-col gap-3">
              <form action={saveTextBlock} className="grid gap-3 sm:grid-cols-[1fr_2fr_80px]">
                <input type="hidden" name="id" value={b.id} />
                <input type="hidden" name="kind" value={b.kind} />
                <label className="label">
                  Heading (optional)
                  <input name="title" defaultValue={b.title ?? ""} className="field" />
                </label>
                <label className="label">
                  Text
                  <textarea name="body" rows={2} defaultValue={b.body} required className="field" />
                </label>
                <label className="label">
                  Order
                  <input name="sort" type="number" defaultValue={b.sort} className="field" />
                </label>
                <label className="flex items-center gap-2 text-[15px]">
                  <input type="checkbox" name="is_default" defaultChecked={b.is_default} className="h-5 w-5" />
                  Add to new quotes
                </label>
                <div className="sm:col-span-2">
                  <button className="btn-ghost">Save</button>
                </div>
              </form>
              <form action={deleteTextBlock}>
                <input type="hidden" name="id" value={b.id} />
                <button className="text-sm text-red-700 underline">Delete</button>
              </form>
            </div>
          ))}
          <form action={saveTextBlock} className="flex flex-wrap gap-2">
            <input type="hidden" name="kind" value={k.kind} />
            <input type="hidden" name="is_default" value="on" />
            <input type="hidden" name="sort" value="100" />
            <label className="sr-only" htmlFor={`new-${k.kind}`}>New line for {k.title}</label>
            <input id={`new-${k.kind}`} name="body" placeholder={`Add a line to "${k.title}"`} className="field flex-1" />
            <button className="btn">Add</button>
          </form>
        </section>
      ))}

      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-xl font-semibold">Timeline phases</h2>
          <p className="text-sm text-slate">The steps every project quote shows.</p>
        </div>
        {[...(phases ?? []), null].map((p, i) => (
          <div key={p?.id ?? "new"} className="card flex flex-col gap-3">
            <form action={savePhase} className="grid gap-3 sm:grid-cols-4">
              {p && <input type="hidden" name="id" value={p.id} />}
              <label className="label">
                Phase
                <input name="name" defaultValue={p?.name ?? ""} placeholder="New phase" className="field" />
              </label>
              <label className="label">
                How long
                <input name="duration_text" defaultValue={p?.duration_text ?? ""} placeholder="e.g. 2–4 weeks" className="field" />
              </label>
              <label className="label">
                What happens
                <input name="description" defaultValue={p?.description ?? ""} className="field" />
              </label>
              <label className="label">
                Client approves
                <input name="client_approves" defaultValue={p?.client_approves ?? ""} className="field" />
              </label>
              <input type="hidden" name="sort" value={p?.sort ?? i + 1} />
              <div>
                <button className={p ? "btn-ghost" : "btn"}>{p ? "Save" : "Add phase"}</button>
              </div>
            </form>
            {p && (
              <form action={deletePhase}>
                <input type="hidden" name="id" value={p.id} />
                <button className="text-sm text-red-700 underline">Delete</button>
              </form>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
