"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle, ArrowRight, Package } from "lucide-react";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/context/CartContext";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCart();

  useEffect(() => {
    const processPaymentSuccess = async () => {
      if (orderId && sessionId) {
        try {
          const supabase = createClient();
          
          // 1. Fetch current order status first to avoid duplicate handling
          const { data: order, error: fetchError } = await supabase
            .from("orders")
            .select("status, customer_id, total_amount")
            .eq("id", orderId)
            .single();

          if (fetchError || !order) {
            console.error("Order not found or fetch error:", fetchError);
            return;
          }

          if (order.status !== "Paid") {
            // A. Update status to paid
            const { error: updateError } = await supabase
              .from("orders")
              .update({ status: "Paid" })
              .eq("id", orderId);
              
            if (updateError) throw updateError;
            
            // B. Clear the shopping cart
            clearCart();

            // C. Fetch order items to deduct stock and map for email
            const { data: items, error: itemsError } = await supabase
              .from("order_items")
              .select("*")
              .eq("order_id", orderId);

            if (!itemsError && items) {
              // Deduct stock
              for (const item of items) {
                const { data: productData, error: productError } = await supabase
                  .from("products")
                  .select("stock")
                  .eq("id", item.product_id)
                  .single();

                if (!productError && productData) {
                  const currentStock = productData.stock || 0;
                  const newStock = Math.max(0, currentStock - item.quantity);

                  await supabase
                    .from("products")
                    .update({ stock: newStock })
                    .eq("id", item.product_id);
                }
              }

              // D. Fetch customer info to send the confirmation email
              const { data: customer, error: customerError } = await supabase
                .from("customers")
                .select("email, name, full_name")
                .eq("id", order.customer_id)
                .single();

              if (!customerError && customer && customer.email) {
                // Map items to match what email api expects
                const mappedItems = items.map((item: { product_id: string; product_name: string; price_at_purchase: number; quantity: number }) => ({
                  id: item.product_id,
                  name: item.product_name,
                  price: String(item.price_at_purchase),
                  quantity: item.quantity,
                  image: "/ease-1000.png"
                }));

                await fetch("/api/email", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    type: "order_confirmation",
                    email: customer.email,
                    orderId: orderId,
                    customerName: customer.full_name || customer.name || "Customer",
                    items: mappedItems,
                    totalAmount: order.total_amount
                  }),
                }).catch(e => console.error("Failed to send Stripe success email:", e));
              }
            }
          }
        } catch (e) {
          console.error("Failed to update status and process success flow:", e);
        }
      }
    };
    processPaymentSuccess();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, sessionId]);

  return (
    <div className="bg-[#1A1A1A] border border-white/10 p-12 text-center rounded-sm max-w-2xl mx-auto shadow-2xl relative overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none mix-blend-overlay" style={{
        backgroundImage: 'radial-gradient(circle at 50% 50%, var(--color-gold) 0%, transparent 50%)',
        backgroundSize: '100% 100%'
      }}></div>
      
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-24 h-24 bg-[#121212] border border-[var(--color-gold)]/30 rounded-full flex items-center justify-center mb-8 relative">
          <div className="absolute inset-0 bg-[var(--color-gold)] opacity-20 rounded-full animate-ping"></div>
          <CheckCircle className="w-12 h-12 text-[var(--color-gold)] relative z-10" />
        </div>

        <h1 className="text-4xl font-playfair font-bold text-white mb-4">Order Confirmed!</h1>
        <p className="text-gray-400 font-source-sans mb-2">
          Thank you for choosing Srinivasa Computers. Your order has been successfully placed.
        </p>
        
        {orderId && (
          <p className="text-sm font-bold text-gray-300 bg-[#121212] px-4 py-2 border border-white/10 rounded-sm mt-4 mb-8 font-inter uppercase tracking-widest">
            Order ID: <span className="text-[var(--color-gold)]">{orderId.substring(0, 8).toUpperCase()}</span>
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mt-6">
          <Link
            href="/products"
            className="px-8 py-4 flex items-center justify-center gap-3 bg-[var(--color-gold)] text-[#121212] font-inter text-xs font-bold uppercase tracking-widest transition-colors hover:bg-white rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.15)] w-full sm:w-auto"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/profile"
            className="px-8 py-4 flex items-center justify-center gap-3 bg-transparent border border-white/20 text-white font-inter text-xs font-bold uppercase tracking-widest hover:border-[var(--color-gold)] hover:text-[var(--color-gold)] transition-colors rounded-sm w-full sm:w-auto"
          >
            <Package className="w-4 h-4" /> Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="bg-[#121212] min-h-screen pt-32 pb-20 px-6">
      <Suspense fallback={<div className="text-center text-white min-h-[50vh] flex items-center justify-center">Loading confirmation...</div>}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
