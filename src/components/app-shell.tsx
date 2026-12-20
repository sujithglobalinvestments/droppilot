"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Search,
  Download,
  Package,
  Warehouse,
  ShoppingCart,
  Truck,
  Tag,
  Plug,
  Bell,
  Settings,
  Sun,
  Moon,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/research", label: "Product Research", icon: Search },
  { href: "/import", label: "Product Import", icon: Download },
  { href: "/products", label: "My Products", icon: Package },
  { href: "/inventory", label: "Inventory", icon: Warehouse },
  { href: "/orders", label: "Orders", icon: ShoppingCart },
  { href: "/fulfilment", label: "Fulfilment", icon: Truck },
  { href: "/pricing", label: "Pricing Automation", icon: Tag },
  { href: "/connections", label: "API Connections", icon: Plug },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const mode = process.env.NEXT_PUBLIC_APP_MODE === "PRODUCTION" ? "PRODUCTION" : "DEMO";

  useEffect(() => {
    const saved = window.localStorage.getItem("droppilot-theme");
    if (saved === "dark" || saved === "light") {
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    window.localStorage.setItem("droppilot-theme", next);
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <aside
        className="hidden md:flex w-60 flex-col border-r p-3 gap-1 shrink-0"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="px-3 py-2 text-lg font-bold tracking-tight" style={{ color: "var(--primary)" }}>
          DropPilot
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              style={{ color: "var(--text-muted)" }}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="h-14 border-b px-4 md:px-6 flex items-center justify-between"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="text-base font-semibold truncate">{title}</h1>
            <span
              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0"
              style={
                mode === "DEMO"
                  ? { background: "var(--demo-soft)", color: "var(--demo)" }
                  : { background: "var(--success-soft)", color: "var(--success)" }
              }
            >
              {mode === "DEMO" ? "DEMO MODE — Simulated Data" : "PRODUCTION"}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          >
            {theme === "light" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            <span>{theme === "light" ? "Dark" : "Light"}</span>
          </button>
        </header>

        <main className="p-4 md:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

