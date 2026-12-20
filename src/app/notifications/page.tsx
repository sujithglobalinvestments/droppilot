"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";

interface Notice {
  id: string;
  title: string;
  message: string;
  severity: "warning" | "danger" | "info";
  read: boolean;
}

const INITIAL_NOTICES: Notice[] = [
  {
    id: "n1",
    title: "Out-of-stock safeguard triggered",
    message: "DP-AMZ-STAND-09 supplier stock hit 0. Amazon available inventory set to 0.",
    severity: "danger",
    read: false,
  },
  {
    id: "n2",
    title: "Order awaiting manual address",
    message: "Order 114-4410982-1198431 requires manual shipping address until Amazon PII/RDT approval is granted.",
    severity: "warning",
    read: false,
  },
];

export default function NotificationsPage() {
  const [notices, setNotices] = useState(INITIAL_NOTICES);

  const markRead = (id: string) => {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <AppShell title="Notifications">
      <div className="space-y-3">
        {notices.map((n) => (
          <div
            key={n.id}
            className="rounded-lg border p-4 flex items-start justify-between gap-4"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              opacity: n.read ? 0.6 : 1,
            }}
          >
            <div>
              <div className="text-sm font-semibold">{n.title}</div>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                {n.message}
              </p>
            </div>
            {!n.read && (
              <button
                type="button"
                onClick={() => markRead(n.id)}
                className="rounded-md border px-2.5 py-1 text-xs font-medium shrink-0 cursor-pointer"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Mark read
              </button>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
}

