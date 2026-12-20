import { NextResponse } from "next/server";

export async function GET() {
  const mode = process.env.NEXT_PUBLIC_APP_MODE === "PRODUCTION" ? "PRODUCTION" : "DEMO";

  return NextResponse.json({
    ok: true,
    mode,
    configured: {
      database: Boolean(process.env.DATABASE_URL),
      redis: Boolean(process.env.REDIS_URL),
      authSecret: Boolean(process.env.AUTH_SECRET),
      encryptionKey: Boolean(process.env.ENCRYPTION_KEY),
      amazonSpApi: Boolean(
        process.env.AMAZON_LWA_CLIENT_ID && process.env.AMAZON_LWA_CLIENT_SECRET
      ),
      cjDropshipping: Boolean(process.env.CJ_API_KEY),
    },
    timestamp: new Date().toISOString(),
  });
}

