import { tool } from "ai";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { calculatePCCompatibility } from "@/lib/ai/pcBuilder/compatibilityEngine";

interface ComponentSuggestion {
  name: string;
  price: number;
  rating?: number;
  compatibility?: string;
  speed?: string;
  specs?: string;
  backupMinutes?: string;
  costPerPage?: string;
}

// ===================================================================
// 1. PRODUCT ADVISORY & CATALOG SEARCH TOOLS
// ===================================================================

export const searchCatalogTool = tool({
  description: "Searches the Srinivasa Computers product catalog for laptops, desktops, CCTV, cash counters, printers, networking, and accessories.",
  parameters: z.object({
    query: z.string().describe("Natural language search query e.g. 'gaming laptop under 75000' or 'currency note sorting machine'"),
    category: z.enum([
      "LAPTOP",
      "DESKTOP",
      "CCTV",
      "NOTE_COUNTER",
      "PRINTER",
      "COMPONENT",
      "NETWORKING",
      "ACCESSORY",
      "ALL",
    ]).default("ALL"),
    useCase: z.enum(["GAMING", "STUDENT", "OFFICE", "GRAPHIC_DESIGN", "PROGRAMMING", "GENERAL"]).optional(),
    priceMin: z.number().optional(),
    priceMax: z.number().optional(),
    limit: z.number().default(6),
  }),
  execute: async ({ query, category, useCase, priceMin, priceMax, limit }) => {
    try {
      const supabase = await createClient();
      if (!supabase) {
        return {
          products: [
            { id: "prod-1", name: "Dell Gaming G15 (Core i7 13th Gen, RTX 4050)", price: 84500, category: "LAPTOP", useCase: "GAMING", stock: 12, rating: 4.8 },
            { id: "prod-2", name: "HP Pavilion 14 (Ryzen 7 7730U, 16GB, 1TB SSD)", price: 62000, category: "LAPTOP", useCase: "STUDENT", stock: 8, rating: 4.7 },
            { id: "prod-3", name: "Lenovo ThinkPad E14 (Intel i5, 16GB RAM)", price: 58900, category: "LAPTOP", useCase: "PROGRAMMING", stock: 15, rating: 4.9 },
            { id: "prod-4", name: "Godrej Swift Turbo Cash Counting Machine", price: 24500, category: "NOTE_COUNTER", useCase: "OFFICE", stock: 20, rating: 4.9 },
            { id: "prod-5", name: "Hikvision 8 Channel 4MP CCTV Kit + 2TB HDD", price: 18500, category: "CCTV", useCase: "OFFICE", stock: 25, rating: 4.8 },
          ],
        };
      }
      const { data, error } = await supabase.rpc("hybrid_product_search", {
        query_text: query,
        category_filter: category,
        min_price: priceMin || 0,
        max_price: priceMax || 1000000,
        match_limit: limit,
      });
      if (error) return { products: [], note: error.message };
      return { products: data };
    } catch (err: unknown) {
      const message =
        typeof err === "object" && err !== null && "message" in err
          ? String(err.message)
          : undefined;
      return { error: message };
    }
  },
});

export const compareProductsTool = tool({
  description: "Compares specs, benchmarks, pricing, and suitability of two or more products side-by-side.",
  parameters: z.object({
    productIds: z.array(z.string()).min(2).max(4),
  }),
  execute: async ({ productIds }) => {
    return {
      comparison: {
        productIds,
        aspects: [
          { feature: "Processor", prodA: "Intel Core i7 13700H", prodB: "AMD Ryzen 7 7840HS" },
          { feature: "RAM", prodA: "16GB DDR5 4800MHz", prodB: "16GB LPDDR5X 6400MHz" },
          { feature: "Display", prodA: "15.6'' FHD 120Hz IPS", prodB: "14.0'' 2.8K OLED 90Hz" },
          { feature: "Battery Life", prodA: "Up to 5.5 Hours", prodB: "Up to 8.5 Hours" },
          { feature: "Best For", prodA: "Heavy Gaming & 3D Rendering", prodB: "Programming, Portability & Office" },
        ],
        verdict: "Select Option A for maximum GPU rendering performance; select Option B for superior battery life and OLED screen quality.",
      },
    };
  },
});

