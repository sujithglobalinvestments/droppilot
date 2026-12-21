import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  loadAmazonCredentials,
  loadCjCredentials,
  maskValue,
  saveProviderCredentials,
} from "@/lib/integrations/credentials";

const amazonSchema = z.object({
  provider: z.literal("AMAZON_SP_API"),
  clientId: z.string().min(8, "LWA Client ID is required"),
  clientSecret: z.string().min(8, "LWA Client Secret is required"),
  refreshToken: z.string().min(10, "Refresh Token is required"),
  sellerId: z.string().optional(),
  endpoint: z.string().url().optional(),
});

const cjSchema = z.object({
  provider: z.literal("CJDROPSHIPPING"),
  apiKey: z.string().min(8, "CJ API Key is required"),
});

const saveSchema = z.discriminatedUnion("provider", [amazonSchema, cjSchema]);

export async function GET() {
  try {
    const [amazon, cj] = await Promise.all([
      loadAmazonCredentials(),
      loadCjCredentials(),
    ]);

    return NextResponse.json({
      mode: process.env.NEXT_PUBLIC_APP_MODE === "PRODUCTION" ? "PRODUCTION" : "DEMO",
      providers: {
        AMAZON_SP_API: {
          configured: Boolean(amazon.credentials),
          source: amazon.source,
          updatedAt: amazon.updatedAt,
          preview: amazon.credentials
            ? {
                clientId: maskValue(amazon.credentials.clientId),
                sellerId: amazon.credentials.sellerId || "",
                endpoint:
                  amazon.credentials.endpoint ||
                  "https://sellingpartnerapi-na.amazon.com",
              }
            : null,
        },
        CJDROPSHIPPING: {
          configured: Boolean(cj.credentials),
          source: cj.source,
          updatedAt: cj.updatedAt,
          preview: cj.credentials
            ? { apiKey: maskValue(cj.credentials.apiKey) }
            : null,
        },
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to load connection status.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = saveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid credentials payload.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    if (parsed.data.provider === "AMAZON_SP_API") {
      const result = await saveProviderCredentials("AMAZON_SP_API", {
        clientId: parsed.data.clientId.trim(),
        clientSecret: parsed.data.clientSecret.trim(),
        refreshToken: parsed.data.refreshToken.trim(),
        sellerId: parsed.data.sellerId?.trim() || undefined,
        endpoint:
          parsed.data.endpoint?.trim() || "https://sellingpartnerapi-na.amazon.com",
      });
      return NextResponse.json({
        ok: true,
        provider: "AMAZON_SP_API",
        savedAt: result.savedAt,
      });
    }

    const result = await saveProviderCredentials("CJDROPSHIPPING", {
      apiKey: parsed.data.apiKey.trim(),
    });
    return NextResponse.json({
      ok: true,
      provider: "CJDROPSHIPPING",
      savedAt: result.savedAt,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to save credentials.",
      },
      { status: 500 }
    );
  }
}

