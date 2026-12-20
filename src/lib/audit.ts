import { logger } from "./logger";

export interface AuditEntry {
  organizationId: string;
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
}

export function logAuditEvent(entry: AuditEntry): AuditEntry & { timestamp: string } {
  const record = {
    ...entry,
    timestamp: new Date().toISOString(),
  };
  logger.info({ audit: record }, `AUDIT: ${entry.action} on ${entry.entity}`);
  return record;
}

