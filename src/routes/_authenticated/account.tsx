import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/account")({
  component: Account,
});

function Account() {
  const { user, isStaff } = useAuth();
  const nav = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => setProfile(data));
    supabase.from("orders").select("*, order_items(*)").eq("user_id", user.id).order("created_at", { ascending: false }).then(({ data }) => setOrders(data ?? []));
  }, [user]);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-extrabold">My Account</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <div className="flex gap-2">
          {isStaff && <Link to="/admin" className="rounded-md bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">Admin portal</Link>}
          <Button variant="outline" onClick={() => signOut().then(() => nav({ to: "/" }))}>Sign out</Button>
        </div>
      </div>
      {profile && (
        <div className="rounded-2xl border bg-card p-5 text-sm">
          <p><span className="text-muted-foreground">Name:</span> {profile.full_name ?? "—"}</p>
          <p><span className="text-muted-foreground">Phone:</span> {profile.phone ?? "—"}</p>
        </div>
      )}
      <div>
        <h2 className="mb-3 font-bold">Order history</h2>
        {orders.length === 0 ? <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">No orders yet. <Link to="/shop" className="text-primary hover:underline">Start shopping →</Link></p> : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="rounded-2xl border bg-card p-4">
                <div className="flex justify-between"><span className="font-mono text-xs">{o.order_number}</span><span className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</span></div>
                <p className="mt-1 font-bold">₦{Number(o.total).toLocaleString()} <span className="text-xs font-normal text-muted-foreground">· {o.status}</span></p>
                <ul className="mt-2 text-sm text-muted-foreground">
                  {(o.order_items ?? []).map((it: any) => <li key={it.id}>{it.title} × {it.quantity}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}