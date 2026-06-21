import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/staff")({
  component: StaffAdmin,
});

function StaffAdmin() {
  const { isAdmin } = useAuth();
  const [staff, setStaff] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "editor" | "viewer">("editor");

  async function load() {
    const { data } = await supabase
      .from("user_roles")
      .select("id, role, user_id, profiles!inner(email, full_name)")
      .order("created_at", { ascending: false });
    setStaff(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function grant() {
    const { data: prof } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
    if (!prof) return toast.error("No user found with that email. They must sign up first at /auth.");
    const { error } = await supabase.from("user_roles").insert({ user_id: prof.id, role });
    if (error) return toast.error(error.message);
    toast.success("Role granted");
    setEmail("");
    load();
  }

  async function revoke(id: string) {
    if (!confirm("Revoke this role?")) return;
    const { error } = await supabase.from("user_roles").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  }

  if (!isAdmin) return <p className="text-sm text-muted-foreground">Admins only.</p>;

  return (
    <div className="max-w-3xl space-y-6">
      <div><h1 className="text-2xl font-extrabold">Staff & roles</h1><p className="text-sm text-muted-foreground">Grant access to your team.</p></div>

      <section className="rounded-2xl border bg-card p-5 space-y-3">
        <h2 className="font-bold">Grant role</h2>
        <p className="text-xs text-muted-foreground">User must first sign up at <code>/auth</code>. Then enter their email here.</p>
        <div className="flex flex-wrap gap-2">
          <Input className="flex-1 min-w-[200px]" placeholder="user@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <select value={role} onChange={(e) => setRole(e.target.value as any)} className="rounded-md border px-3 text-sm">
            <option value="admin">Admin</option><option value="editor">Editor</option><option value="viewer">Viewer</option>
          </select>
          <Button onClick={grant}>Grant</Button>
        </div>
      </section>

      <section className="rounded-2xl border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th></th></tr></thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id} className="border-b">
                <td className="p-3">{s.profiles?.full_name ?? "—"}</td>
                <td className="p-3">{s.profiles?.email}</td>
                <td className="p-3"><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">{s.role}</span></td>
                <td className="p-3"><Button size="sm" variant="ghost" onClick={() => revoke(s.id)}><Trash2 className="h-3 w-3" /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}