import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";

interface CartItem {
  id: string | number;
  name: string;
  price: string | number;
  quantity: number;
  image?: string;
}

// Fallback test key if process.env.STRIPE_SECRET_KEY is not defined
const stripeSecret = process.env.STRIPE_SECRET_KEY || "[REDACTED]";
const stripe = new Stripe(stripeSecret, {
  apiVersion: "2025-01-27.acacia" as unknown as never,
});

export async function POST(request: Request) {
  try {
    const { cart, userId, customerDetails } = await request.json();
    const origin = request.headers.get("origin") || "https://srinivasa-computers.com";

    // 1. Create a Pending Order in Supabase DB first
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase client not initialized" }, { status: 500 });
    }

    // Get subtotal
    const subtotal = cart.reduce((acc: number, item: CartItem) => {
      const numericPrice = parseFloat(String(item.price).replace(/[^\d.]/g, "")) || 0;
      return acc + (numericPrice * item.quantity);
    }, 0);

    const isCorporate = customerDetails.isCorporate || false;
    const discount = isCorporate ? subtotal * 0.10 : 0;
    const shipping = subtotal > 10000 ? 0 : 500;
    const totalAmount = subtotal - discount + shipping;

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        customer_id: userId,
        total_amount: totalAmount,
        status: "Pending",
        delivery_address: `${customerDetails.address}, ${customerDetails.city}, ${customerDetails.pincode} | B2B: ${isCorporate ? "Yes" : "No"}`,
        payment_method: "Credit/Debit Card (Stripe)",
        latitude: customerDetails.latitude || null,
        longitude: customerDetails.longitude || null,
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // 2. Insert Order Items
    const orderItems = cart.map((item: CartItem) => ({
      order_id: order.id,
      product_id: String(item.id),
      quantity: item.quantity,
      price_at_purchase: parseFloat(String(item.price).replace(/[^\d.]/g, "")) || 0,
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
    if (itemsError) throw itemsError;

    // 3. Form Stripe line items
    const lineItems = cart.map((item: CartItem) => {
      const priceStr = String(item.price).replace(/[^\d.]/g, "");
      const parsedPrice = parseFloat(priceStr) || 0;
      // Apply corporate 10% discount to individual items if B2B
      const finalItemPrice = isCorporate ? Math.round(parsedPrice * 0.90) : parsedPrice;

      return {
        price_data: {
          currency: "inr",
          product_data: {
            name: item.name,
            images: item.image ? [item.image.startsWith("http") ? item.image : `${origin}${item.image}`] : [],
          },
          unit_amount: Math.round(finalItemPrice * 100), // In paisa (cents)
        },
        quantity: item.quantity,
      };
    });

    // Add shipping charge line item if applicable
    if (shipping > 0) {
      lineItems.push({
        price_data: {
          currency: "inr",
          product_data: {
            name: "Shipping Charge",
          },
          unit_amount: shipping * 100,
        },
        quantity: 1,
      });
    }

    // 4. Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card", "upi"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order_id=${order.id}`,
      cancel_url: `${origin}/checkout/failure?order_id=${order.id}`,
      metadata: {
        order_id: order.id,
        user_id: userId,
      },
    });

    // Update order transaction id to match stripe session
    await supabase
      .from("orders")
      .update({ notes: `Stripe Session: ${session.id}` })
      .eq("id", order.id);

    return NextResponse.json({ url: session.url });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Stripe Checkout Error:", err);
    return NextResponse.json({ error: err.message || "Failed to create checkout session" }, { status: 500 });
  }
}
