import { revalidatePath } from "next/cache";
import { createClient, requireOwner } from "@/lib/supabase/server";

async function setRole(formData: FormData) {
  "use server";
  const me = await requireOwner();
  const id = String(formData.get("id"));
  const role = String(formData.get("role"));
  if (!["owner", "staff", "pending"].includes(role)) return;
  if (id === me.user.id && role !== "owner") return; // don't lock yourself out
  const supabase = await createClient();
  await supabase.from("profiles").update({ role }).eq("id", id);
  revalidatePath("/admin/team");
}

export default async function TeamPage() {
  await requireOwner();
  const supabase = await createClient();
  const { data: people } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .order("created_at");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Team</h1>
        <p className="text-slate">
          Owners can change prices and settings. Staff can make and send quotes. Pending people can&apos;t see anything.
        </p>
      </div>
      <div className="card p-0">
        {people?.map((p) => (
          <form
            key={p.id}
            action={setRole}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-line px-6 py-4 last:border-0"
          >
            <input type="hidden" name="id" value={p.id} />
            <div>
              <p className="font-semibold">{p.full_name ?? p.email}</p>
              <p className="text-sm text-slate">{p.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor={`role-${p.id}`}>Role</label>
              <select id={`role-${p.id}`} name="role" defaultValue={p.role} className="field w-auto">
                <option value="owner">Owner</option>
                <option value="staff">Staff</option>
                <option value="pending">Pending</option>
              </select>
              <button className="btn-ghost">Save</button>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}
