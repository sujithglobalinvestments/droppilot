import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AMAZON_INDIVIDUAL_STATUS_LABEL } from "@/lib/integrations/amazon-adapter";
import { CjLiveAdapter } from "@/lib/integrations/cj-adapter";
import { loadCjCredentials } from "@/lib/integrations/credentials";
import { DemoSupplierAdapter } from "@/lib/integrations/demo-adapters";

const testSchema = z.object({
  provider: z.enum(["AMAZON_INDIVIDUAL", "CJDROPSHIPPING"]).default("CJDROPSHIPPING"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({ provider: "CJDROPSHIPPING" }));
    const parsed = testSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid provider specified." },
        { status: 400 }
      );
    }

    if (parsed.data.provider === "AMAZON_INDIVIDUAL") {
      return NextResponse.json({
        connected: true,
        mode: "PRODUCTION",
        provider: "AMAZON_INDIVIDUAL",
        message: AMAZON_INDIVIDUAL_STATUS_LABEL,
        checkedAt: new Date().toISOString(),
      });
    }

    const { credentials } = await loadCjCredentials();
    if (credentials) {
      const adapter = new CjLiveAdapter(credentials);
      const result = await adapter.testConnection();
      return NextResponse.json(result);
    }

    if (process.env.NEXT_PUBLIC_APP_MODE === "PRODUCTION") {
      return NextResponse.json({
        connected: false,
        mode: "PRODUCTION",
        provider: "CJDROPSHIPPING",
        message:
          "No CJdropshipping API key configured yet. Click Configure API Key to add your key.",
        checkedAt: new Date().toISOString(),
      });
    }

    const demo = await new DemoSupplierAdapter().testConnection();
    return NextResponse.json({
      ...demo,
      message:
        "No live CJ API key saved yet — ran Demo Adapter check. Add your CJ API 2.0 key to test live.",
    });
  } catch (error) {
    return NextResponse.json(
      {
        connected: false,
        message:
          error instanceof Error ? error.message : "Connection test failed.",
        checkedAt: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