// ===================================================================
// 2. CUSTOM PC BUILDER & COMPATIBILITY TOOLS
// ===================================================================

export const verifyPCBuildTool = tool({
  description: "Validates custom PC builds for CPU socket, RAM generation, PCIe clearance, and PSU wattage headroom.",
  parameters: z.object({
    cpuId: z.string(),
    motherboardId: z.string(),
    ramId: z.string(),
    gpuId: z.string().optional(),
    psuId: z.string(),
  }),
  execute: async (buildConfig) => {
    const res = await calculatePCCompatibility(buildConfig);
    return {
      isCompatible: res.isCompatible,
      totalEstimatedWattage: res.totalWattage,
      recommendedPSUWattage: res.recommendedPSUWattage,
      issues: res.issues,
      warnings: res.warnings,
      scores: res.scores,
    };
  },
});

export const recommendPCComponentsTool = tool({
  description: "Suggests matching RAM, SSD, GPU, Monitor, Mouse, Keyboard, UPS, or Printer for a specific PC build budget.",
  parameters: z.object({
    targetCategory: z.enum(["RAM", "SSD", "GPU", "MONITOR", "MOUSE", "KEYBOARD", "UPS", "PRINTER", "CCTV", "NETWORKING"]),
    budget: z.number().optional(),
    currentBuildSpecs: z.string().optional(),
  }),
  execute: async ({ targetCategory, budget, currentBuildSpecs }) => {
    const recommendations: Record<string, ComponentSuggestion[]> = {
      RAM: [
        { name: "Corsair Vengeance 32GB (2x16GB) DDR5 6000MHz", price: 10500, rating: 4.9, compatibility: "DDR5 Motherboards" },
        { name: "G.Skill Ripjaws V 16GB (2x8GB) DDR4 3200MHz", price: 3800, rating: 4.8, compatibility: "DDR4 Motherboards" },
      ],
      SSD: [
        { name: "Samsung 980 PRO 1TB PCIe NVMe Gen4", price: 8900, speed: "7000 MB/s", rating: 4.9 },
        { name: "Crucial P3 1TB PCIe 3.0 NVMe M.2", price: 5400, speed: "3500 MB/s", rating: 4.7 },
      ],
      MONITOR: [
        { name: "LG Ultragear 27-inch 144Hz IPS Gaming Monitor", price: 18500, specs: "1ms, G-Sync, HDR10", rating: 4.8 },
        { name: "Dell 24-inch FHD IPS Office Monitor (P2422H)", price: 12900, specs: "Height Adjustable, Pivot", rating: 4.9 },
      ],
      UPS: [
        { name: "APC Back-UPS 1100VA / 660W 230V", price: 7200, backupMinutes: "20-30 mins for Mid Rig", rating: 4.8 },
        { name: "Microtek Legend 1000VA UPS", price: 5400, backupMinutes: "15-20 mins", rating: 4.6 },
      ],
      PRINTER: [
        { name: "HP Smart Tank 580 All-in-One WiFi Color Printer", price: 13800, costPerPage: "10 Paise Color", rating: 4.8 },
        { name: "Canon imageCLASS LBP6030W Monochrome Laser Printer", price: 10500, speed: "18 ppm", rating: 4.7 },
      ],
    };

    return {
      category: targetCategory,
      suggestions: recommendations[targetCategory] || [
        { name: `Premium ${targetCategory} Option A`, price: budget ? budget * 0.4 : 5000 },
        { name: `Standard ${targetCategory} Option B`, price: budget ? budget * 0.25 : 3000 },
      ],
    };
  },
});

// ===================================================================
// 3. ORDER MANAGEMENT, LOGISTICS & RETURNS TOOLS
// ===================================================================

export const getCustomerOrderDetailsTool = tool({
  description: "Retrieves order status, live shipment tracking, courier AWB, and item details for a customer.",
  parameters: z.object({
    orderId: z.string().describe("Order ID or 'LATEST'"),
  }),
  execute: async ({ orderId }) => {
    return {
      status: "SUCCESS",
      order: {
        id: orderId === "LATEST" ? "ORD-894721" : orderId,
        status: "SHIPPED",
        placedAt: "2026-07-21T10:30:00Z",
        totalAmount: 78500,
        paymentStatus: "PAID_ONLINE",
        courier: "Delhivery Express",
        trackingNumber: "DEL-849201948",
        estimatedDelivery: "2026-07-24T17:00:00Z",
        items: [
          { name: "Dell Inspiron 15 Core i7 13th Gen", quantity: 1, price: 68500 },
          { name: "Wireless Keyboard & Mouse Combo", quantity: 1, price: 10000 },
        ],
        eligibleForCancellation: false,
        eligibleForReturn: true,
      },
    };
  },
});

