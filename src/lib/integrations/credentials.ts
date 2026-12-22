import { prisma } from "@/lib/prisma";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import type { CjCredentials } from "./cj-adapter";

export type CredentialProvider = "CJDROPSHIPPING";

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function hasEncryptionKey(): boolean {
  return Boolean(process.env.ENCRYPTION_KEY && process.env.ENCRYPTION_KEY.length >= 16);
}

export function maskValue(value: string | undefined): string {
  if (!value) return "";
  if (value.length <= 6) return "••••••";
  return `${value.slice(0, 3)}••••${value.slice(-3)}`;
}

export async function saveCjCredentials(
  data: CjCredentials,
  expiresAt?: Date | null
): Promise<{ savedAt: string }> {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured. Connect your Neon Postgres database first.");
  }
  if (!hasEncryptionKey()) {
    throw new Error(
      "ENCRYPTION_KEY is not configured (minimum 16 characters). Add it in your Environment Variables."
    );
  }

  const encrypted = encryptSecret(JSON.stringify(data));
  const existing = await prisma.apiCredential.findFirst({
    where: { provider: "CJDROPSHIPPING" },
  });

  if (existing) {
    await prisma.apiCredential.update({
      where: { id: existing.id },
      data: {
        encryptedSecret: encrypted.encryptedSecret,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
        expiresAt: expiresAt ?? existing.expiresAt,
      },
    });
  } else {
    await prisma.apiCredential.create({
      data: {
        provider: "CJDROPSHIPPING",
        encryptedSecret: encrypted.encryptedSecret,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
        expiresAt: expiresAt ?? null,
      },
    });
  }

  return { savedAt: new Date().toISOString() };
}

export async function deleteCjCredentials(): Promise<void> {
  if (!hasDatabaseUrl()) return;
  await prisma.apiCredential.deleteMany({
    where: { provider: "CJDROPSHIPPING" },
  });
}

export async function loadCjCredentials(): Promise<{
  credentials: CjCredentials | null;
  source: "database" | "env" | "none";
  updatedAt: string | null;
  expiresAt: string | null;
}> {
  if (hasDatabaseUrl() && hasEncryptionKey()) {
    const record = await prisma.apiCredential.findFirst({
      where: { provider: "CJDROPSHIPPING" },
    });
    if (record) {
      const parsed = JSON.parse(decryptSecret(record)) as CjCredentials;
      return {
        credentials: parsed,
        source: "database",
        updatedAt: record.updatedAt.toISOString(),
        expiresAt: record.expiresAt ? record.expiresAt.toISOString() : null,
      };
    }
  }

  if (process.env.CJ_API_KEY) {
    return {
      credentials: { apiKey: process.env.CJ_API_KEY },
      source: "env",
      updatedAt: null,
      expiresAt: null,
    };
  }

  return { credentials: null, source: "none", updatedAt: null, expiresAt: null };
}
