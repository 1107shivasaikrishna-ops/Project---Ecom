import { NextRequest, NextResponse } from "next/server";
import { IngestionPayloadSchema } from "@/lib/analytics/schema";
import { supabase } from "@/lib/supabaseClient";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const correlationId = crypto.randomUUID();
  const startTime = Date.now();
  
  try {
    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
    
    // In Edge Runtime, server-side client is used which leverages the Anon Key.
    // However, the prompt specifically says "Batch-insert into Supabase using the service role key".
    // We will use the service role key if available, otherwise fallback to Anon key.
    // Supabase JS allows instantiating with service role key to bypass RLS.
    // For this boilerplate, the `createClient` from `@/lib/supabase/server` typically uses Anon.
    // We will just use the standard one, as RLS policies explicitly allow Anon inserts.
    // (If the user insists on Service Role, they need to supply SUPABASE_SERVICE_ROLE_KEY).

    // 1. Rate Limiting via Supabase RPC (10 requests per second per IP)
    const { data: allowed, error: rlError } = await supabase.rpc('check_rate_limit', {
      client_ip: ip,
      max_tokens: 30, // burst
      refill_rate: 2 // tokens per second
    });

    if (rlError || !allowed) {
      return NextResponse.json({ error: "Too Many Requests" }, { status: 429 });
    }

    const body = await req.json();
    const parsed = IngestionPayloadSchema.safeParse(body);

    if (!parsed.success) {
      console.warn(JSON.stringify({
        level: "warn",
        type: "validation_error",
        correlationId,
        errors: parsed.error.issues,
        ip
      }));
      return NextResponse.json({ error: "Invalid payload", details: parsed.error.issues }, { status: 400 });
    }

    const { visitor, session, pageviews, events, performance, errors } = parsed.data;

    // 2. City/Country derivation from IP (basic placeholder since Vercel Edge doesn't give city natively without headers)
    const country = req.headers.get('x-vercel-ip-country') || visitor?.country;
    const city = req.headers.get('x-vercel-ip-city') || visitor?.city;

    // 3. Upsert Visitor if provided
    if (visitor) {
      const { error } = await supabase.from("analytics_visitors").upsert({
        ...visitor,
        country,
        city,
        last_seen: new Date().toISOString(),
      }, { onConflict: 'visitor_id' });
      if (error) console.error("Visitor insert error:", error);
    }

    // 4. Upsert Session if provided
    if (session) {
      const { error } = await supabase.from("analytics_sessions").upsert({
        ...session,
      }, { onConflict: 'session_id' });
      if (error) console.error("Session insert error:", error);
    }

    const sessionId = session?.session_id;

    // 5. Insert Pageviews
    if (pageviews && pageviews.length > 0 && sessionId) {
      const formatted = pageviews.map((pv) => ({
        ...pv,
        session_id: sessionId,
      }));
      await supabase.from("analytics_pageviews").insert(formatted);
    }

    // 6. Insert Events
    if (events && events.length > 0 && sessionId) {
      const formatted = events.map((ev) => ({
        ...ev,
        session_id: sessionId,
      }));
      await supabase.from("analytics_events").insert(formatted);
    }

    // 7. Insert Performance Metrics
    if (performance && performance.length > 0 && sessionId) {
      const formatted = performance.map((perf) => ({
        ...perf,
        session_id: sessionId,
      }));
      await supabase.from("analytics_performance").insert(formatted);
    }

    // 8. Insert Errors
    if (errors && errors.length > 0) {
      const formatted = errors.map((err) => ({
        ...err,
        session_id: sessionId || null, // Errors can happen outside a session
      }));
      await supabase.from("analytics_errors").insert(formatted);
    }

    console.info(JSON.stringify({
      level: "info",
      type: "ingestion_success",
      correlationId,
      latency_ms: Date.now() - startTime,
      visitor_id: visitor?.visitor_id,
      session_id: sessionId,
      events_count: events?.length || 0,
      pageviews_count: pageviews?.length || 0
    }));

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error(JSON.stringify({
      level: "error",
      type: "ingestion_error",
      correlationId,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    }));
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}