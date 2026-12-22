import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AMAZON_INDIVIDUAL_STATUS_LABEL } from "@/lib/integrations/amazon-adapter";
import {
  deleteCjCredentials,
  loadCjCredentials,
  maskValue,
  saveCjCredentials,
} from "@/lib/integrations/credentials";

const cjSchema = z.object({
  provider: z.literal("CJDROPSHIPPING"),
  apiKey: z.string().min(8, "CJ API Key is required"),
});

export async function GET() {
  try {
    const cj = await loadCjCredentials();

    return NextResponse.json({
      mode: process.env.NEXT_PUBLIC_APP_MODE === "PRODUCTION" ? "PRODUCTION" : "DEMO",
      sandboxMode: process.env.CJ_SANDBOX_MODE !== "false",
      liveSubmissionEnabled: process.env.ENABLE_LIVE_CJ_SUBMISSION === "true",
      providers: {
        AMAZON_INDIVIDUAL: {
          configured: true,
          status: AMAZON_INDIVIDUAL_STATUS_LABEL,
          manualOnly: true,
        },
        CJDROPSHIPPING: {
          configured: Boolean(cj.credentials),
          source: cj.source,
          updatedAt: cj.updatedAt,
          expiresAt: cj.expiresAt,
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
    const parsed = cjSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid CJ API key payload.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await saveCjCredentials({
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
          error instanceof Error ? error.message : "Failed to save CJ credentials.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    await deleteCjCredentials();
    return NextResponse.json({ ok: true, disconnected: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to disconnect CJ credentials.",
      },
      { status: 500 }
    );
  }
}