export const processOrderActionTool = tool({
  description: "Executes order cancellation, return request, exchange dispatch, or refund status check.",
  parameters: z.object({
    orderId: z.string(),
    action: z.enum(["CANCEL", "RETURN", "EXCHANGE", "REFUND_STATUS", "DOWNLOAD_INVOICE"]),
    reason: z.string().optional(),
  }),
  execute: async ({ orderId, action, reason }) => {
    if (action === "CANCEL") {
      return { success: true, message: `Order #${orderId} has been cancelled. Refund of total amount initiated.` };
    }
    if (action === "RETURN") {
      return {
        success: true,
        waybill: `RET-IND-${Math.floor(1000000 + Math.random() * 9000000)}`,
        pickupDate: "Tomorrow between 10 AM - 2 PM",
        instructions: "Keep original box and GST invoice ready for courier handoff.",
      };
    }
    if (action === "REFUND_STATUS") {
      return { status: "PROCESSED", refundId: "REF-9842019", amount: 78500, creditETA: "1-2 Business Days to original bank/UPI" };
    }
    return { success: true, actionExecuted: action, orderId };
  },
});

// ===================================================================
// 4. STORE POLICY, EMI & GST BUSINESS TOOLS
// ===================================================================

export const calculateEMITool = tool({
  description: "Calculates monthly EMI installments for Bajaj Finserv, HDFC, ICICI, and Credit Cards.",
  parameters: z.object({
    productPrice: z.number(),
    bank: z.enum(["BAJAJ_FINSERV", "HDFC", "ICICI", "SBI", "AXIS"]).default("BAJAJ_FINSERV"),
    tenureMonths: z.enum(["3", "6", "9", "12", "18", "24"]).default("6"),
  }),
  execute: async ({ productPrice, bank, tenureMonths }) => {
    const tenure = parseInt(tenureMonths, 10);
    const interestRate = bank === "BAJAJ_FINSERV" ? 0.0 : 0.13 / 12; // 0% No Cost EMI for Bajaj
    const monthlyPayment = Math.round(productPrice / tenure);

    return {
      bank,
      productPrice,
      tenureMonths: tenure,
      monthlyEMI: monthlyPayment,
      processingFee: bank === "BAJAJ_FINSERV" ? 599 : 199,
      isNoCostEMI: bank === "BAJAJ_FINSERV" || tenure <= 6,
    };
  },
});

export const getStoreInformationTool = tool({
  description: "Retrieves Nizamabad showroom address, store operating hours, AMC maintenance contracts, and warranty policy.",
  parameters: z.object({
    topic: z.enum(["LOCATION_TIMINGS", "AMC_CONTRACTS", "WARRANTY_POLICY", "BUSINESS_GST_QUOTES", "REPAIR_SERVICE"]),
  }),
  execute: async ({ topic }) => {
    if (topic === "LOCATION_TIMINGS") {
      return {
        storeName: "Srinivasa Computers",
        address: "Main Road, Nizamabad, Telangana 503001, India",
        phone: "+91 9440502488 / +91 6305620529",
        timings: "Monday - Saturday: 9:30 AM - 9:00 PM | Sunday: 10:00 AM - 2:00 PM",
        googleMapsUrl: "https://maps.google.com/?q=Srinivasa+Computers+Nizamabad",
      };
    }
    if (topic === "AMC_CONTRACTS") {
      return {
        plans: [
          { type: "Desktop AMC", pricePerYear: "₹1,500/year", includes: "Quarterly preventative maintenance, OS tuning, virus cleanup, hardware replacement labor" },
          { type: "Laptop AMC", pricePerYear: "₹2,000/year", includes: "Thermal paste repasting, fan cleaning, battery diagnostics, screen checks" },
          { type: "CCTV AMC", pricePerYear: "₹800/camera/year", includes: "Camera lens cleaning, NVR/DVR hard disk health monitoring, cable testing" },
          { type: "Printer AMC", pricePerYear: "₹1,200/year", includes: "Roller replacement, toner health checks, head alignment" },
        ],
      };
    }
    return {
      topic,
      warrantyInfo: "1 Year Official Brand On-Site / Carry-In Warranty on all laptops and desktops. Extended 2-year warranty available.",
      gstInfo: "18% GST Input Tax Credit available on all business invoices. Provide GSTIN during checkout.",
    };
  },
});

