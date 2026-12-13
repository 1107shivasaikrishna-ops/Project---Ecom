import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";
import { sendMail } from "@/lib/mail";

interface AbandonedCartItem {
  name: string;
  quantity: number;
  price: string | number;
  image_url?: string;
  image?: string;
}

export async function GET(request: Request) {
  // Simple check for cron authorization secret (if configured)
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");
  
  if (process.env.CRON_SECRET && secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Fetch carts older than 24 hours where recovery email hasn't been sent yet
    const oneDayAgo = new Date();
    oneDayAgo.setHours(oneDayAgo.getHours() - 24);

    const { data: abandonedCarts, error: cartError } = await supabase
      .from("carts")
      .select("*, customers(*)")
      .lt("updated_at", oneDayAgo.toISOString())
      .eq("recovery_sent", false);

    if (cartError) throw cartError;
    if (!abandonedCarts || abandonedCarts.length === 0) {
      return NextResponse.json({ message: "No abandoned carts found to recover." });
    }

    let processedCount = 0;

    for (const cart of abandonedCarts) {
      const items = Array.isArray(cart.items) ? cart.items : [];
      if (items.length === 0) continue;

      const customer = cart.customers;
      if (!customer || !customer.email) continue;

      // Compile a premium looking recovery email template
      const itemsHtml = items.map((item: AbandonedCartItem) => `
        <div style="display: flex; align-items: center; padding: 10px 0; border-bottom: 1px solid #eee;">
          <img src="${item.image_url || item.image || 'https://placehold.co/100'}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: contain; margin-right: 15px; border-radius: 4px;" />
          <div style="flex: 1;">
            <p style="margin: 0; font-weight: bold; font-size: 14px; color: #333;">${item.name}</p>
            <p style="margin: 3px 0 0 0; font-size: 12px; color: #777;">Qty: ${item.quantity} &bull; Price: ₹${parseFloat(String(item.price).replace(/[^\d.]/g, "")).toLocaleString("en-IN")}</p>
          </div>
        </div>
      `).join("");

      const checkoutLink = `${request.headers.get("origin") || "https://srinivasa-computers.com"}/cart`;

      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
          <div style="background-color: #121212; padding: 25px; text-align: center;">
            <h1 style="color: #C8A96B; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">Srinivasa Computers</h1>
            <p style="color: #8c8c8c; margin: 5px 0 0 0; font-size: 12px;">NIZAMABAD'S PREMIER TECHNOLOGY HUBS</p>
          </div>
          
          <div style="padding: 30px; color: #333333; line-height: 1.6;">
            <h2 style="margin-top: 0; font-size: 20px; color: #121212;">Did you forget something, ${customer.full_name || 'Valued Customer'}?</h2>
            <p style="font-size: 14px; color: #555555;">We noticed you left some items in your cart on our store. We've saved them for you so you can complete your purchase whenever you're ready!</p>
            
            <div style="margin: 25px 0; border-top: 1px solid #e0e0e0;">
              ${itemsHtml}
            </div>
            
            <div style="text-align: center; margin: 35px 0 20px 0;">
              <a href="${checkoutLink}" style="background-color: #C8A96B; color: #121212; text-decoration: none; padding: 14px 30px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; border-radius: 4px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">Return to Checkout</a>
            </div>
            
            <p style="font-size: 12px; color: #888888; text-align: center; margin-top: 40px;">If you have any questions or need custom B2B bulk pricing (e.g. for CCTV installations, office laptops, or note counting machines), feel free to contact us via WhatsApp: +91 9440502488.</p>
          </div>
        </div>
      `;

      // Send the email
      await sendMail({
        to: customer.email,
        subject: "🛒 Srinivasa Computers: We saved your cart items!",
        html: emailHtml
      });

      // Update cart to note recovery email has been sent
      await supabase
        .from("carts")
        .update({ recovery_sent: true })
        .eq("id", cart.id);

      processedCount++;
    }

    return NextResponse.json({ success: true, processed: processedCount });
  } catch (error: unknown) {
    console.error("Cron Recovery Error:", error);
    const message =
      typeof error === "object" && error !== null && "message" in error
        ? String(error.message)
        : "";
    return NextResponse.json({ error: message || "Failed to process recovery cron" }, { status: 500 });
  }
}