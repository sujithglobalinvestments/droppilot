"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";

type ProviderId = "AMAZON_SP_API" | "CJDROPSHIPPING";

interface ProviderStatus {
  configured: boolean;
  source: "database" | "env" | "none";
  updatedAt: string | null;
  preview: Record<string, string> | null;
}

interface TestResult {
  connected: boolean;
  mode?: "DEMO" | "PRODUCTION";
  message: string;
  checkedAt?: string;
}

const CONNECTION_META: Array<{
  id: ProviderId;
  name: string;
  endpoint: string;
  marketplace: string;
  note: string;
}> = [
  {
    id: "AMAZON_SP_API",
    name: "Amazon Seller Central (SP-API USA)",
    endpoint: "https://sellingpartnerapi-na.amazon.com",
    marketplace: "ATVPDKIKX0DER (Amazon.com)",
    note: "Live OAuth requires LWA Client ID, Client Secret, Refresh Token, and approved SP-API roles (RDT needed for shipping addresses).",
  },
  {
    id: "CJDROPSHIPPING",
    name: "CJdropshipping API",
    endpoint: "Official CJ Developer Portal",
    marketplace: "USA & CN Warehouses",
    note: "Live mode requires an encrypted CJ API key. Orders are created as unpaid drafts by default.",
  },
];

