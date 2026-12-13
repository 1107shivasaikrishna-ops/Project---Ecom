import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "edge";

export async function GET() {
  const start = Date.now();
  try {
    const supabase = await createClient();
    
    // Check DB latency by running a simple query
    const dbStart = Date.now();
    const { error } = await supabase.from('analytics_visitors').select('visitor_id').limit(1);
    const dbLatency = Date.now() - dbStart;
    
    if (error) throw error;

    const totalLatency = Date.now() - start;

    return NextResponse.json({
      status: "healthy",
      database_latency_ms: dbLatency,
      endpoint_latency_ms: totalLatency,
      timestamp: new Date().toISOString()
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : (error as { message?: string } | null)?.message ?? String(error);
    return NextResponse.json({
      status: "unhealthy",
      error: message,
      timestamp: new Date().toISOString()
    }, { status: 503 });
  }
}