"use client";

import { useActionState, useState } from "react";
import { Logo } from "@/components/logo";
import { money, quoteTotals } from "@/lib/money";
import { acceptQuote } from "./actions";

export type PublicQuote = {
  number: string;
  title: string;
  summary: string | null;
  status: string;
  currency: string;
  fx_rate: number;
  tax_rate: number;
  tax_label: string | null;
  discount_pct: number;
  surcharge_pct: number;
  payment_schedule: { label: string; pct: number; when: string }[];
  po_number: string | null;
  valid_until: string | null;
  selected_option_id: string | null;
  version: number;
  accepted_at: string | null;
  client: { business_name: string | null; contact_name: string } | null;
  options: { id: string; name: string; description: string | null; is_recommended: boolean }[];
  lines: { option_id: string | null; name: string; description: string | null; qty: number; unit: string; unit_price: number }[];
  text: { kind: string; title: string | null; body: string }[];
  company: {
    name: string; email: string | null; whatsapp: string | null; phone: string | null;
    address: string | null; rc_number: string | null; logo_url: string | null; bank_details: string | null;
  } | null;
};

const fmtDate = (d: string | null) =>
  d ? new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

export function QuoteView({ token, quote: q }: { token: string; quote: PublicQuote }) {
  const firstChoice =
    q.selected_option_id ?? q.options.find((o) => o.is_recommended)?.id ?? q.options[0]?.id ?? null;
  const [optionId, setOptionId] = useState<string | null>(firstChoice);
  const [showScope, setShowScope] = useState(false);
  const [state, formAction, pending] = useActionState(acceptQuote, null);

  const cur = q.currency;
  const fx = Number(q.fx_rate) || 1;
  const totalsFor = (id: string | null) =>
    quoteTotals(q.lines, {
      optionId: id, taxRate: Number(q.tax_rate), discountPct: Number(q.discount_pct),
      surchargePct: Number(q.surcharge_pct), fxRate: fx,
    });
  const t = totalsFor(optionId);
  const option = q.options.find((o) => o.id === optionId);
  const lines = q.lines.filter((l) => l.option_id === null || l.option_id === optionId);
  const byKind = (k: string) => q.text.filter((x) => x.kind === k);
  const accepted = q.status === "accepted" || state?.ok;
  const closed = ["declined", "expired"].includes(q.status);
  const deposit = q.payment_schedule[0];

  return (
    <div className="pb-20">
      <header className="border-b border-ivory-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-8">
          <Logo />
          <div className="flex flex-wrap gap-2 text-sm text-slate">
            <span className="rounded-full border border-ivory-line bg-white px-3 py-1.5">Quote {q.number} · v{q.version}</span>
            {q.valid_until && (
              <span className="rounded-full border border-ivory-line bg-white px-3 py-1.5">Valid until {fmtDate(q.valid_until)}</span>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-5xl flex-col gap-16 px-4 pt-12 sm:px-8">
        {/* Summary */}
        <section>
          {q.client && (
            <p className="mb-2 text-sm font-medium text-slate">
              Prepared for {q.client.contact_name}
              {q.client.business_name ? ` · ${q.client.business_name}` : ""}
            </p>
          )}
          <h1 className="mb-4 text-4xl font-bold uppercase leading-none tracking-tight sm:text-6xl">{q.title}</h1>
          {q.summary && <p className="mb-8 max-w-2xl text-lg text-slate">{q.summary}</p>}

          <div className="grid gap-6 rounded-card bg-navy p-6 text-ivory sm:grid-cols-3 sm:p-8">
            <div>
              <p className="text-sm text-grey">What you get</p>
              <p className="text-xl font-semibold">{option?.name ?? q.title}</p>
            </div>
            <div>
              <p className="text-sm text-grey">Total price</p>
              <p className="text-3xl font-bold tracking-tight">{money(t.total, cur)}</p>
              {q.tax_label && <p className="text-sm text-grey">incl. {q.tax_label}</p>}
            </div>
            {deposit && (
              <div>
                <p className="text-sm text-grey">To start</p>
                <p className="text-xl font-semibold">{money((t.total * deposit.pct) / 100, cur)}</p>
                <p className="text-sm text-grey">{deposit.pct}% {deposit.label.toLowerCase()}</p>
              </div>
            )}
            <div className="flex flex-wrap gap-3 border-t border-navy-line pt-5 sm:col-span-3">
              {!accepted && !closed && <a href="#accept" className="btn-blue">Accept quote →</a>}
              {accepted && <span className="rounded-full bg-green-50 px-4 py-2 font-semibold text-green-800">Accepted ✓</span>}
              <button onClick={() => window.print()} className="min-h-11 rounded-full border border-navy-line px-5 hover:border-grey">
                Print / save PDF
              </button>
              {q.company?.whatsapp && (
                <a
                  href={`https://wa.me/${q.company.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I have a question about quote ${q.number}`)}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-navy-line px-5 hover:border-grey"
                >
                  Ask a question
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Options */}
        {q.options.length > 1 && (
          <section>
            <p className="mb-2 text-sm font-medium text-slate"><span className="text-blue-ink">01</span> — Pick your option</p>
            <h2 className="mb-5 text-3xl font-semibold tracking-tight">Each option has a fixed price.</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {q.options.map((o) => {
                const on = o.id === optionId;
                return (
                  <button
                    key={o.id}
                    onClick={() => setOptionId(o.id)}
                    aria-pressed={on}
                    disabled={!!accepted}
                    className={`flex flex-col gap-2 rounded-card border-2 bg-white p-6 text-left ${on ? "border-blue-strong" : "border-ivory-line hover:border-slate"}`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xl font-semibold">{o.name}</span>
                      {o.is_recommended && <span className="rounded-full bg-navy px-2.5 py-1 text-xs font-semibold text-ivory">Recommended</span>}
                    </span>
                    <span className="text-2xl font-bold">{money(totalsFor(o.id).total, cur)}</span>
                    {o.description && <span className="text-[15px] text-slate">{o.description}</span>}
                    <span className="text-sm font-semibold text-blue-ink">{on ? "Selected" : `Choose ${o.name}`}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Included / not included */}
        {(byKind("included").length > 0 || byKind("excluded").length > 0) && (
          <section className="grid gap-4 md:grid-cols-2">
            <div className="card">
              <h2 className="mb-4 text-sm font-medium text-slate">What&apos;s included</h2>
              <ul className="flex flex-col gap-3">
                {lines.map((l, i) => (
                  <li key={"l" + i} className="flex gap-3"><Tick />{l.name}{l.description ? ` — ${l.description}` : ""}</li>
                ))}
                {byKind("included").map((x, i) => (
                  <li key={"i" + i} className="flex gap-3"><Tick />{x.body}</li>
                ))}
              </ul>
            </div>
            <div className="card">
              <h2 className="mb-4 text-sm font-medium text-slate">Not included</h2>
              <ul className="flex flex-col gap-3 text-slate">
                {byKind("excluded").map((x, i) => (
                  <li key={i} className="flex gap-3">
                    <span aria-hidden="true" className="flex h-6 w-6 flex-none items-center justify-center rounded-full border border-grey text-sm">–</span>
                    {x.body}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Timeline */}
        {byKind("timeline").length > 0 && (
          <section>
            <h2 className="mb-5 text-3xl font-semibold tracking-tight">From go-ahead to launch</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {byKind("timeline").map((x, i) => (
                <div key={i} className="border-t-2 border-navy pt-4">
                  <p className="text-xl font-semibold">{x.title}</p>
                  <p className="mt-1 text-[15px] text-slate">{x.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Price + payments */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="card">
            <h2 className="mb-2 text-sm font-medium text-slate">Price breakdown</h2>
            {lines.map((l, i) => (
              <Row key={i} label={`${l.name}${Number(l.qty) !== 1 ? ` × ${l.qty}` : ""}`} value={money((l.qty * l.unit_price) / fx, cur)} />
            ))}
            <Row label="Subtotal" value={money(t.subtotal, cur)} muted />
            {t.discount > 0 && <Row label={`Discount (${q.discount_pct}%)`} value={"−" + money(t.discount, cur)} muted />}
            {t.surcharge > 0 && <Row label={`Rush delivery (${q.surcharge_pct}%)`} value={money(t.surcharge, cur)} muted />}
            {Number(q.tax_rate) > 0 && <Row label={q.tax_label ?? "Tax"} value={money(t.tax, cur)} muted />}
            <div className="flex justify-between pt-4 text-2xl font-bold"><span>Total</span><span className="tabular-nums">{money(t.total, cur)}</span></div>
          </div>
          <div className="card">
            <h2 className="mb-2 text-sm font-medium text-slate">How to pay</h2>
            {q.payment_schedule.map((p, i) => (
              <Row key={i} label={<><b className="font-semibold">{p.pct}% {p.label.toLowerCase()}</b><br /><span className="text-sm text-slate">{p.when}</span></>} value={money((t.total * p.pct) / 100, cur)} />
            ))}
            {byKind("payment_note").map((x, i) => <p key={i} className="mt-4 text-sm text-slate">{x.body}</p>)}
            {q.po_number && <p className="mt-2 text-sm text-slate">PO number: {q.po_number}</p>}
          </div>
        </section>

        {/* Terms */}
        {byKind("terms").length > 0 && (
          <section className="card p-0">
            <button
              onClick={() => setShowScope((s) => !s)}
              aria-expanded={showScope}
              className="flex min-h-14 w-full items-center justify-between px-6 text-lg font-semibold"
            >
              Full scope and terms <span className="text-[15px] text-blue-ink">{showScope ? "Hide" : "Show"}</span>
            </button>
            {showScope && (
              <div className="flex flex-col gap-3 border-t border-ivory-line px-6 py-5 text-[15px] text-slate">
                {byKind("terms").map((x, i) => (
                  <p key={i}>{x.title && <b className="text-navy">{x.title}: </b>}{x.body}</p>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Accept */}
        <section id="accept" className="rounded-card bg-navy px-6 py-12 text-center text-ivory">
          {accepted ? (
            <>
              <h2 className="text-3xl font-semibold">Quote accepted ✓</h2>
              <p className="mx-auto mt-3 max-w-md text-grey">{state?.message ?? "Thank you! We'll be in touch with next steps."}</p>
            </>
          ) : closed ? (
            <h2 className="text-2xl font-semibold">This quote is {q.status}. Contact us for an updated one.</h2>
          ) : (
            <form action={formAction} className="mx-auto flex max-w-md flex-col items-center gap-4">
              <h2 className="text-3xl font-semibold tracking-tight">
                Accept {option?.name ?? "this quote"} for {money(t.total, cur)}
              </h2>
              <input type="hidden" name="token" value={token} />
              <input type="hidden" name="option_id" value={optionId ?? ""} />
              <label className="flex w-full flex-col gap-1.5 text-left text-sm text-grey">
                Type your full name to accept
                <input name="name" required maxLength={200} autoComplete="name" className="min-h-12 rounded-lg border border-navy-line bg-navy-2 px-3 text-ivory outline-none focus:border-blue-soft" />
              </label>
              {state && !state.ok && <p className="text-sm text-red-300">{state.message}</p>}
              <button disabled={pending} className="btn-blue w-full">{pending ? "Accepting…" : "Accept quote"}</button>
            </form>
          )}
        </section>

        {q.company && (
          <p className="text-center text-sm text-slate">
            {[q.company.name, q.company.rc_number && `RC ${q.company.rc_number}`, q.company.address, q.company.email, q.company.whatsapp]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, muted }: { label: React.ReactNode; value: string; muted?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 border-b border-ivory-line py-3 ${muted ? "text-slate" : ""}`}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

function Tick() {
  return (
    <span aria-hidden="true" className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-blue-strong text-sm text-white">✓</span>
  );
}
