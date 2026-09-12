import React, { useEffect, useRef } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { useOrdersRealtime } from "@/lib/useBusinessData";
import { useToast } from "@/components/ui/use-toast";
import { LayoutDashboard, ShoppingBag, Coffee, Settings, LogOut, ExternalLink } from "lucide-react";

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag, end: false },
  { to: "/admin/products", label: "Products", icon: Coffee, end: false },
  { to: "/admin/settings", label: "Settings", icon: Settings, end: false },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { data: orders } = useOrdersRealtime(200);
  const { toast } = useToast();
  const newestOrderNumber = orders?.[0]?.order_number;
  const prevNewest = useRef(null);

  useEffect(() => {
    if (prevNewest.current !== null && newestOrderNumber > prevNewest.current) {
      toast({ title: "🛎️ New Order!", description: `Order #${newestOrderNumber} just came in.` });
    }
    prevNewest.current = newestOrderNumber ?? prevNewest.current;
  }, [newestOrderNumber]);

  const newCount = (orders || []).filter((o) => o.order_status === "New").length;

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="hidden sm:flex w-60 flex-col border-r border-border bg-sidebar p-4">
        <div className="flex items-center gap-2 px-2 mb-8">
          <Coffee className="w-6 h-6 text-accent" />
          <div>
            <span className="font-display font-bold block leading-none">Caffeine Holic</span>
            <span className="text-[10px] text-muted-foreground">Admin</span>
          </div>
        </div>
        <nav className="space-y-1 flex-1">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? "bg-primary text-primary-foreground" : "hover:bg-sidebar-accent text-sidebar-foreground"
                }`
              }
            >
              <n.icon className="w-4 h-4" /> {n.label}
              {n.to === "/admin/orders" && newCount > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-background animate-pulse">
                  {newCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="space-y-1 pt-4 border-t border-sidebar-border">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-sidebar-accent">
            <ExternalLink className="w-4 h-4" /> View Site
          </Link>
          <button onClick={() => logout()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-destructive hover:bg-sidebar-accent">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <div className="sm:hidden border-b border-border p-3 flex gap-2 overflow-x-auto bg-card">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap ${isActive ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`
              }
            >
              {n.label}
              {n.to === "/admin/orders" && newCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-background animate-pulse">
                  {newCount}
                </span>
              )}
            </NavLink>
          ))}
          <button onClick={() => logout()} className="rounded-full px-3 py-1.5 text-xs text-destructive whitespace-nowrap">Logout</button>
        </div>
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}