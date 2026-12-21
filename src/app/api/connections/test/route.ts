import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AmazonSpApiLiveAdapter } from "@/lib/integrations/amazon-adapter";
import { CjLiveAdapter } from "@/lib/integrations/cj-adapter";
import {
  loadAmazonCredentials,
  loadCjCredentials,
} from "@/lib/integrations/credentials";
import {
  DemoMarketplaceAdapter,
  DemoSupplierAdapter,
} from "@/lib/integrations/demo-adapters";

const testSchema = z.object({
  provider: z.enum(["AMAZON_SP_API", "CJDROPSHIPPING"]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = testSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid provider specified." },
        { status: 400 }
      );
    }

    const { provider } = parsed.data;

    if (provider === "AMAZON_SP_API") {
      const { credentials } = await loadAmazonCredentials();
      if (credentials) {
        const adapter = new AmazonSpApiLiveAdapter(credentials);
        const result = await adapter.testConnection();
        return NextResponse.json(result);
      }
      if (process.env.NEXT_PUBLIC_APP_MODE === "PRODUCTION") {
        return NextResponse.json({
          connected: false,
          mode: "PRODUCTION",
          provider,
          message:
            "No Amazon SP-API credentials configured yet. Click Configure Credentials to add your LWA Client ID, Client Secret, and Refresh Token.",
          checkedAt: new Date().toISOString(),
        });
      }
      const demo = await new DemoMarketplaceAdapter().testConnection();
      return NextResponse.json({
        ...demo,
        message:
          "No live credentials saved yet — ran Demo Adapter check. Add real Amazon SP-API credentials via Configure Credentials to test live.",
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
        provider,
        message:
          "No CJdropshipping API key configured yet. Click Configure Credentials to add your key.",
        checkedAt: new Date().toISOString(),
      });
    }
    const demo = await new DemoSupplierAdapter().testConnection();
    return NextResponse.json({
      ...demo,
      message:
        "No live API key saved yet — ran Demo Adapter check. Add your real CJdropshipping API key via Configure Credentials to test live.",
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

