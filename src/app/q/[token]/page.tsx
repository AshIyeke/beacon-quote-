import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { QuoteView, type PublicQuote } from "./quote-view";

// Every request reads the signed-in user or a private link, so this route renders per request.
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata: Metadata = { title: "Your quote · Beacon Originals" };

export default async function ClientQuotePage(props: PageProps<"/q/[token]">) {
  const { token } = await props.params;
  if (!UUID.test(token)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_quote", { p_token: token });
  if (error || !data) notFound();

  return <QuoteView token={token} quote={data as unknown as PublicQuote} />;
}
