"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const messages: Record<string, string> = {
  not_open: "This quote can no longer be accepted. Please contact us.",
  expired: "This quote has expired. Ask us for an updated one.",
  bad_option: "Please pick one of the options.",
  name_required: "Please type your full name to accept.",
  not_found: "We couldn't find this quote.",
};

export async function acceptQuote(
  _prev: { ok: boolean; message: string } | null,
  formData: FormData,
): Promise<{ ok: boolean; message: string }> {
  const token = String(formData.get("token") ?? "");
  const optionId = String(formData.get("option_id") ?? "");
  const name = String(formData.get("name") ?? "");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("accept_public_quote", {
    p_token: token,
    // null when the quote has no options; the database accepts null here
    p_option_id: (optionId || null) as unknown as string,
    p_name: name,
  });
  if (error) return { ok: false, message: "Something went wrong. Please try again." };
  const result = data as { ok: boolean; error?: string };
  if (!result.ok) return { ok: false, message: messages[result.error ?? ""] ?? "Something went wrong." };
  revalidatePath(`/q/${token}`);
  return { ok: true, message: "Accepted. Thank you! We'll send your deposit invoice and next steps shortly." };
}
