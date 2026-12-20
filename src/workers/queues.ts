import type { AppMode } from "@/lib/tenant";

export type JobQueueKind = "inventory-sync" | "order-sync" | "tracking-sync";

export function getQueueName(mode: AppMode, kind: JobQueueKind): string {
  return `droppilot-${mode.toLowerCase()}-${kind}`;
}

export interface InventorySyncJobPayload {
  organizationId: string;
  mode: AppMode;
  amazonSku: string;
  supplierSku: string;
  safetyBuffer: number;
  triggeredBy: "MANUAL" | "SCHEDULED";
}

