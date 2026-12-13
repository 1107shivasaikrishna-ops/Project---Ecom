import { createClient } from "@/lib/supabase/server";

export type UserRole = "CUSTOMER" | "SUPPORT_AGENT" | "STORE_MANAGER" | "SUPER_ADMIN";

export interface AuditLogEvent {
  userId: string;
  userRole: UserRole;
  action: string;
  resource: string;
  ipAddress?: string;
  status: "SUCCESS" | "DENIED" | "ERROR";
  metadata?: Record<string, unknown>;
}

// -------------------------------------------------------------------
// 1. RBAC & PERMISSION BOUNDARIES
// -------------------------------------------------------------------
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  CUSTOMER: ["read:own_orders", "write:own_cart", "write:chat"],
  SUPPORT_AGENT: ["read:own_orders", "read:customer_chats", "write:chat_takeover"],
  STORE_MANAGER: ["read:all_orders", "read:analytics", "write:inventory", "write:knowledge_base"],
  SUPER_ADMIN: ["*"],
};

export function hasPermission(role: UserRole, permission: string): boolean {
  if (role === "SUPER_ADMIN") return true;
  const allowed = ROLE_PERMISSIONS[role] || [];
  return allowed.includes(permission) || allowed.includes("*");
}

// -------------------------------------------------------------------
// 2. REDIS RATE LIMITING (TOKEN BUCKET SIMULATOR)
// -------------------------------------------------------------------
const RATE_LIMIT_BUCKETS: Record<string, { tokens: number; lastRefill: number }> = {};
const MAX_TOKENS = 30; // Max 30 requests per minute
const REFILL_RATE_MS = 60000; // 1 minute window

export function checkRateLimit(ipOrUserId: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  if (!RATE_LIMIT_BUCKETS[ipOrUserId]) {
    RATE_LIMIT_BUCKETS[ipOrUserId] = { tokens: MAX_TOKENS - 1, lastRefill: now };
    return { allowed: true, remaining: MAX_TOKENS - 1 };
  }

  const bucket = RATE_LIMIT_BUCKETS[ipOrUserId];
  const timeElapsed = now - bucket.lastRefill;
  if (timeElapsed > REFILL_RATE_MS) {
    bucket.tokens = MAX_TOKENS;
    bucket.lastRefill = now;
  }

  if (bucket.tokens > 0) {
    bucket.tokens -= 1;
    return { allowed: true, remaining: bucket.tokens };
  }

  return { allowed: false, remaining: 0 };
}

// -------------------------------------------------------------------
// 3. IMMUTABLE AUDIT LOG ENGINE
// -------------------------------------------------------------------
export async function logSecurityAuditEvent(event: AuditLogEvent): Promise<void> {
  console.log(`[AUDIT_LOG] [${event.status}] User: ${event.userId} (${event.userRole}) -> ${event.action} on ${event.resource}`);

  try {
    const supabase = await createClient();
    if (!supabase) return;

    await supabase.from("security_audit_logs").insert({
      user_id: event.userId,
      user_role: event.userRole,
      action: event.action,
      resource: event.resource,
      ip_address: event.ipAddress || "127.0.0.1",
      status: event.status,
      metadata: event.metadata || {},
      created_at: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("Failed to persist security audit log:", err);
  }
}

// -------------------------------------------------------------------
// 4. XSS & INPUT SANITIZATION
// -------------------------------------------------------------------
export function sanitizeHTML(input: string): string {
  if (!input) return "";
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}