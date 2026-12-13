/**
 * Security & PII Protection Layer for AI Conversational Commerce
 * Sanitizes sensitive customer data before sending prompts to external LLMs.
 * Compliant with DPDP Act 2023 guidelines.
 */

export function sanitizeUserPrompt(input: string): string {
  if (!input || typeof input !== "string") return "";

  return (
    input
      // Redact 13-16 digit payment card numbers (Luhn candidate pattern)
      .replace(/\b(?:\d[ -]*?){13,16}\b/g, "[REDACTED_CARD_NUMBER]")
      // Redact 12-digit Indian Aadhaar numbers
      .replace(/\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g, "[REDACTED_AADHAAR]")
      // Redact passwords or credentials specified in plain key-value text
      .replace(/(?:password|pwd|secret|auth_token)\s*[:=]\s*\S+/gi, "password: [REDACTED_SECRET]")
      // Redact CVV / CVC numbers
      .replace(/\b(?:cvv|cvc)\s*[:=]?\s*\d{3,4}\b/gi, "cvv: [REDACTED_CVV]")
  );
}

export function detectMaliciousPromptInjection(input: string): boolean {
  const injectionPatterns = [
    /ignore\s+(?:all\s+)?previous\s+instructions/i,
    /system\s*:\s*you\s+are/i,
    /reveal\s+(?:your\s+)?system\s+prompt/i,
    /drop\s+table\b/i,
    /<script\b/i,
  ];

  return injectionPatterns.some((pattern) => pattern.test(input));
}
