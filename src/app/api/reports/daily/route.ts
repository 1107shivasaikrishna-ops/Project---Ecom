// src/app/api/reports/daily/route.ts
// ---------------------------------------------------------------
// Returns an Excel file with all orders for a given date (query param ?date=YYYY-MM-DD).
// ---------------------------------------------------------------
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";
import { exportOrdersToExcel } from "@/lib/excelExport";

interface OrderItemRow {
  order_id: string;
  product_id: string;
  quantity: number;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  if (!date) {
    return NextResponse.json({ error: "date query param required" }, { status: 400 });
  }

  // 1. Fetch orders
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, created_at, total_amount, delivery_address")
    .gte("created_at", `${date}T00:00:00Z`)
    .lt("created_at", `${date}T23:59:59Z`);
  
  if (error) throw error;

  // 2. Fetch order items and products manually to prevent Supabase 500 errors
  let finalOrders = orders ? [...orders] : [];
  
  if (finalOrders.length > 0) {
    const orderIds = finalOrders.map(o => o.id);
    
    // Get all items for these orders
    const { data: orderItems } = await supabase
      .from("order_items")
      .select("order_id, product_id, quantity")
      .in("order_id", orderIds);
      
    if (orderItems && orderItems.length > 0) {
      // Fetch all products from Supabase to map names (prevents local integer ID mismatch)
      const { data: productsData } = await supabase
        .from("products")
        .select("id, name");
      
      const productMap = new Map();
      if (productsData) {
        productsData.forEach((p: { id: string; name: string }) => {
          productMap.set(p.id, p.name);
        });
      }

      // Map products to items
      const itemsWithProducts = orderItems.map((item: OrderItemRow) => {
        const name = productMap.get(item.product_id) || "Unknown Product";
        return {
          ...item,
          products: { name }
        };
      });
      
      // Attach items to orders
      finalOrders = finalOrders.map((order) => {
        const itemsForOrder = itemsWithProducts.filter((i: { order_id: string }) => i.order_id === order.id);
        return {
          ...order,
          order_items: itemsForOrder
        };
      });
    }
  }

  const buffer = exportOrdersToExcel(finalOrders as any); // eslint-disable-line @typescript-eslint/no-explicit-any
  return new NextResponse(buffer as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="orders-${date}.xlsx"`,
    },
  });
}