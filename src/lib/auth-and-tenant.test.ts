import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "./password";
import { checkLoginRateLimit, resetLoginRateLimit } from "./rate-limit";
import { assertRole, hasRole, tenantScope, type TenantContext } from "./tenant";

describe("password hashing", () => {
  it("hashes and verifies a valid password and rejects wrong ones", () => {
    const hash = hashPassword("StrongPass!123");
    expect(hash).not.toContain("StrongPass!123");
    expect(verifyPassword("StrongPass!123", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);
  });
});

describe("login rate limiter", () => {
  it("blocks after maxAttempts within the window", () => {
    const key = "test@droppilot.local";
    resetLoginRateLimit(key);
    for (let i = 0; i < 5; i++) {
      expect(checkLoginRateLimit(key, 5).allowed).toBe(true);
    }
    const blocked = checkLoginRateLimit(key, 5);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    resetLoginRateLimit(key);
  });
});

describe("tenant isolation & RBAC", () => {
  const operatorCtx: TenantContext = {
    userId: "u_1",
    organizationId: "org_a",
    role: "OPERATOR",
    mode: "DEMO",
  };

  it("enforces both organizationId and mode in scope", () => {
    expect(tenantScope(operatorCtx)).toEqual({
      organizationId: "org_a",
      mode: "DEMO",
    });
  });

  it("checks role hierarchy properly", () => {
    expect(hasRole(operatorCtx, "VIEWER")).toBe(true);
    expect(hasRole(operatorCtx, "OPERATOR")).toBe(true);
    expect(hasRole(operatorCtx, "ADMIN")).toBe(false);
    expect(() => assertRole(operatorCtx, "OWNER")).toThrow(/Forbidden/);
  });
});

