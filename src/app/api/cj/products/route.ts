import { NextRequest, NextResponse } from "next/server";
import { CjLiveAdapter } from "@/lib/integrations/cj-adapter";
import { loadCjCredentials } from "@/lib/integrations/credentials";
import { DemoSupplierAdapter } from "@/lib/integrations/demo-adapters";

export async function GET(req: NextRequest) {
  try {
    const query = req.nextUrl.searchParams.get("q") ?? "";
    const usOnly = req.nextUrl.searchParams.get("usOnly") === "true";

    const { credentials } = await loadCjCredentials();
    if (credentials?.apiKey) {
      const adapter = new CjLiveAdapter(credentials);
      const products = await adapter.searchProducts(query, usOnly);
      return NextResponse.json({
        source: "live",
        products,
        requestId: adapter.getLastRequestId() ?? null,
      });
    }

    const demo = new DemoSupplierAdapter();
    const products = await demo.searchProducts(query, usOnly);
    return NextResponse.json({
      source: "demo",
      message:
        "No CJ API 2.0 key configured yet. Showing sample catalogue until you add CJ_API_KEY on the Connections page or Vercel Environment Variables.",
      products,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to query CJdropshipping products.",
      },
      { status: 500 }
    );
  }
}

