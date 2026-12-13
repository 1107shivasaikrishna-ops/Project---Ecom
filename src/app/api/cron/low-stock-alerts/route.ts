import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";
import { sendMail } from "@/lib/mail";

interface LowStockProduct {
  name: string;
  brand: string | null;
  category: string | null;
  stock: number;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");
  
  if (process.env.CRON_SECRET && secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Fetch products with stock level < 5 (excluding out of stock if we don't care, but typically stock <= 3 is low stock)
    const { data: lowStockProducts, error } = await supabase
      .from("products")
      .select("id, name, brand, category, stock")
      .lte("stock", 3)
      .gt("stock", -1) // ensure it's not a negative placeholder
      .order("stock", { ascending: true });

    if (error) throw error;

    if (!lowStockProducts || lowStockProducts.length === 0) {
      return NextResponse.json({ message: "Inventory is healthy. No low-stock items detected." });
    }

    // 2. Prepare low-stock email summary
    const rowsHtml = lowStockProducts.map((p: LowStockProduct) => `
      <tr style="border-bottom: 1px solid #ddd;">
        <td style="padding: 10px; text-align: left; font-size: 13px; font-weight: bold; color: #333;">${p.name}</td>
        <td style="padding: 10px; text-align: left; font-size: 12px; color: #555;">${p.brand || 'Generic'}</td>
        <td style="padding: 10px; text-align: left; font-size: 12px; color: #555;">${p.category || 'General'}</td>
        <td style="padding: 10px; text-align: center; font-size: 14px; font-weight: bold; color: ${p.stock === 0 ? '#d9534f' : '#f0ad4e'};">
          ${p.stock} units
        </td>
      </tr>
    `).join("");

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
        <div style="background-color: #d9534f; padding: 25px; text-align: center; color: white;">
          <h1 style="margin: 0; font-size: 22px; text-transform: uppercase; letter-spacing: 2px;">⚠️ Low Stock Inventory Alert</h1>
          <p style="margin: 5px 0 0 0; font-size: 12px; opacity: 0.85;">Srinivasa Computers Operations Dashboard</p>
        </div>
        
        <div style="padding: 30px; color: #333333; line-height: 1.6;">
          <h2 style="margin-top: 0; font-size: 18px; color: #333;">Attention Admin,</h2>
          <p style="font-size: 14px; color: #555555;">The following products have dropped below the safety stock threshold (<= 3 units). Please arrange to reorder these items as soon as possible to avoid losing customer orders.</p>
          
          <table style="width: 100%; border-collapse: collapse; margin: 25px 0;">
            <thead>
              <tr style="background-color: #f7f7f7; border-bottom: 2px solid #ddd;">
                <th style="padding: 12px 10px; text-align: left; font-size: 12px; text-transform: uppercase; color: #666;">Product Name</th>
                <th style="padding: 12px 10px; text-align: left; font-size: 12px; text-transform: uppercase; color: #666;">Brand</th>
                <th style="padding: 12px 10px; text-align: left; font-size: 12px; text-transform: uppercase; color: #666;">Category</th>
                <th style="padding: 12px 10px; text-align: center; font-size: 12px; text-transform: uppercase; color: #666;">Current Stock</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          
          <div style="text-align: center; margin-top: 35px;">
            <a href="${request.headers.get("origin") || "https://srinivasa-computers.com"}/admin" style="background-color: #121212; color: #C8A96B; text-decoration: none; padding: 12px 25px; font-weight: bold; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; border-radius: 4px; display: inline-block;">Open Admin Panel</a>
          </div>
        </div>
      </div>
    `;

    const adminEmail = process.env.SMTP_USER || "srinivasacomputers@hotmail.com";

    await sendMail({
      to: adminEmail,
      subject: `🚨 Inventory Alert: ${lowStockProducts.length} items running low on stock!`,
      html: emailHtml
    });

    return NextResponse.json({ success: true, alertedCount: lowStockProducts.length });
  } catch (error: unknown) {
    console.error("Cron Stock Alert Error:", error);
    const message =
      typeof error === "object" && error !== null && "message" in error
        ? String(error.message)
        : "";
    return NextResponse.json({ error: message || "Failed to run stock alert cron" }, { status: 500 });
  }
}