export default function ConnectionsPage() {
  const [statuses, setStatuses] = useState<Record<ProviderId, ProviderStatus>>({
    AMAZON_SP_API: { configured: false, source: "none", updatedAt: null, preview: null },
    CJDROPSHIPPING: { configured: false, source: "none", updatedAt: null, preview: null },
  });
  const [testing, setTesting] = useState<ProviderId | null>(null);
  const [testResults, setTestResults] = useState<Partial<Record<ProviderId, TestResult>>>({});
  const [modalProvider, setModalProvider] = useState<ProviderId | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Form fields
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [cjApiKey, setCjApiKey] = useState("");

  async function refreshStatus() {
    const res = await fetch("/api/connections", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.providers) {
      setStatuses(data.providers);
    }
  }

  useEffect(() => {
    refreshStatus();
  }, []);

  async function handleTest(provider: ProviderId) {
    setTesting(provider);
    setTestResults((prev) => ({ ...prev, [provider]: undefined }));
    try {
      const res = await fetch("/api/connections/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      setTestResults((prev) => ({
        ...prev,
        [provider]: {
          connected: Boolean(data.connected),
          mode: data.mode,
          message: data.message || data.error || "Unknown response.",
          checkedAt: data.checkedAt,
        },
      }));
    } catch {
      setTestResults((prev) => ({
        ...prev,
        [provider]: {
          connected: false,
          message: "Network error while testing connection.",
        },
      }));
    } finally {
      setTesting(null);
    }
  }

  function openModal(provider: ProviderId) {
    setSaveError(null);
    setModalProvider(provider);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!modalProvider) return;
    setSaving(true);
    setSaveError(null);

    try {
      const payload =
        modalProvider === "AMAZON_SP_API"
          ? {
              provider: "AMAZON_SP_API",
              clientId,
              clientSecret,
              refreshToken,
              sellerId: sellerId || undefined,
            }
          : {
              provider: "CJDROPSHIPPING",
              apiKey: cjApiKey,
            };

      const res = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Failed to save credentials.");
        return;
      }

      setModalProvider(null);
      setClientId("");
      setClientSecret("");
      setRefreshToken("");
      setSellerId("");
      setCjApiKey("");
      await refreshStatus();
      await handleTest(modalProvider);
    } catch {
      setSaveError("Network error while saving credentials.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell title="API Connections">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {CONNECTION_META.map((conn) => {
          const status = statuses[conn.id];
          const result = testResults[conn.id];
          const isTesting = testing === conn.id;

          return (
            <section
              key={conn.id}
              className="rounded-lg border p-5 shadow-xs flex flex-col gap-3"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">{conn.name}</h2>
                  <div className="text-xs font-mono mt-1" style={{ color: "var(--text-muted)" }}>
                    {conn.endpoint}
                  </div>
                </div>
                <span
                  className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0"
                  style={
                    status.configured
                      ? { background: "var(--success-soft)", color: "var(--success)" }
                      : { background: "var(--demo-soft)", color: "var(--demo)" }
                  }
                >
                  {status.configured ? "Live Credentials Saved" : "Demo Adapter Active"}
                </span>
              </div>

              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                Marketplace / Scope:{" "}
                <span className="font-medium" style={{ color: "var(--text)" }}>
                  {conn.marketplace}
                </span>
              </div>

              {status.configured && status.updatedAt && (
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Source: <span className="font-medium">{status.source}</span> · Updated{" "}
                  {new Date(status.updatedAt).toLocaleString()}
                </div>
              )}

              <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {conn.note}
              </p>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  disabled={isTesting}
                  onClick={() => handleTest(conn.id)}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-white cursor-pointer disabled:opacity-60"
                  style={{ background: "var(--primary)" }}
                >
                  {isTesting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{isTesting ? "Testing..." : "Test Connection"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openModal(conn.id)}
                  className="rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer"
                  style={{ borderColor: "var(--border)", background: "var(--surface)" }}
                >
                  Configure Credentials
                </button>
              </div>

              {result && (
                <div
                  className="mt-2 flex items-start gap-2 rounded-md border p-2.5 text-xs"
                  style={{
                    borderColor: result.connected ? "var(--success)" : "var(--danger, #dc2626)",
                    background: result.connected
                      ? "var(--success-soft)"
                      : "rgba(220, 38, 38, 0.08)",
                  }}
                >
                  {result.connected ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "var(--success)" }} />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                  )}
                  <div className="space-y-0.5">
                    <div className="font-medium">
                      {result.mode === "DEMO"
                        ? "Demo Check"
                        : result.connected
                        ? "Live Connection Verified"
                        : "Connection Failed"}
                    </div>
                    <div style={{ color: "var(--text-muted)" }}>{result.message}</div>
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {modalProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            className="w-full max-w-md rounded-lg border p-5 shadow-lg"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">
                {modalProvider === "AMAZON_SP_API"
                  ? "Configure Amazon SP-API (USA)"
                  : "Configure CJdropshipping API"}
              </h3>
              <button
                type="button"
                onClick={() => setModalProvider(null)}
                className="p-1 rounded cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              {modalProvider === "AMAZON_SP_API" ? (
                <>
                  <div>
                    <label className="block text-xs font-medium mb-1">LWA Client ID</label>
                    <input
                      type="text"
                      required
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      placeholder="amzn1.application-oa2-client...."
                      className="w-full rounded-md border px-3 py-1.5 text-xs bg-transparent"
                      style={{ borderColor: "var(--border)" }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">LWA Client Secret</label>
                    <input
                      type="password"
                      required
                      value={clientSecret}
                      onChange={(e) => setClientSecret(e.target.value)}
                      placeholder="amzn1.oa2-cs.v1...."
                      className="w-full rounded-md border px-3 py-1.5 text-xs bg-transparent"
                      style={{ borderColor: "var(--border)" }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">SP-API Refresh Token</label>
                    <input
                      type="password"
                      required
                      value={refreshToken}
                      onChange={(e) => setRefreshToken(e.target.value)}
                      placeholder="Atzr|..."
                      className="w-full rounded-md border px-3 py-1.5 text-xs bg-transparent"
                      style={{ borderColor: "var(--border)" }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Seller ID (optional, needed for inventory updates)
                    </label>
                    <input
                      type="text"
                      value={sellerId}
                      onChange={(e) => setSellerId(e.target.value)}
                      placeholder="A1B2C3D4E5F6G7"
                      className="w-full rounded-md border px-3 py-1.5 text-xs bg-transparent"
                      style={{ borderColor: "var(--border)" }}
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-medium mb-1">CJdropshipping API Key</label>
                  <input
                    type="password"
                    required
                    value={cjApiKey}
                    onChange={(e) => setCjApiKey(e.target.value)}
                    placeholder="Paste your CJ API Key"
                    className="w-full rounded-md border px-3 py-1.5 text-xs bg-transparent"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
              )}

              {saveError && (
                <div className="rounded-md border border-red-500/40 bg-red-500/10 p-2 text-xs text-red-600">
                  {saveError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalProvider(null)}
                  className="rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer"
                  style={{ borderColor: "var(--border)" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-white cursor-pointer disabled:opacity-60"
                  style={{ background: "var(--primary)" }}
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{saving ? "Saving..." : "Save & Test"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
