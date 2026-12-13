import { NextResponse } from "next/server";
import { generateShippingLabelPdf } from "@/lib/invoice";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const arrayBuffer = await generateShippingLabelPdf(id);

    return new Response(arrayBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="shipping_label_${id.substring(0, 8)}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error("Shipping Label Download API Error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate shipping label" }, { status: 500 });
  }
}
