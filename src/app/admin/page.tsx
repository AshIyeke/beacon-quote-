import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const statusStyle: Record<string, string> = {
  draft: "bg-ivory text-slate",
  sent: "bg-blue-strong/10 text-blue-ink",
  viewed: "bg-blue-strong/10 text-blue-ink",
  accepted: "bg-green-50 text-green-800",
  declined: "bg-red-50 text-red-800",
  expired: "bg-ivory text-slate",
};

export default async function QuotesPage() {
  const supabase = await createClient();
  const { data: quotes } = await supabase
    .from("quotes")
    .select("id, number, title, status, valid_until, public_token, created_at, clients(business_name, contact_name)")
    .order("created_at", { ascending: false })
    .limit(100);
  const { count: newLeads } = await supabase
    .from("leads")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Quotes</h1>
          <p className="text-slate">
            {newLeads ? `${newLeads} new website enquir${newLeads === 1 ? "y" : "ies"} waiting.` : "No new enquiries."}
          </p>
        </div>
        <span className="btn opacity-60" title="The 3-step builder is the next milestone">
          New quote (coming next)
        </span>
      </div>

      <div className="card p-0">
        {!quotes?.length ? (
          <p className="p-6 text-slate">
            No quotes yet. Start by setting your prices in{" "}
            <Link href="/admin/settings/services" className="text-blue-ink underline">Services &amp; prices</Link>.
          </p>
        ) : (
          <ul>
            {quotes.map((q) => (
              <li key={q.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-line px-6 py-4 last:border-0">
                <div>
                  <p className="font-semibold">{q.number} · {q.title}</p>
                  <p className="text-sm text-slate">
                    {q.clients?.business_name ?? q.clients?.contact_name ?? "No client"} · valid until {q.valid_until}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-sm ${statusStyle[q.status] ?? ""}`}>{q.status}</span>
                  {q.status !== "draft" && (
                    <Link href={`/q/${q.public_token}`} className="text-sm text-blue-ink underline">Client view</Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
