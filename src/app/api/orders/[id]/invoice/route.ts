import { NextResponse } from "next/server";
import { generateInvoicePdf } from "@/lib/invoice";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const arrayBuffer = await generateInvoicePdf(id);

    return new Response(arrayBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="invoice_${id.substring(0, 8)}.pdf"`,
      },
    });
  } catch (error: unknown) {
    console.error("Invoice Download API Error:", error);
    const message = error instanceof Error ? error.message : "";
    return NextResponse.json({ error: message || "Failed to generate invoice" }, { status: 500 });
  }
}