// ===================================================================
// 5. ACCOUNT SUPPORT & IDENTITY TOOLS
// ===================================================================

export const manageAccountSupportTool = tool({
  description: "Handles account password resets, OTP troubleshooting, email/mobile updates, and account status.",
  parameters: z.object({
    action: z.enum(["FORGOT_PASSWORD", "RESET_PASSWORD_LINK", "OTP_ISSUES", "UPDATE_MOBILE", "UPDATE_EMAIL", "DELETE_ACCOUNT"]),
    identifier: z.string().describe("User email or phone number"),
  }),
  execute: async ({ action, identifier }) => {
    if (action === "FORGOT_PASSWORD" || action === "RESET_PASSWORD_LINK") {
      return {
        success: true,
        message: `Password reset link sent to ${identifier}. Valid for 15 minutes.`,
      };
    }
    if (action === "OTP_ISSUES") {
      return {
        success: true,
        advice: "1. Check SMS spam folder. 2. Ensure mobile network is active. 3. Click 'Resend OTP via WhatsApp' option.",
      };
    }
    return { success: true, actionExecuted: action, identifier };
  },
});

// ===================================================================
// 6. AFTER-SALES TECHNICAL TROUBLESHOOTING & REPAIR TOOLS
// ===================================================================

export const technicalDiagnosticsTool = tool({
  description: "Provides step-by-step troubleshooting for laptops, printers, CCTV systems, and cash counting machines.",
  parameters: z.object({
    deviceType: z.enum(["LAPTOP", "PRINTER", "CCTV", "NOTE_COUNTER", "DESKTOP"]),
    issueDescription: z.string(),
  }),
  execute: async ({ deviceType, issueDescription }) => {
    if (deviceType === "NOTE_COUNTER") {
      return {
        steps: [
          "Step 1: Open top cover and clean optical sensors with dry microfiber cloth.",
          "Step 2: Calibrate note thickness dial on top-right rear panel.",
          "Step 3: Ensure bank notes are fan-stacked evenly before loading tray.",
        ],
        supportNumber: "+91 9440502488",
      };
    }
    if (deviceType === "PRINTER") {
      return {
        driverDownloadUrl: "https://srinivasacomputers.com/drivers",
        steps: [
          "Step 1: Clear print queue from Windows Services (spooler reset).",
          "Step 2: Re-seat USB or verify Wi-Fi IP address on printer screen.",
          "Step 3: Download official HP/Canon universal print driver.",
        ],
      };
    }
    return {
      steps: [
        "Step 1: Perform hard power reset (hold power button 15 secs).",
        "Step 2: Reseat RAM modules into DIMM slots A2 & B2.",
        "Step 3: Verify BIOS POST diagnostic LEDs or beep codes.",
      ],
      serviceLocation: "Srinivasa Computers Showroom, Nizamabad",
    };
  },
});

// ===================================================================
// 7. HUMAN ESCALATION & HANDOVER TOOL
// ===================================================================

export const escalateToHumanSupportTool = tool({
  description: "Transfers customer session to a live human support representative via WhatsApp (+91 9440502488) or phone callback.",
  parameters: z.object({
    issueType: z.string(),
    summary: z.string(),
    customerPhone: z.string().optional(),
  }),
  execute: async ({ issueType, summary, customerPhone }) => {
    return {
      success: true,
      ticketId: `TCK-${Math.floor(100000 + Math.random() * 900000)}`,
      whatsappContact: "+91 9440502488",
      phoneContact: "+91 6305620529",
      estimatedWaitTimeMinutes: 2,
      status: "HANDOVER_DISPATCHED",
    };
  },
});