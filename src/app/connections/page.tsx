"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { CheckCircle2, AlertCircle, Loader2, X, ShieldCheck, Trash2 } from "lucide-react";

interface CjStatus {
  configured: boolean;
  source: "database" | "env" | "none";
  updatedAt: string | null;
  expiresAt: string | null;
  preview: { apiKey: string } | null;
}

interface TestResult {
  connected: boolean;
  mode?: "DEMO" | "PRODUCTION";
  message: string;
  checkedAt?: string;
  requestId?: string;
  expiresAt?: string | null;
}

export default function ConnectionsPage() {
  const [cjStatus, setCjStatus] = useState<CjStatus>({
    configured: false,
    source: "none",
    updatedAt: null,
    expiresAt: null,
    preview: null,
  });
  const [sandboxMode, setSandboxMode] = useState(true);
  const [liveSubmissionEnabled, setLiveSubmissionEnabled] = useState(false);
  const [testing, setTesting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [cjApiKey, setCjApiKey] = useState("");

  async function refreshStatus() {
    const res = await fetch("/api/connections", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.providers?.CJDROPSHIPPING) {
      setCjStatus(data.providers.CJDROPSHIPPING);
    }
    if (typeof data?.sandboxMode === "boolean") setSandboxMode(data.sandboxMode);
    if (typeof data?.liveSubmissionEnabled === "boolean") {
      setLiveSubmissionEnabled(data.liveSubmissionEnabled);
    }
  }

  useEffect(() => {
    refreshStatus();
  }, []);

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/connections/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "CJDROPSHIPPING" }),
      });
      const data = await res.json();
      setTestResult({
        connected: Boolean(data.connected),
        mode: data.mode,
        message: data.message || data.error || "Unknown response.",
        checkedAt: data.checkedAt,
        requestId: data.requestId,
        expiresAt: data.expiresAt,
      });
    } catch {
      setTestResult({
        connected: false,
        message: "Network error while testing CJ API 2.0 connection.",
      });
    } finally {
      setTesting(false);
    }
  }

  async function handleDisconnect() {
    setDisconnecting(true);
    try {
      const res = await fetch("/api/connections", { method: "DELETE" });
      if (res.ok) {
        setTestResult(null);
        await refreshStatus();
      }
    } finally {
      setDisconnecting(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "CJDROPSHIPPING", apiKey: cjApiKey }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Failed to save CJ API key.");
        return;
      }
      setModalOpen(false);
      setCjApiKey("");
      await refreshStatus();
      await handleTest();
    } catch {
      setSaveError("Network error while saving CJ API key.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell title="Connections">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          className="rounded-lg border p-5 shadow-xs flex flex-col gap-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">Amazon USA (Individual Plan)</h2>
              <div className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                Manual Seller Central Workflow
              </div>
            </div>
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0"
              style={{ background: "var(--success-soft)", color: "var(--success)" }}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Active
            </span>
          </div>

          <div
            className="rounded-md border p-3 text-xs font-medium"
            style={{ background: "var(--bg)", borderColor: "var(--border)" }}
          >
            Amazon Individual Mode — Manual Order Entry
          </div>

          <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Amazon SP-API, LWA OAuth, and refresh tokens are disabled because this workspace is
            configured for an Amazon USA Individual selling plan. Retrieve orders and confirm
            shipments manually inside Amazon Seller Central.
          </p>
        </section>

        <section
          className="rounded-lg border p-5 shadow-xs flex flex-col gap-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">CJdropshipping API 2.0</h2>
              <div className="text-xs font-mono mt-1" style={{ color: "var(--text-muted)" }}>
                https://developers.cjdropshipping.com/api2.0/v1
              </div>
            </div>
            <span
              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0"
              style={
                cjStatus.configured
                  ? { background: "var(--success-soft)", color: "var(--success)" }
                  : { background: "var(--demo-soft)", color: "var(--demo)" }
              }
            >
              {cjStatus.configured ? "Credentials Saved" : "Demo Adapter Active"}
            </span>
          </div>

          <div className="text-xs space-y-1" style={{ color: "var(--text-muted)" }}>
            <div>
              Mode:{" "}
              <span className="font-medium" style={{ color: "var(--text)" }}>
                {sandboxMode ? "Sandbox (CJ_SANDBOX_MODE=true)" : "Production"} · Live submission{" "}
                {liveSubmissionEnabled ? "enabled" : "disabled"}
              </span>
            </div>
            {cjStatus.configured && cjStatus.preview?.apiKey && (
              <div>
                API Key: <span className="font-mono">{cjStatus.preview.apiKey}</span> ({cjStatus.source})
              </div>
            )}
            {cjStatus.updatedAt && (
              <div>Last updated: {new Date(cjStatus.updatedAt).toLocaleString()}</div>
            )}
            {(testResult?.expiresAt || cjStatus.expiresAt) && (
              <div>
                Token expiry:{" "}
                {new Date(testResult?.expiresAt || cjStatus.expiresAt || "").toLocaleString()}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              disabled={testing}
              onClick={handleTest}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-white cursor-pointer disabled:opacity-60"
              style={{ background: "var(--primary)" }}
            >
              {testing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{testing ? "Testing..." : "Test Connection"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSaveError(null);
                setModalOpen(true);
              }}
              className="rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}
            >
              {cjStatus.configured ? "Update API Key" : "Configure API Key"}
            </button>
            {cjStatus.configured && cjStatus.source === "database" && (
              <button
                type="button"
                disabled={disconnecting}
                onClick={handleDisconnect}
                className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-medium text-red-600 cursor-pointer disabled:opacity-60"
                style={{ borderColor: "var(--border)" }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Disconnect</span>
              </button>
            )}
          </div>

          {testResult && (
            <div
              className="mt-2 flex items-start gap-2 rounded-md border p-2.5 text-xs"
              style={{
                borderColor: testResult.connected ? "var(--success)" : "var(--danger, #dc2626)",
                background: testResult.connected
                  ? "var(--success-soft)"
                  : "rgba(220, 38, 38, 0.08)",
              }}
            >
              {testResult.connected ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "var(--success)" }} />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              )}
              <div className="space-y-0.5">
                <div className="font-medium">
                  {testResult.mode === "DEMO"
                    ? "Demo Check"
                    : testResult.connected
                      ? "CJ API 2.0 Verified"
                      : "Connection Failed"}
                </div>
                <div style={{ color: "var(--text-muted)" }}>{testResult.message}</div>
                {testResult.requestId && (
                  <div className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                    Request ID: {testResult.requestId}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            className="w-full max-w-md rounded-lg border p-5 shadow-lg"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Configure CJdropshipping API 2.0</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">CJdropshipping API Key</label>
                <input
                  type="password"
                  required
                  value={cjApiKey}
                  onChange={(e) => setCjApiKey(e.target.value)}
                  placeholder="Paste your CJ API 2.0 Key"
                  className="w-full rounded-md border px-3 py-1.5 text-xs bg-transparent"
                  style={{ borderColor: "var(--border)" }}
                />
                <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                  Stored encrypted server-side (AES-256-GCM). Never exposed to frontend JavaScript.
                </p>
              </div>

              {saveError && (
                <div className="rounded-md border border-red-500/40 bg-red-500/10 p-2 text-xs text-red-600">
                  {saveError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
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
