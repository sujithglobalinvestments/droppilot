export type AppMode = "DEMO" | "PRODUCTION";
export type Role = "OWNER" | "ADMIN" | "OPERATOR" | "VIEWER";

export interface TenantContext {
  userId: string;
  organizationId: string;
  role: Role;
  mode: AppMode;
}

const ROLE_WEIGHT: Record<Role, number> = {
  VIEWER: 1,
  OPERATOR: 2,
  ADMIN: 3,
  OWNER: 4,
};

export function hasRole(ctx: TenantContext, required: Role): boolean {
  return ROLE_WEIGHT[ctx.role] >= ROLE_WEIGHT[required];
}

export function assertRole(ctx: TenantContext, required: Role): void {
  if (!hasRole(ctx, required)) {
    throw new Error(`Forbidden: requires ${required} role (current: ${ctx.role}).`);
  }
}

export function tenantScope(ctx: TenantContext) {
  return {
    organizationId: ctx.organizationId,
    mode: ctx.mode,
  };
}

