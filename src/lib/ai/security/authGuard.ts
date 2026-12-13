/**
 * Zero-Trust Security & Identity Verification Protocol
 * Enforces step-up authentication prior to accessing sensitive customer data or performing state mutations.
 */

export type SensitiveActionType =
  | "VIEW_ORDERS"
  | "VIEW_PASSWORD_STATUS"
  | "VIEW_EMAIL"
  | "VIEW_INVOICES"
  | "VIEW_ADDRESS"
  | "VIEW_PAYMENT_HISTORY"
  | "VIEW_WISHLIST"
  | "VIEW_SAVED_CART"
  | "RESET_PASSWORD"
  | "DELETE_ACCOUNT"
  | "UPDATE_PHONE"
  | "UPDATE_ADDRESS";

export interface VerificationCheckResult {
  isVerified: boolean;
  requiresStepUpAuth: boolean;
  action: SensitiveActionType;
  maskedSnippet?: string;
  errorMessage?: string;
  authWidgetType?: "OTP_SMS" | "PASSWORD_STEP_UP" | "BIOMETRIC_JWT";
}

const SENSITIVE_INTENT_PATTERNS: Array<{ pattern: RegExp; action: SensitiveActionType }> = [
  { pattern: /\b(?:show|view|get|where is|track)\s+(?:my\s+)?order/i, action: "VIEW_ORDERS" },
  { pattern: /\b(?:show|view|reveal)\s+(?:my\s+)?password/i, action: "VIEW_PASSWORD_STATUS" },
  { pattern: /\b(?:show|view)\s+(?:my\s+)?email/i, action: "VIEW_EMAIL" },
  { pattern: /\b(?:show|view|download)\s+(?:my\s+)?invoice/i, action: "VIEW_INVOICES" },
  { pattern: /\b(?:show|view)\s+(?:my\s+)?address/i, action: "VIEW_ADDRESS" },
  { pattern: /\b(?:show|view)\s+(?:my\s+)?payment\s+(?:history|status)/i, action: "VIEW_PAYMENT_HISTORY" },
  { pattern: /\b(?:show|view)\s+(?:my\s+)?wishlist/i, action: "VIEW_WISHLIST" },
  { pattern: /\b(?:show|view|restore)\s+(?:my\s+)?(?:saved\s+)?cart/i, action: "VIEW_SAVED_CART" },
  { pattern: /\breset\s+(?:my\s+)?password/i, action: "RESET_PASSWORD" },
  { pattern: /\bdelete\s+(?:my\s+)?account/i, action: "DELETE_ACCOUNT" },
  { pattern: /\bupdate\s+(?:my\s+)?(?:phone|mobile|number)/i, action: "UPDATE_PHONE" },
  { pattern: /\bupdate\s+(?:my\s+)?address/i, action: "UPDATE_ADDRESS" },
];

export function detectSensitiveAction(userMessage: string): SensitiveActionType | null {
  for (const item of SENSITIVE_INTENT_PATTERNS) {
    if (item.pattern.test(userMessage)) {
      return item.action;
    }
  }
  return null;
}

export function enforceZeroTrustSecurity(
  userMessage: string,
  userSessionToken?: string,
  verifiedStepUpClaims?: string[]
): VerificationCheckResult {
  const sensitiveAction = detectSensitiveAction(userMessage);

  if (!sensitiveAction) {
    return {
      isVerified: true,
      requiresStepUpAuth: false,
      action: "VIEW_ORDERS",
    };
  }

  // Check if session token exists and if step-up authorization token is present
  const hasValidToken = Boolean(userSessionToken && userSessionToken.length > 20);
  const hasStepUpClaim = verifiedStepUpClaims?.includes(sensitiveAction);

  if (!hasValidToken || !hasStepUpClaim) {
    return {
      isVerified: false,
      requiresStepUpAuth: true,
      action: sensitiveAction,
      authWidgetType: sensitiveAction === "DELETE_ACCOUNT" || sensitiveAction === "RESET_PASSWORD" ? "PASSWORD_STEP_UP" : "OTP_SMS",
      errorMessage: `Security Verification Required: Access to ${sensitiveAction.replace(/_/g, " ")} requires identity verification to protect your account.`,
    };
  }

  return {
    isVerified: true,
    requiresStepUpAuth: false,
    action: sensitiveAction,
  };
}
