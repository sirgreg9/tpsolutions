import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { LayoutDashboard, Package, Users, ShoppingCart, Inbox, UserCog, LogOut, Cpu, Store, Settings, BarChart3 } from "lucide-react";
import { useAuth, signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — EmacJr" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user, isStaff, isAdmin, loading } = useAuth();
  const nav = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!loading && user && !isStaff) nav({ to: "/account" as never });
  }, [loading, user, isStaff, nav]);

  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Loading…</div>;
  if (!isStaff) return null;

  const items = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/admin/products", label: "Products", icon: Package },
    { to: "/admin/customers", label: "Customers", icon: Users },
    { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
    { to: "/admin/inquiries", label: "Inquiries", icon: Inbox },
    ...(isAdmin ? [{ to: "/admin/staff", label: "Staff", icon: UserCog }] : []),
    ...(isAdmin ? [{ to: "/admin/settings", label: "Site settings", icon: Settings }] : []),
  ];

  return (
    <div className="flex min-h-screen bg-secondary/30">
      <aside className="hidden w-64 flex-col border-r bg-card md:flex">
        <Link to="/admin" className="flex items-center gap-2 border-b px-5 py-4 text-lg font-black">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground"><Cpu className="h-4 w-4" /></span>
          EmacJr Admin
        </Link>
        <nav className="flex-1 space-y-1 p-3">
          {items.map((it) => {
            const active = it.exact ? path === it.to : path.startsWith(it.to);
            return (
              <Link key={it.to} to={it.to as never} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${active ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                <it.icon className="h-4 w-4" /> {it.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t p-3 space-y-1">
          <Link to="/" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted"><Store className="h-4 w-4" /> View store</Link>
          <button onClick={() => { signOut().then(() => nav({ to: "/auth" })); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
          <p className="px-3 pt-2 text-xs text-muted-foreground truncate">{user?.email}</p>
        </div>
      </aside>
      <div className="flex-1">
        <header className="flex items-center justify-between border-b bg-card px-4 py-3 md:hidden">
          <Link to="/admin" className="font-black">EmacJr Admin</Link>
          <Button size="sm" variant="ghost" onClick={() => signOut().then(() => nav({ to: "/auth" }))}><LogOut className="h-4 w-4" /></Button>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b bg-card px-2 py-2 md:hidden">
          {items.map((it) => {
            const active = it.exact ? path === it.to : path.startsWith(it.to);
            return (
              <Link key={it.to} to={it.to as never} className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium ${active ? "bg-primary text-primary-foreground" : "bg-muted/50"}`}>
                <it.icon className="h-3.5 w-3.5" /> {it.label}
              </Link>
            );
          })}
        </nav>
        <main className="p-4 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
}