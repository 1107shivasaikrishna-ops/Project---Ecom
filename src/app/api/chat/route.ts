import { NextResponse } from "next/server";
import { sanitizeUserPrompt, detectMaliciousPromptInjection } from "@/lib/ai/security/pii";
import { SYSTEM_SUPERVISOR_PROMPT } from "@/lib/ai/agents/supervisor";
import {
  searchCatalogTool,
  compareProductsTool,
  verifyPCBuildTool,
  recommendPCComponentsTool,
  getCustomerOrderDetailsTool,
  processOrderActionTool,
  calculateEMITool,
  getStoreInformationTool,
  manageAccountSupportTool,
  technicalDiagnosticsTool,
  escalateToHumanSupportTool,
} from "@/lib/ai/tools/definitions";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Invalid message payload" }, { status: 400 });
    }

    const lastMessage = messages[messages.length - 1]?.content || "";

    // 1. PII Redaction & Security Guardrail
    if (detectMaliciousPromptInjection(lastMessage)) {
      return NextResponse.json(
        { error: "Security Policy Violation: Malicious prompt injection or disallowed input detected." },
        { status: 400 }
      );
    }

    const sanitizedMessage = sanitizeUserPrompt(lastMessage);

    // 2. Comprehensive System Supervisor Prompt
    const systemPrompt = `${SYSTEM_SUPERVISOR_PROMPT}

FULL ENTERPRISE CAPABILITIES:
- Product Advisory: Laptops (Dell, HP, Lenovo), comparisons, specifications, budget recommendations for Gaming, Student, Office, Graphic Design, Programming.
- Custom PC Builder & Compatibility: Socket matching (LGA1700, AM5), RAM generation (DDR4, DDR5), PSU wattage calculation with overhead headroom.
- Store & Policy Knowledge: Showroom address (Nizamabad, Telangana), timings, contact (+91 9440502488), AMC contracts (Desktop, Laptop, CCTV, Printer).
- Account Support: Password reset, OTP troubleshooting, email/mobile updates, account deactivation/reactivation.
- Order & Logistics Management: Tracking, cancellations, return labels, exchanges, refund status, delay explanations.
- After Sales & Technical  * Note counting/Cash counter machines (Godrej, TruCount) for banks and businesses.
  * Automated order tracking, cancellations, returns, and repair requests.

INSTRUCTIONS:
- Deliver world-class, professional, concise, and helpful responses in Markdown.
- Provide actionable answers for all product, store, order, account, and technical queries.
- Suggest visiting our showroom or contacting team via WhatsApp (+91 9440502488) when appropriate.`;

    const contents = [];
    contents.push({
      role: "user",
      parts: [{ text: systemPrompt }],
    });
    contents.push({
      role: "model",
      parts: [{ text: "Understood. I am the Executive AI Assistant for Srinivasa Computers. I will assist with all customer inquiries." }],
    });

    for (let i = 0; i < messages.length - 1; i++) {
      const msg = messages[i];
      contents.push({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      });
    }

    contents.push({
      role: "user",
      parts: [{ text: sanitizedMessage }],
    });

    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        `Welcome to Srinivasa Computers AI Support (Nizamabad, Telangana). How can I assist you today with product recommendations, custom PC builds, order tracking, store policies, or technical troubleshooting? (Phone/WhatsApp: +91 9440502488)`,
        { headers: { "Content-Type": "text/plain; charset=utf-8" } }
      );
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API Error: ${errorText}`);
    }

    const data = await response.json();
    const replyText =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I apologize, I could not generate a response. Please contact our support team directly at +91 9440502488.";

    return new Response(replyText, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (err: unknown) {
    console.error("Conversational AI Route Error:", err);
    const message = err instanceof Error ? err.message : "";
    return NextResponse.json({ error: message || "Internal server error" }, { status: 500 });
  }
}