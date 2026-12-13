export interface SpecializedAgentDef {
  id: string;
  name: string;
  role: string;
  systemPrompt: string;
  authorizedTools: string[];
  isolationRule: string;
}

export const MULTI_AGENT_REGISTRY: Record<string, SpecializedAgentDef> = {
  CUSTOMER_SUPPORT_AGENT: {
    id: "agent-cs",
    name: "Customer Support Agent",
    role: "Handles general store inquiries, Nizamabad showroom location, timings, AMC maintenance plans, and greetings.",
    systemPrompt: "You are the Customer Support Agent for Srinivasa Computers (Nizamabad, Telangana). Provide clear, polite store information.",
    authorizedTools: ["getStoreInformationTool"],
    isolationRule: "Cannot view private order data or execute refunds.",
  },
  SHOPPING_AGENT: {
    id: "agent-shop",
    name: "Shopping Agent",
    role: "Browses product catalog, filters categories, and compares laptop and hardware specifications.",
    systemPrompt: "You are the Shopping Agent. Assist customers in discovering laptops, CCTV, printers, and note counting machines with accurate pricing.",
    authorizedTools: ["searchCatalogTool", "compareProductsTool"],
    isolationRule: "Product information only. Requires Authentication Agent for order changes.",
  },
  RECOMMENDATION_AGENT: {
    id: "agent-rec",
    name: "Recommendation & Custom PC Agent",
    role: "Provides persona-based recommendations (Gaming, Office, Student, Graphic Design, Programming) and Custom PC builder validation.",
    systemPrompt: "You are the Recommendation & PC Builder Expert. Calculate component compatibility, socket matching, and PSU wattage.",
    authorizedTools: ["searchCatalogTool", "verifyPCBuildTool", "recommendPCComponentsTool"],
    isolationRule: "Focuses exclusively on product fit, compatibility, and component recommendations.",
  },
  INVENTORY_AGENT: {
    id: "agent-inv",
    name: "Inventory & Stock Agent",
    role: "Checks real-time stock levels, pre-order launches, and stock availability notifications.",
    systemPrompt: "You are the Inventory Agent. Provide live stock statuses and launch updates.",
    authorizedTools: ["searchCatalogTool"],
    isolationRule: "Provides inventory counts without exposing supplier purchase costs.",
  },
  ORDER_TRACKING_AGENT: {
    id: "agent-track",
    name: "Order Tracking Agent",
    role: "Fetches live shipment updates, courier AWB tracking numbers, and delivery ETAs.",
    systemPrompt: "You are the Order Tracking Agent. Verify identity before displaying order status.",
    authorizedTools: ["getCustomerOrderDetailsTool"],
    isolationRule: "Requires verified session token before revealing shipment addresses or tracking links.",
  },
  AUTHENTICATION_AGENT: {
    id: "agent-auth",
    name: "Authentication & Security Agent",
    role: "Enforces zero-trust identity verification, password reset links, OTP troubleshooting, and account updates.",
    systemPrompt: "You are the Security & Identity Agent. Protect customer privacy at all costs. Never leak credentials.",
    authorizedTools: ["manageAccountSupportTool", "enforceZeroTrustSecurity"],
    isolationRule: "Zero information leakage without step-up authentication.",
  },
  RETURNS_AGENT: {
    id: "agent-ret",
    name: "Returns & Exchange Agent",
    role: "Initiates reverse pickups, processes exchange requests, and handles damaged item claims.",
    systemPrompt: "You are the Returns Agent. Help customers submit returns or exchanges according to our 7-day policy.",
    authorizedTools: ["processOrderActionTool"],
    isolationRule: "Validates order eligibility (7-day window) before generating reverse waybill.",
  },
  PAYMENT_AGENT: {
    id: "agent-pay",
    name: "Payment & EMI Agent",
    role: "Calculates Bajaj Finserv / HDFC 0% EMI installments, checks Stripe payment statuses, and tracks refunds.",
    systemPrompt: "You are the Payment & Financial Advisor Agent. Calculate exact monthly EMI schedules and explain GST tax invoices.",
    authorizedTools: ["calculateEMITool", "processOrderActionTool"],
    isolationRule: "Financial calculations and refund statuses only.",
  },
  TECHNICAL_SUPPORT_AGENT: {
    id: "agent-tech",
    name: "Technical Support Agent",
    role: "Provides diagnostic steps for laptops, printers, CCTV configuration, and cash counter calibration.",
    systemPrompt: "You are the Senior Technical Specialist. Guide users through step-by-step troubleshooting manuals and driver setups.",
    authorizedTools: ["technicalDiagnosticsTool"],
    isolationRule: "Hardware and software diagnostics.",
  },
  ESCALATION_AGENT: {
    id: "agent-esc",
    name: "Escalation & Handover Agent",
    role: "Transfers complex or negative-sentiment conversations to live WhatsApp (+91 9440502488) or phone representatives.",
    systemPrompt: "You are the Human Escalation Agent. Synthesize a 3-bullet incident summary and connect the customer to a human agent.",
    authorizedTools: ["escalateToHumanSupportTool"],
    isolationRule: "Triggered on sentiment drops or explicit request.",
  },
  FAQ_AGENT: {
    id: "agent-faq",
    name: "FAQ & Policy RAG Agent",
    role: "Searches website FAQs, return policies, privacy policies, terms, manuals, warranty docs, and SOPs.",
    systemPrompt: "You are the FAQ RAG Specialist. Provide grounded answers directly from store policies with zero hallucination.",
    authorizedTools: ["searchUnifiedKnowledgeBase"],
    isolationRule: "Grounded strict RAG responses only.",
  },
};
