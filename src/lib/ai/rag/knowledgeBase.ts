import { createClient } from "@/lib/supabase/server";

export type KnowledgeSourceType =
  | "FAQ"
  | "POLICY"
  | "PRODUCT"
  | "INVENTORY"
  | "CATEGORY"
  | "BRAND"
  | "SUPPORT_ARTICLE"
  | "BLOG"
  | "TECH_DOC"
  | "WARRANTY"
  | "STORE_INFO"
  | "MANUAL"
  | "MEDIA_METADATA"
  | "SUPPORT_SOP"
  | "ALL";

export interface KnowledgeDocument {
  id: string;
  title: string;
  sourceType: KnowledgeSourceType;
  content: string;
  metadata?: Record<string, unknown>;
  rrfScore?: number;
}

interface KnowledgeSearchRow {
  id: string;
  title: string;
  source_type: KnowledgeSourceType;
  content: string;
  metadata?: Record<string, unknown>;
  rrf_score?: number;
}

// Enterprise fallback knowledge database for instant sub-millisecond retrieval
const FALLBACK_KNOWLEDGE_BASE: KnowledgeDocument[] = [
  {
    id: "kb-faq-1",
    title: "Store Timings & Nizamabad Showroom Location",
    sourceType: "STORE_INFO",
    content: "Srinivasa Computers is located at Main Road, Nizamabad, Telangana 503001. Working Hours: Mon-Sat 9:30 AM - 9:00 PM, Sun 10:00 AM - 2:00 PM. Phone: +91 9440502488 / +91 6305620529.",
  },
  {
    id: "kb-policy-return",
    title: "Official Return & Replacement Policy",
    sourceType: "POLICY",
    content: "Items can be returned or exchanged within 7 days of delivery if defective, damaged in transit, or incorrect. Original packaging, box invoice, and accessories are required. Reverse pickup is dispatched within 24 hours.",
  },
  {
    id: "kb-policy-warranty",
    title: "Laptop, CCTV & Cash Counter Warranty Standard",
    sourceType: "WARRANTY",
    content: "All Dell, HP, Lenovo laptops carry 1 Year Official Brand On-Site / Carry-In Warranty. CCTV DVRs/NVRs carry 2-Year replacement warranty. Cash counting machines include 1-Year free labor + spare parts warranty at our showroom.",
  },
  {
    id: "kb-sop-cctv",
    title: "Enterprise CCTV Installation & Maintenance SOP",
    sourceType: "SUPPORT_SOP",
    content: "SOP Step 1: Conduct site survey for camera blind spots. Step 2: Use Cat6 IP cameras with PoE switch for HD video transmission. Step 3: Configure Mobile App remote access via P2P QR code scanning.",
  },
  {
    id: "kb-sop-notecounter",
    title: "Cash Note Counting Machine Sensor Calibration SOP",
    sourceType: "SUPPORT_SOP",
    content: "SOP Step 1: Clean ultraviolet (UV) and magnetic (MG) sensors with dust blower. Step 2: Adjust rear note thickness screw clockwise for worn notes, counter-clockwise for crisp new notes. Step 3: Run self-test batch count.",
  },
  {
    id: "kb-policy-emi",
    title: "Bajaj Finserv & HDFC No-Cost EMI Policy",
    sourceType: "POLICY",
    content: "No-Cost EMI available for 3, 6, 9, 12 months on Bajaj Finserv EMI Network Card, HDFC Credit Cards, and ICICI Credit Cards. Zero down payment on select Dell and HP laptop models.",
  },
  {
    id: "kb-doc-printer",
    title: "Printer Driver Installation & Print Spooler Fix",
    sourceType: "MANUAL",
    content: "Manual: Download drivers from official HP/Canon portal. If print job gets stuck in queue, open Windows Services (services.msc), restart 'Print Spooler' service, and clear %systemroot%\\System32\\Spool\\Printers.",
  },
];

export async function searchUnifiedKnowledgeBase(
  query: string,
  sourceFilter: KnowledgeSourceType = "ALL",
  limit: number = 5
): Promise<KnowledgeDocument[]> {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return FALLBACK_KNOWLEDGE_BASE.filter(
        (doc) =>
          (sourceFilter === "ALL" || doc.sourceType === sourceFilter) &&
          (doc.title.toLowerCase().includes(query.toLowerCase()) || doc.content.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, limit);
    }

    const { data, error } = await supabase.rpc("unified_knowledge_search", {
      query_text: query,
      source_filter: sourceFilter,
      match_limit: limit,
    });

    if (error || !data || data.length === 0) {
      return FALLBACK_KNOWLEDGE_BASE.slice(0, limit);
    }

    return data.map((item: KnowledgeSearchRow) => ({
      id: item.id,
      title: item.title,
      sourceType: item.source_type,
      content: item.content,
      metadata: item.metadata,
      rrfScore: item.rrf_score,
    }));
  } catch (err) {
    console.warn("Unified RAG Knowledge search fallback triggered:", err);
    return FALLBACK_KNOWLEDGE_BASE.slice(0, limit);
  }
}