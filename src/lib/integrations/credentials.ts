import { prisma } from "@/lib/prisma";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import type { AmazonSpApiCredentials } from "./amazon-adapter";
import type { CjCredentials } from "./cj-adapter";

export type CredentialProvider = "AMAZON_SP_API" | "CJDROPSHIPPING";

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

export async function saveProviderCredentials(
  provider: CredentialProvider,
  data: AmazonSpApiCredentials | CjCredentials
): Promise<{ savedAt: string }> {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured. Connect your Neon Postgres database first.");
  }
  if (!hasEncryptionKey()) {
    throw new Error(
      "ENCRYPTION_KEY is not configured (minimum 16 characters). Add it in Vercel Environment Variables."
    );
  }

  const encrypted = encryptSecret(JSON.stringify(data));
  const existing = await prisma.apiCredential.findFirst({
    where: { provider },
  });

  if (existing) {
    await prisma.apiCredential.update({
      where: { id: existing.id },
      data: {
        encryptedSecret: encrypted.encryptedSecret,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
      },
    });
  } else {
    await prisma.apiCredential.create({
      data: {
        provider,
        encryptedSecret: encrypted.encryptedSecret,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
      },
    });
  }

  return { savedAt: new Date().toISOString() };
}

export async function loadAmazonCredentials(): Promise<{
  credentials: AmazonSpApiCredentials | null;
  source: "database" | "env" | "none";
  updatedAt: string | null;
}> {
  if (hasDatabaseUrl() && hasEncryptionKey()) {
    const record = await prisma.apiCredential.findFirst({
      where: { provider: "AMAZON_SP_API" },
    });
    if (record) {
      const parsed = JSON.parse(decryptSecret(record)) as AmazonSpApiCredentials;
      return {
        credentials: parsed,
        source: "database",
        updatedAt: record.updatedAt.toISOString(),
      };
    }
  }

  if (
    process.env.AMAZON_LWA_CLIENT_ID &&
    process.env.AMAZON_LWA_CLIENT_SECRET &&
    process.env.AMAZON_REFRESH_TOKEN
  ) {
    return {
      credentials: {
        clientId: process.env.AMAZON_LWA_CLIENT_ID,
        clientSecret: process.env.AMAZON_LWA_CLIENT_SECRET,
        refreshToken: process.env.AMAZON_REFRESH_TOKEN,
        sellerId: process.env.AMAZON_SELLER_ID,
        endpoint: process.env.AMAZON_SP_API_ENDPOINT,
      },
      source: "env",
      updatedAt: null,
    };
  }

  return { credentials: null, source: "none", updatedAt: null };
}

export async function loadCjCredentials(): Promise<{
  credentials: CjCredentials | null;
  source: "database" | "env" | "none";
  updatedAt: string | null;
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
      };
    }
  }

  if (process.env.CJ_API_KEY) {
    return {
      credentials: { apiKey: process.env.CJ_API_KEY },
      source: "env",
      updatedAt: null,
    };
  }

  return { credentials: null, source: "none", updatedAt: null };
}

